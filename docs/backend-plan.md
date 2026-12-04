# Rencana Backend Temanisikecil

> Status: **RANCANGAN**, belum dibangun. Disusun 4 Desember 2026. Harga dan
> fitur layanan dicek di tanggal itu; cek ulang sebelum mendaftar.
> Detail per topik ada di [`docs/backend/`](./backend/).

## Tujuan

Situs sekarang: halaman jualan + latihan soal gratis, soal disimpan sebagai
JSON di `content/`, catatan latihan hanya di browser. Backend dibutuhkan untuk:

1. **Akun** orang tua / guru (dan admin).
2. **Materi sendiri (CRUD):** pengguna membuat, mengedit, menerbitkan paket soal.
3. **Scan soal hard copy (OCR):** foto/scan lembar soal → draf soal → dicek manusia → terbit.
4. **Laporan:** perkembangan anak per paket, mata pelajaran, dan waktu.
5. **Manajemen materi:** daftar, saring, arsip, bagikan.

## Ringkasan keputusan

| Topik | Keputusan | Alasan singkat |
| --- | --- | --- |
| Bentuk backend | **Tetap satu aplikasi Nuxt 4**: API di `server/` (Nitro). Tidak ada service terpisah | Satu repo, satu deploy, tipe dibagi lewat `shared/`. Cukup untuk skala bisnis kecil–menengah |
| Database | **PostgreSQL** di **Supabase** (region Singapura `ap-southeast-1`) | Postgres standar (tidak terkunci vendor), sudah termasuk storage file, backup harian di paket Pro. Jakarta belum tersedia di Supabase |
| Akses data | **Drizzle ORM** + migrasi `drizzle-kit`, di balik `server/repositories` yang sudah ada | Type-safe, SQL-first, ringan; repository membuat halaman tidak peduli JSON atau DB |
| Validasi | **Zod** di `shared/schemas` (sudah ada) untuk API, form, hasil OCR | Satu kontrak untuk semua jalur masuk data |
| Login | **Better Auth** (modul Nuxt, data user di Postgres kita) — Google + email | Data user tidak terkunci di vendor, ada plugin role/admin/organisasi untuk sekolah nanti |
| File (gambar soal, hasil scan) | **Supabase Storage** (bucket privat + URL bertanda tangan untuk materi privat) | Satu vendor dengan DB; bisa pindah ke Cloudflare R2 karena API mirip S3 |
| OCR | **Claude API (vision)** dengan keluaran terstruktur sesuai skema Zod; Haiku dulu, Sonnet bila gagal validasi. Google Cloud Vision sebagai opsi teks mentah | Bukan cuma membaca huruf, tapi langsung menyusun soal/pilihan/kunci. Biaya per halaman sangat kecil |
| Pekerjaan berat (OCR) | Tabel `jobs` di Postgres + worker endpoint yang dipicu setelah upload dan disapu cron | Tanpa infrastruktur antrean tambahan; cukup untuk volume awal |
| Hosting | **Vercel Pro**, region fungsi Singapura (`sin1`), dekat database | Dukungan Nuxt tanpa konfigurasi, preview per branch. Situs jualan = komersial, jadi bukan paket Hobby |
| Alternatif hemat | Cloudflare Workers Paid ($5/bln) + Supabase | Lebih murah, tanpa biaya egress; sedikit lebih banyak penyesuaian (lihat dokumen deployment) |
| Monitoring | Sentry (paket gratis) + log Vercel + uptime check | Error di produksi terlihat sebelum pelanggan mengeluh |

**Perkiraan biaya produksi:** Vercel Pro $20 + Supabase Pro $25 + OCR beberapa
dolar ≈ **$45–55/bulan (± Rp750 ribu–900 ribu)**. Versi hemat dengan Cloudflare:
± $30–35/bulan. Rincian: [deployment](./backend/01-stack-and-deployment.md).

## Prinsip

- **Data anak seminimal mungkin.** Profil anak cukup nama panggilan + tahun lahir (opsional). Tidak ada nama lengkap, sekolah, foto wajah.
- **Tidak ada soal setengah jadi yang tayang.** Aturan `needs-review` dari Kancil Pintar berlaku juga untuk materi buatan pengguna dan hasil scan: semua lewat status `draft` → dicek manusia → `published`.
- **Halaman tidak tahu dari mana data datang.** Semua lewat `server/api` → `server/repositories`. Mengganti JSON ke DB = ganti satu baris di `server/repositories/index.ts`.
- **Latihan tetap bisa tanpa akun.** Login hanya untuk menyimpan ke cloud, membuat materi, scan, dan laporan. Catatan di browser bisa diimpor ke akun saat login pertama.
- **Bertahap.** Setiap fase bisa dirilis sendiri dan bisa dibatalkan.

## Fase

| Fase | Isi | Hasil yang bisa dicoba |
| --- | --- | --- |
| B0 | Siapkan Supabase (staging + produksi), Drizzle, migrasi pertama, impor 60 paket OSN ke DB, `server/repositories/db` | Situs berjalan sama persis, tapi data dari Postgres |
| B1 | Login (Google + email), role, profil anak, sinkron catatan latihan ke akun | Orang tua login, riwayat tersimpan di semua perangkat |
| B2 | Studio: buat/edit/terbitkan paket soal, upload gambar | Guru/orang tua membuat paket soal sendiri |
| B3 | Scan OCR: upload foto → draf → layar review → terbit | Soal kertas jadi soal digital dalam hitungan menit |
| B4 | Laporan per anak dan per paket, ekspor CSV/PDF | Orang tua melihat perkembangan; guru melihat kelas |
| B5 | Manajemen materi lanjut: folder/koleksi, berbagi via link, kelas/sekolah | Materi rapi dan bisa dibagikan |

Rincian dan kriteria selesai tiap fase: [roadmap](./backend/10-roadmap.md).

## Daftar dokumen

1. [Stack & deployment (biaya, lingkungan, CI/CD)](./backend/01-stack-and-deployment.md)
2. [Arsitektur & struktur folder](./backend/02-architecture.md)
3. [Model data & migrasi dari JSON](./backend/03-data-model.md)
4. [Login, role, dan izin](./backend/04-auth-and-roles.md)
5. [Materi (CRUD) & manajemen materi](./backend/05-materials.md)
6. [Scan soal hard copy (OCR)](./backend/06-scan-ocr.md)
7. [Laporan](./backend/07-reports.md)
8. [Desain API](./backend/08-api.md)
9. [Keamanan, privasi, dan UU PDP](./backend/09-security-privacy.md)
10. [Roadmap & kriteria selesai](./backend/10-roadmap.md)

## Yang perlu diputuskan pemilik

- **Hosting situs sekarang di mana?** Belum bisa dicek dari sini. Kalau sudah di Vercel, tinggal naik ke Pro; kalau di tempat lain, lihat bagian migrasi hosting.
- **Siapa yang boleh membuat materi?** Semua orang tua yang login, atau hanya guru/akun yang disetujui admin? (Rancangan ini: semua bisa membuat materi **privat**; materi **publik** perlu persetujuan admin.)
- **Fitur berbayar?** Misalnya scan OCR dan laporan lanjutan sebagai fitur premium. Model data sudah menyiapkan kolom `plan` di user, pembayaran belum dirancang.
- **Pemeriksaan hukum UU PDP**, terutama soal data anak dan penyimpanan data di luar negeri (Singapura/AS). Lihat [keamanan & privasi](./backend/09-security-privacy.md).
