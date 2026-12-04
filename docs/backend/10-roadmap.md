# 10. Roadmap & kriteria selesai

Setiap fase dirilis sendiri. "Selesai" berarti: build, typecheck, `npm run
check`, test lolos, dicek di HP 390 px, dokumen & halaman legal diperbarui.

## B0 — Database tanpa perubahan tampilan (± 1 minggu)
- Proyek Supabase staging + produksi (Singapura), Drizzle, migrasi awal, `db:seed:osn`.
- `server/repositories/db` memenuhi `PaperRepository`; script `db:compare` membuktikan hasil identik untuk 60 paket.
- Deploy di Vercel (preview + produksi) dengan region `sin1`.
- **Selesai kalau**: situs produksi membaca dari Postgres, halaman tidak berubah, `/api/papers` sama persis.

## B1 — Akun & profil anak (± 1–2 minggu)
- Better Auth (Google + email), halaman masuk, `/account`, profil anak.
- Sesi latihan tersimpan di server bila login; impor catatan lokal; lanjutkan latihan lintas perangkat.
- Kebijakan privasi & syarat diperbarui; persetujuan orang tua saat membuat profil anak.
- **Selesai kalau**: login di HP lalu laptop menampilkan riwayat yang sama; tanpa login semuanya tetap jalan seperti sekarang.

## B2 — Studio materi (± 2 minggu)
- CRUD paket & soal, upload gambar, pratinjau, terbit private/unlisted, ajukan publik → admin.
- Validasi terbit sama dengan `soal:manual`.
- **Selesai kalau**: guru membuat paket 10 soal bergambar dari HP dan anak bisa mengerjakannya lewat link.

## B3 — Scan OCR (± 2 minggu + waktu uji)
- Upload, job, ekstraksi Claude, potong gambar, layar review, kuota, pencatatan biaya.
- Set uji 30–50 foto; ukur akurasi.
- **Selesai kalau**: target akurasi di dokumen 06 tercapai pada set uji, dan tidak ada jalur yang menerbitkan tanpa review.

## B4 — Laporan (± 1–2 minggu)
- Laporan anak (ringkasan, per mata pelajaran/level, soal sering salah), statistik paket untuk pembuat materi, ekspor CSV.
- **Selesai kalau**: angka laporan cocok dengan perhitungan manual dari data uji.

## B5 — Manajemen materi lanjut
- Koleksi, duplikat, bagikan, arsip/hapus terjadwal, impor/ekspor JSON; awal fitur kelas/sekolah (organisasi).

## Di luar cakupan sekarang
- Pembayaran/langganan (kolom `plan` sudah disiapkan).
- Aplikasi mobile native (situs sudah mobile-first; PWA bisa jadi langkah berikutnya).
- Tipe soal selain pilihan ganda (skema `type` sudah disiapkan).
