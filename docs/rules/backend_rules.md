Backend Engineering Rules

1. Struktur & Pemisahan Tanggung Jawab

Pisahkan kode menjadi 3 lapisan jelas:

Handler / Controller: Hanya menerima request, memvalidasi input, dan mengembalikan response HTTP.

Service: Berisi seluruh logika bisnis murni.

Repository / Data Layer: Hanya berinteraksi dengan database/ORM.

2. Performa & Skalabilitas

Anti N+1 Query: Gunakan eager loading (include / join) saat mengambil data berelasi.

Pagination Wajib: Setiap endpoint yang mengembalikan daftar data (GET /items) wajib mendukung pagination (limit & cursor/offset) dengan batas maksimal (misal maks 100 item).

Payload Limit: Batasi ukuran maksimal JSON body dan file upload untuk mencegah Resource Exhaustion.

3. Standar Testing Backend

Setiap fungsi di lapisan Service wajib memiliki Unit Test (mencakup happy path dan edge cases).

Setiap endpoint kritis (Auth, Pembayaran, CRUD utama) wajib memiliki Integration Test termasuk pengujian akses ilegal (status 401 / 403).