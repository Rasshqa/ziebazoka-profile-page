System Architecture & Technical Design

Instruksi: Dokumen ini adalah kontrak teknis. AI tidak boleh menyimpang dari tech stack dan pola arsitektur di bawah ini.

1. Tech Stack

Frontend: [Contoh: Next.js / React / Vue + Tailwind CSS]

Backend: [Contoh: Node.js (Hono/Express) / Go / Laravel]

Database & ORM: [Contoh: PostgreSQL + Prisma / Drizzle]

Authentication: [Contoh: Session Cookie / JWT + Refresh Token Rotation]

Testing: [Contoh: Vitest / Jest + Playwright]

2. Alur Data & Arsitektur Folder

Client (UI) -> Validation Layer (Schema) -> Controller/Handler -> Service (Business Logic) -> Repository/ORM -> Database


3. Skema Database Inti

(Tuliskan entitas utama dan relasinya di sini)

users: id (UUID), email (unique), password_hash, role, created_at

[tabel_lain]: [kolom dan relasi]

4. Strategi Observability & Error Handling

Logging: Gunakan Structured Logging (JSON) dengan level INFO, WARN, ERROR. Dilarang menggunakan console.log di kode produksi.

Error Response: Semua error API harus mengembalikan format standar:

{ "error": { "code": "ERROR_CODE", "message": "Pesan aman untuk pengguna" } }


Environment: Pisahkan konfigurasi development, staging, dan production via .env.