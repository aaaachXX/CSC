# Local Development (VSCode)

Run the PHP backend and the Vite frontend side-by-side on your machine so every `/api/*` call works exactly like it will on Hostinger.

## Prerequisites

- **PHP ≥ 8.1** with extensions: `pdo_mysql`, `gd` (or `imagick`), `openssl`, `mbstring`
  - Check: `php -v` and `php -m | grep -E 'pdo_mysql|gd|openssl'`
- **MySQL 5.7+** or **MariaDB 10.2+** (XAMPP, MAMP, Homebrew, or Docker all work)
- **Node 18+** and **npm**
- **Git**

---

## 1. Clone & install frontend

```bash
git clone <your-repo-url> cschrit
cd cschrit
npm install
```

## 2. Create the local database

Open MySQL (CLI, phpMyAdmin, TablePlus, DBeaver — your choice):

```sql
CREATE DATABASE cschrit_local CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'cschrit'@'localhost' IDENTIFIED BY 'localpass';
GRANT ALL PRIVILEGES ON cschrit_local.* TO 'cschrit'@'localhost';
FLUSH PRIVILEGES;
```

## 3. Import the schema

```bash
mysql -u cschrit -p cschrit_local < api/schema.sql
# password: localpass
```

Verify:
```bash
mysql -u cschrit -plocalpass cschrit_local -e "SHOW TABLES;"
```
You should see ~18 tables (`users`, `user_roles`, `student_profiles`, `events`, …).

## 4. Create `api/config.php`

```bash
cp api/config.example.php api/config.php
```

Edit `api/config.php` and set these values for local dev:

```php
return [
  'db' => [
    'host'    => '127.0.0.1',
    'name'    => 'cschrit_local',
    'user'    => 'cschrit',
    'pass'    => 'localpass',
    'charset' => 'utf8mb4',
  ],
  'jwt' => [
    'secret'        => 'PASTE_64_HEX_CHARS_HERE',   // run: openssl rand -hex 64
    'issuer'        => 'cschrit',
    'ttl_seconds'   => 60 * 60 * 24 * 7,
    'cookie_name'   => 'cschrit_auth',
    'cookie_secure' => false,                       // false on http://localhost
    'cookie_domain' => '',
  ],
  'app' => [
    'base_url'    => 'http://localhost:8000',
    'cors_origin' => 'http://localhost:5173',       // Vite dev origin
  ],
  'smtp' => [
    'host' => 'smtp.example.com', 'port' => 587, 'secure' => 'tls',
    'user' => '', 'pass' => '',
    'from' => 'no-reply@localhost', 'from_name' => 'CSCHRIT (dev)',
  ],
  'storage' => [
    'upload_dir' => __DIR__ . '/../uploads',
    'public_url' => '/api/storage/serve.php',
  ],
];
```

Generate a JWT secret:
```bash
openssl rand -hex 64
```

## 5. Ensure `uploads/` is writable

```bash
mkdir -p uploads
chmod 755 uploads
```

## 6. Start the PHP backend (terminal 1)

PHP's built-in server doesn't read `.htaccess`, so route everything through `api/index.php`:

```bash
php -S localhost:8000 -t . api/index.php
```

> The third argument is a **router script** — every request is handed to `api/index.php`, which then dispatches `/api/*` routes and serves real files (uploads, etc.) directly.

Smoke test:
```bash
curl -i http://localhost:8000/api/health
# → HTTP/1.1 200 OK
# → {"ok":true}
```

## 7. Point the frontend at the local API (terminal 2)

Create `.env.local` at the project root (Vite auto-loads it, and it's gitignored):

```bash
echo 'VITE_API_BASE=http://localhost:8000' > .env.local
```

Start Vite:
```bash
npm run dev
```

Open http://localhost:5173.

## 8. Create the first admin

1. Sign up via the UI at `/auth` (or `/student/auth`).
2. Find your user id:
   ```bash
   mysql -u cschrit -plocalpass cschrit_local -e "SELECT id, email FROM users;"
   ```
3. Promote yourself:
   ```sql
   UPDATE user_roles SET role='admin' WHERE user_id='YOUR-UUID-HERE';
   ```
4. Log out, log back in. You now have access to `/admin/*`.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `/api/health` returns HTML | You started Vite but forgot the PHP server, or didn't set `VITE_API_BASE`. |
| `CORS … Access-Control-Allow-Origin` error | `app.cors_origin` in `config.php` must be **exactly** `http://localhost:5173` (no trailing slash). |
| Cookie not stored / `auth/me` returns 401 | `cookie_secure` must be `false` on `http://localhost`. Restart PHP after editing config. |
| `SQLSTATE[HY000] [2002]` | MySQL isn't running, or use `127.0.0.1` instead of `localhost` (forces TCP). |
| `call to undefined function gd_…` / image upload fails | Enable the `gd` extension in `php.ini` and restart. |
| Port 8000 busy | `php -S localhost:8001 …` and update `VITE_API_BASE`. |
| Changes to `config.php` ignored | Stop and restart `php -S` — config is cached per-process. |

---

## Deploying to Hostinger

When local works end-to-end:

1. `npm run build` → upload `dist/*` into `public_html/`.
2. Upload `api/` into `public_html/api/` (keep `.htaccess`).
3. Upload `uploads/` into `public_html/uploads/` (chmod 755).
4. Import `api/schema.sql` via phpMyAdmin.
5. Copy `api/config.example.php` → `api/config.php` on the server with **production** DB creds, a fresh JWT secret, and `cookie_secure: true`, `cors_origin: https://your-domain.com`.
6. Visit `https://your-domain.com/api/health` to confirm.
