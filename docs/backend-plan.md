# Rencana Backend Temanisikecil

> Status: **boilerplate jadi** (`apps/api`), fitur belum dibuka ke publik.
> Disusun 4 Desember 2026. Keputusan pemilik: backend **API terpisah dengan
> NestJS** (setelah membandingkan Laravel, AdonisJS, dan NestJS). Harga layanan
> dicek di tanggal itu; cek ulang sebelum mendaftar.
> Detail per topik ada di [`docs/backend/`](./backend/).
>
> **Aturan kerja:** setiap fitur backend dimulai dengan membaca [TODO](#todo)
> di bawah dan diakhiri dengan memperbaruinya (centang yang selesai, tambah
> yang baru ketahuan) di commit yang sama. Lihat AGENTS.md bagian 12.

## Tujuan

Situs sekarang: halaman jualan + latihan soal gratis, soal disimpan sebagai
JSON di `content/`, catatan latihan hanya di browser. Backend dibutuhkan untuk:

1. **Akun** orang tua / guru (dan admin).
2. **Materi sendiri (CRUD):** pengguna membuat, mengedit, menerbitkan paket soal.
3. **Scan / upload soal:** foto, scan, atau PDF lembar soal → draf soal otomatis (teks, pilihan, gambar terpotong, kunci jawaban yang ditandai) → dicek manusia → terbit.
4. **Laporan:** perkembangan anak per paket, mata pelajaran, dan waktu.
5. **Manajemen materi:** daftar, saring, arsip, bagikan.

## Ringkasan keputusan

| Topik | Keputusan | Alasan singkat |
| --- | --- | --- |
| Bentuk backend | **NestJS 12** di `apps/api` (repo yang sama). Dua proses dari satu kode: **api** (HTTP) dan **worker** (antrean) | Struktur modul/controller/service yang jelas, ekosistem besar, TypeScript seperti Nuxt. Worker terpisah supaya scan yang berat tidak memperlambat API |
| Frontend | Nuxt 4 tetap di root dulu; pindah ke `apps/web` saat fase B0 | Tidak mengganggu situs yang sedang jalan |
| Database | **PostgreSQL 16** di **Supabase** (Singapura) | Postgres standar, backup harian (Pro), sekalian storage file |
| ORM / migrasi | **Drizzle ORM** + drizzle-kit (SQL migrasi masuk git) | SQL-first, ringan, tipe kuat, cocok dengan Zod. Prisma dipertimbangkan, tapi Drizzle lebih dekat ke SQL dan lebih ringan di worker |
| Validasi | **Zod 4** di semua jalur (request API, env, hasil OCR, file konten) lewat `ZodPipe` | Satu pustaka validasi untuk API, Nuxt, dan script yang sudah ada |
| Login | **Better Auth** (via `@thallesp/nestjs-better-auth`): email + kata sandi dengan verifikasi email, Google, sesi cookie httpOnly, plugin admin untuk role | Data user di Postgres kita; banyak edge case keamanan sudah ditangani pustaka (dokumen 04) |
| Role & izin | `member` / `author` / `admin` (access control Better Auth) + cek kepemilikan di service | Izin sistem di satu tempat, kepemilikan data dekat dengan query |
| File | Driver `local` (dev/test) atau **S3-compatible** (Supabase Storage / R2) | Bisa pindah penyedia tanpa ubah kode |
| Antrean | **BullMQ + Redis** (`@nestjs/bullmq`); status bisnis tetap di tabel `scan_jobs` | Retry dengan jeda, jadwal berkala, stabil. Redis mati tidak menghilangkan upload: sweeper mengantrekan ulang |
| Scan → soal | Upload → cek tipe asli file → PDF dipecah per halaman (poppler) → foto diluruskan, dikecilkan, metadata dihapus (sharp) → **Claude vision** dengan keluaran terstruktur (Zod) → kunci dari tanda stabilo/lingkaran → gambar dipotong, tanda jawaban diputihkan → **draf** | Tidak ada hasil scan yang tayang tanpa review manusia |
| Model OCR | `claude-opus-5-5` (bisa diganti lewat `OCR_MODEL`), dengan fallback server-side bila model menolak | Paling akurat untuk awal; ganti ke model lebih murah hanya setelah diukur di set uji |
| Hosting | **Railway** (Singapura): service web, api, worker, Redis + **Supabase Pro** | API dan worker butuh proses Node yang selalu hidup. Opsi lain di dokumen 01 |
| Monitoring | Log JSON (pino), `/api/health`, Sentry (rencana) | |

**Perkiraan biaya produksi:** Railway Pro $20 (termasuk pemakaian $20) +
Supabase Pro $25 ≈ **$45–60/bulan**, ditambah OCR sekitar **$0,04 per halaman**
dengan Opus 5.5 (± $40 untuk 1.000 halaman). Hosting situs sekarang belum
diketahui, jadi opsi tetap terbuka. Rincian: [deployment](./backend/01-stack-and-deployment.md).

## Prinsip

- **Data anak seminimal mungkin.** Profil anak cukup nama panggilan + tahun lahir (opsional).
- **Tidak ada soal setengah jadi yang tayang.** Hasil scan dan materi pengguna selalu `draft` → dicek manusia → `published`.
- **Frontend tidak menyentuh database.** Semua lewat API.
- **Latihan tetap bisa tanpa akun.** Login hanya untuk menyimpan ke cloud, membuat materi, scan, dan laporan.
- **Setiap edge case punya test.** Kalau menemukan kasus baru, tulis test-nya dulu.
- **Bertahap.** Setiap fase bisa dirilis sendiri.

## TODO

Tanda: `[x]` sudah, `[ ]` belum. Perbarui di commit yang sama dengan
pekerjaannya, dan tambahkan baris baru kalau menemukan pekerjaan yang belum
tercatat.

### Fondasi (boilerplate) — `apps/api`
- [x] Proyek NestJS 12 (ESM, TypeScript, SWC untuk dev/test), dua entry point: `main.ts` (api) dan `worker.ts`
- [x] Env divalidasi Zod saat start; produksi menolak driver dev (`log` mail, `fake` OCR, APP_URL http)
- [x] Drizzle + Postgres: skema auth, materi, media, scan, audit; migrasi awal `0000_init.sql`; `db:migrate`
- [x] Bentuk error seragam `{ error: { code, message, details } }` + `ZodPipe`
- [x] Log JSON (pino) tanpa cookie/authorization; `/api/health` cek database
- [x] Helmet, `trust proxy`, prefix `/api`, rate limit per user (atau per IP kalau belum login)
- [x] Storage `local` / S3-compatible
- [x] Dockerfile (api + worker, dengan poppler), `docker-compose.yml` (Postgres + Redis)
- [x] Test: Vitest + supertest dengan Postgres & Redis asli (46 test)
- [ ] CI GitHub Actions (build, typecheck, test dengan service Postgres + Redis, `npm run check` web)
- [ ] Sentry untuk api dan worker
- [ ] Test bahwa rate limit per user benar-benar memakai id user (urutan guard Better Auth vs throttler)
- [ ] Pindah Nuxt ke `apps/web` + npm workspaces + `packages/shared` (skema Zod bersama)
- [ ] Proxy `/api/**` di Nuxt ke API + penerusan cookie saat SSR

### Login & akun (B1)
- [x] Better Auth: email + kata sandi, verifikasi email wajib, Google (aktif bila env diisi)
- [x] Edge case: tanpa sesi sebelum verifikasi, email huruf besar/kecil, daftar ulang dengan email terpakai tidak membocorkan info, role/plan dari klien diabaikan, admin awal dari `ADMIN_EMAILS`, cek Origin (CSRF), reset kata sandi sekali pakai + keluar dari semua sesi, rate limit login/daftar/reset, validasi `locale`
- [x] Penautan Google ke akun email hanya bila email lokal sudah terverifikasi (cegah pengambilalihan akun)
- [x] `GET /api/me` (profil + kuota scan)
- [ ] Email sungguhan (Resend) + domain pengirim (SPF/DKIM)
- [ ] Halaman masuk/daftar/lupa sandi/verifikasi di Nuxt
- [ ] Profil anak (`child_profiles`) + persetujuan orang tua
- [ ] Sesi latihan di server + impor catatan lokal (`legacy_id`)
- [ ] Hapus akun lengkap (endpoint Better Auth dengan konfirmasi email sudah aktif; perlu hapus data anak + file) dan unduh data saya
- [ ] Panel admin: ubah role, blokir

### Scan / upload jadi soal (B3)
- [x] `POST /api/studio/scans`: 1 PDF atau 1–20 foto (JPG/PNG/WebP/HEIC), tipe dicek dari isi file, batas ukuran/jumlah/halaman, PDF terkunci/rusak ditolak, kuota bulanan per role, `Idempotency-Key`
- [x] Antrean BullMQ + worker; status di `scan_jobs`; retry 3x dengan jeda; job yang macet di `uploaded` diantrekan ulang oleh sweeper
- [x] Helper: deteksi tipe file, PDF → gambar per halaman, normalisasi foto (rotasi EXIF, ukuran, hapus metadata), potong gambar + putihkan tanda jawaban, deteksi kunci jawaban + daftar masalah per soal
- [x] Ekstraksi Claude (vision + structured output + fallback) dan extractor palsu untuk dev/test
- [x] Draf paket privat dari hasil scan; semua soal `draft`/`needs-review`, tidak ada yang bisa dimainkan sebelum review
- [x] `GET` daftar/detail, `retry` (hanya yang gagal), `discard`; scan orang lain = 404
- [x] File asli dihapus 30 hari setelah selesai
- [ ] Uji ekstraksi Claude dengan kunci API sungguhan (baru diuji dengan extractor palsu)
- [ ] HEIC: pastikan sharp di server bisa membaca HEIC (atau konversi di browser)
- [ ] Set uji 30–50 foto asli + skrip ukur akurasi; pilih model akhir
- [ ] Layar review di Nuxt (gambar asli kiri, soal kanan, geser kotak potongan, pilih kunci)
- [ ] Persetujuan pengguna saat pertama kali scan (gambar dikirim ke Anthropic, AS)
- [ ] Batch API untuk scan besar yang tidak mendesak (hemat 50%)

### Materi / studio (B2)
- [ ] CRUD paket & soal, urutkan, duplikat; validasi terbit yang sama dengan `soal:manual`
- [ ] Upload gambar soal (signed URL) + konversi WebP
- [ ] Terbit private/unlisted; ajukan publik → antrean admin
- [ ] Impor 60 paket dari `content/generated` ke DB + bandingkan dengan API Nuxt lama (B0)

### Laporan (B4)
- [ ] Ringkasan per anak, per mata pelajaran/level, soal yang sering salah
- [ ] Statistik paket untuk pembuat materi (agregat saja)
- [ ] Ekspor CSV / PDF (job di worker)

### Produksi & hukum
- [ ] Pilih hosting (menunggu jawaban pemilik soal hosting sekarang)
- [ ] Supabase staging + produksi, backup + uji restore
- [ ] Perbarui kebijakan privasi, syarat, `/compliance` sebelum akun dibuka
- [ ] Pemeriksaan hukum UU PDP (data anak, transfer ke luar negeri)

## Daftar dokumen

1. [Stack & deployment (biaya, lingkungan, CI/CD)](./backend/01-stack-and-deployment.md)
2. [Arsitektur & struktur folder](./backend/02-architecture.md)
3. [Model data & migrasi dari JSON](./backend/03-data-model.md)
4. [Login, role, izin, dan edge case](./backend/04-auth-and-roles.md)
5. [Materi (CRUD) & manajemen materi](./backend/05-materials.md)
6. [Scan / upload soal jadi soal digital](./backend/06-scan-ocr.md)
7. [Laporan](./backend/07-reports.md)
8. [Desain API](./backend/08-api.md)
9. [Keamanan, privasi, dan UU PDP](./backend/09-security-privacy.md)
10. [Roadmap & kriteria selesai](./backend/10-roadmap.md)

## Yang perlu diputuskan pemilik

- **Hosting situs sekarang di mana?** Situs Nuxt bisa tetap di tempatnya; yang baru adalah api + worker + Redis.
- **Siapa yang boleh membuat materi?** Rancangan ini: semua bisa membuat materi **privat**; **publik** perlu persetujuan admin.
- **Model OCR**: tetap Opus 5.5 (akurat, ± $0,04/halaman) atau pindah ke model lebih murah setelah uji akurasi.
- **Fitur berbayar?** Kolom `plan` sudah ada; pembayaran belum dirancang.
- **Pemeriksaan hukum UU PDP** (data anak, Singapura/AS). Lihat [keamanan & privasi](./backend/09-security-privacy.md).
