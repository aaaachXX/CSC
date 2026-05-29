<?php
// Admin: submissions inbox (contact, registrations, team_applications, event_registrations)
//   GET   /api/admin/inbox/{kind}
//   PATCH /api/admin/inbox/{kind}/{id}   body: { is_read: true|false }
//   DELETE /api/admin/inbox/{kind}/{id}

declare(strict_types=1);

$kinds = [
  'contact'        => ['contact_submissions', 'contacts'],
  'registrations'  => ['registrations',       'registrations'],
  'applications'   => ['team_applications',   'team'],
  'event_signups'  => ['event_registrations', 'events'],
];

$kind = (string)($_GET['_k'] ?? '');
if (!isset($kinds[$kind])) send_error('Unknown inbox: ' . $kind, 404);
[$table, $area] = $kinds[$kind];

$uid = require_auth();
if (!can_access_area($uid, $area)) send_error('Forbidden', 403);

$id     = (string)($_GET['_id'] ?? '');
$method = $_SERVER['REQUEST_METHOD'];
$pdo    = db();

if ($method === 'GET') {
  if ($kind === 'event_signups') {
    $rows = $pdo->query('
      SELECT er.id, er.created_at, e.title AS event_title,
             u.email, sp.full_name, sp.phone
      FROM event_registrations er
      JOIN events e ON e.id = er.event_id
      JOIN users  u ON u.id = er.user_id
      LEFT JOIN student_profiles sp ON sp.user_id = u.id
      ORDER BY er.created_at DESC')->fetchAll();
  } else {
    $rows = $pdo->query("SELECT * FROM `$table` ORDER BY created_at DESC")->fetchAll();
    if ($table !== 'contact_submissions') {
      foreach ($rows as &$r) if (isset($r['answers'])) $r['answers'] = json_decode($r['answers'] ?? 'null', true);
    }
  }
  send_json(['rows' => $rows]);
}

if ($method === 'PATCH' && $id !== '' && $kind !== 'event_signups') {
  $b = read_json_body();
  $val = !empty($b['is_read']) ? 1 : 0;
  $pdo->prepare("UPDATE `$table` SET is_read = ? WHERE id = ?")->execute([$val, $id]);
  send_json(['ok' => true]);
}

if ($method === 'DELETE' && $id !== '') {
  $pdo->prepare("DELETE FROM `$table` WHERE id = ?")->execute([$id]);
  send_json(['ok' => true]);
}

send_error('Method not allowed', 405);
