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
    // optional Telegram notifications: create a bot via @BotFather, put its
    // token here and the chat id of whoever should receive the pings
    'tg_token'        => '',
    'tg_chat_id'      => '',
];
