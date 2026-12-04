# 1. Stack & deployment

Harga dicek 4 Desember 2026 dari halaman resmi masing-masing. Semua dalam USD,
belum pajak.

## Stack

| Lapisan | Pilihan | Catatan |
| --- | --- | --- |
| Runtime | Node.js 24 LTS | Sama untuk web dan API |
| Frontend | Nuxt 4 (root repo, nanti `apps/web`) | Tidak menyentuh database; memanggil API |
| Backend | **NestJS 12** (`apps/api`), ESM | Modul per fitur: `auth`, `scans`, `me`, `health`, nanti `papers`, `children`, `reports` |
| Proses | `dist/main.js` (HTTP) dan `dist/worker.js` (antrean) dari satu image | Worker bisa diskalakan terpisah |
| ORM / migrasi | Drizzle ORM 0.45 + drizzle-kit | Skema di `apps/api/src/db/schema`, SQL migrasi di `src/db/migrations` (masuk git) |
| Validasi | Zod 4 (`ZodPipe`, env, hasil OCR) | |
| Auth | Better Auth 1.7 + `@thallesp/nestjs-better-auth` | Guard global: semua rute butuh login kecuali `@AllowAnonymous()` |
| Antrean | BullMQ 6 + Redis 7 (`@nestjs/bullmq`) | Prefix `tsk`. Job: `process-scan`, `sweep-scans` (tiap 10 menit) |
| File | `local` atau S3-compatible (`@aws-sdk/client-s3`) | Supabase Storage / Cloudflare R2 |
| Gambar & PDF | `sharp` + poppler-utils (`pdfinfo`, `pdftoppm`) | poppler wajib ada di image worker (sudah di Dockerfile) |
| OCR | Claude API (`@anthropic-ai/sdk`), structured output | Default `claude-opus-5-5`, lihat dokumen 06 |
| Email | Driver `log` (dev) / Resend (HTTP API) | |
| Log | nestjs-pino (JSON), cookie & authorization disensor | |
| Keamanan HTTP | helmet, `trust proxy`, throttler per user/IP, Better Auth rate limit (di Postgres) | |
| Test | Vitest + supertest + Postgres & Redis asli | `npm test` di `apps/api` |

### Kenapa NestJS (dan pilihan di dalamnya)

- **NestJS** dipilih pemilik setelah membandingkan Laravel, AdonisJS, dan NestJS. Kelebihan: TypeScript (sama dengan Nuxt), struktur modul yang tegas, ekosistem dan dokumentasi paling besar di Node, mudah mencari developer.
- **Drizzle vs Prisma:** Drizzle dipilih karena skema dan query dekat ke SQL (laporan butuh agregasi), ringan di worker, dan tipe/skema bisa dibuat ke Zod. Prisma juga layak; pindah nanti mahal, jadi keputusan ini sebaiknya tetap.
- **Zod vs class-validator:** satu pustaka validasi untuk API, web, script, dan hasil OCR. NestJS 12 juga mendukung Standard Schema, jadi Zod bukan pilihan pinggiran.
- **Better Auth vs Passport/JWT buatan sendiri:** verifikasi email, reset kata sandi, rate limit, CSRF, penautan Google yang aman, sesi yang bisa dicabut, role/ban sudah jadi dan teruji. Risiko: integrasi NestJS-nya buatan komunitas (bukan resmi); versinya dikunci dan ada test e2e untuk perilaku yang kita andalkan.
- **BullMQ:** standar de facto antrean di Node, didukung resmi oleh NestJS, punya retry, backoff, dan job terjadwal.

## Hosting: rekomendasi

API dan worker adalah **proses Node yang selalu hidup** + butuh Redis. Itu
tidak cocok dengan serverless murni (Vercel Functions, Cloudflare Workers).

### Opsi A (disarankan): Railway + Supabase

Satu proyek Railway di region **Singapura**: service `web` (Nuxt), `api`,
`worker`, `redis`, semua dari repo yang sama.

| Layanan | Paket | Harga | Catatan |
| --- | --- | --- | --- |
| Railway | Pro | $20/bln, termasuk pemakaian $20 | Ditagih per CPU ($20/vCPU-bulan) dan RAM ($10/GB-bulan). Empat service kecil yang sepi biasanya masih di dalam $20; worker saat memproses scan memakai lebih banyak RAM |
| Supabase | Pro | mulai $25/bln | Postgres 8 GB, storage 100 GB, backup harian 7 hari, tidak di-pause |
| Claude API | bayar pakai | ± $0,04/halaman (Opus 5.5) | Lihat dokumen 06 |
| Email (Resend), Sentry | paket gratis | $0 | |

**Total ± $45–60/bulan** + OCR.

### Opsi B: Render

Region Singapura. Workspace Hobby $0; service web/api/worker masing-masing
mulai $7/bln (512 MB), Key Value (Redis) mulai $10/bln → ± $31 + Supabase Pro
≈ **$55–60/bulan**. Biaya lebih bisa ditebak, tapi tidak lebih murah.

### Opsi C: satu VPS (Docker Compose)

VPS 2 vCPU / 4 GB (mis. DigitalOcean Singapura atau penyedia Indonesia)
± $15–30/bulan menjalankan web, api, worker, Postgres, Redis. Paling murah dan
bisa di Indonesia, tapi **backup, update keamanan, dan pemantauan diurus
sendiri**. Cocok kalau UU PDP mewajibkan data di dalam negeri.

### Kalau situs Nuxt tetap di tempat sekarang (atau di Vercel)

Bisa. Nuxt meneruskan `/api/**` ke URL API. Yang baru hanya api + worker +
Redis di Railway/Render.

### Kalau data harus di Indonesia

Supabase belum punya region Jakarta. Opsinya Postgres terkelola di cloud lokal
atau AWS Jakarta (`ap-southeast-3`) + Opsi C. Kode tidak berubah (Postgres
biasa + S3).

## Hosting situs sekarang

Belum diketahui (situs tidak bisa diakses dari lingkungan kerja ini). Build
web memakai preset `node-server`, jadi bisa jalan di platform Node mana pun.
Langkah pindah ke Railway:

1. Buat proyek, sambungkan repo GitHub. Service `web` (root repo), `api` dan `worker` (Dockerfile `apps/api/Dockerfile`, perintah `node dist/main.js` / `node dist/worker.js`), plugin Redis.
2. Isi environment variable (di bawah). Langkah pre-deploy service `api`: `npm run db:migrate:prod`.
3. Domain `www.temanisikecil.com` + `temanisikecil.com` ke service `web`. API cukup di jaringan privat Railway; domain publik `api.` hanya kalau aplikasi HP sudah ada.
4. Turunkan TTL DNS sehari sebelumnya, pindahkan DNS, cek sitemap, gtag, dan link checkout.

## Lingkungan

| Lingkungan | Web | API + worker | Database / Redis |
| --- | --- | --- | --- |
| Lokal | `npm run dev` (root) | `npm run dev` + `npm run dev:worker` (`apps/api`) | `docker compose up -d` (Postgres 16 + Redis 7) |
| Test | | `npm test` | DB `tsk_test`, Redis db 15 |
| Preview | Railway PR environment | sama | Supabase staging |
| Produksi | `main` | `main` | Supabase Pro + Redis Railway |

Environment variable API (nama saja; daftar lengkap dan default di
`apps/api/src/config/env.ts` dan `.env.example`):
`NODE_ENV`, `PORT`, `APP_URL`, `TRUSTED_ORIGINS`, `TRUST_PROXY_HOPS`,
`DATABASE_URL` (pooler), `DATABASE_URL_DIRECT` (migrasi), `REDIS_URL`,
`BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
`ADMIN_EMAILS`, `MAIL_DRIVER`, `MAIL_FROM`, `RESEND_API_KEY`,
`STORAGE_DRIVER`, `S3_*`, `OCR_PROVIDER`, `ANTHROPIC_API_KEY`, `OCR_MODEL`,
`SCAN_MAX_FILE_MB`, `SCAN_MAX_FILES`, `SCAN_MAX_PAGES`.

## Rilis & migrasi

- Ubah skema di `src/db/schema`, lalu `npm run db:generate -- --name <perubahan>`; periksa SQL-nya sebelum commit.
- Migrasi hanya **menambah** dulu (kolom baru nullable, tabel baru), deploy kode yang memakainya, baru bersihkan yang lama di rilis berikutnya.
- Migrasi dijalankan **sekali per deploy** (pre-deploy), bukan saat setiap instance start.
- Worker di-restart setelah API supaya memakai kode yang sama; worker menyelesaikan job yang sedang jalan saat SIGTERM.
- Backup: harian Supabase Pro (7 hari) + `pg_dump` mingguan ke bucket terpisah (3 bulan). Uji restore tiap kuartal.
