Place this folder at the same level as `public_html/api/` on Hostinger
(so the path becomes `public_html/uploads/`).

It must be writable by PHP (chmod 755 directories, 644 files).
The included `.htaccess` blocks direct access; files are streamed only through
`/api/storage/serve.php` after a signed-URL check.
