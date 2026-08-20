<?php
// Bookings listing for the site owner: /api/psy/admin.php?key=<admin_key>
declare(strict_types=1);

$config = require is_file('/srv/private/config.php')
    ? '/srv/private/config.php'
    : __DIR__ . '/config.php';

if (($_GET['key'] ?? '') === '' || !hash_equals($config['admin_key'], (string)($_GET['key'] ?? ''))) {
    http_response_code(403);
    exit('Forbidden');
}

$file = __DIR__ . '/data/bookings.jsonl';
$rows = [];
if (is_file($file)) {
    foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $row = json_decode($line, true);
        if (is_array($row)) {
            $rows[] = $row;
        }
    }
}
$rows = array_reverse($rows); // newest first
header('Content-Type: text/html; charset=utf-8');
?>
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Заявки — matsulskaya.ru</title>
<style>
  body { font: 15px/1.5 system-ui, sans-serif; margin: 2rem; color: #22302B; }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: .5rem .75rem; border-bottom: 1px solid #ddd; vertical-align: top; }
  th { background: #f0ece5; }
  .muted { color: #888; font-size: .85em; }
</style>
<h1>Заявки с matsulskaya.ru (<?= count($rows) ?>)</h1>
<table>
  <tr><th>Когда</th><th>Имя</th><th>Контакт</th><th>Формат</th><th>Запрос</th><th>Время</th><th>Откуда</th><th class="muted">IP</th></tr>
  <?php foreach ($rows as $r): ?>
  <tr>
    <td><?= htmlspecialchars(date('d.m.Y H:i', strtotime($r['ts'] ?? '')) ?: '') ?></td>
    <td><?= htmlspecialchars($r['name'] ?? '') ?></td>
    <td><?= htmlspecialchars($r['contact'] ?? '') ?></td>
    <td><?= htmlspecialchars($r['service'] ?? '') ?></td>
    <td><?= htmlspecialchars($r['message'] ?? '') ?></td>
    <td><?= htmlspecialchars($r['time'] ?? '') ?></td>
    <td><?= htmlspecialchars($r['referral'] ?? '') ?></td>
    <td class="muted"><?= htmlspecialchars($r['ip'] ?? '') ?></td>
  </tr>
  <?php endforeach; ?>
</table>
