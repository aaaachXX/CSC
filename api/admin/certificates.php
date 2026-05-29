<?php
// Admin: issue certificates to users
//   GET    /api/admin/certificates                -> list all
//   POST   /api/admin/certificates                -> { user_id, title, description?, file_path }
//   DELETE /api/admin/certificates/{id}

declare(strict_types=1);

$uid = require_auth();
if (!can_access_area($uid, 'certificates')) send_error('Forbidden', 403);

$method = $_SERVER['REQUEST_METHOD'];
$id     = (string)($_GET['_id'] ?? '');
$pdo    = db();

if ($method === 'GET') {
  $rows = $pdo->query('
    SELECT c.*, u.email, sp.full_name
    FROM certificates c
    JOIN users u ON u.id = c.user_id
    LEFT JOIN student_profiles sp ON sp.user_id = c.user_id
    ORDER BY c.issued_at DESC')->fetchAll();
  send_json(['certificates' => $rows]);
}

if ($method === 'POST') {
  $b = read_json_body();
  require_fields($b, ['user_id','title','file_path']);
  $newId = uuid_v4();
  $pdo->prepare('INSERT INTO certificates (id,user_id,title,description,file_path) VALUES (?,?,?,?,?)')
      ->execute([$newId, $b['user_id'], $b['title'], $b['description'] ?? null, $b['file_path']]);
  send_json(['id' => $newId], 201);
}

if ($method === 'DELETE' && $id !== '') {
  $pdo->prepare('DELETE FROM certificates WHERE id = ?')->execute([$id]);
  send_json(['ok' => true]);
}

send_error('Method not allowed', 405);
