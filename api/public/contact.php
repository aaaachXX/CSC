<?php
// POST /api/public/contact
declare(strict_types=1);

$b = read_json_body();
require_fields($b, ['name', 'email', 'message']);

if (!filter_var($b['email'], FILTER_VALIDATE_EMAIL)) send_error('Invalid email', 422);
if (strlen($b['message']) > 5000) send_error('Message too long', 422);

try {
  $id = uuid_v4();
  $st = db()->prepare('INSERT INTO contact_submissions (id, name, email, message) VALUES (?, ?, ?, ?)');
  $st->execute([$id, substr($b['name'], 0, 200), $b['email'], $b['message']]);
  send_json(['ok' => true, 'id' => $id], 201);
} catch (Throwable $e) {
  send_error('DB error: ' . $e->getMessage(), 500);
}
