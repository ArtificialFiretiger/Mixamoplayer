<?php
declare(strict_types=1);

const MAX_BYTES = 45 * 1024 * 1024;
const MAX_CACHE_BYTES = 10 * 1024 * 1024;
const MAX_REDIRECTS = 5;

function sendJsonError(int $status, string $message): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => $message]);
    exit;
}

function normalizeFbxUrl(string $rawUrl): string {
    $url = trim($rawUrl);
    $parts = parse_url($url);
    if (!$parts || empty($parts['host']) || empty($parts['scheme'])) {
        return $url;
    }
    $host = strtolower($parts['host']);
    $path = $parts['path'] ?? '';

    if ($host === 'huggingface.co' || substr($host, -15) === '.huggingface.co') {
        if (strpos($path, '/blob/') !== false) {
            $parts['path'] = str_replace('/blob/', '/resolve/', $path);
            return buildUrl($parts);
        }
    }
    if ($host === 'github.com' && strpos($path, '/blob/') !== false) {
        $seg = explode('/', ltrim($path, '/'));
        if (count($seg) >= 5 && $seg[2] === 'blob') {
            $rest = array_merge([$seg[0], $seg[1]], array_slice($seg, 3));
            return 'https://raw.githubusercontent.com/' . implode('/', $rest);
        }
    }
    if ($host === 'www.dropbox.com' || $host === 'dropbox.com') {
        $query = [];
        parse_str($parts['query'] ?? '', $query);
        $query['dl'] = '1';
        $parts['query'] = http_build_query($query);
        return buildUrl($parts);
    }
    return $url;
}

function buildUrl(array $parts): string {
    $scheme = $parts['scheme'] ?? 'https';
    $host = $parts['host'] ?? '';
    $port = isset($parts['port']) ? ':' . $parts['port'] : '';
    $path = $parts['path'] ?? '';
    $query = isset($parts['query']) && $parts['query'] !== '' ? '?' . $parts['query'] : '';
    return "{$scheme}://{$host}{$port}{$path}{$query}";
}

function assertSafePublicHttpsUrl(string $url): void {
    $parts = parse_url($url);
    if (!$parts || empty($parts['scheme']) || empty($parts['host'])) {
        sendJsonError(400, 'Invalid remote URL.');
    }
    if (strtolower($parts['scheme']) !== 'https') {
        sendJsonError(400, 'Only HTTPS URLs are permitted.');
    }
    if (!empty($parts['user']) || !empty($parts['pass'])) {
        sendJsonError(400, 'Credentialed URLs are not permitted.');
    }
    $host = strtolower($parts['host']);
    if ($host === 'localhost' || substr($host, -10) === '.localhost' || substr($host, -6) === '.local') {
        sendJsonError(400, 'Local or private network hosts are blocked.');
    }

    if (filter_var($host, FILTER_VALIDATE_IP)) {
        if (!filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
            sendJsonError(400, 'Private or reserved IP addresses are blocked.');
        }
        return;
    }

    $ips = @gethostbynamel($host);
    if (!$ips || count($ips) === 0) {
        sendJsonError(400, 'Could not resolve remote hostname.');
    }
    foreach ($ips as $ip) {
        if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
            sendJsonError(400, 'Remote host resolved to a private or reserved IP address.');
        }
    }
}

function isValidFbxBytes(string $data): bool {
    if (strlen($data) < 32) {
        return false;
    }
    if (strpos(substr($data, 0, 20), 'Kaydara FBX Binary') === 0) {
        return true;
    }
    $prefix = substr($data, 0, 2048);
    if (strpos($prefix, 'FBXHeaderExtension') !== false || preg_match('/^\s*;?\s*FBX\s/i', $prefix)) {
        return true;
    }
    return false;
}

function fetchFbxSafe(string $initialUrl): array {
    $currentUrl = $initialUrl;
    for ($hop = 0; $hop <= MAX_REDIRECTS; $hop++) {
        assertSafePublicHttpsUrl($currentUrl);

        if (function_exists('curl_init')) {
            $body = '';
            $location = '';
            $tooLarge = false;
            $ch = curl_init($currentUrl);
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER => false,
                CURLOPT_FOLLOWLOCATION => false,
                CURLOPT_CONNECTTIMEOUT => 12,
                CURLOPT_TIMEOUT => 45,
                CURLOPT_SSL_VERIFYPEER => true,
                CURLOPT_USERAGENT => 'MotionLab-MixamoPlayer/1.0',
                CURLOPT_HEADERFUNCTION => static function ($curl, string $headerLine) use (&$location): int {
                    if (stripos($headerLine, 'Location:') === 0) {
                        $location = trim(substr($headerLine, 9));
                    }
                    return strlen($headerLine);
                },
                CURLOPT_WRITEFUNCTION => static function ($curl, string $chunk) use (&$body, &$tooLarge): int {
                    if (strlen($body) + strlen($chunk) > MAX_BYTES) {
                        $tooLarge = true;
                        return 0;
                    }
                    $body .= $chunk;
                    return strlen($chunk);
                },
            ]);
            curl_exec($ch);
            $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $err = curl_error($ch);
            curl_close($ch);

            if ($tooLarge) {
                sendJsonError(413, 'FBX file exceeds maximum supported size of 45 MB.');
            }
            if ($status >= 300 && $status < 400 && $location !== '') {
                if (!preg_match('#^https?://#i', $location)) {
                    $base = parse_url($currentUrl);
                    $origin = ($base['scheme'] ?? 'https') . '://' . ($base['host'] ?? '');
                    if (strpos($location, '/') === 0) {
                        $location = $origin . $location;
                    } else {
                        $dir = rtrim(dirname($base['path'] ?? '/'), '/');
                        $location = $origin . $dir . '/' . $location;
                    }
                }
                $currentUrl = $location;
                continue;
            }
            if ($err !== '' && $body === '') {
                sendJsonError(502, 'Remote download failed: ' . $err);
            }
            return ['status' => $status, 'body' => $body, 'finalUrl' => $currentUrl];
        }

        if (ini_get('allow_url_fopen')) {
            $ctx = stream_context_create([
                'http' => [
                    'method' => 'GET',
                    'timeout' => 45,
                    'follow_location' => 0,
                    'ignore_errors' => true,
                    'header' => "User-Agent: MotionLab-MixamoPlayer/1.0\r\n",
                ],
            ]);
            $body = @file_get_contents($currentUrl, false, $ctx, 0, MAX_BYTES + 1);
            $headers = $http_response_header ?? [];
            $status = 502;
            $location = '';
            foreach ($headers as $h) {
                if (preg_match('#^HTTP/\S+\s+(\d{3})#i', $h, $m)) {
                    $status = (int) $m[1];
                } elseif (stripos($h, 'Location:') === 0) {
                    $location = trim(substr($h, 9));
                }
            }
            if ($status >= 300 && $status < 400 && $location !== '') {
                $currentUrl = $location;
                continue;
            }
            if ($body === false) {
                sendJsonError(502, 'Failed to download remote FBX file.');
            }
            if (strlen($body) > MAX_BYTES) {
                sendJsonError(413, 'FBX file exceeds maximum supported size of 45 MB.');
            }
            return ['status' => $status, 'body' => (string) $body, 'finalUrl' => $currentUrl];
        }

        sendJsonError(500, 'PHP requires cURL or allow_url_fopen enabled.');
    }

    sendJsonError(502, 'Too many redirects while fetching remote FBX file.');
    exit;
}

$rawParam = isset($_GET['url']) && is_string($_GET['url']) ? trim($_GET['url']) : '';
if ($rawParam === '') {
    sendJsonError(400, 'Missing required url query parameter.');
}

$resolved = normalizeFbxUrl($rawParam);
assertSafePublicHttpsUrl($resolved);

$cacheDir = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'motionlab_fbx_cache';
if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0755, true);
}
$cachePath = $cacheDir . DIRECTORY_SEPARATOR . sha1($resolved) . '.fbx';

if (is_file($cachePath) && filesize($cachePath) > 32) {
    $len = (int) filesize($cachePath);
    header('Content-Type: application/octet-stream');
    header('Content-Length: ' . $len);
    header('X-Resolved-Url: ' . $resolved);
    header('X-Cache: HIT');
    header('Cache-Control: public, max-age=86400');
    readfile($cachePath);
    exit;
}

$result = fetchFbxSafe($resolved);
if ($result['status'] === 404) {
    sendJsonError(404, 'Remote FBX file was not found (HTTP 404).');
}
if ($result['status'] < 200 || $result['status'] >= 300) {
    sendJsonError(502, 'Failed to fetch FBX file (HTTP ' . $result['status'] . ').');
}
if (!isValidFbxBytes($result['body'])) {
    sendJsonError(415, 'The target URL did not return a valid binary or ASCII FBX file.');
}

if (strlen($result['body']) <= MAX_CACHE_BYTES && is_dir($cacheDir) && is_writable($cacheDir)) {
    @file_put_contents($cachePath, $result['body']);
}

header('Content-Type: application/octet-stream');
header('Content-Length: ' . strlen($result['body']));
header('X-Resolved-Url: ' . $result['finalUrl']);
header('X-Cache: MISS');
header('Cache-Control: public, max-age=86400');
echo $result['body'];
