# ZIEBAZOKA Multi-Periode & Full-CMS Admin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengubah website profil statis ZIEBAZOKA menjadi platform profil multi-periode yang scalable, cepat, ramah orang awam, dan 100% dapat dikustomisasi melalui panel admin (`/admin`), sambil menghapus blok statistik & bulatan kuning, memasang 4 logo resmi tetap, dan menampilkan foto bersama pengurus sebagai hero section per periode.

**Architecture:** Next.js 15 Fullstack Monolith dengan Drizzle ORM ke Neon PostgreSQL dan upload media ke Vercel Blob. Backend mematuhi pemisahan 3 lapis (`Route Handler + Zod + RBAC -> Service -> Repository`), halaman publik menggunakan `unstable_cache` + `revalidateTag` untuk performa tinggi dan dropdown `?periode=<slug>`, serta fallback aman ke data JSON 2026/2027 jika `DATABASE_URL` belum dikonfigurasi.

**Tech Stack:** Next.js 15 (App Router), TypeScript strict, Tailwind CSS v4, Zod, Drizzle ORM, `@neondatabase/serverless`, `@vercel/blob`, `bcryptjs`, Lucide React, Vitest.

**Spec:** [docs/superpowers/specs/2026-12-20-ziebazoka-cms-design.md](file:///home/rasshqa/projects/ziebazoka-profile/ziebazoka-profile-page/docs/superpowers/specs/2026-12-20-ziebazoka-cms-design.md)

## Global Constraints

- Mematuhi `docs/rules/security_rules.md`: parameterized Drizzle ORM, RBAC server-side (`SUPER_ADMIN` & `EDITOR`), bcrypt cost 12, session cookie `HttpOnly`/`Secure`/`SameSite=Lax`, SHA-256 token hash di DB, rate limit login (5 gagal / 15 menit), validasi Zod allowlist, validasi URL `https://`, validasi hex warna `#RRGGBB`, tanpa `dangerouslySetInnerHTML`.
- Mematuhi `docs/rules/backend_rules.md`: 3 lapis (Handler -> Service -> Repository), anti N+1, pagination wajib (`limit` max 100), batas upload 4 MB & allowlist MIME (`image/png`, `image/jpeg`, `image/webp`, `image/avif`), format error `{ error: { code, message } }`.
- Mematuhi `docs/rules/frontend_engineering_rules.md`: 4 state UI (Loading, Empty, Error, Success), semantic HTML, `next/image` (AVIF/WebP, `alt`, `sizes`), tanpa `console.log` di produksi.
- Hapus permanen blok statistik 3 kolom di Hero dan seluruh bulatan kuning/oranye (`bg-highlight` dot) pada eyebrow/badge.
- 4 logo tetap (fixed): `/images/logo-ziebazoka.png`, `/images/logo-smkn1-cianjur.png`, `/images/logo-mpk.png`, `/images/logo-osis.png`. Foto bersama periode 2026/2027: `/images/hero-2026-2027.jpg`.

## Review Focus

1. **Query `?periode=` tidak valid atau periode dihapus**: Fallback otomatis ke periode default tanpa crash 500 (diuji di Task 4).
2. **Menghapus atau menonaktifkan `SUPER_ADMIN` terakhir**: Ditolak dengan `400 LAST_SUPER_ADMIN` agar panel admin tidak terkunci permanen (diuji di Task 5).
3. **Menghapus periode yang sedang menjadi default atau satu-satunya periode**: Ditolak dengan `400 CANNOT_DELETE_DEFAULT_PERIOD` sebelum admin memilih pengganti (diuji di Task 5).
4. **`EDITOR` mencoba mengakses endpoint khusus `SUPER_ADMIN` (`/api/admin/settings`, `/api/admin/users`, set default/delete period)**: Ditolak dengan `403 FORBIDDEN` di server, bukan hanya disembunyikan di UI (diuji di Task 3 & Task 5).
5. **Injeksi CSS melalui input warna tema atau XSS via URL media sosial / upload file non-gambar**: Ditolak oleh validasi Zod `#RRGGBB`, validasi protokol `https://`, dan pengecekan MIME/ukuran 4 MB (diuji di Task 2 & Task 5).

---

### Task 1: Aset Resmi Baru, Dependensi, dan Konfigurasi Infrastruktur

**Files:**
- Create: `public/images/logo-mpk.png`, `public/images/logo-osis.png`, `public/images/logo-smkn1-cianjur.png`, `public/images/hero-2026-2027.jpg`
- Create: `.env.example`, `drizzle.config.ts`
- Modify: `package.json`, `next.config.ts`

**Interfaces:**
- Produces: Aset gambar resmi di `public/images/*`, konfigurasi Drizzle Kit, CSP & `images.remotePatterns` untuk Vercel Blob, serta scripts `db:push` dan `db:seed`.

- [ ] **Step 1: Salin 4 aset gambar yang diunggah user ke `public/images/`**
  - `media_1797704902056_0a19a1fa.png` -> `public/images/logo-mpk.png`
  - `media_1797704902064_e4257dd3.png` -> `public/images/logo-osis.png`
  - `media_1797704902083_1bf1c300.png` -> `public/images/logo-smkn1-cianjur.png`
  - `media_1797705245096_bf6f553e.jpg` -> `public/images/hero-2026-2027.jpg`
- [ ] **Step 2: Instal dependensi yang disetujui & tambahkan script `db:push` dan `db:seed` di `package.json`**
  - Dependencies: `drizzle-orm`, `@neondatabase/serverless`, `bcryptjs`, `@vercel/blob`
  - DevDependencies: `drizzle-kit`, `tsx`, `@types/bcryptjs`
- [ ] **Step 3: Perbarui `next.config.ts`, buat `drizzle.config.ts` dan `.env.example`**
  - `next.config.ts`: izinkan `https://*.public.blob.vercel-storage.com` di `images.remotePatterns` dan CSP `img-src`.
  - `.env.example`: `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME`.
- [ ] **Step 4: Verifikasi**
  - Run: `npm run typecheck` -> Expected: exit code 0.

---

### Task 2: Skema Database Drizzle, Skema Validasi Zod CMS, Default Copy/Theme & Seed Script

**Files:**
- Create: `src/db/schema.ts`, `src/db/index.ts`, `src/lib/schemas/cms.ts`, `src/lib/defaults/site-defaults.ts`, `src/db/seed.ts`
- Test: `src/lib/schemas/cms.test.ts`

**Interfaces:**
- Produces:
  - `src/db/schema.ts`: tabel `siteSettings`, `periods`, `leadershipOfficers`, `osisSekbids`, `osisSekbidMembers`, `mpkCommissions`, `mpkCommissionSekbids`, `mpkCommissionMembers`, `programs`, `galleryItems`, `adminUsers`, `adminSessions`.
  - `src/db/index.ts`: `getDb()` (melempar error terkontrol jika `DATABASE_URL` kosong) dan `isDatabaseConfigured(): boolean`.
  - `src/lib/schemas/cms.ts`: `hexColorSchema`, `themeColorsSchema`, `siteCopySchema`, `siteSettingsUpdateSchema`, `periodCreateSchema`, `periodUpdateSchema`, `officerInputSchema`, `commissionInputSchema`, `sekbidInputSchema`, `programInputSchema`, `galleryInputSchema`, `adminUserCreateSchema`.
  - `src/lib/defaults/site-defaults.ts`: `DEFAULT_THEME_COLORS`, `DEFAULT_SITE_COPY`, `DEFAULT_SITE_SETTINGS`.

- [ ] **Step 1: Tulis unit test `src/lib/schemas/cms.test.ts`**
  - Menguji validasi `DEFAULT_THEME_COLORS` & `DEFAULT_SITE_COPY` lolos.
  - Menguji penolakan CSS injection pada `hexColorSchema` (mis. `#000; background:url(...)`, `red`).
  - Menguji penolakan protokol tidak aman pada `socials[].url` (`javascript:`, `http://`).
  - Menguji validasi `periodCreateSchema` (format slug `^[a-z0-9-]+$`).
- [ ] **Step 2: Jalankan test untuk memastikan gagal sebelum implementasi**
  - Run: `npx vitest run src/lib/schemas/cms.test.ts` -> Expected: FAIL.
- [ ] **Step 3: Implementasi `src/lib/schemas/cms.ts`, `src/lib/defaults/site-defaults.ts`, `src/db/schema.ts`, `src/db/index.ts`, dan `src/db/seed.ts`**
  - `seed.ts` idempoten: memasukkan `site_settings` default, periode `2026-2027` (`heroImageUrl: "/images/hero-2026-2027.jpg"`), seluruh 5 BPH MPK, 5 Komisi A–E + 31 koordinator/anggota + relasi Sekbid, 10 Seksi Bidang OSIS dari JSON resmi, menetapkan `defaultPeriodId`, dan membuat 1 `SUPER_ADMIN` awal dari env jika belum ada.
- [ ] **Step 4: Verifikasi**
  - Run: `npm run test && npm run typecheck` -> Expected: PASS.

---

### Task 3: Autentikasi Admin, Session Cookie `HttpOnly`, RBAC 2-Role & Rate Limiter

**Files:**
- Create: `src/lib/auth/password.ts`, `src/lib/auth/rate-limit.ts`, `src/lib/auth/session.ts`
- Create: `src/app/api/admin/auth/login/route.ts`, `src/app/api/admin/auth/logout/route.ts`, `src/app/api/admin/auth/me/route.ts`
- Test: `src/lib/auth/auth.test.ts`

**Interfaces:**
- Consumes: `src/db/schema.ts`, `src/db/index.ts`.
- Produces:
  - `hashPassword(plain: string): Promise<string>` & `verifyPassword(plain: string, hash: string): Promise<boolean>` (bcrypt cost 12).
  - `checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number }` & `recordLoginFailure(key: string)` & `clearLoginFailures(key: string)`.
  - `createSession(userId: string): Promise<{ token: string; expiresAt: Date }>`, `getCurrentAdmin(): Promise<AdminSessionUser | null>`, `requireAdmin(role?: "SUPER_ADMIN"): Promise<AuthGuardResult>`, `destroyCurrentSession(): Promise<void>`.

- [ ] **Step 1: Tulis unit test `src/lib/auth/auth.test.ts`**
  - Menguji `hashPassword` & `verifyPassword` (cost 12, cocok vs salah).
  - Menguji rate limiter memblokir percobaan ke-6 dalam jendela 15 menit dan reset setelah `clearLoginFailures`.
  - Menguji `hashSessionToken` menghasilkan SHA-256 deterministik dan berbeda dari token mentah.
  - Menguji helper RBAC menolak `null` (`401`) dan menolak `EDITOR` saat `SUPER_ADMIN` diminta (`403`).
- [ ] **Step 2: Jalankan test untuk memastikan gagal**
  - Run: `npx vitest run src/lib/auth/auth.test.ts` -> Expected: FAIL.
- [ ] **Step 3: Implementasi modul auth dan 3 route handler `/api/admin/auth/{login,logout,me}`**
- [ ] **Step 4: Verifikasi**
  - Run: `npm run test && npm run typecheck` -> Expected: PASS.

---

### Task 4: Public Data Repository & Service (Multi-Periode + Caching + Fallback Aman)

**Files:**
- Create: `src/lib/repositories/public-repository.ts`, `src/lib/services/public-service.ts`
- Test: `src/lib/services/public-service.test.ts`

**Interfaces:**
- Consumes: `src/db/schema.ts`, `src/lib/defaults/site-defaults.ts`, `src/data/*.json` (fallback saat `DATABASE_URL` kosong).
- Produces:
  - `getPublicSiteData(requestedSlug?: string): Promise<PublicSiteData>` — mengembalikan `settings`, `periods` (untuk dropdown header), `activePeriod` (terpilih by slug atau default), `isDefaultPeriod`, `mpk` (bph + commissions + sekbids terhubung), `osis` (bph + sekbids + members), `programs`, `gallery`.
  - `invalidatePublicCache(periodSlug?: string): void` (memanggil `revalidateTag` & `revalidatePath("/", "layout")`).

- [ ] **Step 1: Tulis unit test `src/lib/services/public-service.test.ts`**
  - Menguji fallback mode (tanpa DB) mengembalikan `settings` default, periode `2026-2027` dengan `heroImageUrl: "/images/hero-2026-2027.jpg"`, 5 BPH MPK, 5 Komisi A–E, dan 10 Sekbid OSIS.
  - Menguji `resolveActivePeriod(periods, defaultPeriodId, requestedSlug)`: mengembalikan periode sesuai `requestedSlug`, fallback ke `defaultPeriodId` saat `requestedSlug` tidak valid/tidak ditemukan (Review Focus #1).
- [ ] **Step 2: Jalankan test untuk memastikan gagal**
  - Run: `npx vitest run src/lib/services/public-service.test.ts` -> Expected: FAIL.
- [ ] **Step 3: Implementasi `public-repository.ts` (batch query anti N+1) dan `public-service.ts` (`unstable_cache` + cache tags)**
- [ ] **Step 4: Verifikasi**
  - Run: `npm run test && npm run typecheck` -> Expected: PASS.

---

### Task 5: Backend Admin 3 Lapis (API Settings, Periods + Duplikasi, Konten Per-Periode, Users & Upload Vercel Blob)

**Files:**
- Create: `src/lib/repositories/admin-repository.ts`, `src/lib/services/admin-service.ts`, `src/lib/services/upload-service.ts`
- Create:
  - `src/app/api/admin/settings/route.ts` (`GET`, `PUT` — `SUPER_ADMIN`)
  - `src/app/api/admin/periods/route.ts` (`GET` paginated, `POST` termasuk opsi `cloneFromPeriodId`)
  - `src/app/api/admin/periods/[id]/route.ts` (`GET`, `PATCH`, `DELETE`)
  - `src/app/api/admin/periods/[id]/default/route.ts` (`POST` — `SUPER_ADMIN`)
  - `src/app/api/admin/periods/[id]/content/route.ts` (`PUT` — simpan BPH, Komisi MPK + relasi Sekbid, Sekbid OSIS, Proker, atau Galeri per section secara transaksional & aman)
  - `src/app/api/admin/users/route.ts` (`GET` paginated, `POST` — `SUPER_ADMIN`)
  - `src/app/api/admin/users/[id]/route.ts` (`PATCH`, `DELETE` — `SUPER_ADMIN`)
  - `src/app/api/admin/upload/route.ts` (`POST` — validasi MIME + 4 MB + Vercel Blob)
- Test: `src/lib/services/admin-service.test.ts`

**Interfaces:**
- Consumes: `src/lib/auth/session.ts`, `src/lib/schemas/cms.ts`, `src/lib/services/public-service.ts` (`invalidatePublicCache`).
- Produces: Kontrak API JSON standar `{ data }` / `{ error: { code, message } }` untuk seluruh UI Panel Admin.

- [ ] **Step 1: Tulis unit & security test `src/lib/services/admin-service.test.ts`**
  - Menguji aturan proteksi: tolak hapus/nonaktifkan `SUPER_ADMIN` terakhir (`LAST_SUPER_ADMIN`, Review Focus #2).
  - Menguji aturan proteksi: tolak hapus periode default atau periode terakhir (`CANNOT_DELETE_DEFAULT_PERIOD`, Review Focus #3).
  - Menguji validasi upload (`validateUploadFile`): terima `image/png` 1 MB, tolak `application/pdf` (`INVALID_FILE_TYPE`), tolak file > 4 MB (`FILE_TOO_LARGE`, Review Focus #5).
  - Menguji logika duplikasi kerangka periode (menyalin Komisi + Sekbid + relasi M:N tanpa menyalin nama anggota lama).
- [ ] **Step 2: Jalankan test untuk memastikan gagal**
  - Run: `npx vitest run src/lib/services/admin-service.test.ts` -> Expected: FAIL.
- [ ] **Step 3: Implementasi `admin-repository.ts`, `admin-service.ts`, `upload-service.ts`, dan seluruh Route Handlers `/api/admin/**`**
- [ ] **Step 4: Verifikasi**
  - Run: `npm run test && npm run typecheck` -> Expected: PASS.

---

### Task 6: Upgrade Situs Publik (Hapus Statistik & Bulatan Kuning, Foto Bersama Hero + 4 Logo Resmi, Dropdown Periode, Tema & Copy Dinamis)

**Files:**
- Create: `src/components/layout/period-selector.tsx`
- Modify: `src/components/ui/state-views.tsx`, `src/components/layout/site-header.tsx`, `src/components/layout/site-footer.tsx`, `src/app/layout.tsx`
- Modify: `src/app/page.tsx`, `src/app/tentang/page.tsx`, `src/app/kepengurusan/page.tsx`, `src/components/sections/leadership-tabs.tsx`, `src/app/program-kerja/page.tsx`, `src/app/galeri/page.tsx`, `src/app/kontak/page.tsx`

**Interfaces:**
- Consumes: `getPublicSiteData(requestedSlug)` dari Task 4.
- Produces: Seluruh 6 rute publik dinamis per `?periode=<slug>` dengan tema warna & seluruh teks dari `site_settings`, tanpa blok statistik, tanpa bulatan kuning, menampilkan 4 logo tetap + foto bersama hero 2026/2027.

- [ ] **Step 1: Perbarui `state-views.tsx` (hapus dot kuning `bg-highlight`), buat `period-selector.tsx`, dan perbarui `site-header.tsx` + `site-footer.tsx` + `layout.tsx`**
  - `layout.tsx` menginjeksi CSS variables warna dari `site_settings.themeColors` secara aman di `<html style={...}>`.
  - `site-header.tsx` menampilkan dropdown `PeriodSelector` dan meneruskan `?periode=<slug>` di setiap tautan navigasi.
- [ ] **Step 2: Perbarui Beranda (`src/app/page.tsx`)**
  - Hapus blok statistik 3 kolom & semua dot kuning.
  - Tampilkan foto bersama pengurus (`activePeriod.heroImageUrl`) dengan `next/image` (`priority`, `sizes`) + deretan 4 logo resmi tetap (`logo-smkn1-cianjur.png`, `logo-ziebazoka.png`, `logo-mpk.png`, `logo-osis.png`).
  - Gunakan logo resmi `logo-mpk.png` dan `logo-osis.png` pada kartu struktur MPK & OSIS.
  - Hormati toggle `homeSections.show*` dan seluruh teks dari `settings.copy`.
- [ ] **Step 3: Perbarui 5 halaman detail (`/tentang`, `/kepengurusan`, `/program-kerja`, `/galeri`, `/kontak`)**
  - Membaca `searchParams.periode`, menampilkan seluruh copy dari `settings.copy`, serta memakai logo MPK & OSIS pada halaman Kepengurusan.
- [ ] **Step 4: Verifikasi**
  - Run: `npm run test && npm run typecheck` -> Expected: PASS.

---

### Task 7: Panel Admin Ramah Awam (`/admin/*`)

**Files:**
- Create: `src/components/admin/admin-shell.tsx`, `src/components/admin/image-upload-field.tsx`
- Create: `src/app/admin/login/page.tsx`, `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`
- Create: `src/app/admin/periods/page.tsx`, `src/app/admin/periods/[id]/page.tsx`
- Create: `src/app/admin/settings/page.tsx`, `src/app/admin/users/page.tsx`

**Interfaces:**
- Consumes: Seluruh `/api/admin/**` dari Task 3 & Task 5.
- Produces: Antarmuka admin lengkap berbahasa Indonesia yang sederhana untuk orang awam (dengan toast umpan balik instan, loading state tombol, konfirmasi hapus, pratinjau warna, dan upload gambar langsung).

- [ ] **Step 1: Buat `admin-shell.tsx`, `image-upload-field.tsx`, `/admin/login`, `/admin/layout.tsx` (guard sesi server-side), dan `/admin/page.tsx` (Dashboard)**
- [ ] **Step 2: Buat `/admin/periods` (Daftar, Buat Baru + 1-Klik Duplikasi Kerangka, Jadikan Default, Hapus) dan `/admin/periods/[id]` (Editor 5-Tab: Info/Visi-Misi + Upload Foto Hero, MPK BPH & Komisi + Checklist Sekbid, OSIS BPH & Sekbid, Program Kerja, Galeri)**
- [ ] **Step 3: Buat `/admin/settings` (Tab Identitas & Logo, Tab Tema Warna + Reset ZIEBAZOKA, Tab Teks & Seksi Website, Tab Kontak & Sosmed) dan `/admin/users` (Manajemen akun SUPER_ADMIN & EDITOR lintas generasi)**
- [ ] **Step 4: Verifikasi**
  - Run: `npm run test && npm run typecheck` -> Expected: PASS.

---

### Task 8: Sinkronisasi Dokumentasi, Full Build, & Pengujian E2E Browser

**Files:**
- Modify: `docs/file_map.md`, `docs/system_architecture.md`, `docs/DESIGN.MD`

- [ ] **Step 1: Perbarui `docs/file_map.md`, `docs/system_architecture.md`, dan `docs/DESIGN.MD` agar selaras dengan arsitektur CMS multi-periode**
- [ ] **Step 2: Jalankan verifikasi penuh**
  - Run: `npm run test && npm run typecheck && npm run build` -> Expected: semua test PASS, 0 error TS, build sukses.
- [ ] **Step 3: Jalankan pengujian E2E browser**
  - Verifikasi di `http://localhost:3000`: tidak ada blok statistik, tidak ada bulatan kuning, foto bersama 2026/2027 tampil di Hero, 4 logo resmi tampil tajam, dropdown periode berfungsi di desktop & mobile, serta halaman `/admin/login` tampil bersih tanpa error.
