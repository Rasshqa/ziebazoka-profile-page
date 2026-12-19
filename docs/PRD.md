# Product Requirements Document (PRD)

## 1. Ringkasan Produk

- **Nama Proyek**: Website Profil Resmi OSIS MPK SMKN 1 Cianjur — **ZIEBAZOKA** (Periode 2026/2027)
- **Masalah Inti**: Informasi resmi mengenai kepengurusan OSIS dan MPK SMKN 1 Cianjur (periode 2026/2027), pembagian Komisi MPK beserta Seksi Bidang OSIS yang dibawahi, program kerja, serta dokumentasi kegiatan masih tersebar di media sosial (`@ziebazoka`) dan pesan berantai. Siswa, guru, orang tua, maupun pihak eksternal membutuhkan satu pusat informasi digital yang resmi, terstruktur, cepat diakses, dan kredibel.
- **Target Pengguna**:
  1. Siswa/i SMK Negeri 1 Cianjur (SMAKZIE) yang ingin mengenal pengurus, struktur bidang/komisi, dan agenda program kerja.
  2. Pengurus OSIS & MPK ZIEBAZOKA 2026/2027 sebagai etalase resmi organisasi.
  3. Guru, pembina, alumni, orang tua siswa, serta instansi/sekolah lain untuk referensi profil organisasi dan kontak resmi.

## 2. Unique Value Proposition (Anti-Generic)

1. **Identitas Visual Otentik ZIEBAZOKA**: Mengadopsi langsung karakter logo perisai ZIEBAZOKA (Deep Midnight Navy `#0B132B` dan Pure White `#FFFFFF`) dengan gaya editorial modern bersih (terinspirasi dari `osismpk.smkn1jakarta.sch.id`), bukan template generik.
2. **Pemetaan Struktur OSIS–MPK yang Jelas & Terhubung**: Menampilkan pemisahan tegas antara badan legislatif (**MPK**: BPH + Komisi A–E beserta Seksi Bidang yang diawasi) dan badan eksekutif (**OSIS**: BPH + 10 Seksi Bidang) melalui navigasi tab yang mudah dipahami siswa.
3. **Arsitektur Statis Tervalidasi & Zero-Slop**: Seluruh data organisasi dikelola lewat file data terstruktur yang divalidasi dengan skema Zod, tanpa *placeholder/mock data permanen* — bagian yang datanya masih menyusul (seperti Visi-Misi, Proker, dan daftar anggota OSIS) secara otomatis menampilkan *Empty State* informatif.

## 3. Cakupan MVP (Minimum Viable Product)

### In-Scope (Wajib Ada di Versi 1)

- [x] **Beranda (`/`)**: Hero dengan logo & identitas ZIEBAZOKA 2026/2027, ringkasan profil organisasi, highlight program kerja, preview galeri, dan CTA kontak/sosmed `@ziebazoka`.
- [x] **Profil & Visi-Misi (`/tentang`)**: Pengenalan OSIS & MPK SMKN 1 Cianjur, filosofi identitas ZIEBAZOKA, serta bagian Visi & Misi (menampilkan *Empty State* bersih hingga naskah resmi periode 2026/2027 ditetapkan).
- [x] **Kepengurusan (`/kepengurusan`)**: Tab/Filter interaktif memisahkan **MPK 2026/2027** (BPH + Komisi A–E lengkap dengan relasi Seksi Bidang yang dibawahi) dan **OSIS 2026/2027** (BPH + 10 Seksi Bidang resmi; anggota OSIS menyusul dengan *Empty State* rapi per bidang).
- [x] **Program Kerja (`/program-kerja`)**: Daftar program kerja OSIS & MPK dengan metadata bidang/status (menampilkan *Empty State* terstruktur sampai proker resmi disahkan).
- [x] **Galeri (`/galeri`)**: Dokumentasi kegiatan resmi ZIEBAZOKA dengan optimasi gambar WebP/AVIF (menampilkan *Empty State* bersih sampai foto dokumentasi diunggah).
- [x] **Kontak (`/kontak`)**: Informasi kontak resmi, tautan media sosial `@ziebazoka`, dan lokasi SMK Negeri 1 Cianjur.

### Out-of-Scope (Ditunda untuk Sprint Berikutnya)

- Dashboard Admin / CMS berbasis login dan database.
- Form Kotak Aspirasi Siswa ke MPK (pengiriman data ke backend/layanan pihak ketiga).
- Portal Berita / Artikel / Blog berbasis MDX.
- Halaman Direktori Ekstrakurikuler di bawah naungan OSIS.

## 4. Metrik Keberhasilan

- Pengunjung dapat menemukan struktur MPK/OSIS atau informasi kontak resmi dalam **< 3 klik** dari Beranda.
- Waktu muat halaman utama (LCP) **< 1.5 detik** melalui Static Site Generation (SSG) dan optimasi aset Next.js.
- Skor aksesibilitas & praktik terbaik Lighthouse **>= 95**, dengan kontras teks minimal **4.5:1** (WCAG AA) dan navigasi keyboard penuh.
- 100% file data organisasi lolos validasi skema Zod dan seluruh fungsi layanan data tercakup unit test Vitest.
