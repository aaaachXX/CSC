<?php
// Verify signature, stream file. Independent of router (.htaccess routes /api/* through index.php
// but real files are served directly — this PHP file IS the endpoint).
declare(strict_types=1);

require __DIR__ . '/../db.php';
require __DIR__ . '/../helpers.php';

$path = (string)($_GET['p'] ?? '');
$exp  = (int)($_GET['e'] ?? 0);
$sig  = (string)($_GET['s'] ?? '');

if ($path === '' || $exp === 0 || $sig === '') { http_response_code(400); exit('bad request'); }
if (strpos($path, '..') !== false)             { http_response_code(400); exit('bad path'); }
if (time() > $exp)                              { http_response_code(410); exit('expired'); }

$secret = cfg()['jwt']['secret'];
$expected = hash_hmac('sha256', "$path|$exp", $secret);
if (!hash_equals($expected, $sig))              { http_response_code(403); exit('forbidden'); }

$file = rtrim(cfg()['storage']['upload_dir'], '/') . '/' . $path;
$real = realpath($file);
$root = realpath(cfg()['storage']['upload_dir']);
if (!$real || !$root || strpos($real, $root) !== 0 || !is_file($real)) {
  http_response_code(404); exit('not found');
}

$mime = (new finfo(FILEINFO_MIME_TYPE))->file($real) ?: 'application/octet-stream';
header('Content-Type: ' . $mime);
header('Content-Length: ' . filesize($real));
header('Cache-Control: private, max-age=60');
header('Content-Disposition: inline; filename="' . basename($real) . '"');
readfile($real);
