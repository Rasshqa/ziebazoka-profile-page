Frontend Engineering Rules

1. Arsitektur Komponen

Buat komponen kecil, fokus pada satu tanggung jawab (Single Responsibility), dan dapat digunakan ulang (reusable).

Pisahkan logika pengambilan data (custom hooks / server actions) dari komponen tampilan (UI components).

2. Kepatuhan UI/UX Anti-Slop

Selalu gunakan variabel warna, font, dan spacing dari docs/DESIGN.md. Dilarang menggunakan warna hardcoded acak di luar design tokens.

Setiap komponen yang memuat data wajib memiliki 4 state (Loading, Empty, Error, Success).

Hindari tata letak generik yang berlebihan (seperti gradien neon acak atau shadow terlalu tebal tanpa hierarki).

3. Performa & Aksesibilitas

Gunakan semantic HTML (<main>, <nav>, <button>, <article>, bukan <div> untuk segalanya).

Optimalkan gambar (lazy loading, format WebP/AVIF, atribut alt wajib diisi).

Pastikan tidak ada kebocoran memori (memory leak) pada event listener atau effect cleanup.