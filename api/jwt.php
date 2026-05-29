<?php
// Minimal HS256 JWT (no dependencies). Good enough for first-party auth cookies.
declare(strict_types=1);

function b64u_encode(string $bin): string {
  return rtrim(strtr(base64_encode($bin), '+/', '-_'), '=');
}
function b64u_decode(string $s): string {
  $pad = strlen($s) % 4;
  if ($pad) $s .= str_repeat('=', 4 - $pad);
  return base64_decode(strtr($s, '-_', '+/')) ?: '';
}

function jwt_sign(array $payload): string {
  $j   = cfg()['jwt'];
  $hdr = ['alg' => 'HS256', 'typ' => 'JWT'];
  $payload['iss'] = $j['issuer'];
  $payload['iat'] = time();
  $payload['exp'] = time() + (int)$j['ttl_seconds'];
  $h = b64u_encode(json_encode($hdr));
  $p = b64u_encode(json_encode($payload));
  $sig = b64u_encode(hash_hmac('sha256', "$h.$p", $j['secret'], true));
  return "$h.$p.$sig";
}

function jwt_verify(string $token): ?array {
  $j = cfg()['jwt'];
  $parts = explode('.', $token);
  if (count($parts) !== 3) return null;
  [$h, $p, $sig] = $parts;
  $expected = b64u_encode(hash_hmac('sha256', "$h.$p", $j['secret'], true));
  if (!hash_equals($expected, $sig)) return null;
  $payload = json_decode(b64u_decode($p), true);
  if (!is_array($payload)) return null;
  if (isset($payload['exp']) && time() >= (int)$payload['exp']) return null;
  return $payload;
}

function set_auth_cookie(string $token): void {
  $j = cfg()['jwt'];
  setcookie($j['cookie_name'], $token, [
    'expires'  => time() + (int)$j['ttl_seconds'],
    'path'     => '/',
    'domain'   => $j['cookie_domain'] ?: '',
    'secure'   => (bool)$j['cookie_secure'],
    'httponly' => true,
    'samesite' => 'Lax',
  ]);
}

function clear_auth_cookie(): void {
  $j = cfg()['jwt'];
  setcookie($j['cookie_name'], '', [
    'expires'  => time() - 3600,
    'path'     => '/',
    'domain'   => $j['cookie_domain'] ?: '',
    'secure'   => (bool)$j['cookie_secure'],
    'httponly' => true,
    'samesite' => 'Lax',
  ]);
}

function current_user_id(): ?string {
  $j = cfg()['jwt'];
  $token = $_COOKIE[$j['cookie_name']] ?? '';
  if ($token === '') {
    // Allow Authorization: Bearer ... as a fallback
    $h = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (stripos($h, 'Bearer ') === 0) $token = substr($h, 7);
  }
  if ($token === '') return null;
  $p = jwt_verify($token);
  return $p['sub'] ?? null;
}
