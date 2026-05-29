<?php
// Admin: users + roles management
//   GET    /api/admin/users                  -> list users + roles + profile summary
//   PATCH  /api/admin/users/{id}/roles       -> body: { roles: [{role, areas:[]}] } (replaces)
//   PATCH  /api/admin/users/{id}/status      -> body: { status: 'approved'|'pending'|'rejected' }
//   DELETE /api/admin/users/{id}             -> remove user (cascades)

declare(strict_types=1);

require_role('admin');

$method = $_SERVER['REQUEST_METHOD'];
$id     = (string)($_GET['_id'] ?? '');
$sub    = (string)($_GET['_sub'] ?? '');
$pdo    = db();

if ($method === 'GET' && $id === '') {
  $rows = $pdo->query('
    SELECT u.id, u.email, u.email_verified, u.created_at,
           sp.full_name, sp.phone, sp.college, sp.branch, sp.year, sp.status
    FROM users u LEFT JOIN student_profiles sp ON sp.user_id = u.id
    ORDER BY u.created_at DESC')->fetchAll();
  $ids = array_column($rows, 'id');
  $rolesByUser = [];
  if ($ids) {
    $in = implode(',', array_fill(0, count($ids), '?'));
    $rs = $pdo->prepare("SELECT user_id, role, areas FROM user_roles WHERE user_id IN ($in)");
    $rs->execute($ids);
    foreach ($rs->fetchAll() as $r) {
      $rolesByUser[$r['user_id']][] = ['role' => $r['role'], 'areas' => json_decode($r['areas'] ?? '[]', true) ?: []];
    }
  }
  foreach ($rows as &$u) $u['roles'] = $rolesByUser[$u['id']] ?? [];
  send_json(['users' => $rows]);
}

if ($method === 'PATCH' && $sub === 'roles') {
  $b = read_json_body();
  $roles = $b['roles'] ?? [];
  if (!is_array($roles)) send_error('roles must be an array', 422);

  $pdo->beginTransaction();
  $pdo->prepare('DELETE FROM user_roles WHERE user_id = ?')->execute([$id]);
  $ins = $pdo->prepare('INSERT INTO user_roles (id, user_id, role, areas) VALUES (?,?,?,?)');
  foreach ($roles as $r) {
    $role  = (string)($r['role'] ?? 'user');
    $areas = json_encode($r['areas'] ?? []);
    $ins->execute([uuid_v4(), $id, $role, $areas]);
  }
  $pdo->commit();
  send_json(['ok' => true]);
}

if ($method === 'PATCH' && $sub === 'status') {
  $b = read_json_body();
  $status = (string)($b['status'] ?? '');
  if (!in_array($status, ['approved','pending','rejected'], true)) send_error('Invalid status', 422);
  $pdo->prepare('UPDATE student_profiles SET status = ? WHERE user_id = ?')->execute([$status, $id]);
  send_json(['ok' => true]);
}

if ($method === 'PATCH' && $sub === 'password') {
  $b = read_json_body();
  $newPass = (string)($b['new_password'] ?? '');
  if (strlen($newPass) < 8) send_error('Password must be at least 8 characters', 422);
  $hash = password_hash($newPass, PASSWORD_BCRYPT);
  $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([$hash, $id]);
  send_json(['ok' => true]);
}

if ($method === 'DELETE' && $id !== '') {
  $pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
  send_json(['ok' => true]);
}

send_error('Not found', 404);
