<?php
// Produce a short-lived signed URL for a private file.
// Body: { "file_path": "bucket/uid/uuid.ext", "ttl"?: 300 }
declare(strict_types=1);

$uid = require_auth();
$body = read_json_body();
require_fields($body, ['file_path']);

$path = ltrim((string)$body['file_path'], '/');
if (strpos($path, '..') !== false) send_error('Invalid path', 400);

$parts = explode('/', $path, 3);
if (count($parts) < 3) send_error('Invalid path', 400);
[$bucket, $ownerId] = $parts;

// Authorization:
//  - certificates: owner OR admin
//  - resources:    any approved student OR admin/core
//  - site-images / gallery: public (still sign so links can expire)
if ($bucket === 'certificates') {
  if ($ownerId !== $uid && !user_has_role($uid, 'admin')) send_error('Forbidden', 403);
} elseif ($bucket === 'resources') {
  $isAdminCore = user_has_role($uid, 'admin') || can_access_area($uid, 'resources');
  if (!$isAdminCore) {
    $st = db()->prepare("SELECT 1 FROM student_profiles WHERE user_id = ? AND status = 'approved'");
    $st->execute([$uid]);
    if (!$st->fetchColumn()) send_error('Forbidden', 403);
  }
} elseif (!in_array($bucket, ['site-images','gallery'], true)) {
  send_error('Unknown bucket', 400);
}

$ttl = max(30, min((int)($body['ttl'] ?? 300), 3600));
$exp = time() + $ttl;

$secret = cfg()['jwt']['secret'];
$sig = hash_hmac('sha256', "$path|$exp", $secret);

$base = cfg()['storage']['public_url']; // e.g. /api/storage/serve.php
$url  = $base . '?p=' . urlencode($path) . '&e=' . $exp . '&s=' . $sig;

send_json(['url' => $url, 'expires_at' => $exp]);
