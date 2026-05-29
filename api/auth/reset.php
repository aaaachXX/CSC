<?php
declare(strict_types=1);

$body = read_json_body();
require_fields($body, ['token', 'password']);

$token = (string)$body['token'];
$pass  = (string)$body['password'];
if (strlen($pass) < 8) send_error('Password must be at least 8 characters', 422);

$st = db()->prepare('SELECT id FROM users WHERE reset_token = ? AND reset_expires > NOW()');
$st->execute([$token]);
$u = $st->fetch();
if (!$u) send_error('Invalid or expired token', 400);

$hash = password_hash($pass, PASSWORD_BCRYPT);
db()->prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?')
    ->execute([$hash, $u['id']]);

send_json(['ok' => true]);
