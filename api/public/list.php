<?php
// Generic public read endpoint: GET /api/public/{resource}
declare(strict_types=1);

$resource = $_GET['_r'] ?? '';

$map = [
  'about_pillars'          => ['table' => 'about_pillars',          'order' => 'sort_order ASC'],
  'administration_members' => ['table' => 'administration_members', 'order' => 'sort_order ASC'],
  'team_members'           => ['table' => 'team_members',           'order' => 'sort_order ASC'],
  'events'                 => ['table' => 'events',                 'order' => 'sort_order ASC, event_date DESC'],
  'faq_items'              => ['table' => 'faq_items',              'order' => 'sort_order ASC'],
  'roadmap_phases'         => ['table' => 'roadmap_phases',         'order' => 'sort_order ASC'],
  'gallery_items'          => ['table' => 'gallery_items',          'order' => 'sort_order ASC'],
  'announcements'          => ['table' => 'announcements',          'order' => 'pinned DESC, created_at DESC', 'where' => 'published = 1'],
  'resources'              => ['table' => 'resources',              'order' => 'sort_order ASC',               'where' => 'published = 1'],
];

if (!isset($map[$resource])) send_error('Unknown resource', 404);

$cfg = $map[$resource];
$sql = "SELECT * FROM {$cfg['table']}";
if (!empty($cfg['where'])) $sql .= " WHERE {$cfg['where']}";
$sql .= " ORDER BY {$cfg['order']}";

try {
  $rows = db()->query($sql)->fetchAll();
  send_json($rows);
} catch (Throwable $e) {
  send_error('DB error: ' . $e->getMessage(), 500);
}
