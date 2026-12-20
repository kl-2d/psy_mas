<?php
// Booking endpoint for matsulskaya.ru (hosted on web-tseh.ru shared hosting).
// Stores each submission as a JSONL row and sends an email notification.
// Config lives in config.php next to this file (never in git).

declare(strict_types=1);

// config lives outside the webroot on the server; __DIR__ fallback for local runs
$config = require is_file('/srv/private/config.php')
    ? '/srv/private/config.php'
    : __DIR__ . '/config.php';

// CORS: the site lives on a different origin (GitHub Pages behind matsulskaya.ru)
$allowedOrigins = $config['allowed_origins'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
}
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method']);
    exit;
}

// Honeypot: real users never fill the hidden "website" field
if (!empty($_POST['website'])) {
    echo json_encode(['ok' => true]); // pretend success to bots
    exit;
}

$name    = trim((string)($_POST['name'] ?? ''));
$contact = trim((string)($_POST['contact'] ?? ''));
$service = trim((string)($_POST['service'] ?? ''));
$consent = !empty($_POST['consent']);

if ($name === '' || $contact === '' || mb_strlen($name) > 200 || mb_strlen($contact) > 200) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'validation']);
    exit;
}

$entry = [
    'ts'       => date('c'),
    'name'     => $name,
    'contact'  => $contact,
    'service'  => mb_substr($service, 0, 300),
    'message'  => mb_substr(trim((string)($_POST['message'] ?? '')), 0, 1000),
    'time'     => mb_substr(trim((string)($_POST['preferred_time'] ?? '')), 0, 120),
    'referral' => mb_substr(trim((string)($_POST['referral'] ?? '')), 0, 100),
    // auto-collected by script.js: landing page, external referrer host, UTM, booking page
    'source'   => mb_substr(trim((string)($_POST['source'] ?? '')), 0, 300),
    'consent'  => $consent,
    'ip'       => $_SERVER['REMOTE_ADDR'] ?? '',
    'ua'       => mb_substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 300),
];

// Append under an exclusive lock; data/ is denied to the web by .htaccess
$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    mkdir($dataDir, 0755, true);
}
$stored = (bool)file_put_contents(
    $dataDir . '/bookings.jsonl',
    json_encode($entry, JSON_UNESCAPED_UNICODE) . "\n",
    FILE_APPEND | LOCK_EX
);

// Email notification (best effort — the stored row is the source of truth)
$mailed = false;
if (!empty($config['notify_email'])) {
    $body = "Новая заявка с matsulskaya.ru\n\n"
        . "Имя: {$name}\n"
        . "Контакт: {$contact}\n"
        . "Формат: {$service}\n"
        . ($entry['message'] !== '' ? "Запрос: {$entry['message']}\n" : '')
        . ($entry['time'] !== '' ? "Удобное время: {$entry['time']}\n" : '')
        . ($entry['referral'] !== '' ? "Откуда: {$entry['referral']}\n" : '')
        . ($entry['source'] !== '' ? "Источник (авто): {$entry['source']}\n" : '')
        . "Время заявки: " . date('d.m.Y H:i') . "\n";
    $subject = '=?UTF-8?B?' . base64_encode('Заявка с сайта — ' . $name) . '?=';
    $headers = "From: {$config['mail_from']}\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n";
    $mailed = @mail($config['notify_email'], $subject, $body, $headers);
}

// Forward to the Google Apps Script: it appends the row to Настя's sheet and sends
// the Telegram notifications ("синичка"). Done server-side because api.telegram.org
// is unreachable from RU datacenters, while script.google.com is fine.
if (!empty($config['sheets_url'])) {
    $fields = [
        'name'           => $name,
        'contact'        => $contact,
        'service'        => $service,
        'message'        => $entry['message'],
        'preferred_time' => $entry['time'],
        'referral'       => $entry['referral'],
        'source'         => $entry['source'],
        'consent'        => $consent ? 'on' : '',
    ];
    // short timeout: the visitor must never wait on a slow upstream
    $sent = @file_get_contents($config['sheets_url'], false, stream_context_create([
        'http' => [
            'method'  => 'POST',
            'header'  => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => http_build_query($fields),
            'timeout' => 8,
        ],
    ]));
    // queue for retry by cron — a lead must never end up unannounced
    if ($sent === false) {
        file_put_contents(
            $dataDir . '/retry_queue.jsonl',
            json_encode($fields, JSON_UNESCAPED_UNICODE) . "\n",
            FILE_APPEND | LOCK_EX
        );
    }
}

if (!$stored && !$mailed) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'storage']);
    exit;
}

echo json_encode(['ok' => true]);
