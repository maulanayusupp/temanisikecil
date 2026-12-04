# 1. Stack & deployment

Harga dicek 4 Desember 2026 dari halaman resmi masing-masing. Semua dalam USD,
belum pajak.

## Stack

| Lapisan | Pilihan | Catatan |
| --- | --- | --- |
| Frontend + API | Nuxt 4 (Vue 3.5, Nitro), TypeScript | Sudah dipakai. API = file di `server/api/**` |
| Validasi | Zod 4 (`shared/schemas`) | Dipakai server, script, form. Jangan di-import sebagai nilai di `app/` (bundle) |
| Database | PostgreSQL 15+ (Supabase) | Akses dari server saja, lewat Drizzle. Tidak memakai Supabase client di browser |
| ORM / migrasi | Drizzle ORM + drizzle-kit | Skema di `server/db/schema/*.ts`, migrasi SQL di `server/db/migrations` (masuk git) |
| Auth | Better Auth + modul Nuxt (`nuxt-modules/better-auth`) | Tabel user/session di Postgres kita. Google OAuth + email (magic link / password) |
| File | Supabase Storage (S3-compatible) | Bucket `media-public` (materi publik, lewat CDN) dan `media-private` (draf, scan, materi privat; URL bertanda tangan) |
| Gambar | `sharp` di server untuk resize/crop ke WebP | Sama seperti pipeline OSN sekarang |
| OCR | Claude API (vision, structured output) | Haiku 5.5 sebagai default, Sonnet 5.5 untuk coba ulang. Lihat dokumen OCR |
| Email | Resend / Postmark (salah satu) | Untuk magic link & notifikasi. Paket gratisnya cukup di awal |
| Monitoring | Sentry (gratis), log Vercel, uptime check (mis. Better Stack/UptimeRobot gratis) | |
| Test | Vitest (unit, repository dengan DB test), Playwright (alur utama), script `npm run check` yang sudah ada | |
| CI | GitHub Actions: build, typecheck, check, test, `drizzle-kit migrate` ke staging | Produksi dimigrasi saat rilis |

### Kenapa bukan…

- **Backend terpisah (Laravel/Express/NestJS):** dua repo, dua deploy, tipe ditulis dua kali. Nitro sudah cukup untuk API, job, dan cron. Bisa dipecah nanti kalau benar-benar perlu.
- **Supabase Auth + akses langsung dari browser (RLS):** cepat di awal, tapi logika izin tersebar di policy SQL dan data user terkunci di Supabase. Dengan semua akses lewat server, izin ada di satu tempat (TypeScript) dan mudah dites. RLS tetap dinyalakan sebagai pengaman kedua (deny-all untuk role `anon`).
- **Firebase/Firestore:** data laporan (agregasi, join) jauh lebih mudah di SQL.
- **Prisma:** bagus, tapi lebih berat (engine) dan kurang cocok di serverless/edge dibanding Drizzle.
- **@nuxtjs/i18n:** sudah diputuskan sebelumnya (menambah ~30 KB ke halaman jualan).

## Hosting: rekomendasi

**Vercel Pro + Supabase Pro (Singapura).**

| Layanan | Paket | Harga | Yang didapat (ringkas) |
| --- | --- | --- | --- |
| Vercel | Pro | $20/bln per anggota tim | Preview per branch, fungsi sampai 300 dtk (bisa 800), log 1 hari, firewall. Paket Hobby untuk proyek pribadi non-komersial, situs jualan sebaiknya di Pro |
| Supabase | Pro | mulai $25/bln | DB 8 GB, storage 100 GB, egress 250 GB, 100 ribu MAU auth, backup harian 7 hari, **tidak di-pause** |
| Claude API | bayar pakai | ± $0,001/halaman (Haiku 5.5), ± $0,02/halaman (Sonnet 5.5) | Perkiraan untuk 1 foto halaman soal (± 1.600 token masuk, 1.500 keluar) |
| Email | gratis di awal | $0 | |
| Sentry | Developer (gratis) | $0 | |

**Total ± $45–55/bulan** untuk awal. Yang membesar seiring pemakaian: storage
gambar, egress, dan jumlah halaman yang di-scan.

Supabase **Free** cukup untuk staging/pengembangan, tapi **jangan untuk
produksi**: proyek di-pause setelah 1 minggu tidak aktif dan tidak ada backup.

### Alternatif hemat: Cloudflare

| Layanan | Harga |
| --- | --- |
| Workers Paid | $5/bln (10 juta request, tanpa biaya egress) |
| R2 (file) | 10 GB gratis, lalu $0,015/GB-bulan, egress gratis |
| Supabase Pro (DB) | $25/bln (tetap) |

± $30–35/bulan. Nuxt mendukung preset `cloudflare-module`. Yang perlu
diperhatikan: koneksi ke Postgres lewat Hyperdrive atau driver HTTP, `sharp`
tidak jalan di Workers (resize gambar harus di layanan lain atau di browser),
batas CPU per request. Cocok kalau biaya jadi prioritas; Vercel lebih sederhana
untuk mulai.

### Kalau data harus di Indonesia

Supabase belum punya region Jakarta. Kalau hasil pemeriksaan hukum mewajibkan
data disimpan di Indonesia, opsinya: Postgres terkelola di cloud lokal atau AWS
Jakarta (`ap-southeast-3`), dengan aplikasi Nuxt di VPS/kontainer Node
(`node-server` preset, yang sudah jadi target build sekarang). Desain di sini
tetap berlaku karena akses data lewat Drizzle/Postgres biasa.

## Hosting situs sekarang

Belum diketahui dari sisi pengembang (situs tidak bisa diakses dari lingkungan
kerja ini). Build sekarang memakai preset `node-server` dan ada
`server/middleware/redirect.ts` (www + https). Langkah migrasi ke Vercel:

1. Import repo GitHub di Vercel, framework Nuxt terdeteksi otomatis.
2. Set region fungsi `sin1` dan environment variable (lihat di bawah).
3. Tambahkan domain `www.temanisikecil.com` dan `temanisikecil.com` di Vercel; atur redirect non-www → www di Vercel (middleware redirect boleh tetap, untuk hosting lain).
4. Turunkan TTL DNS sehari sebelumnya, pindahkan DNS, cek sitemap, gtag, dan checkout link.

## Lingkungan

| Lingkungan | App | Database | Data |
| --- | --- | --- | --- |
| Lokal | `npm run dev` | Postgres lokal (Docker) atau Supabase staging | Seed dari `content/generated` |
| Preview (per PR) | Vercel Preview | Supabase staging | Seed + data uji |
| Produksi | Vercel Production (`main`) | Supabase Pro | Data asli |

Environment variable (nama, bukan nilai; disimpan di Vercel, tidak pernah di git):
`DATABASE_URL` (pooler, port 6543, mode transaksi), `DATABASE_URL_DIRECT`
(untuk migrasi), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server
saja), `ANTHROPIC_API_KEY`, `RESEND_API_KEY`, `SENTRY_DSN`, `CRON_SECRET`.

## Rilis & migrasi

- Migrasi hanya **menambah** dulu (kolom baru nullable, tabel baru), deploy kode yang memakainya, baru bersihkan yang lama di rilis berikutnya. Tidak ada migrasi yang menghapus data tanpa backup.
- `main` = produksi. Setiap PR mendapat preview. Migrasi staging otomatis di CI, produksi dijalankan saat rilis (`npm run db:migrate` dengan `DATABASE_URL_DIRECT`).
- Backup: harian bawaan Supabase Pro (7 hari) + `pg_dump` mingguan ke bucket terpisah (disimpan 3 bulan). Uji restore sekali tiap kuartal.
