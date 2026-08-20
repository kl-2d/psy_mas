<?php
// Copy to config.php on the server and fill in. config.php is never committed.
return [
    // where the notification lands
    'notify_email'    => 'larionovk2d@gmail.com',
    'mail_from'       => 'booking@web-tseh.ru',
    // origins allowed to POST the form
    'allowed_origins' => [
        'https://matsulskaya.ru',
        'https://www.matsulskaya.ru',
        'http://localhost:8741',
    ],
    // key for admin.php listing; generate long random hex
    'admin_key'       => 'CHANGE_ME',
    // Apps Script web app URL: appends the row to the Google Sheet and sends
    // the Telegram pings (Telegram API itself is blocked from RU datacenters)
    'sheets_url'      => 'https://script.google.com/macros/s/.../exec',
    // direct Telegram from PHP — leave empty unless the host can reach api.telegram.org
    'tg_token'        => '',
    'tg_chat_id'      => '',
];
