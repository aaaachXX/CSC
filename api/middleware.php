<?php
declare(strict_types=1);

function require_auth(): string {
  $uid = current_user_id();
  if (!$uid) send_error('Not authenticated', 401);
  return $uid;
}

function user_has_role(string $userId, string $role): bool {
  $st = db()->prepare('SELECT 1 FROM user_roles WHERE user_id = ? AND role = ? LIMIT 1');
  $st->execute([$userId, $role]);
  return (bool)$st->fetchColumn();
}

function require_role(string $role): string {
  $uid = require_auth();
  if (!user_has_role($uid, $role)) send_error('Forbidden', 403);
  return $uid;
}

function can_access_area(string $userId, string $area): bool {
  if (user_has_role($userId, 'admin')) return true;
  $st = db()->prepare("SELECT areas FROM user_roles WHERE user_id = ? AND role = 'core'");
  $st->execute([$userId]);
  $row = $st->fetch();
  if (!$row) return false;
  $areas = json_decode($row['areas'] ?? '[]', true) ?: [];
  return in_array($area, $areas, true) || in_array('all', $areas, true);
}

function require_area(string $area): string {
  $uid = require_auth();
  if (!can_access_area($uid, $area)) send_error('Forbidden', 403);
  return $uid;
}
