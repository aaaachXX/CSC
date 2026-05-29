<?php
declare(strict_types=1);

function send_json($data, int $code = 200): void {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function send_error(string $message, int $code = 400, ?string $hint = null): void {
  $body = ['error' => $message];
  if ($hint) $body['hint'] = $hint;
  send_json($body, $code);
}

function read_json_body(): array {
  $raw = file_get_contents('php://input') ?: '';
  if ($raw === '') return [];
  $data = json_decode($raw, true);
  if (!is_array($data)) send_error('Invalid JSON body', 400);
  return $data;
}

function require_fields(array $body, array $fields): void {
  foreach ($fields as $f) {
    if (!isset($body[$f]) || $body[$f] === '') {
      send_error("Missing field: $f", 422);
    }
  }
}

function cors_init(): void {
  $origin = cfg()['app']['cors_origin'] ?? '';
  if ($origin) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
  }
  header('Access-Control-Allow-Methods: GET,POST,PATCH,PUT,DELETE,OPTIONS');
  header('Access-Control-Allow-Headers: Content-Type, Authorization');
  if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
  }
}
