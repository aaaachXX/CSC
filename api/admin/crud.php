<?php
// Generic admin CRUD for whitelisted content tables.
// Routes:
//   GET    /api/admin/{table}             -> list (all rows, ordered)
//   POST   /api/admin/{table}             -> insert
//   PATCH  /api/admin/{table}/{id}        -> update
//   DELETE /api/admin/{table}/{id}        -> delete
//
// Access: admin OR core with matching area.

declare(strict_types=1);

// table => [area, allowed_columns, order_by]
function admin_tables(): array {
  return [
    'about_pillars'          => ['about',          ['icon','title','description','sort_order'],                                    'sort_order ASC'],
    'administration_members' => ['administration', ['name','post','category','message','photo_url','sort_order'],                  'sort_order ASC'],
    'team_members'           => ['team',           ['name','role','photo_url','linkedin_url','sort_order'],                        'sort_order ASC'],
    'events'                 => ['events',         ['title','description','location','event_date','cover_image_url','max_participants','registration_open','sort_order'], 'sort_order ASC, created_at DESC'],
    'faq_items'              => ['faq',            ['question','answer','sort_order'],                                              'sort_order ASC'],
    'roadmap_phases'         => ['roadmap',        ['phase_number','title','time_label','progress','sort_order'],                   'sort_order ASC'],
    'gallery_items'          => ['gallery',        ['image_url','title','category','sort_order'],                                   'sort_order ASC'],
    'announcements'          => ['announcements',  ['title','body','pinned','published'],                                           'pinned DESC, created_at DESC'],
    'resources'              => ['resources',      ['title','description','type','category','url','file_path','published','sort_order'], 'sort_order ASC, created_at DESC'],
    'site_content'           => ['settings',       ['value'],                                                                       '`key` ASC'],
  ];
}

function admin_table_or_404(string $t): array {
  $tables = admin_tables();
  if (!isset($tables[$t])) send_error('Unknown resource: ' . $t, 404);
  return $tables[$t];
}

$uid    = require_auth();
$table  = (string)($_GET['_t'] ?? '');
$id     = (string)($_GET['_id'] ?? '');
$method = $_SERVER['REQUEST_METHOD'];

[$area, $cols, $order] = admin_table_or_404($table);
if (!can_access_area($uid, $area)) send_error('Forbidden', 403);

$pdo = db();

if ($method === 'GET') {
  $rows = $pdo->query("SELECT * FROM `$table` ORDER BY $order")->fetchAll();
  // Decode JSON columns for site_content
  if ($table === 'site_content') {
    foreach ($rows as &$r) $r['value'] = json_decode($r['value'] ?? 'null', true);
  }
  send_json(['rows' => $rows]);
}

if ($method === 'POST') {
  $b = read_json_body();

  // site_content uses `key` as the PK (upsert)
  if ($table === 'site_content') {
    require_fields($b, ['key']);
    $key = (string)$b['key'];
    $val = json_encode($b['value'] ?? null);
    $pdo->prepare("INSERT INTO site_content (`key`, `value`) VALUES (?, ?)
                   ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)")->execute([$key, $val]);
    send_json(['ok' => true, 'key' => $key]);
  }

  $fields = []; $vals = []; $place = [];
  foreach ($cols as $c) {
    if (array_key_exists($c, $b)) {
      $fields[] = "`$c`";
      $vals[]   = is_array($b[$c]) ? json_encode($b[$c]) : $b[$c];
      $place[]  = '?';
    }
  }
  if (!$fields) send_error('No fields to insert', 422);

  $newId = uuid_v4();
  $sql = "INSERT INTO `$table` (id, " . implode(',', $fields) . ") VALUES (?, " . implode(',', $place) . ")";
  $pdo->prepare($sql)->execute(array_merge([$newId], $vals));

  $st = $pdo->prepare("SELECT * FROM `$table` WHERE id = ?");
  $st->execute([$newId]);
  send_json(['row' => $st->fetch()], 201);
}

if ($method === 'PATCH') {
  if ($id === '') send_error('Missing id', 422);
  $b = read_json_body();

  if ($table === 'site_content') {
    // PATCH /api/admin/site_content/{key}
    $val = json_encode($b['value'] ?? null);
    $pdo->prepare("UPDATE site_content SET `value` = ? WHERE `key` = ?")->execute([$val, $id]);
    send_json(['ok' => true]);
  }

  $sets = []; $vals = [];
  foreach ($cols as $c) {
    if (array_key_exists($c, $b)) {
      $sets[] = "`$c` = ?";
      $vals[] = is_array($b[$c]) ? json_encode($b[$c]) : $b[$c];
    }
  }
  if (!$sets) send_error('No fields to update', 422);
  $vals[] = $id;
  $pdo->prepare("UPDATE `$table` SET " . implode(',', $sets) . " WHERE id = ?")->execute($vals);

  $st = $pdo->prepare("SELECT * FROM `$table` WHERE id = ?");
  $st->execute([$id]);
  send_json(['row' => $st->fetch()]);
}

if ($method === 'DELETE') {
  if ($id === '') send_error('Missing id', 422);
  $key = ($table === 'site_content') ? '`key`' : 'id';
  $pdo->prepare("DELETE FROM `$table` WHERE $key = ?")->execute([$id]);
  send_json(['ok' => true]);
}

send_error('Method not allowed', 405);
