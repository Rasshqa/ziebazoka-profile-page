Security-by-Design Rules (Wajib)

Seluruh kode yang dihasilkan AI WAJIB mematuhi mitigasi keamanan berikut. Pelanggaran terhadap aturan ini akan ditolak pada tahap Code Review dan CI/CD.

1. Injection (SQLi, NoSQLi, Command Injection)

Wajib: Gunakan Parameterized Queries atau ORM (Prisma, Drizzle, Eloquent, SQLx).

Larangan: Dilarang keras menggabungkan string input pengguna langsung ke dalam query SQL atau perintah shell (exec, spawn).

2. Broken Access Control (IDOR & Privilege Escalation)

Wajib: Terapkan Role-Based Access Control (RBAC) dan verifikasi kepemilikan data (resource.userId === currentUser.id) di sisi server (backend) pada setiap endpoint.

Jangan pernah mengandalkan penyembunyian tombol di UI sebagai pengaman.

3. XSS (Cross-Site Scripting) & CSRF

XSS: Gunakan auto-escaping bawaan framework. Jika wajib merender HTML mentah, sanitasi menggunakan DOMPurify. Terapkan header Content-Security-Policy (CSP) ketat.

CSRF: Atur cookie sesi dengan atribut HttpOnly, Secure, dan SameSite=Strict (atau Lax).

4. Authentication & Session Management

Hash password wajib menggunakan Argon2id atau bcrypt (minimal cost factor 12).

Terapkan Rate Limiting pada endpoint login, register, dan reset password.

Jika menggunakan JWT, gunakan masa berlaku pendek (misal 15 menit) dengan Refresh Token Rotation.

5. Input Validation & Mass Assignment

Validasi seluruh input (body, query, params) menggunakan Schema Validator (Zod, Valibot, Joi, dll.).

Gunakan allowlist eksplisit saat menyimpan data ke database agar penyerang tidak bisa menyisipkan field terlarang (seperti role: "admin").

6. SSRF, Secrets & Supply Chain

SSRF: Jika backend mengambil data dari URL eksternal, validasi domain dengan allowlist dan blokir akses ke IP privat (127.0.0.1, 169.254.169.254, 10.0.0.0/8).

Secrets: Dilarang keras melakukan hardcode API key, token, atau password di dalam kode. Gunakan .env (masuk .gitignore).

Supply Chain: Verifikasi keaslian setiap package baru sebelum diinstal.