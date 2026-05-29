# CSCHRIT — PHP Backend (Hostinger)

This folder is the **self-contained backend** that replaces Lovable Cloud / Supabase.
Upload it to your Hostinger `public_html/api/` directory.

---

## What's in Phase 1 (this delivery)

- `schema.sql` — MySQL schema for all 17 tables. Import once via phpMyAdmin.
- `index.php` + `.htaccess` — front-controller router for every `/api/*` request.
- `db.php`, `jwt.php`, `helpers.php`, `middleware.php` — shared utilities (PDO, HS256 JWT in httpOnly cookie, role/area checks).
- `auth/` — signup, login, logout, me, forgot-password, reset-password, verify-email.
- `config.example.php` — template for your secrets.

**Not in Phase 1 (coming in later phases):**
- File uploads / signed URLs (Phase 2)
- Public content APIs (Phase 3)
- Student portal APIs (Phase 4)
- Admin APIs (Phase 5)
- Frontend rewiring (Phase 6)
- Data migration (Phase 7)

---

## Hostinger setup — one-time

### 1. Create the database
hPanel → **Databases → MySQL Databases** → "Create New". Note down:
- Database name
- Username
- Password
- Host (usually `localhost`)

### 2. Import the schema
hPanel → **phpMyAdmin** → open the new DB → **Import** tab → upload `api/schema.sql`.

### 3. Upload the `api/` folder
File Manager (or FTP) → put the whole `api/` folder inside `public_html/`.

### 4. Create `api/config.php`
Copy `api/config.example.php` to `api/config.php` and fill in:
- DB credentials from step 1
- A long random `jwt.secret` (run `openssl rand -hex 64` locally)
- Your `app.base_url` and `app.cors_origin` (your domain)
- (Optional now, required Phase 2) SMTP from your Hostinger email account

**Do not commit `config.php`** — it stays on the server only.

### 5. Test it
Visit `https://your-domain.com/api/health` → should return `{"ok":true}`.

### 6. Make yourself admin
After you sign up via the frontend (Phase 6), open phpMyAdmin and run:
```sql
UPDATE user_roles SET role = 'admin' WHERE user_id = 'YOUR-UUID';
```
Find your UUID from the `users` table.

---

## Endpoints (Phase 1)

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/auth/signup` | `{ email, password, full_name, phone?, college?, branch?, year? }` | `{ user }`, sets cookie |
| POST | `/api/auth/login` | `{ email, password }` | `{ user }`, sets cookie |
| POST | `/api/auth/logout` |  | `{ ok: true }` |
| GET  | `/api/auth/me` |  | `{ user, roles }` |
| POST | `/api/auth/forgot` | `{ email }` | `{ ok: true }` |
| POST | `/api/auth/reset` | `{ token, password }` | `{ ok: true }` |
| GET  | `/api/auth/verify?token=...` |  | `{ ok: true }` |
| GET  | `/api/health` |  | `{ ok: true }` |

All responses are JSON. Auth state is held in an **httpOnly, Secure, SameSite=Lax cookie** (`cschrit_auth`).
The frontend must call `fetch(..., { credentials: 'include' })`.

---

## Security notes

- Passwords are bcrypt (`password_hash` / `password_verify`).
- JWT is HS256 with a server-only secret; never exposed to the browser.
- Forgot-password always returns OK (no email enumeration).
- All queries use PDO prepared statements (no SQL injection surface).
- `.htaccess` blocks direct access to include files (`db.php`, `jwt.php`, etc).
- CORS is locked to your exact origin (required because cookies are credentialed).

---

## Ready for Phase 2?

When you've uploaded this, imported the schema, created `config.php`, and `GET /api/health` returns OK — tell me and I'll start Phase 2 (file uploads + signed URLs).
