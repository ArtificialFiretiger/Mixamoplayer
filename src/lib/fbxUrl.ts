export interface AnimationCatalogEntry {
  filename: string;
  title: string;
  prompt: string;
  description: string;
  motionId: string;
  category: AnimationCategory;
  motionUrl: string;
  ybotUrl: string;
}

export type AnimationCategory =
  | 'All'
  | 'Locomotion'
  | 'Combat'
  | 'Gestures'
  | 'Idle'
  | 'Dance'
  | 'Sports'
  | 'Seated';

export const ANIMATION_CATEGORIES: AnimationCategory[] = [
  'All',
  'Locomotion',
  'Combat',
  'Gestures',
  'Idle',
  'Dance',
  'Sports',
  'Seated',
];

export const DATASET_BASE_URL =
  'https://huggingface.co/datasets/tanish434/Mixamo-Animations-Characters/resolve/main';

export const PROMPTS_SOURCE_URL =
  'https://huggingface.co/datasets/tanish434/Mixamo-Animations-Characters/raw/main/animation_prompts.json';

export const DEFAULT_ANIMATION_FILENAME = 'Angry_Gesture_2.fbx';
export const DEFAULT_ANIMATION_BLOB_URL =
  'https://huggingface.co/datasets/tanish434/Mixamo-Animations-Characters/blob/main/animation_motion/Angry_Gesture_2.fbx';

export const CHARACTER_PRESETS = {
  xbot: {
    id: 'xbot',
    label: 'X-Bot',
    url: `${DATASET_BASE_URL}/character/X_Bot.fbx`,
  },
  ybot: {
    id: 'ybot',
    label: 'Y-Bot',
    url: `${DATASET_BASE_URL}/character/Y_Bot.fbx`,
  },
  swat: {
    id: 'swat',
    label: 'SWAT',
    url: `${DATASET_BASE_URL}/character/Swat.fbx`,
  },
  knight: {
    id: 'knight',
    label: 'Knight',
    url: `${DATASET_BASE_URL}/character/Castle_Guard_01.fbx`,
  },
  akai: {
    id: 'akai',
    label: 'Akai',
    url: `${DATASET_BASE_URL}/character/Akai_E_Espiritu.fbx`,
  },
} as const;

export type CharacterPresetId = keyof typeof CHARACTER_PRESETS;

export interface NormalizedFbxUrl {
  rawUrl: string;
  resolvedUrl: string;
  transformed: boolean;
  transformReason?: string;
  filename: string;
}

export function extractFilenameFromUrl(urlStr: string): string {
  try {
    const parsed = new URL(urlStr);
    const segment = parsed.pathname.split('/').filter(Boolean).pop() ?? 'animation.fbx';
    return decodeURIComponent(segment);
  } catch {
    return 'animation.fbx';
  }
}

export function formatAnimationTitle(filename: string, prompt?: string): string {
  if (prompt && prompt.trim().length > 0) {
    return prompt.trim();
  }
  return filename
    .replace(/\.fbx$/i, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeFbxUrl(input: string): NormalizedFbxUrl {
  const rawUrl = input.trim();
  let resolvedUrl = rawUrl;
  let transformReason: string | undefined;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return {
      rawUrl,
      resolvedUrl: rawUrl,
      transformed: false,
      filename: extractFilenameFromUrl(rawUrl),
    };
  }

  const host = parsed.hostname.toLowerCase();

  // HuggingFace datasets/models/spaces blob URL -> resolve URL
  if (host === 'huggingface.co' || host === 'www.huggingface.co') {
    const blobPattern = /^\/((?:datasets|spaces)\/[^/]+\/[^/]+|[^/]+\/[^/]+)\/blob\/(.+)$/;
    const match = parsed.pathname.match(blobPattern);
    if (match) {
      resolvedUrl = `https://huggingface.co/${match[1]}/resolve/${match[2]}${parsed.search}`;
      transformReason = 'Converted HuggingFace blob URL to direct download URL';
    }
  } else if (host === 'github.com' || host === 'www.github.com') {
    // GitHub blob URL -> raw.githubusercontent.com
    const match = parsed.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
    if (match) {
      resolvedUrl = `https://raw.githubusercontent.com/${match[1]}/${match[2]}/${match[3]}${parsed.search}`;
      transformReason = 'Converted GitHub blob URL to raw file URL';
    }
  } else if (host === 'www.dropbox.com' || host === 'dropbox.com') {
    const nextUrl = new URL(parsed.toString());
    if (nextUrl.searchParams.get('dl') === '0' || !nextUrl.searchParams.has('dl')) {
      nextUrl.searchParams.set('dl', '1');
      resolvedUrl = nextUrl.toString();
      transformReason = 'Enabled direct download parameter on Dropbox URL';
    }
  }

  return {
    rawUrl,
    resolvedUrl,
    transformed: resolvedUrl !== rawUrl,
    transformReason,
    filename: extractFilenameFromUrl(resolvedUrl),
  };
}

export function classifyAnimation(
  filename: string,
  prompt: string,
  description: string
): AnimationCategory {
  const text = `${filename} ${prompt} ${description}`.toLowerCase();

  if (/\b(sit|sitting|seated|chair|bench|typing|kneel|crouch idle|sleeping|lay)\b/.test(text)) {
    return 'Seated';
  }
  if (/\b(dance|dancing|salsa|hip hop|breakdance|rumba|samba|twerk|macarena|twist|swing|ballet|groove|moonwalk|floss|bboy|capoeira|belly|gangnam|wave dance)\b/.test(text)) {
    return 'Dance';
  }
  if (/\b(punch|kick|fight|attack|sword|slash|combo|block|dodge|parry|shoot|pistol|rifle|gun|grenade|stab|uppercut|jab|hook|boxing|martial|mma|karate|death|dying|hit|impact|knock|strangle|stab|arrow|bow|throw)\b/.test(text)) {
    return 'Combat';
  }
  if (/\b(walk|walking|run|running|jog|sprint|strafe|turn|jump|jumping|climb|climbing|crawl|swim|swimming|sneak|crouch walk|step|leap|vault|slide|roll|dash|hop|skip|limp|march|patrol|backpedal)\b/.test(text)) {
    return 'Locomotion';
  }
  if (/\b(golf|soccer|football|baseball|basketball|tennis|hockey|swim|dive|skate|surf|throw|catch|dribble|batter|pitch|kick ball|goalie|header|shoot ball|deadlift|squat|pushup|situp|burpee|kettlebell|lift|dumbbell|workout|exercise|stretch|yoga|plank)\b/.test(text)) {
    return 'Sports';
  }
  if (/\b(wave|point|clap|cheer|angry|sad|happy|laugh|cry|nod|shake|shrug|salute|bow|thank|beckon|taunt|yell|argue|talk|talking|gesture|hand|thumbs|kiss|hug|agree|disagree|acknowledge|dismiss|stop|look|search|think|scratch|sigh|yawn|sneeze|cough|drink|eat|phone|call)\b/.test(text)) {
    return 'Gestures';
  }
  if (/\b(idle|standing|breathing|wait|waiting|rest|pose|stance)\b/.test(text)) {
    return 'Idle';
  }
  return 'Gestures';
}

export function buildCatalogUrls(filename: string): {
  motionUrl: string;
  ybotUrl: string;
} {
  const encoded = encodeURIComponent(filename);
  return {
    motionUrl: `${DATASET_BASE_URL}/animation_motion/${encoded}`,
    ybotUrl: `${DATASET_BASE_URL}/animation_motion_ybot/${encoded}`,
  };
}

export function isProbablyFbxUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    return true;
  } catch {
    return false;
  }
}

let preferPhpEndpoints = false;

export function getProxyUrl(targetUrl: string): string {
  const endpoint = preferPhpEndpoints ? './api/fbx-proxy.php' : './api/fbx-proxy';
  return `${endpoint}?url=${encodeURIComponent(targetUrl)}`;
}

function isHtmlOrMissing(res: Response): boolean {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return res.status === 404 || res.status === 405 || ct.includes('text/html');
}

export async function fetchPromptsCatalog(signal?: AbortSignal): Promise<Response> {
  const primary = preferPhpEndpoints ? './api/prompts.php' : './api/prompts';
  const res = await fetch(primary, { signal });
  if (!preferPhpEndpoints && isHtmlOrMissing(res)) {
    const fallback = await fetch('./api/prompts.php', { signal });
    if (fallback.ok && !(fallback.headers.get('content-type') || '').toLowerCase().includes('text/html')) {
      preferPhpEndpoints = true;
    }
    return fallback;
  }
  return res;
}

export async function fetchFbxViaProxy(
  targetUrl: string,
  signal?: AbortSignal
): Promise<Response> {
  const encoded = encodeURIComponent(targetUrl);
  const primary = preferPhpEndpoints
    ? `./api/fbx-proxy.php?url=${encoded}`
    : `./api/fbx-proxy?url=${encoded}`;
  const res = await fetch(primary, { signal });
  if (!preferPhpEndpoints && isHtmlOrMissing(res)) {
    const fallback = await fetch(`./api/fbx-proxy.php?url=${encoded}`, { signal });
    if (fallback.ok && !(fallback.headers.get('content-type') || '').toLowerCase().includes('text/html')) {
      preferPhpEndpoints = true;
    }
    return fallback;
  }
  return res;
}
