<?php
// Admin can delete a file by file_path.
declare(strict_types=1);

require_role('admin');
$body = read_json_body();
require_fields($body, ['file_path']);

$path = ltrim((string)$body['file_path'], '/');
if (strpos($path, '..') !== false) send_error('Invalid path', 400);

$file = rtrim(cfg()['storage']['upload_dir'], '/') . '/' . $path;
$real = realpath($file);
$root = realpath(cfg()['storage']['upload_dir']);
if (!$real || !$root || strpos($real, $root) !== 0) send_error('Not found', 404);

if (!@unlink($real)) send_error('Delete failed', 500);
send_json(['ok' => true]);
