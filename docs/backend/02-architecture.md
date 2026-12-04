# 2. Arsitektur & struktur folder

## Gambaran besar

```
Browser
  │  https://www.temanisikecil.com/...       halaman
  │  https://www.temanisikecil.com/api/...   data (cookie sesi httpOnly)
  ▼
Nuxt (web, SSR)
  └─ proxy /api/** ───────────────┐   SSR memanggil API lewat alamat internal
                                  │   dan meneruskan header cookie
                                  ▼
NestJS api (apps/api, dist/main.js)          NestJS worker (dist/worker.js)
  ├─ /api/auth/*   Better Auth                 └─ BullMQ consumer "scans"
  ├─ guard global (sesi) + throttler                ├─ process-scan → ScanPipeline
  ├─ controllers  (tipis, ZodPipe)                  └─ sweep-scans (tiap 10 menit)
  ├─ services     (aturan bisnis, kepemilikan)          │
  └─ Drizzle      (db/schema)                           │
        │              │               │                │
        ▼              ▼               ▼                ▼
   Postgres       Redis (BullMQ)   Storage (S3)     Claude API
```

### Cara Nuxt memanggil API

1. Browser hanya bicara ke domain web. Nuxt meneruskan `/api/**` ke API (`routeRules` proxy atau handler kecil). Satu domain: **tanpa CORS**, cookie tetap first-party dan `SameSite=Lax`.
2. SSR memanggil API lewat alamat internal dan meneruskan cookie pengunjung.
3. Panggilan dibungkus composable (`useCatalog`, `usePaper`, nanti `useMe`, `useScans`). Komponen tidak memanggil fetch sendiri.
4. Tipe request/response diambil dari skema Zod bersama (`packages/shared`, setelah B0). Sampai saat itu tipe ditulis di composable mengikuti dokumen 08.

## Aturan lapisan di API

1. **Satu modul per fitur** (`scans/`, nanti `papers/`, `children/`, `reports/`): controller, service, dto (Zod), test.
2. **Controller tipis:** ambil sesi (`@Session()`), validasi dengan `ZodPipe`, panggil service, kembalikan DTO. Tidak ada query di controller.
3. **Service memegang aturan:** kepemilikan (milik orang lain = 404), transisi status, kuota, audit log, kirim job.
4. **Drizzle langsung di service** untuk query sederhana. Query yang dipakai ulang atau rumit (laporan) dipindah ke fungsi di `<fitur>/<fitur>.queries.ts`. Tidak ada lapisan repository generik.
5. **DTO keluar ditulis eksplisit** (`toDto`), tidak pernah mengembalikan baris DB mentah (kunci jawaban, kolom internal).
6. **Pekerjaan > 2 detik ke worker** (OCR, ekspor, hapus file massal).
7. **Error lewat `ApiError(status, code, message, details)`**; filter global mengubah semuanya ke bentuk `{ error: { code, message, details } }`.
8. **Setiap edge case punya test** di `test/*.e2e.spec.ts` atau `*.spec.ts` di sebelah file.

## Struktur folder

Sekarang (boilerplate):

```
apps/api/
  Dockerfile, .env.example, drizzle.config.ts, vitest.config.ts, README.md
  src/
    main.ts, worker.ts, app.module.ts, worker.module.ts, bootstrap.ts
    config/       env.ts (Zod), config.module.ts
    db/           client.ts, db.module.ts (token DB), migrate.ts, schema/{auth,content,scans}.ts, migrations/
    auth/         auth.ts (Better Auth + semua opsi edge case), roles.ts (role, izin, kuota), auth.module.ts
    common/       errors.ts, http-exception.filter.ts, zod.pipe.ts, throttler.guard.ts, current-user.ts
    mail/         mail.service.ts (log/Resend), templates.ts
    storage/      storage.service.ts (local/S3)
    ocr/          ocr.types.ts, claude.provider.ts, fake.provider.ts, prompt.ts, pricing.ts
    scans/        scans.controller.ts, scans.service.ts (upload), scan-pipeline.service.ts (worker),
                  scans.processor.ts, scan-result.schema.ts, scans.dto.ts, helpers/{file-type,pdf,image,crop,answer-key}.ts
    me/, health/
  test/           setup-env.ts, global-setup.ts, helpers/, auth.e2e.spec.ts, scans.e2e.spec.ts
docker-compose.yml   Postgres + Redis lokal (root repo)
```

Target setelah B0 (monorepo penuh):

```
apps/web/           Nuxt (isi root sekarang: app/, i18n/, public/, server/, nuxt.config.ts)
apps/api/           seperti di atas, + papers/, children/, practice/, reports/, admin/
packages/shared/    @temanisikecil/shared: skema Zod (paper, question, scan, api), konstanta, utils ringan
content/, scripts/  tetap di root
```

Aturan bundle yang sudah ada tetap: Zod tidak boleh masuk bundle browser
(`app/` hanya `import type` dari shared).

## Pekerjaan latar (job)

1. `POST /api/studio/scans` menyimpan file + baris `scan_jobs` (`uploaded`) dalam satu transaksi, lalu `queue.add('process-scan', { scanJobId }, { jobId: 'scan-<id>', attempts: 3, backoff })` dan status jadi `queued`. Balas `202`.
2. Kalau Redis sedang mati, job tetap `uploaded`; **sweeper** (job berkala tiap 10 menit) mengantrekannya lagi.
3. Worker mengklaim job secara atomik (`UPDATE … WHERE status IN (...) RETURNING`), jadi dua worker tidak memproses job yang sama. Job yang sudah selesai dilewati (`skipped`).
4. Kegagalan sementara (API OCR mati) dilempar ulang → BullMQ mencoba lagi dengan jeda 30 dtk, 60 dtk, 120 dtk. Setelah percobaan terakhir: `failed` + pesan yang bisa dibaca pengguna.
5. Browser memantau `GET /api/studio/scans/:id` tiap 3 detik selama `queued`/`processing`.
