<?php
// GET /api/student/registrations -> events the current user signed up for
declare(strict_types=1);

$uid = require_auth();
$st = db()->prepare('
  SELECT er.id, er.created_at, e.id AS event_id, e.title, e.description, e.location,
         e.event_date, e.cover_image_url, e.registration_open
  FROM event_registrations er
  JOIN events e ON e.id = er.event_id
  WHERE er.user_id = ?
  ORDER BY er.created_at DESC');
$st->execute([$uid]);
send_json(['registrations' => $st->fetchAll()]);
