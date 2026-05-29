<?php
// GET /api/student/dashboard -> compact summary for portal landing
declare(strict_types=1);

$uid = require_auth();

$prof = db()->prepare('SELECT * FROM student_profiles WHERE user_id = ?');
$prof->execute([$uid]);
$profile = $prof->fetch() ?: null;

$ann = db()->query('SELECT id,title,body,pinned,created_at FROM announcements WHERE published = 1 ORDER BY pinned DESC, created_at DESC LIMIT 10')->fetchAll();

$ev = db()->prepare('
  SELECT e.id, e.title, e.event_date, e.location, e.cover_image_url
  FROM event_registrations er JOIN events e ON e.id = er.event_id
  WHERE er.user_id = ? ORDER BY e.event_date IS NULL, e.event_date ASC LIMIT 10');
$ev->execute([$uid]);

$cert = db()->prepare('SELECT COUNT(*) FROM certificates WHERE user_id = ?');
$cert->execute([$uid]);

send_json([
  'profile' => $profile,
  'announcements' => $ann,
  'upcoming_events' => $ev->fetchAll(),
  'certificate_count' => (int)$cert->fetchColumn(),
]);
