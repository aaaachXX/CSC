<?php
// Front controller for /api/*
declare(strict_types=1);

require __DIR__ . '/db.php';
require __DIR__ . '/helpers.php';
require __DIR__ . '/jwt.php';
require __DIR__ . '/middleware.php';

cors_init();

// Normalize path: strip /api prefix and querystring
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = preg_replace('#^.*/api#', '', $uri);
$path = '/' . trim($path, '/');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// ---------- ROUTES (Phase 1) ----------
// Auth
if ($path === '/auth/signup'         && $method === 'POST')  { require __DIR__ . '/auth/signup.php'; exit; }
if ($path === '/auth/login'          && $method === 'POST')  { require __DIR__ . '/auth/login.php'; exit; }
if ($path === '/auth/logout'         && $method === 'POST')  { require __DIR__ . '/auth/logout.php'; exit; }
if ($path === '/auth/me'             && $method === 'GET')   { require __DIR__ . '/auth/me.php'; exit; }
if ($path === '/auth/forgot'         && $method === 'POST')  { require __DIR__ . '/auth/forgot.php'; exit; }
if ($path === '/auth/reset'          && $method === 'POST')  { require __DIR__ . '/auth/reset.php'; exit; }
if ($path === '/auth/verify'         && $method === 'GET')   { require __DIR__ . '/auth/verify.php'; exit; }

// Storage (Phase 2)
if ($path === '/storage/upload' && $method === 'POST')   { require __DIR__ . '/storage/upload.php'; exit; }
if ($path === '/storage/sign'   && $method === 'POST')   { require __DIR__ . '/storage/sign.php'; exit; }
if ($path === '/storage/delete' && $method === 'POST')   { require __DIR__ . '/storage/delete.php'; exit; }
// Note: /api/storage/serve.php is a real file — Apache serves it directly (not via this router).

// Public content (Phase 3)
if ($path === '/public/site-content'   && $method === 'GET')  { require __DIR__ . '/public/site_content.php'; exit; }
if ($path === '/public/contact'        && $method === 'POST') { require __DIR__ . '/public/contact.php'; exit; }
if ($path === '/public/submit-form'    && $method === 'POST') { require __DIR__ . '/public/submit_form.php'; exit; }
if ($path === '/public/event-register' && $method === 'POST') { require __DIR__ . '/public/event_register.php'; exit; }
if (preg_match('#^/public/list/([a-z_]+)$#', $path, $m) && $method === 'GET') {
  $_GET['_r'] = $m[1];
  require __DIR__ . '/public/list.php'; exit;
}

// Student portal (Phase 4)
if ($path === '/student/profile'        && in_array($method, ['GET','POST'], true)) { require __DIR__ . '/student/profile.php'; exit; }
if ($path === '/student/registrations'  && $method === 'GET') { require __DIR__ . '/student/registrations.php'; exit; }
if ($path === '/student/certificates'   && $method === 'GET') { require __DIR__ . '/student/certificates.php'; exit; }
if ($path === '/student/resources'      && $method === 'GET') { require __DIR__ . '/student/resources.php'; exit; }

// Admin (Phase 5)
// Users + roles
if ($path === '/admin/users' && $method === 'GET') { require __DIR__ . '/admin/users.php'; exit; }
if (preg_match('#^/admin/users/([^/]+)/(roles|status|password)$#', $path, $m) && $method === 'PATCH') {
  $_GET['_id'] = $m[1]; $_GET['_sub'] = $m[2]; require __DIR__ . '/admin/users.php'; exit;
}
if (preg_match('#^/admin/users/([^/]+)$#', $path, $m) && $method === 'DELETE') {
  $_GET['_id'] = $m[1]; require __DIR__ . '/admin/users.php'; exit;
}

// Inbox (contact / registrations / applications / event_signups)
if (preg_match('#^/admin/inbox/([a-z_]+)(?:/([^/]+))?$#', $path, $m)) {
  $_GET['_k'] = $m[1]; if (!empty($m[2])) $_GET['_id'] = $m[2];
  require __DIR__ . '/admin/inbox.php'; exit;
}

// Certificates
if ($path === '/admin/certificates' && in_array($method, ['GET','POST'], true)) {
  require __DIR__ . '/admin/certificates.php'; exit;
}
if (preg_match('#^/admin/certificates/([^/]+)$#', $path, $m) && $method === 'DELETE') {
  $_GET['_id'] = $m[1]; require __DIR__ . '/admin/certificates.php'; exit;
}

// Generic content CRUD: /admin/{table}[/{id}]
if (preg_match('#^/admin/([a-z_]+)(?:/([^/]+))?$#', $path, $m)) {
  $_GET['_t'] = $m[1]; if (!empty($m[2])) $_GET['_id'] = $m[2];
  require __DIR__ . '/admin/crud.php'; exit;
}





// Healthcheck
if ($path === '/health' && $method === 'GET') {
  try { db()->query('SELECT 1'); send_json(['ok' => true]); }
  catch (Throwable $e) { send_error('DB error: ' . $e->getMessage(), 500); }
}

send_error('Not found: ' . $method . ' ' . $path, 404);
