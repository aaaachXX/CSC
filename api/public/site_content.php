<?php
// GET /api/public/site-content?key=hero_section  -> { key, value }
// GET /api/public/site-content                    -> [{key,value}, ...]
declare(strict_types=1);

$key = $_GET['key'] ?? '';
try {
  if ($key !== '') {
    $st = db()->prepare('SELECT `key`, `value` FROM site_content WHERE `key` = ?');
    $st->execute([$key]);
    $row = $st->fetch();
    if (!$row) send_json(['key' => $key, 'value' => null]);
    $row['value'] = json_decode($row['value'], true);
    send_json($row);
  }
  $rows = db()->query('SELECT `key`, `value` FROM site_content')->fetchAll();
  foreach ($rows as &$r) $r['value'] = json_decode($r['value'], true);
  send_json($rows);
} catch (Throwable $e) {
  send_error('DB error: ' . $e->getMessage(), 500);
}
