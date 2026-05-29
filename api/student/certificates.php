<?php
// GET /api/student/certificates -> own certificates, with short-lived signed URLs
declare(strict_types=1);

$uid = require_auth();
$st = db()->prepare('SELECT id, title, description, file_path, issued_at FROM certificates WHERE user_id = ? ORDER BY issued_at DESC');
$st->execute([$uid]);
$rows = $st->fetchAll();

$secret = cfg()['jwt']['secret'];
$base   = rtrim(cfg()['app']['site_url'] ?? '', '/');
$exp    = time() + 600; // 10 minutes

foreach ($rows as &$r) {
  $p = (string)$r['file_path'];
  if ($p !== '') {
    $sig = hash_hmac('sha256', "$p|$exp", $secret);
    $r['signed_url'] = $base . '/api/storage/serve.php?p=' . rawurlencode($p) . '&e=' . $exp . '&s=' . $sig;
    $r['signed_expires_at'] = $exp;
  }
}
send_json(['certificates' => $rows]);
