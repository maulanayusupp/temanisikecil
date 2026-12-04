# 2. Arsitektur & struktur folder

## Gambaran besar

```
Browser (Nuxt app)
  │  fetch /api/** (cookie sesi httpOnly)
  ▼
Nitro server (Vercel Functions, sin1)
  ├─ server/middleware      auth context, rate limit, redirect
  ├─ server/api/**          handler tipis: validasi (Zod) → service → respons
  ├─ server/services/**     aturan bisnis (izin, alur draft→publish, skor, laporan)
  ├─ server/repositories/** akses data (Drizzle) — satu-satunya yang menyentuh DB
  ├─ server/jobs/**         pekerjaan berat (OCR, ekspor) yang dipanggil worker
  └─ server/lib/**          storage, email, claude, sentry
        │                     │                    │
        ▼                     ▼                    ▼
  Supabase Postgres     Supabase Storage      Claude API
```

Aturan lapisan (sama dengan AGENTS.md bagian 3a, diperluas):

1. **Handler API tipis.** Baca input → `Schema.parse` → panggil service → kembalikan DTO. Tidak ada query di handler.
2. **Service memegang aturan.** Izin (`can(user, 'paper:update', paper)`), transisi status, efek samping (audit log, email).
3. **Repository memegang query.** Satu file per agregat (`paper.repository.ts`, `session.repository.ts`). Mengembalikan tipe dari `shared/schemas`, bukan baris mentah Drizzle.
4. **Komponen tidak pernah memanggil fetch sendiri.** Lewat composable (`useCatalog`, `usePaper`, nanti `useMyPapers`, `useReports`).
5. **Tipe mengalir dari Zod.** Input dan output setiap endpoint punya skema di `shared/schemas`.

## Struktur folder target

```
server/
  api/
    papers/                 publik: katalog & paket terbit (sudah ada)
    me/                     profil, anak, sesi latihan, impor catatan lokal
    studio/papers/          CRUD materi milik user
    studio/media/           upload gambar
    studio/scans/           upload scan, status, draf, publish
    reports/                laporan anak / paket / kelas
    admin/                  moderasi materi publik, user
    internal/               worker & cron (dilindungi CRON_SECRET)
  middleware/
    01.redirect.ts          (sudah ada)
    02.auth.ts              taruh user + role di event.context
  services/
    papers.service.ts, practice.service.ts, scans.service.ts, reports.service.ts, permissions.ts
  repositories/
    types.ts                interface (sudah ada, diperluas)
    json/                   (sudah ada) dipakai sampai B0 selesai, lalu hanya untuk test
    db/                     implementasi Drizzle
    index.ts                pemilih implementasi (sudah ada)
  db/
    client.ts               koneksi (pooler) + drizzle()
    schema/                 tabel per domain: auth.ts, papers.ts, media.ts, practice.ts, scans.ts, audit.ts
    migrations/             SQL hasil drizzle-kit (masuk git)
    seed/osn.ts             impor content/generated → DB (idempoten)
  jobs/
    scan.job.ts             proses satu scan job
    export.job.ts           ekspor laporan
  lib/
    auth.ts                 konfigurasi Better Auth
    storage.ts              upload, signed URL, hapus
    claude.ts               klien Claude + prompt OCR
    rate-limit.ts, errors.ts, logger.ts
shared/
  schemas/                  (sudah ada) + studio.ts, scan.ts, report.ts, user.ts, api.ts (Page, ApiError)
  constants/                (sudah ada) + roles.ts, limits.ts
app/
  pages/studio/**           layout `studio` (butuh login)
  pages/reports/**          layout `practice` atau `studio`
  pages/login.vue, account/**
  components/studio/**, components/report/**, components/scan/**
  features/studio/**, features/reports/**   logika murni (diff, validasi form)
```

## Pekerjaan latar (job)

OCR bisa makan 10–60 detik per halaman, jadi tidak boleh di request upload.

1. `POST /api/studio/scans` menyimpan file ke storage, membuat baris `scan_jobs` (`status = queued`), lalu memicu worker (`event.waitUntil(fetch('/api/internal/jobs/run'))`) dan langsung membalas `202` + id job.
2. Worker mengambil job dengan `SELECT … FOR UPDATE SKIP LOCKED`, set `processing`, jalankan `scan.job.ts`, set `needs_review` atau `failed` (dengan `attempts` dan `last_error`).
3. Cron Vercel tiap beberapa menit memanggil worker yang sama untuk job yang macet/gagal (maks. 3 kali coba).
4. Browser memantau status dengan polling ringan (`GET /api/studio/scans/:id`, tiap 3 detik selama `queued/processing`).

Kalau volume besar nanti, ganti pemicu dengan antrean khusus (mis. Supabase
Queues/pgmq atau Vercel Queues) tanpa mengubah `scan.job.ts`.

## Cache

- Katalog publik dan paket terbit: `Cache-Control: s-maxage=300, stale-while-revalidate` di CDN + invalidasi saat publish (route rules / tag).
- Data milik user tidak pernah di-cache di CDN (`private, no-store`).
