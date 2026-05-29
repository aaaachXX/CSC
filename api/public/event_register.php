<?php
// POST /api/public/event-register  body: { event_id }
declare(strict_types=1);

$uid = require_auth();
$b = read_json_body();
require_fields($b, ['event_id']);

try {
  $ev = db()->prepare('SELECT id, registration_open, max_participants FROM events WHERE id = ?');
  $ev->execute([$b['event_id']]);
  $event = $ev->fetch();
  if (!$event) send_error('Event not found', 404);
  if (!$event['registration_open']) send_error('Registration closed', 403);

  if ($event['max_participants']) {
    $c = db()->prepare('SELECT COUNT(*) FROM event_registrations WHERE event_id = ?');
    $c->execute([$event['id']]);
    if ((int)$c->fetchColumn() >= (int)$event['max_participants']) send_error('Event full', 403);
  }

  $id = uuid_v4();
  $st = db()->prepare('INSERT INTO event_registrations (id, event_id, user_id) VALUES (?,?,?)');
  try {
    $st->execute([$id, $event['id'], $uid]);
  } catch (PDOException $e) {
    if ($e->getCode() === '23000') send_error('Already registered', 409);
    throw $e;
  }
  send_json(['ok' => true, 'id' => $id], 201);
} catch (Throwable $e) {
  send_error('DB error: ' . $e->getMessage(), 500);
}
