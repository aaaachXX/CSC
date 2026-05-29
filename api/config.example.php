<?php
// Copy this file to config.php on the server and fill in real values.
// config.php is gitignored — never commit real credentials.

return [
  // MySQL — get these from Hostinger hPanel > Databases > MySQL Databases
  'db' => [
    'host'     => 'localhost',          // usually 'localhost' on Hostinger
    'name'     => 'uXXXXXX_cschrit',    // your DB name
    'user'     => 'uXXXXXX_cschrit',    // your DB user
    'pass'     => 'CHANGE_ME',          // your DB password
    'charset'  => 'utf8mb4',
  ],

  // JWT — generate a long random string (e.g. `openssl rand -hex 64`)
  'jwt' => [
    'secret'        => 'CHANGE_ME_TO_64_RANDOM_HEX_CHARS',
    'issuer'        => 'cschrit',
    'ttl_seconds'   => 60 * 60 * 24 * 7,     // 7 days
    'cookie_name'   => 'cschrit_auth',
    'cookie_secure' => true,                  // true on HTTPS (Hostinger gives free SSL)
    'cookie_domain' => '',                    // leave '' to match current host
  ],

  // App URLs
  'app' => [
    'base_url'    => 'https://your-domain.com',
    'cors_origin' => 'https://your-domain.com', // exact origin; do NOT use '*' with cookies
  ],

  // SMTP — Hostinger email account (hPanel > Emails > Email Accounts)
  'smtp' => [
    'host'     => 'smtp.hostinger.com',
    'port'     => 465,
    'secure'   => 'ssl',                       // 'ssl' for 465, 'tls' for 587
    'user'     => 'no-reply@your-domain.com',
    'pass'     => 'CHANGE_ME',
    'from'     => 'no-reply@your-domain.com',
    'from_name'=> 'CSCHRIT',
  ],

  // Storage — uploads dir (relative to public_html). Must be writable (chmod 755).
  'storage' => [
    'upload_dir' => __DIR__ . '/../uploads',
    'public_url' => '/api/storage/serve.php',
  ],
];
