<?php
declare(strict_types=1);

$uid = current_user_id();
if (!$uid) send_json(['user' => null]);

$st = db()->prepare('
  SELECT u.id, u.email, u.email_verified,
         sp.full_name, sp.phone, sp.college, sp.branch, sp.year, sp.status
  FROM users u
  LEFT JOIN student_profiles sp ON sp.user_id = u.id
  WHERE u.id = ?');
$st->execute([$uid]);
$user = $st->fetch();
if (!$user) { clear_auth_cookie(); send_json(['user' => null]); }

$rs = db()->prepare('SELECT role, areas FROM user_roles WHERE user_id = ?');
$rs->execute([$uid]);
$roles = [];
foreach ($rs->fetchAll() as $r) {
  $roles[] = ['role' => $r['role'], 'areas' => json_decode($r['areas'] ?? '[]', true) ?: []];
}

send_json(['user' => $user, 'roles' => $roles]);
