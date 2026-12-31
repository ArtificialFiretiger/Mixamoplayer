<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo json_encode([
    'ok' => true,
    'runtime' => 'php',
    'curl' => function_exists('curl_init'),
    'allowUrlFopen' => (bool) ini_get('allow_url_fopen'),
]);
