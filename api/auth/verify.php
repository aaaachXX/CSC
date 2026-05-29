<?php
declare(strict_types=1);

$token = (string)($_GET['token'] ?? '');
if ($token === '') send_error('Missing token', 400);

$st = db()->prepare('SELECT id FROM users WHERE verify_token = ?');
$st->execute([$token]);
$u = $st->fetch();
if (!$u) send_error('Invalid token', 400);

db()->prepare('UPDATE users SET email_verified = 1, verify_token = NULL WHERE id = ?')
    ->execute([$u['id']]);

send_json(['ok' => true]);
