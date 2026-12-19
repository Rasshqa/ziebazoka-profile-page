# Design System & UI/UX Guidelines (Anti-Slop)

Instruksi: Seluruh komponen UI wajib mematuhi design tokens berbasis logo resmi **ZIEBAZOKA** dan aturan 4 state UI di bawah ini agar tampilan resmi, konsisten, dan tidak generik.

## 1. Design Tokens

### Palet Warna (Light-First Editorial — Berbasis Logo ZIEBAZOKA)

- **Primary (Midnight Navy — dari perisai logo)**: `#0B132B`
- **Primary Hover / Elevated Navy**: `#162244`
- **Accent (Cobalt Blue — interaksi & tautan)**: `#2563EB`
- **Accent Hover**: `#1D4ED8`
- **Highlight Halus (Flame Amber — terinspirasi nyala api obor logo, khusus badge/aksen kecil)**: `#D97706`
- **Background (Canvas)**: `#FFFFFF`
- **Surface (Kartu / Seksi Alternatif)**: `#F4F6FA`
- **Border Subtle**: `#E2E8F0`
- **Text Primary**: `#0B132B`
- **Text Secondary / Muted**: `#475569`
- **Text on Primary**: `#FFFFFF`
- **Semantic**:
  - Success: `#16A34A`
  - Warning: `#D97706`
  - Error: `#DC2626`

### Tipografi & Spacing

- **Font Heading**: `Plus Jakarta Sans` (weight 600, 700, 800; tracking rapat `-0.02em` untuk judul besar)
- **Font Body**: `Inter` (weight 400, 500, 600; line-height nyaman `1.6` untuk paragraf)
- **Skala Spacing**: Kelipatan 4px (`4, 8, 12, 16, 24, 32, 48, 64, 96`).
- **Border Radius**:
  - Kartu & Kontainer: `12px` (`rounded-xl`)
  - Tombol, Input, Tab: `8px` (`rounded-lg`)
  - Badge / Pill: `9999px` (`rounded-full`)
- **Elevasi / Shadow**: Gunakan border tipis `#E2E8F0` sebagai pemisah utama; shadow sangat halus hanya pada hover kartu interaktif (`shadow-sm` / `shadow-md` netral, dilarang memakai glow/gradien neon acak).

## 2. Aturan Wajib 4 State UI

Setiap bagian atau komponen yang memuat/menampilkan koleksi data (Visi-Misi, Kepengurusan, Program Kerja, Galeri) WAJIB mendukung keempat kondisi ini secara terpisah dan bersih:

1. **Loading State**: Skeleton loader berbentuk struktur kartu/daftar konten (bukan layar kosong atau spinner polosan).
2. **Empty State**: Ikon garis bersih, judul & deskripsi ramah yang menjelaskan status resmi (misal: *"Data Program Kerja Periode 2026/2027 sedang dalam tahap penyusunan"*), serta 1 tombol aksi (CTA) yang relevan (misal: ke halaman Kepengurusan atau Instagram `@ziebazoka`).
3. **Error State**: Pesan error aman dan mudah dipahami (tanpa stack trace atau kode teknis mentah) beserta tombol aksi **"Coba Lagi"**.
4. **Success State**: Tampilan data utama dengan hierarki tipografi yang tegas, jarak napas konsisten, dan fokus pemindaian visual cepat.

## 3. Aksesibilitas (WCAG AA) & Interaksi

- Kontras teks minimal **4.5:1** untuk teks normal dan **3:1** untuk teks besar/elemen UI (kombinasi `#0B132B` di atas `#FFFFFF`/`#F4F6FA` mencapai > 15:1; `#475569` di atas `#FFFFFF` mencapai > 7:1).
- Gunakan semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<button>`).
- Semua elemen interaktif (navigasi mobile, tab MPK/OSIS, modal lightbox galeri jika ada, tautan) wajib dapat diakses via keyboard (`Tab`, `Enter`, `Space`, `Esc`) dengan indikator `focus-visible` yang jelas (`ring-2 ring-accent`).
- Seluruh gambar wajib memiliki atribut `alt` deskriptif dan optimasi `next/image` (WebP/AVIF, lazy loading kecuali logo/hero utama).
- Hormati `prefers-reduced-motion` untuk seluruh transisi dan animasi halus.
