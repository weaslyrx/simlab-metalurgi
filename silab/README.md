# SILAB Teknik Metalurgi
Next.js + PostgreSQL (Neon), deploy di Vercel.

1. Buat database di Neon. Ganti password admin di `schema.sql`, lalu jalankan isinya di SQL Editor Neon.
2. Upload isi folder ini ke repository GitHub.
3. Di Vercel: Add New Project, pilih repo, isi `DATABASE_URL` (pooled) dan `AUTH_SECRET`, lalu Deploy.
4. Lokal: salin `.env.example` ke `.env.local`, `npm install`, `npm run dev`.

Login awal: username `admin`, password sesuai yang kamu isi di `schema.sql`.

Setelah `schema.sql`, jalankan juga `schema_tambahan.sql`.

## Belum ada
Riwayat banyak periode dan modul praktikum, penempatan ruangan per kelompok, impor berkas CSV (pengguna ditempel sebagai teks).
