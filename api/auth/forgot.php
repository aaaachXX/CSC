<?php
declare(strict_types=1);
require __DIR__ . '/../mail.php';

$body = read_json_body();
require_fields($body, ['email']);
$email = strtolower(trim((string)$body['email']));

$st = db()->prepare('SELECT id FROM users WHERE email = ?');
$st->execute([$email]);
$u = $st->fetch();

if ($u) {
  $token = bin2hex(random_bytes(24));
  $exp = (new DateTime('+1 hour'))->format('Y-m-d H:i:s');
  db()->prepare('UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?')
      ->execute([$token, $exp, $u['id']]);

  $base = rtrim(cfg()['app']['base_url'], '/');
  $link = "$base/reset-password?token=" . urlencode($token);
  $html = "<p>Hi,</p><p>Click below to reset your CSCHRIT password (valid 1 hour):</p>"
        . "<p><a href=\"$link\">$link</a></p>"
        . "<p>If you didn't request this, ignore this email.</p>";

  @send_mail($email, 'Reset your CSCHRIT password', $html);
}

// Always respond OK (no enumeration)
send_json(['ok' => true]);
