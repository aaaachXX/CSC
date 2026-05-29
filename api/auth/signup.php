<?php
declare(strict_types=1);

$body = read_json_body();
require_fields($body, ['email', 'password', 'full_name']);

$email = strtolower(trim((string)$body['email']));
$pass  = (string)$body['password'];
$name  = trim((string)$body['full_name']);

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) send_error('Invalid email', 422);
if (strlen($pass) < 8)                          send_error('Password must be at least 8 characters', 422);
if (strlen($name) < 2)                          send_error('Name too short', 422);

$pdo = db();

// uniqueness
$st = $pdo->prepare('SELECT id FROM users WHERE email = ?');
$st->execute([$email]);
if ($st->fetch()) send_error('Email already registered', 409);

$uid    = uuid_v4();
$hash   = password_hash($pass, PASSWORD_BCRYPT);
$verify = bin2hex(random_bytes(24));

$pdo->beginTransaction();
try {
  $pdo->prepare('INSERT INTO users (id, email, password_hash, verify_token, email_verified) VALUES (?,?,?,?,0)')
      ->execute([$uid, $email, $hash, $verify]);

  $pdo->prepare("INSERT INTO user_roles (id, user_id, role, areas) VALUES (?,?, 'user', '[]')")
      ->execute([uuid_v4(), $uid]);

  $pdo->prepare('INSERT INTO student_profiles (id, user_id, email, full_name, phone, college, branch, year, status)
                 VALUES (?,?,?,?,?,?,?,?, "pending")')
      ->execute([
        uuid_v4(), $uid, $email, $name,
        (string)($body['phone']   ?? ''),
        (string)($body['college'] ?? ''),
        (string)($body['branch']  ?? ''),
        (string)($body['year']    ?? ''),
      ]);

  $pdo->commit();
} catch (Throwable $e) {
  $pdo->rollBack();
  send_error('Signup failed: ' . $e->getMessage(), 500);
}

// Issue session immediately (skip email verification gate for now; verification email is optional)
$token = jwt_sign(['sub' => $uid, 'email' => $email]);
set_auth_cookie($token);

send_json([
  'user' => ['id' => $uid, 'email' => $email, 'full_name' => $name],
  'verify_token' => $verify, // returned for now so admin can confirm; remove once email sending is wired
], 201);
