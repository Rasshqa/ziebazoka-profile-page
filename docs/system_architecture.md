# System Architecture & Technical Design

Instruksi: Dokumen ini adalah kontrak teknis proyek **Website Profil OSIS MPK SMKN 1 Cianjur (ZIEBAZOKA 2026/2027)**. Seluruh implementasi kode wajib mengikuti tech stack, alur data, dan pola arsitektur di bawah ini.

## 1. Tech Stack

- **Frontend Framework**: Next.js (App Router, Static Generation / SSG) + React + TypeScript (strict mode)
- **Styling**: Tailwind CSS (menggunakan CSS variables / design tokens dari `docs/DESIGN.MD`)
- **Validation Layer**: Zod (validasi skema seluruh file data organisasi pada build-time & service-layer)
- **Icons**: Lucide React (ikon garis bersih yang konsisten)
- **Testing**: Vitest + Testing Library (unit & component testing untuk schema, service, dan UI states)
- **Deployment**: Vercel (static/edge delivery, zero-config CI/CD)
- **Backend / Database / Auth**: *Tidak digunakan pada MVP* (situs profil statis berbasis file data terstruktur di repository; siap diperluas dengan Next.js Route Handlers di fase berikutnya jika fitur dinamis ditambahkan).

## 2. Alur Data & Arsitektur Folder

```text
Data Files (src/data/*.json)
  -> Validation Layer (src/lib/schemas/*.ts - Zod)
    -> Service Layer (src/lib/services/*.ts - Pure Business Logic & Filtering)
      -> UI Pages & Components (src/app/** & src/components/**)
```

### Struktur Direktori Target

- `public/images/` — Aset visual statis termasuk logo resmi `logo-ziebazoka.png`.
- `src/data/` — Sumber data resmi organisasi dalam format JSON (`organization.json`, `mpk.json`, `osis.json`, `programs.json`, `gallery.json`).
- `src/lib/schemas/` — Skema validasi Zod & tipe TypeScript turunan (`z.infer`).
- `src/lib/services/` — Fungsi murni untuk membaca, memvalidasi, memfilter, dan mengagregasi data organisasi (100% tercakup unit test).
- `src/components/ui/` — Komponen primitif reusable (Button, Card, Badge, SectionHeader, StateViews: Loading/Empty/Error).
- `src/components/layout/` — Header/Navbar responsif, MobileMenu, dan Footer.
- `src/components/sections/` — Komponen tampilan per domain (Hero, VisionMission, LeadershipTabs, ProgramList, GalleryGrid, ContactInfo).
- `src/app/` — Rute Next.js App Router:
  - `/` (Beranda — ringkasan Hybrid)
  - `/tentang` (Profil & Visi-Misi)
  - `/kepengurusan` (Tab MPK & OSIS)
  - `/program-kerja` (Daftar Program Kerja)
  - `/galeri` (Galeri Kegiatan)
  - `/kontak` (Kontak & Sosial Media)
- `tests/` atau `*.test.ts` — Automated tests menggunakan Vitest.

## 3. Skema Data Inti (File Data Tervalidasi Zod)

1. **`organization.json` (Profil & Kontak)**:
   - `name`: `"ZIEBAZOKA"`
   - `fullName`: `"OSIS & MPK SMK Negeri 1 Cianjur"`
   - `schoolName`: `"SMK Negeri 1 Cianjur"`
   - `period`: `"2026/2027"`
   - `tagline`: string
   - `vision`: string | null (null saat menyusul -> trigger Empty State)
   - `missions`: string[] (kosong saat menyusul -> trigger Empty State)
   - `socials`: `{ platform, handle, url }[]` (termasuk `@ziebazoka`)
   - `contact`: `{ address, email, operationalHours }`
2. **`mpk.json` (Kepengurusan MPK 2026/2027)**:
   - `period`: `"2026/2027"`
   - `bph`: `{ role, name, photoUrl? }[]` (Ketua, Wakil Ketua, Sekretaris I, Sekretaris II, Bendahara I)
   - `commissions`: `{ id, code, name, description, overseesSekbidNumbers: number[], overseesAdditional?: string[], coordinator: { name, photoUrl? }, members: { name, photoUrl? }[] }[]` (Komisi A–E)
3. **`osis.json` (Kepengurusan & Seksi Bidang OSIS 2026/2027)**:
   - `period`: `"2026/2027"`
   - `bph`: `{ role, name, photoUrl? }[]` (kosong saat menyusul -> Empty State)
   - `sekbids`: `{ number: 1..10, name, description?, coordinator?: { name, photoUrl? }, members: { name, photoUrl? }[] }[]` (10 Seksi Bidang resmi sudah terisi)
4. **`programs.json` (Program Kerja)**:
   - `items`: `{ id, title, organization: "OSIS" | "MPK" | "BERSAMA", sekbidOrCommission, status: "Direncanakan" | "Berlangsung" | "Selesai", schedule?, summary }[]` (kosong saat menyusul -> Empty State)
5. **`gallery.json` (Galeri Dokumentasi)**:
   - `items`: `{ id, title, category, date, imageUrl, alt, caption? }[]` (kosong saat menyusul -> Empty State)

## 4. Strategi Keamanan, Observability & Error Handling

- **Keamanan (mengacu `docs/rules/security_rules.md`)**:
  - Tidak ada rendering HTML mentah (`dangerouslySetInnerHTML` dilarang).
  - Seluruh tautan eksternal (seperti Instagram `@ziebazoka`) divalidasi protokolnya (`https://`) melalui Zod dan wajib memakai `rel="noopener noreferrer"`.
  - Konfigurasi Security Headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`) pada `next.config.ts`.
  - Tidak ada secret/credential di dalam kode.
- **Error Handling & Observability**:
  - Validasi data dilakukan dengan `safeParse` di Service Layer, mengembalikan result terstruktur `{ ok: true, data } | { ok: false, error: { code, message } }` agar komponen UI dapat merender *Error State* yang aman tanpa membocorkan detail teknis.
  - Dilarang menggunakan `console.log` di kode produksi.
  - Setiap rute memiliki `loading.tsx` dan `error.tsx` bawaan Next.js App Router untuk jaminan 4 state UI.
