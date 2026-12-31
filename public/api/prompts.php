<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

const DATASET_BASE_URL = 'https://huggingface.co/datasets/tanish434/Mixamo-Animations-Characters/resolve/main';
const PROMPTS_SOURCE_URL = 'https://huggingface.co/datasets/tanish434/Mixamo-Animations-Characters/raw/main/animation_prompts.json';
const CACHE_TTL_SECONDS = 3600;

function formatAnimationTitle(string $filename, string $prompt = ''): string {
    $trimmed = trim($prompt);
    if ($trimmed !== '' && strlen($trimmed) <= 64) {
        return $trimmed;
    }
    $clean = preg_replace('/\.fbx$/i', '', $filename) ?? $filename;
    $clean = str_replace(['_', '-'], ' ', $clean);
    $clean = trim(preg_replace('/\s+/', ' ', $clean) ?? $clean);
    $clean = preg_replace('/\s+\d+$/', '', $clean) ?? $clean;
    if ($clean === '') {
        return 'Untitled Animation';
    }
    return ucwords(strtolower($clean));
}

function classifyAnimation(string $filename, string $prompt, string $description): string {
    $text = strtolower("$filename $prompt $description");
    if (preg_match('/\b(dance|dancing|salsa|hip hop|breakdance|rumba|samba|jazz|ballet|macarena|twerk|twist|boogie|shuffle|belly|capoeira|groove|bboy|flair)\b/', $text)) {
        return 'Dance';
    }
    if (preg_match('/\b(sit|sitting|seated|chair|bench|couch|sofa|kneel|kneeling|crouch|crouching|table|desk)\b/', $text)) {
        return 'Seated';
    }
    if (preg_match('/\b(punch|kick|fight|fighting|boxing|sword|slash|stab|block|dodge|martial|karate|mma|strike|attack|combo|shoot|shooting|gun|rifle|pistol|aim|grenade|reload|melee|uppercut|jab|hook|parry|throw|hit|react|knock|death|die|dying|hurt|injured)\b/', $text)) {
        return 'Combat';
    }
    if (preg_match('/\b(walk|walking|run|running|jog|sprint|strafe|turn|jump|jumping|climb|climbing|crawl|swim|swimming|sneak|crouch walk|step|leap|vault|slide|roll|dash|hop|skip|limp|march|patrol|backpedal)\b/', $text)) {
        return 'Locomotion';
    }
    if (preg_match('/\b(golf|soccer|football|baseball|basketball|tennis|hockey|swim|dive|skate|surf|throw|catch|dribble|batter|pitch|kick ball|goalie|header|shoot ball|deadlift|squat|pushup|situp|burpee|kettlebell|lift|dumbbell|workout|exercise|stretch|yoga|plank)\b/', $text)) {
        return 'Sports';
    }
    if (preg_match('/\b(wave|point|clap|cheer|angry|sad|happy|laugh|cry|nod|shake|shrug|salute|bow|thank|beckon|taunt|yell|argue|talk|talking|gesture|hand|thumbs|kiss|hug|agree|disagree|acknowledge|dismiss|stop|look|search|think|scratch|sigh|yawn|sneeze|cough|drink|eat|phone|call)\b/', $text)) {
        return 'Gestures';
    }
    if (preg_match('/\b(idle|standing|breathing|wait|waiting|rest|pose|stance)\b/', $text)) {
        return 'Idle';
    }
    return 'Gestures';
}

function fetchUrlContent(string $url, int $timeout = 25): array {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 5,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_USERAGENT => 'MotionLab-MixamoPlayer/1.0',
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
        ]);
        $body = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);
        if ($body === false || $err !== '') {
            return ['ok' => false, 'status' => $status, 'body' => '', 'error' => $err ?: 'cURL request failed'];
        }
        return ['ok' => $status >= 200 && $status < 300, 'status' => $status, 'body' => (string) $body, 'error' => ''];
    }

    if (ini_get('allow_url_fopen')) {
        $ctx = stream_context_create([
            'http' => [
                'method' => 'GET',
                'timeout' => $timeout,
                'follow_location' => 1,
                'max_redirects' => 5,
                'header' => "User-Agent: MotionLab-MixamoPlayer/1.0\r\nAccept: application/json\r\n",
            ],
        ]);
        $body = @file_get_contents($url, false, $ctx);
        if ($body === false) {
            return ['ok' => false, 'status' => 502, 'body' => '', 'error' => 'Remote fetch failed'];
        }
        return ['ok' => true, 'status' => 200, 'body' => (string) $body, 'error' => ''];
    }

    return ['ok' => false, 'status' => 500, 'body' => '', 'error' => 'PHP requires cURL or allow_url_fopen enabled.'];
}

$cacheFile = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'motionlab_prompts_cache_v1.json';

if (is_file($cacheFile) && (time() - filemtime($cacheFile)) < CACHE_TTL_SECONDS) {
    header('Cache-Control: public, max-age=1800');
    header('X-Cache: HIT');
    readfile($cacheFile);
    exit;
}

$res = fetchUrlContent(PROMPTS_SOURCE_URL);
if (!$res['ok']) {
    if (is_file($cacheFile)) {
        header('X-Cache: STALE');
        readfile($cacheFile);
        exit;
    }
    http_response_code(502);
    echo json_encode(['error' => 'Failed to fetch animation prompts catalog: ' . ($res['error'] ?: 'HTTP ' . $res['status'])]);
    exit;
}

$raw = json_decode($res['body'], true);
if (!is_array($raw)) {
    http_response_code(502);
    echo json_encode(['error' => 'Upstream prompts catalog returned invalid JSON.']);
    exit;
}

$entries = [];
foreach ($raw as $filename => $meta) {
    if (!is_string($filename) || !preg_match('/\.fbx$/i', $filename)) {
        continue;
    }
    $prompt = isset($meta['prompt']) && is_string($meta['prompt']) ? trim($meta['prompt']) : '';
    $description = isset($meta['description']) && is_string($meta['description']) ? trim($meta['description']) : '';
    $motionId = isset($meta['motion_id']) && is_string($meta['motion_id']) ? $meta['motion_id'] : '';
    $encoded = rawurlencode($filename);
    $entries[] = [
        'filename' => $filename,
        'title' => formatAnimationTitle($filename, $prompt),
        'prompt' => $prompt !== '' ? $prompt : formatAnimationTitle($filename),
        'description' => $description,
        'motionId' => $motionId,
        'category' => classifyAnimation($filename, $prompt, $description),
        'motionUrl' => DATASET_BASE_URL . '/animation_motion/' . $encoded,
        'ybotUrl' => DATASET_BASE_URL . '/animation_motion_ybot/' . $encoded,
    ];
}

usort($entries, static function (array $a, array $b): int {
    return strcmp($a['filename'], $b['filename']);
});

$payload = json_encode([
    'sourceUrl' => PROMPTS_SOURCE_URL,
    'count' => count($entries),
    'entries' => $entries,
]);

if ($payload === false) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to encode catalog response.']);
    exit;
}

@file_put_contents($cacheFile, $payload);
header('Cache-Control: public, max-age=1800');
header('X-Cache: MISS');
echo $payload;
