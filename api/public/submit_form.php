<?php
// POST /api/public/submit-form  body: { table: 'registrations'|'team_applications', ...fields, answers? }
declare(strict_types=1);

$b = read_json_body();
$table = $b['table'] ?? $b['_kind'] ?? '';
if (!in_array($table, ['registrations', 'team_applications'], true)) send_error('Invalid table', 422);

require_fields($b, ['full_name', 'email', 'phone']);
if (!filter_var($b['email'], FILTER_VALIDATE_EMAIL)) send_error('Invalid email', 422);

$uid = current_user_id(); // optional

try {
  $id = uuid_v4();
  $sql = "INSERT INTO {$table}
    (id, user_id, full_name, email, phone, college, branch, year, interest, message, answers)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)";
  $st = db()->prepare($sql);
  $st->execute([
    $id,
    $uid,
    substr($b['full_name'], 0, 200),
    $b['email'],
    substr($b['phone'], 0, 40),
    $b['college'] ?? null,
    $b['branch']  ?? null,
    $b['year']    ?? null,
    $b['interest']?? null,
    $b['message'] ?? null,
    json_encode($b['answers'] ?? new stdClass(), JSON_UNESCAPED_UNICODE),
  ]);
  send_json(['ok' => true, 'id' => $id], 201);
} catch (Throwable $e) {
  send_error('DB error: ' . $e->getMessage(), 500);
}
