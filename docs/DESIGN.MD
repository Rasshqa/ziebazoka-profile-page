Design System & UI/UX Guidelines (Anti-Slop)

Instruksi: AI wajib mematuhi token desain dan 4 state UI di bawah ini agar tampilan terlihat profesional, konsisten, dan tidak generik.

1. Design Tokens

Palet Warna

Primary: [Contoh: #0F172A]

Accent: [Contoh: #2563EB]

Background / Surface: [Contoh: #FFFFFF / #F8FAFC]

Text Primary / Muted: [Contoh: #0F172A / #64748B]

Semantic: Success #16A34A | Warning #D97706 | Error #DC2626

Tipografi & Spacing

Font Heading: [Contoh: Plus Jakarta Sans / Inter]

Font Body: [Contoh: Inter]

Skala Spacing: Gunakan kelipatan 4px (4, 8, 12, 16, 24, 32, 48, 64).

Border Radius: [Contoh: 8px untuk kartu, 6px untuk tombol & input]

2. Aturan Wajib 4 State UI

Setiap halaman atau komponen yang berinteraksi dengan data WAJIB mengimplementasikan keempat kondisi ini:

Loading State: Gunakan skeleton loader yang sesuai bentuk konten (hindari layar kosong).

Empty State: Tampilkan ilustrasi/ikon bersih, pesan ramah, dan 1 tombol aksi (Call-to-Action).

Error State: Tampilkan pesan error yang jelas (bukan kode teknis) beserta tombol "Coba Lagi".

Success State: Tampilan data utama yang rapi dengan hierarki visual yang jelas.

3. Aksesibilitas (WCAG) & Interaksi

Kontras teks minimal 4.5:1.

Semua elemen interaktif (tombol, modal, form) wajib bisa diakses menggunakan keyboard (Tab, Enter, Esc).

Berikan umpan balik instan (loading spinner pada tombol, toast notification) untuk setiap aksi pengguna.