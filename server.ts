import express from 'express';
import dns from 'node:dns/promises';
import net from 'node:net';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  PROMPTS_SOURCE_URL,
  buildCatalogUrls,
  classifyAnimation,
  formatAnimationTitle,
  normalizeFbxUrl,
  type AnimationCatalogEntry,
} from './src/lib/fbxUrl.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MAX_FBX_BYTES = 45 * 1024 * 1024; // 45 MB limit
const FETCH_TIMEOUT_MS = 30_000;
const MAX_REDIRECTS = 5;
const PROMPTS_TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_FBX_CACHE_BYTES = 40 * 1024 * 1024; // 40 MB in-memory LRU cache

interface CachedFbx {
  buffer: Buffer;
  contentType: string;
  filename: string;
  cachedAt: number;
}

const fbxCache = new Map<string, CachedFbx>();
let fbxCacheBytes = 0;

let promptsCache: {
  entries: AnimationCatalogEntry[];
  sourceUrl: string;
  updatedAt: number;
} | null = null;
let promptsFetchPromise: Promise<AnimationCatalogEntry[]> | null = null;

function isPrivateIp(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) {
    const parts = address.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (family === 6) {
    const normalized = address.toLowerCase();
    if (normalized === '::1' || normalized === '::') return true;
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
    if (normalized.startsWith('fe80') || normalized.startsWith('ff')) return true;
    const mappedMatch = normalized.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mappedMatch) {
      return isPrivateIp(mappedMatch[1]);
    }
    return false;
  }
  return true;
}

async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL format.');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Only HTTPS URLs are supported for remote FBX files.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not allowed.');
  }

  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Local or internal hostnames are not allowed.');
  }

  if (net.isIP(host)) {
    if (isPrivateIp(host)) {
      throw new Error('Private or loopback IP addresses are not allowed.');
    }
    return parsed;
  }

  const records = await dns.lookup(host, { all: true, verbatim: true });
  if (!records || records.length === 0) {
    throw new Error(`Could not resolve hostname: ${host}`);
  }
  for (const record of records) {
    if (isPrivateIp(record.address)) {
      throw new Error('Resolved destination IP address is not allowed.');
    }
  }
  return parsed;
}

async function fetchWithSafeRedirects(startUrl: string): Promise<{
  response: Response;
  finalUrl: string;
}> {
  let currentUrl = startUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const safeUrl = await assertSafeExternalUrl(currentUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(safeUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'MotionLab-FBX-Player/1.0',
          Accept: '*/*',
        },
      });
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error('Remote server timed out while downloading the file.');
      }
      throw err;
    }

    if (response.status >= 300 && response.status < 400) {
      clearTimeout(timer);
      const location = response.headers.get('location');
      if (!location) {
        throw new Error('Remote server returned a redirect without a target location.');
      }
      currentUrl = new URL(location, safeUrl).toString();
      continue;
    }

    clearTimeout(timer);
    return { response, finalUrl: safeUrl.toString() };
  }

  throw new Error('Too many redirects while fetching remote FBX file.');
}

async function readResponseWithLimit(response: Response, maxBytes: number): Promise<Buffer> {
  const declaredLen = response.headers.get('content-length');
  if (declaredLen && Number(declaredLen) > maxBytes) {
    throw new Error(`File exceeds maximum supported size of ${Math.round(maxBytes / (1024 * 1024))} MB.`);
  }

  const reader = response.body?.getReader();
  if (!reader) {
    const ab = await response.arrayBuffer();
    if (ab.byteLength > maxBytes) {
      throw new Error(`File exceeds maximum supported size of ${Math.round(maxBytes / (1024 * 1024))} MB.`);
    }
    return Buffer.from(ab);
  }

  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error(`File exceeds maximum supported size of ${Math.round(maxBytes / (1024 * 1024))} MB.`);
      }
      chunks.push(value);
    }
  }

  return Buffer.concat(chunks, total);
}

function isValidFbxBuffer(buffer: Buffer): boolean {
  if (buffer.byteLength < 32) return false;
  // Binary FBX magic header
  const binaryHeader = buffer.subarray(0, 20).toString('latin1');
  if (binaryHeader.startsWith('Kaydara FBX Binary')) {
    return true;
  }
  // ASCII FBX header inspection
  const asciiPrefix = buffer.subarray(0, 2048).toString('utf8');
  if (
    asciiPrefix.includes('FBXHeaderExtension') ||
    /^\s*;?\s*FBX\s/i.test(asciiPrefix)
  ) {
    return true;
  }
  return false;
}

function setCachedFbx(key: string, entry: CachedFbx): void {
  if (entry.buffer.byteLength > 10 * 1024 * 1024) {
    // Skip caching files larger than 10 MB to keep memory bounded
    return;
  }
  if (fbxCache.has(key)) {
    const prev = fbxCache.get(key)!;
    fbxCacheBytes -= prev.buffer.byteLength;
    fbxCache.delete(key);
  }
  while (fbxCacheBytes + entry.buffer.byteLength > MAX_FBX_CACHE_BYTES && fbxCache.size > 0) {
    const oldestKey = fbxCache.keys().next().value;
    if (!oldestKey) break;
    const oldest = fbxCache.get(oldestKey)!;
    fbxCacheBytes -= oldest.buffer.byteLength;
    fbxCache.delete(oldestKey);
  }
  fbxCache.set(key, entry);
  fbxCacheBytes += entry.buffer.byteLength;
}

async function loadPromptsCatalog(): Promise<AnimationCatalogEntry[]> {
  if (promptsCache && Date.now() - promptsCache.updatedAt < PROMPTS_TTL_MS) {
    return promptsCache.entries;
  }
  if (promptsFetchPromise) {
    return promptsFetchPromise;
  }

  promptsFetchPromise = (async () => {
    try {
      const { response } = await fetchWithSafeRedirects(PROMPTS_SOURCE_URL);
      if (!response.ok) {
        throw new Error(`Failed to fetch prompts catalog (HTTP ${response.status}).`);
      }
      const rawJson = (await response.json()) as Record<
        string,
        { description?: string; motion_id?: string; prompt?: string }
      >;

      const entries: AnimationCatalogEntry[] = Object.entries(rawJson)
        .filter(([filename]) => filename.toLowerCase().endsWith('.fbx'))
        .map(([filename, meta]) => {
          const prompt = typeof meta?.prompt === 'string' ? meta.prompt.trim() : '';
          const description =
            typeof meta?.description === 'string' ? meta.description.trim() : '';
          const motionId = typeof meta?.motion_id === 'string' ? meta.motion_id : '';
          const { motionUrl, ybotUrl } = buildCatalogUrls(filename);
          return {
            filename,
            title: formatAnimationTitle(filename, prompt),
            prompt: prompt || formatAnimationTitle(filename),
            description,
            motionId,
            category: classifyAnimation(filename, prompt, description),
            motionUrl,
            ybotUrl,
          };
        })
        .sort((a, b) => a.filename.localeCompare(b.filename));

      promptsCache = {
        entries,
        sourceUrl: PROMPTS_SOURCE_URL,
        updatedAt: Date.now(),
      };
      return entries;
    } catch (err) {
      if (promptsCache) {
        return promptsCache.entries;
      }
      throw err;
    } finally {
      promptsFetchPromise = null;
    }
  })();

  return promptsFetchPromise;
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/prompts', async (_req, res) => {
    try {
      const entries = await loadPromptsCatalog();
      res.setHeader('Cache-Control', 'public, max-age=1800');
      res.json({
        sourceUrl: PROMPTS_SOURCE_URL,
        count: entries.length,
        entries,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load animation catalog.';
      res.status(502).json({ error: message });
    }
  });

  app.get('/api/fbx-proxy', async (req, res) => {
    const rawParam = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!rawParam) {
      res.status(400).json({ error: 'Missing required url query parameter.' });
      return;
    }

    const normalized = normalizeFbxUrl(rawParam);
    const cacheKey = normalized.resolvedUrl;

    if (fbxCache.has(cacheKey)) {
      const hit = fbxCache.get(cacheKey)!;
      // Refresh LRU ordering
      fbxCache.delete(cacheKey);
      fbxCache.set(cacheKey, hit);
      res.setHeader('Content-Type', hit.contentType);
      res.setHeader('Content-Length', String(hit.buffer.byteLength));
      res.setHeader('X-Resolved-Url', normalized.resolvedUrl);
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(hit.buffer);
      return;
    }

    try {
      const { response, finalUrl } = await fetchWithSafeRedirects(normalized.resolvedUrl);
      if (!response.ok) {
        res.status(response.status === 404 ? 404 : 502).json({
          error:
            response.status === 404
              ? `FBX file not found at remote URL (HTTP 404).`
              : `Remote server returned HTTP ${response.status} while fetching FBX.`,
          resolvedUrl: normalized.resolvedUrl,
        });
        return;
      }

      const buffer = await readResponseWithLimit(response, MAX_FBX_BYTES);

      if (!isValidFbxBuffer(buffer)) {
        res.status(422).json({
          error:
            'The URL did not return a valid FBX file (binary or ASCII). Make sure the link points directly to the raw .fbx file.',
          resolvedUrl: finalUrl,
        });
        return;
      }

      const contentType = 'application/octet-stream';
      setCachedFbx(cacheKey, {
        buffer,
        contentType,
        filename: normalized.filename,
        cachedAt: Date.now(),
      });

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', String(buffer.byteLength));
      res.setHeader('X-Resolved-Url', normalized.resolvedUrl);
      res.setHeader('X-Cache', 'MISS');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(buffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch remote FBX file.';
      const status =
        message.includes('Invalid URL') ||
        message.includes('Only HTTPS') ||
        message.includes('not allowed') ||
        message.includes('credentials')
          ? 400
          : 502;
      res.status(status).json({ error: message, resolvedUrl: normalized.resolvedUrl });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd || !fs.existsSync(distPath)) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MotionLab server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
