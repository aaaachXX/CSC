<?php
declare(strict_types=1);

$body = read_json_body();
require_fields($body, ['email', 'password']);

$email = strtolower(trim((string)$body['email']));
$pass  = (string)$body['password'];

$st = db()->prepare('SELECT id, email, password_hash FROM users WHERE email = ?');
$st->execute([$email]);
$u = $st->fetch();

if (!$u || !password_verify($pass, $u['password_hash'])) {
  send_error('Invalid email or password', 401);
}

$token = jwt_sign(['sub' => $u['id'], 'email' => $u['email']]);
set_auth_cookie($token);

send_json(['user' => ['id' => $u['id'], 'email' => $u['email']]]);
