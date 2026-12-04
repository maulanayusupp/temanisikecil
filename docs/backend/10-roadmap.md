# 10. Roadmap & kriteria selesai

Daftar pekerjaan rinci (sudah/belum) ada di **TODO** di
[`../backend-plan.md`](../backend-plan.md#todo). Dokumen ini hanya
menjelaskan urutan fase dan kapan sebuah fase dianggap selesai.

Setiap fase dirilis sendiri. "Selesai" berarti: build web + API, typecheck,
`npm run check` (web), `npm test` (API) lolos, dicek di HP 390 px, TODO dan
dokumen diperbarui, halaman legal diperbarui bila perlu.

## B0 — Fondasi & database tanpa perubahan tampilan
- ✅ Boilerplate `apps/api` (NestJS, Drizzle, Better Auth, BullMQ, storage, test).
- Monorepo: Nuxt ke `apps/web`, npm workspaces, `packages/shared`.
- Hosting staging (Railway + Supabase staging), CI.
- Impor 60 paket ke Postgres; `GET /api/papers` di NestJS identik dengan API Nuxt lama; Nuxt memakai proxy `/api/**`.
- **Selesai kalau**: situs produksi membaca katalog dari Postgres lewat API baru, tampilan tidak berubah.

## B1 — Akun & profil anak
- ✅ Better Auth di API dengan edge case utama + test.
- Halaman masuk/daftar/lupa sandi di Nuxt, email sungguhan, profil anak, sesi latihan di server, impor catatan lokal, hapus akun lengkap.
- **Selesai kalau**: login di HP lalu laptop menampilkan riwayat yang sama; tanpa login semua tetap jalan seperti sekarang.

## B2 — Studio materi
- CRUD paket & soal, upload gambar, pratinjau, terbit private/unlisted, ajukan publik → admin.
- **Selesai kalau**: guru membuat paket 10 soal bergambar dari HP dan anak bisa mengerjakannya lewat link.

## B3 — Scan / upload jadi soal
- ✅ Upload, antrean, worker, helper, ekstraksi Claude, draf otomatis, retensi file.
- Uji dengan kunci API sungguhan, set uji + ukur akurasi, layar review, persetujuan pengguna.
- **Selesai kalau**: target akurasi di dokumen 06 tercapai, dan tidak ada jalur yang menerbitkan tanpa review.

## B4 — Laporan
- Laporan anak, statistik paket, ekspor CSV/PDF.
- **Selesai kalau**: angka laporan cocok dengan perhitungan manual dari data uji.

## B5 — Manajemen materi lanjut
- Koleksi, duplikat, bagikan, arsip/hapus terjadwal, impor/ekspor JSON; awal fitur kelas/sekolah.

## Di luar cakupan sekarang
- Pembayaran/langganan (kolom `plan` sudah ada).
- Aplikasi mobile native (API sudah siap untuk guard token; PWA bisa jadi langkah berikutnya).
- Tipe soal selain pilihan ganda (kolom `type` sudah ada).
