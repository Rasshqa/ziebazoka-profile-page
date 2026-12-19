# File Map (Peta Arsitektur Proyek)

Aturan: Setiap kali file baru dibuat atau dihapus, tabel di bawah ini WAJIB diperbarui.

| Path File | Tanggung Jawab Utama | Terhubung Ke (Dependensi) |
| --- | --- | --- |
| `AGENTS.md` | Instruksi utama dan protokol eksekusi AI | `docs/file_map.md`, `docs/rules/*` |
| `docs/PRD.md` | Spesifikasi produk dan fitur MVP ZIEBAZOKA | - |
| `docs/DESIGN.MD` | Design tokens berbasis logo ZIEBAZOKA dan aturan 4 state UI | - |
| `docs/system_architecture.md` | Kontrak tech stack Next.js + Drizzle + Neon + Vercel Blob | - |
| `docs/superpowers/specs/2026-12-20-ziebazoka-cms-design.md` | Desain arsitektur platform multi-periode & full-CMS admin | `docs/rules/*` |
| `docs/superpowers/plans/2026-12-20-ziebazoka-cms-plan.md` | Rencana implementasi 8 task platform CMS | `docs/superpowers/specs/*` |
| `next.config.ts` | Konfigurasi Next.js, AVIF/WebP, Vercel Blob remotePatterns, dan Security Headers | `docs/rules/security_rules.md` |
| `drizzle.config.ts` | Konfigurasi Drizzle Kit untuk Neon PostgreSQL | `src/db/schema.ts` |
| `.env.example` | Template environment variables (`DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, seed admin) | - |
| `public/images/logo-*.png` | 4 logo resmi tetap (ZIEBAZOKA, SMKN 1 Cianjur, MPK, OSIS) | - |
| `public/images/hero-2026-2027.jpg` | Foto bersama pengurus OSIS & MPK 2026/2027 untuk Hero Section | - |
| `src/db/schema.ts` | 12 tabel Drizzle PostgreSQL (settings, multi-periode, MPK, OSIS, proker, galeri, auth) | `src/lib/schemas/cms.ts` |
| `src/db/index.ts` | Koneksi Neon serverless HTTP + Drizzle (`getDb`, `isDatabaseConfigured`) | `src/db/schema.ts` |
| `src/db/seed.ts` | Seed script idempoten migrasi data resmi 2026/2027 & Super Admin awal | `src/db/*`, `src/data/*.json` |
| `src/lib/schemas/cms.ts` | Skema Zod ketat (warna `#RRGGBB`, copywriting, periode, konten, user) | - |
| `src/lib/defaults/site-defaults.ts` | Nilai default tema ZIEBAZOKA, 4 logo tetap, dan seluruh teks halaman | `src/lib/schemas/cms.ts` |
| `src/lib/auth/{password,rate-limit,session}.ts` | Bcrypt cost 12, SHA-256 session cookie `HttpOnly`, rate limit login, dan RBAC 2-role | `src/db/schema.ts` |
| `src/lib/repositories/public-repository.ts` | Batch query anti-N+1 untuk situs publik multi-periode | `src/db/*` |
| `src/lib/services/public-service.ts` | Service publik dengan `unstable_cache`, `revalidateTag`, resolusi `?periode=`, & fallback 2026/2027 | `src/lib/repositories/public-repository.ts` |
| `src/lib/repositories/admin-repository.ts` | Repository CRUD admin + 1-klik duplikasi kerangka periode | `src/db/*` |
| `src/lib/services/{admin-guards,upload-service}.ts` | Guard proteksi Super Admin & periode default, validasi upload 4 MB & Vercel Blob | `@vercel/blob` |
| `src/app/api/admin/**` | Route handlers 3 lapis (auth, settings, periods, content, users, upload) | `src/lib/auth/*`, `src/lib/repositories/admin-repository.ts` |
| `src/components/layout/{site-header,period-selector,site-footer,public-chrome}.tsx` | Navigasi global publik, dropdown kepengurusan `?periode=`, dan footer 4 logo | `src/lib/repositories/public-repository.ts` |
| `src/components/ui/state-views.tsx` | Komponen reusable `SectionHeader` (tanpa bulatan kuning) dan 4 state UI | `docs/DESIGN.MD` |
| `src/components/sections/leadership-tabs.tsx` | Tab interaktif MPK & OSIS dengan logo resmi masing-masing | `src/lib/repositories/public-repository.ts` |
| `src/components/admin/*` | Komponen Panel Admin (shell, image upload, periods manager, 5-tab editor, settings, users) | `/api/admin/**` |
| `src/app/{page,tentang,kepengurusan,program-kerja,galeri,kontak}/page.tsx` | 6 halaman publik multi-periode dengan tema & teks dinamis | `src/lib/services/public-service.ts` |
| `src/app/ziebazokahuha/**` | Halaman Login & Dashboard Panel Admin terlindungi sesi & RBAC | `src/components/admin/*`, `src/lib/auth/session.ts` |
