<?php
// Retries booking submissions that could not reach the Apps Script when they arrived.
// Runs from cron every few minutes; drains data/retry_queue.jsonl.
// A lead is only dropped from the queue once Google accepted it.

declare(strict_types=1);

$config = require '/srv/private/config.php';
$queue  = '/srv/sites/matsulskaya/api/data/retry_queue.jsonl';

if (!is_file($queue) || empty($config['sheets_url'])) {
    exit(0);
}

$fp = fopen($queue, 'c+');
if (!$fp || !flock($fp, LOCK_EX)) {
    exit(1);
}

$lines     = explode("\n", trim((string)stream_get_contents($fp)));
$remaining = [];

foreach ($lines as $line) {
    if (trim($line) === '') {
        continue;
    }
    $fields = json_decode($line, true);
    if (!is_array($fields)) {
        continue; // malformed row: drop it rather than retry forever
    }
    $sent = @file_get_contents($config['sheets_url'], false, stream_context_create([
        'http' => [
            'method'  => 'POST',
            'header'  => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => http_build_query($fields),
            'timeout' => 15,
        ],
    ]));
    if ($sent === false) {
        $remaining[] = $line;
    }
}

ftruncate($fp, 0);
rewind($fp);
if ($remaining) {
    fwrite($fp, implode("\n", $remaining) . "\n");
}
flock($fp, LOCK_UN);
fclose($fp);

echo count($remaining) . " still queued\n";
