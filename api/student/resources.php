<?php
// GET /api/student/resources -> approved students only; signed URLs for private files
declare(strict_types=1);

$uid = require_auth();

// Must be an approved student (or admin/core)
$isPriv = user_has_role($uid, 'admin') || user_has_role($uid, 'core');
if (!$isPriv) {
  $st = db()->prepare("SELECT status FROM student_profiles WHERE user_id = ?");
  $st->execute([$uid]);
  $row = $st->fetch();
  if (!$row || $row['status'] !== 'approved') send_error('Forbidden: profile not approved', 403);
}

$st = db()->query('SELECT id,title,description,type,category,url,file_path,sort_order,created_at FROM resources WHERE published = 1 ORDER BY sort_order, created_at DESC');
$rows = $st->fetchAll();

$secret = cfg()['jwt']['secret'];
$base   = rtrim(cfg()['app']['site_url'] ?? '', '/');
$exp    = time() + 600;

foreach ($rows as &$r) {
  $p = (string)($r['file_path'] ?? '');
  if ($p !== '') {
    $sig = hash_hmac('sha256', "$p|$exp", $secret);
    $r['signed_url'] = $base . '/api/storage/serve.php?p=' . rawurlencode($p) . '&e=' . $exp . '&s=' . $sig;
  }
}
send_json(['resources' => $rows]);
