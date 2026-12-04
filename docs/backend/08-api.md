# 8. Desain API

REST JSON di bawah `/api`, dibuat dengan file route Nitro. Semua input dan
output punya skema Zod di `shared/schemas`.

## Konvensi

- **Nama**: kata benda jamak, `kebab-case` (`/api/studio/papers/:id/questions`).
- **Auth**: cookie sesi (Better Auth). Tidak ada token di localStorage.
- **Validasi**: `readValidatedBody(event, Schema.parse)` / `getValidatedQuery`. Gagal → `400`.
- **Error** selalu berbentuk:
  ```json
  { "error": { "code": "PAPER_NOT_FOUND", "message": "…", "details": {} } }
  ```
  Kode: `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 *_NOT_FOUND`, `409 CONFLICT` (versi berubah), `413 FILE_TOO_LARGE`, `422 CANNOT_PUBLISH` (dengan daftar masalah per soal), `429 RATE_LIMITED`, `500 INTERNAL`.
- **Paginasi**: cursor (`?cursor=…&limit=20`, maks. 100) → `{ items, nextCursor }`.
- **Konkurensi**: `PATCH` membawa `version`; tidak cocok → `409`.
- **Idempotensi**: `POST` yang membuat sesuatu dari klien (sesi latihan, impor lokal) menerima `Idempotency-Key`.
- **Versi**: belum perlu `/v1`. Perubahan yang merusak hanya untuk endpoint internal; endpoint publik hanya ditambah.

## Endpoint

### Publik (tanpa login) — sudah ada sebagian
| Metode | Path | Isi |
| --- | --- | --- |
| GET | `/api/papers` | Katalog paket publik terbit (sudah ada) |
| GET | `/api/papers/:slug` | Satu paket, **hanya soal yang bisa dimainkan** (sudah ada) |

### Akun (`/api/me`)
| GET | `/api/me` | User + role + kuota |
| --- | --- | --- |
| GET/POST | `/api/me/children` | Daftar / tambah profil anak |
| PATCH/DELETE | `/api/me/children/:id` | |
| POST | `/api/me/sessions` | Mulai sesi (paper, child, mode, seed) |
| PATCH | `/api/me/sessions/:id` | Simpan jawaban (batch attempts) — menggantikan resume lokal |
| POST | `/api/me/sessions/:id/finish` | Selesai → skor dihitung **di server** (bukan dipercaya dari klien) |
| GET | `/api/me/sessions?paper=&child=&unfinished=1` | Riwayat / sesi yang bisa dilanjutkan |
| POST | `/api/me/import-local` | Impor catatan localStorage saat login pertama |
| DELETE | `/api/me` | Hapus akun + semua data (hak subjek data) |
| GET | `/api/me/export` | Unduh semua data saya (JSON) |

### Studio (`/api/studio`, butuh login)
| GET/POST | `/api/studio/papers` | Materi saya / buat paket |
| --- | --- | --- |
| GET/PATCH/DELETE | `/api/studio/papers/:id` | |
| POST | `/api/studio/papers/:id/questions` | Tambah soal |
| PATCH/DELETE | `/api/studio/papers/:id/questions/:qid` | |
| POST | `/api/studio/papers/:id/reorder` | Urutan soal |
| POST | `/api/studio/papers/:id/publish` | Validasi lengkap → terbit / `in_review` |
| POST | `/api/studio/papers/:id/duplicate` | |
| POST | `/api/studio/media` → `/:id/complete` | Upload bertanda tangan |
| POST | `/api/studio/scans` | Buat scan job (202) |
| GET | `/api/studio/scans/:id` | Status + hasil per halaman |
| POST | `/api/studio/scans/:id/retry` / `discard` | |

### Laporan
| GET | `/api/reports/children/:id?from=&to=` | Ringkasan anak |
| --- | --- | --- |
| GET | `/api/reports/children/:id/papers` | Per paket |
| GET | `/api/reports/papers/:id` | Statistik untuk pembuat materi (agregat) |
| POST | `/api/reports/children/:id/export` | Ekspor CSV/PDF (job) |

### Admin & internal
| GET | `/api/admin/review-queue` | Materi menunggu persetujuan publik |
| --- | --- | --- |
| POST | `/api/admin/papers/:id/approve` / `reject` | |
| PATCH | `/api/admin/users/:id` | Ubah role, blokir |
| POST | `/api/internal/jobs/run` | Worker (header `Authorization: Bearer CRON_SECRET`) |
