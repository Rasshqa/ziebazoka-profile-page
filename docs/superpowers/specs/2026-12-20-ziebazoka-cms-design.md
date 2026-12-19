# Desain Arsitektur: Platform Profil Multi-Periode & Full-CMS Admin ZIEBAZOKA

Tanggal: 2026-12-20
Status: Menunggu Persetujuan

## 1. Tujuan & Latar Belakang (Intent & Why)

Website profil OSIS & MPK SMK Negeri 1 Cianjur (**ZIEBAZOKA**) saat ini bersifat statis berbasis file JSON di repository. Model tersebut sulit dikelola oleh pengurus non-teknis dan belum mendukung pergantian kepengurusan lintas generasi.

Transformasi ini mengubah website menjadi **platform profil organisasi multi-periode yang scalable, ramah orang awam, dan dapat diwariskan lintas generasi** tanpa perlu menyentuh kode lagi:
- **Menghapus blok statistik** (`Pengurus MPK 36 | Komisi MPK 5 | Sekbid OSIS 10`) pada kartu hero di Beranda.
- **Menghapus bulatan kuning/oranye** (`bg-highlight` dot) pada seluruh eyebrow dan badge di seluruh halaman agar tipografi tampil lebih bersih.
- **Aset Logo Resmi Tetap (Fixed)** & **Foto Bersama Hero Per-Periode**: Menampilkan 4 logo tetap (ZIEBAZOKA, SMK Negeri 1 Cianjur, MPK, dan OSIS) di tempat yang relevan, serta menggunakan foto bersama pengurus sebagai gambar Hero Section per periode (periode 2026/2027 menggunakan foto bersama resmi, dan periode berikutnya dapat mengunggah foto bersama angkatannya dari panel admin).
- **Optimisasi Performa**: Caching lintas permintaan (`unstable_cache` + `revalidateTag`), optimasi gambar `next/image` (AVIF/WebP, `sizes`, `priority` hero), query anti N+1, dan minimisasi JavaScript sisi klien.
- **Multi-Periode dengan Dropdown Header**: Pengunjung dapat berpindah antar periode kepengurusan (mis. `2026/2027`, `2027/2028`, dst.) lewat dropdown di header (`?periode=<slug>`), sementara periode *default* diatur dari panel admin.
- **Kustomisasi Total via Panel Admin (`/admin`)**: Seluruh elemen tampilan situs (logo, palet warna, teks hero, judul seksi, CTA, label navigasi, toggle seksi, pesan empty state, kontak, sosmed, footer) serta seluruh konten per-periode (visi-misi, struktur MPK & OSIS 100% dinamis, program kerja, galeri) dapat dikelola langsung dari browser.

## 2. Goals, Non-Goals, dan Anti-Goals

### Goals
1. **Zero-Code Handover**: Generasi ZIEBAZOKA berikutnya dapat membuat periode baru, menyalin kerangka struktur dari periode sebelumnya dalam 1 klik, mengisi pengurus/proker/galeri, dan menetapkan periode aktif sebagai *default* murni dari `/admin`.
2. **100% Customizable UI Copy & Theme (Global)**: Tidak ada teks konten, logo, warna tema, atau informasi kontak yang terkunci permanen di kode.
3. **100% Dynamic Organization Structure (Per-Period)**: Jumlah & nama jabatan BPH, Komisi MPK, relasi Komisi <-> Sekbid, serta Seksi Bidang OSIS dapat ditambah, diubah, diurutkan, atau dihapus per periode.
4. **Security-by-Design**: Mematuhi penuh `docs/rules/security_rules.md` dan `docs/rules/backend_rules.md` (RBAC 2-role `SUPER_ADMIN` & `EDITOR`, bcrypt cost 12, session cookie `HttpOnly`/`Secure`/`SameSite`, rate limiting login, validasi Zod ketat, parameterized ORM Drizzle, validasi MIME & batas ukuran upload).
5. **Migrasi Data 2026/2027 Utuh**: Seluruh data resmi periode 2026/2027 (5 BPH MPK, 5 Komisi A–E total 36 pengurus, 10 Seksi Bidang OSIS, dan `@ziebazoka`) dipindahkan ke Neon PostgreSQL lewat seed script idempoten.

### Non-Goals
- Page builder drag-and-drop bebas (form terstruktur dipilih agar pengurus awam tidak merusak tata letak).
- Status `Draft` / alur persetujuan penerbitan berlapis (periode yang dibuat langsung tersedia di dropdown; pergantian utama dikendalikan lewat tombol **"Jadikan Default"**).
- Fitur Kotak Aspirasi Siswa publik, Blog/Berita MDX, atau Direktori Ekstrakurikuler (tetap untuk fase berikutnya).

### Anti-Goals
- Tidak boleh ada teks/warna/kontak utama yang hanya bisa diganti dengan mengedit kode.
- Tidak boleh menyimpan token sesi mentah di database atau password plain-text.
- Tidak boleh mengizinkan injeksi CSS/HTML dari input warna/teks admin (seluruh warna divalidasi regex hex `#RRGGBB`, tidak ada `dangerouslySetInnerHTML`).

## 3. Pendekatan yang Dipertimbangkan (Approaches)

### Pendekatan A (Dipilih): Next.js 15 Fullstack Monolith + Drizzle ORM (Neon) + Vercel Blob
- Satu repository & satu deployment Vercel.
- Backend 3 lapis (`Route Handler + Zod + RBAC -> Service -> Repository Drizzle -> Neon PostgreSQL`).
- Upload media (logo, foto pengurus, galeri) lewat `/api/admin/upload` ke **Vercel Blob**.
- Panel admin khusus (`/admin/*`) yang dirancang dengan bahasa Indonesia sederhana untuk alur kerja OSIS/MPK, termasuk fitur 1-klik *"Duplikasi Kerangka Periode"*.
- **Alasan dipilih**: Paling ramah orang awam, 100% patuh pada arsitektur 3 lapis dan standar keamanan proyek, serta paling mudah diwariskan (1 repo + 1 ekosistem Vercel/Neon).

### Pendekatan B (Ditolak): Headless CMS Eksternal (mis. Payload CMS v3 / Strapi)
- Menanamkan engine CMS generik.
- **Alasan ditolak**: UI admin generik terlalu teknis bagi pengurus sekolah awam, menyulitkan fitur khusus seperti duplikasi kerangka relasi Komisi–Sekbid, dan menambah beban dependensi besar bagi generasi penerus.

## 4. Arsitektur Data (Neon PostgreSQL + Drizzle ORM)

### 4.1 Pengaturan Global (`site_settings` — single row)
- `id`: integer primary key (`1`)
- `defaultPeriodId`: UUID nullable (FK -> `periods.id`, `ON DELETE SET NULL`)
- `orgName`, `orgFullName`, `schoolName`, `schoolAlias`, `logoUrl`
- `themeColors` (JSONB tervalidasi hex `#RRGGBB`): `primary`, `primaryHover`, `accent`, `accentHover`, `highlight`, `background`, `surface`, `border`, `textPrimary`, `textMuted`, `textOnPrimary`
- `copy` (JSONB tervalidasi Zod — mengontrol seluruh teks tampilan):
  - `nav`: label 6 menu (`home`, `about`, `leadership`, `programs`, `gallery`, `contact`)
  - `hero`: `badgePrefix`, `tagline`, `description`, `primaryCta`, `secondaryCta`
  - `homeSections`: visibility toggles (`showDualBody`, `showCommissions`, `showPrograms`, `showGallery`, `showContactBanner`) + judul, eyebrow, deskripsi, dan label tombol tiap seksi
  - `about`: teks header, visi-misi (termasuk empty state), peran MPK & OSIS (judul + daftar poin), judul bagian sekbid
  - `leadership`: teks header, label tab MPK/OSIS, judul BPH/Komisi/Sekbid, empty state BPH OSIS
  - `programs`: teks header, empty state, judul referensi sekbid
  - `gallery`: teks header, empty state
  - `contact`: teks header, kartu sosmed, sekretariat, jam operasional, surat-menyurat
  - `footer`: `copyrightText`, `creditText`
- `contact` (JSONB): `address`, `city`, `email` (nullable), `operationalHours`, `socials` (`{ platform, handle, url }[]`)
- `updatedAt`: timestamp

### 4.2 Data Per-Periode (Multi-Kepengurusan)
1. **`periods`**: `id` (UUID), `slug` (unique, mis. `2026-2027`), `label` (`2026/2027`), `cabinetName` (opsional), `heroImageUrl` (text nullable — foto bersama pengurus untuk Hero Section periode tersebut), `vision` (text nullable), `missions` (JSONB `string[]`), `sortOrder` (int), `createdAt`, `updatedAt`.
2. **`leadership_officers`** (BPH MPK & BPH OSIS dinamis): `id` (UUID), `periodId` (FK cascade), `body` (`"MPK" | "OSIS"`), `role`, `name`, `photoUrl` (nullable), `sortOrder`.
3. **`osis_sekbids`** (Seksi Bidang OSIS dinamis): `id` (UUID), `periodId` (FK cascade), `number` (int), `code` (`SEKBID 1`), `name`, `coordinatorName` (nullable), `coordinatorPhotoUrl` (nullable), `sortOrder`.
4. **`osis_sekbid_members`**: `id` (UUID), `sekbidId` (FK cascade), `name`, `photoUrl` (nullable), `sortOrder`.
5. **`mpk_commissions`** (Komisi MPK dinamis): `id` (UUID), `periodId` (FK cascade), `code` (`Komisi A`), `name`, `overseesSummary`, `overseesAdditional` (JSONB `string[]`), `coordinatorName`, `coordinatorPhotoUrl` (nullable), `sortOrder`.
6. **`mpk_commission_sekbids`** (relasi M:N): `commissionId` (FK cascade), `sekbidId` (FK cascade), composite primary key.
7. **`mpk_commission_members`**: `id` (UUID), `commissionId` (FK cascade), `name`, `photoUrl` (nullable), `sortOrder`.
8. **`programs`**: `id` (UUID), `periodId` (FK cascade), `title`, `organization` (`"OSIS" | "MPK" | "BERSAMA"`), `unit`, `status` (`"Direncanakan" | "Berlangsung" | "Selesai"`), `schedule` (nullable), `summary`, `sortOrder`.
9. **`gallery_items`**: `id` (UUID), `periodId` (FK cascade), `title`, `category`, `date`, `imageUrl`, `alt`, `caption` (nullable), `sortOrder`.

### 4.3 Autentikasi & RBAC
1. **`admin_users`**: `id` (UUID), `email` (unique), `name`, `passwordHash` (`bcryptjs`, cost 12), `role` (`"SUPER_ADMIN" | "EDITOR"`), `isActive` (boolean), `createdAt`.
2. **`admin_sessions`**: `id` (UUID), `userId` (FK cascade), `tokenHash` (SHA-256 hex), `expiresAt`, `createdAt`.

## 5. Pengalaman Situs Publik (Multi-Periode & Kustomisasi Penuh)

1. **Hero Section & Penghapusan Blok Statistik + Dot Kuning**:
   - Blok statistik 3 kolom (`Pengurus MPK | Komisi MPK | Sekbid OSIS`) dan seluruh bulatan kuning/oranye pada eyebrow/badge dihapus permanen.
   - Hero menampilkan foto bersama pengurus periode aktif (`period.heroImageUrl`, default 2026/2027: `/images/hero-2026-2027.jpg`) menggunakan `next/image` dengan `priority` dan `sizes` responsif, dipadukan dengan deretan 4 logo resmi tetap (`logo-smkn1-cianjur.png`, `logo-ziebazoka.png`, `logo-mpk.png`, `logo-osis.png`).
   - Logo resmi MPK (`logo-mpk.png`) dan OSIS (`logo-osis.png`) juga digunakan pada kartu struktur MPK/OSIS dan halaman Kepengurusan.
2. **Optimisasi Performa Publik**:
   - Pembacaan `site_settings` dan data periode dibungkus `unstable_cache` dengan cache tags (`"site-settings"`, `"periods"`, `"period:<slug>"`) sehingga halaman publik sangat cepat tanpa memukul database di setiap request.
   - Setiap mutasi di `/api/admin/**` memanggil `revalidateTag(...)` dan `revalidatePath("/", "layout")` agar perubahan dari admin langsung aktif secara instan.
2. **Dropdown Periode di Header**:
   - Tampil di `SiteHeader` (desktop & mobile) memuat seluruh periode dari database, dengan penanda `(Aktif)` pada periode default.
   - Memilih periode mengganti URL ke `?periode=<slug>` (atau menghapus query bila kembali ke periode default) dan mempertahankan parameter `?periode=` saat berpindah antar 6 rute (`/`, `/tentang`, `/kepengurusan`, `/program-kerja`, `/galeri`, `/kontak`).
   - Jika parameter `?periode` tidak valid/tidak ditemukan, sistem fallback secara aman ke periode default.
3. **Injeksi Tema Warna Aman**: `RootLayout` membaca `site_settings.themeColors` (sudah tervalidasi hex `#RRGGBB`) dan menerapkannya pada `style` elemen `<html>` sebagai CSS variables (`--color-primary`, dst.), sehingga seluruh warna website berubah seketika begitu disimpan dari panel admin.
4. **Revalidasi Instan**: Setiap operasi `POST`/`PUT`/`PATCH`/`DELETE` di `/api/admin/**` memanggil `revalidatePath("/", "layout")` agar perubahan langsung terlihat di situs publik.

## 6. Pengalaman Panel Admin (`/admin/*`)

Layout admin terpisah dari situs publik (sidebar navigasi bersih + header profil user + tombol *"Lihat Website"* & *"Keluar"*):

- **`/admin/login`**: Form email & password dengan rate limiting (maks 5 percobaan gagal per 15 menit per IP/email).
- **`/admin`**: Ringkasan periode default aktif, jumlah periode tersimpan, serta pintasan cepat ke edit konten periode aktif & tambah periode baru.
- **`/admin/periods`**:
  - Daftar semua periode dengan indikator **Default**.
  - Tombol **"Jadikan Default"** (*SUPER_ADMIN*).
  - Modal **"Buat Periode Baru"** dengan checkbox **"Salin kerangka struktur (Komisi MPK & Seksi Bidang OSIS) dari periode sebelumnya"** — menyalin daftar Komisi, Sekbid, dan relasi pengawasan tanpa nama anggota lama.
  - Hapus periode (*SUPER_ADMIN*, dengan pencegahan menghapus periode terakhir/default aktif tanpa memilih pengganti).
- **`/admin/periods/[id]`**: Editor lengkap 1 periode dalam 5 tab ramah awam:
  1. *Info & Visi-Misi* (label periode, nama kabinet, visi, tambah/hapus/urutkan poin misi).
  2. *Kepengurusan MPK* (CRUD BPH MPK + CRUD Komisi MPK beserta Koordinator, Anggota, upload foto opsional, dan checkbox Sekbid OSIS yang diawasi).
  3. *Kepengurusan OSIS* (CRUD BPH OSIS + CRUD Seksi Bidang OSIS beserta Koordinator, Anggota, dan upload foto opsional).
  4. *Program Kerja* (CRUD program kerja dengan organisasi, unit, status, jadwal, ringkasan).
  5. *Galeri Kegiatan* (upload foto ke Vercel Blob + judul, kategori, tanggal, alt text, caption).
- **`/admin/settings`** (*khusus SUPER_ADMIN*):
  - *Identitas & Logo*: upload logo baru, nama organisasi, nama sekolah.
  - *Tema Warna*: color picker interaktif + pratinjau langsung + tombol *"Kembalikan ke Warna Logo ZIEBAZOKA"*.
  - *Teks & Seksi Website*: form terkelompok per halaman (Navigasi, Hero, Toggle & Teks Beranda, Tentang, Kepengurusan, Proker, Galeri, Kontak, Footer).
  - *Kontak & Sosmed*: alamat, kota, jam operasional, email, CRUD akun media sosial.
- **`/admin/users`** (*khusus SUPER_ADMIN*): Tambah akun pengurus (`SUPER_ADMIN` / `EDITOR`), ubah role, aktif/nonaktifkan akun (untuk estafet generasi), dan reset password.

## 7. Arsitektur Backend 3 Lapis & Keamanan

Mengikuti `docs/rules/backend_rules.md` dan `docs/rules/security_rules.md`:
- **Lapisan 1 — Route Handlers (`src/app/api/admin/**`)**:
  - Memverifikasi sesi cookie (`HttpOnly`, `Secure` di production, `SameSite=Lax`) dan RBAC (`requireAuth`, `requireSuperAdmin`) di sisi server.
  - Validasi payload dengan Zod allowlist eksplisit (mencegah Mass Assignment).
  - Pagination wajib (`limit` maks 100, `offset`) pada endpoint daftar data.
  - Format error standar: `{ "error": { "code": "ERROR_CODE", "message": "Pesan aman" } }`.
- **Lapisan 2 — Services (`src/lib/services/**`)**:
  - Logika bisnis murni (autentikasi, hashing password, duplikasi kerangka periode, validasi aturan bisnis seperti tidak boleh menonaktifkan Super Admin terakhir).
  - 100% tercakup Unit Test Vitest.
- **Lapisan 3 — Repositories (`src/lib/repositories/**`)**:
  - Interaksi database murni menggunakan Drizzle ORM (parameterized queries, anti N+1 dengan query terstruktur/eager loading).
- **Upload Media (`/api/admin/upload`)**:
  - Wajib terautentikasi (`SUPER_ADMIN` atau `EDITOR`).
  - Validasi MIME type (`image/png`, `image/jpeg`, `image/webp`, `image/avif`) + batas ukuran file maks `4 MB`.
  - Menggunakan `@vercel/blob` (`put()`), dan `next.config.ts` memperbarui `images.remotePatterns` & CSP `img-src` untuk `https://*.public.blob.vercel-storage.com`.

## 8. Dependensi Baru yang Akan Dibutuhkan (Menunggu Persetujuan Plan)

- `drizzle-orm`, `@neondatabase/serverless` (akses Neon PostgreSQL serverless)
- `drizzle-kit`, `tsx` (devDependencies untuk migrasi skema & menjalankan seed script)
- `bcryptjs`, `@types/bcryptjs` (hash password cost factor 12)
- `@vercel/blob` (penyimpanan upload logo, foto pengurus, dan galeri)

## 9. Strategi Testing & Verifikasi

- **Unit Tests (Vitest)**: Service layer (validasi hex warna & schema copywriting, logika auth/session/rate limiter, duplikasi kerangka periode, aturan proteksi Super Admin terakhir, validasi file upload).
- **Integration / Security Tests (Vitest)**: Pengujian akses ilegal `401 Unauthorized` (tanpa sesi) dan `403 Forbidden` (`EDITOR` mengakses endpoint khusus `SUPER_ADMIN`), validasi input tidak sah (`400`), serta pencegahan Mass Assignment.
- **E2E Browser Verification**: Uji situs publik (tanpa blok statistik, dropdown ganti periode, perubahan warna/teks langsung terlihat) dan alur panel admin lengkap (`/admin/login` -> edit pengaturan -> buat/duplikasi periode -> jadikan default).
