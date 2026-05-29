<?php
// Authenticated file upload. Saves under uploads/{bucket}/{user_or_admin}/{uuid}.{ext}
// Returns the relative file_path you store in DB (e.g. resources.file_path).
declare(strict_types=1);

$uid = require_auth();

$bucket = (string)($_POST['bucket'] ?? '');
$allowedBuckets = ['site-images', 'gallery', 'resources', 'certificates'];
if (!in_array($bucket, $allowedBuckets, true)) send_error('Invalid bucket', 422);

// Permissions: site-images/gallery/resources/certificates writes require admin (or core with area).
// (Phase 3+ will refine area-based checks per bucket.)
if (!user_has_role($uid, 'admin') && !can_access_area($uid, $bucket)) {
  send_error('Forbidden', 403);
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
  send_error('No file uploaded or upload error', 422);
}
$f = $_FILES['file'];
if ($f['size'] > 20 * 1024 * 1024) send_error('File too large (max 20MB)', 413);

// Sniff mime
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime  = $finfo->file($f['tmp_name']) ?: 'application/octet-stream';

$allowedByBucket = [
  'site-images' => ['image/jpeg','image/png','image/webp','image/gif','image/svg+xml'],
  'gallery'     => ['image/jpeg','image/png','image/webp','image/gif'],
  'resources'   => ['image/jpeg','image/png','image/webp','application/pdf',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    'application/zip','text/plain'],
  'certificates'=> ['application/pdf','image/jpeg','image/png'],
];
if (!in_array($mime, $allowedByBucket[$bucket], true)) {
  send_error("File type $mime not allowed in $bucket", 415);
}

$ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION)) ?: 'bin';
$ext = preg_replace('/[^a-z0-9]/', '', $ext);
$name = uuid_v4() . '.' . $ext;
$rel  = $bucket . '/' . $uid . '/' . $name;

$root = cfg()['storage']['upload_dir'];
$dir  = $root . '/' . $bucket . '/' . $uid;
if (!is_dir($dir) && !mkdir($dir, 0755, true)) send_error('Cannot create upload dir', 500);

if (!move_uploaded_file($f['tmp_name'], $dir . '/' . $name)) {
  send_error('Failed to save file', 500);
}

send_json([
  'file_path' => $rel,
  'mime'      => $mime,
  'size'      => $f['size'],
], 201);
