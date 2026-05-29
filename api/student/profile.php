<?php
// GET  /api/student/profile  -> current student profile
// POST /api/student/profile  -> upsert own profile (status stays unless admin)
declare(strict_types=1);

$uid = require_auth();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  $st = db()->prepare('SELECT * FROM student_profiles WHERE user_id = ?');
  $st->execute([$uid]);
  send_json(['profile' => $st->fetch() ?: null]);
}

if ($method === 'POST') {
  $b = read_json_body();
  $fields = ['full_name','phone','college','branch','year','email'];
  $vals = [];
  foreach ($fields as $f) $vals[$f] = isset($b[$f]) ? (string)$b[$f] : null;

  $st = db()->prepare('SELECT id FROM student_profiles WHERE user_id = ?');
  $st->execute([$uid]);
  $existing = $st->fetch();

  if ($existing) {
    $sql = 'UPDATE student_profiles SET full_name=?, phone=?, college=?, branch=?, year=?, email=? WHERE user_id=?';
    db()->prepare($sql)->execute([
      $vals['full_name'],$vals['phone'],$vals['college'],$vals['branch'],$vals['year'],$vals['email'],$uid
    ]);
  } else {
    $sql = 'INSERT INTO student_profiles (id,user_id,full_name,phone,college,branch,year,email,status) VALUES (?,?,?,?,?,?,?,?,?)';
    db()->prepare($sql)->execute([
      uuid_v4(),$uid,$vals['full_name'],$vals['phone'],$vals['college'],$vals['branch'],$vals['year'],$vals['email'],'pending'
    ]);
  }

  $st = db()->prepare('SELECT * FROM student_profiles WHERE user_id = ?');
  $st->execute([$uid]);
  send_json(['profile' => $st->fetch()]);
}

send_error('Method not allowed', 405);
