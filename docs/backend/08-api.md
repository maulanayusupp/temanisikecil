# 8. Desain API

REST JSON di bawah `/api`, disajikan NestJS (`apps/api`) dan diteruskan oleh
proxy Nuxt. Input divalidasi dengan skema Zod (`ZodPipe`); output ditulis
eksplisit di service (`toDto`). Endpoint bertanda ✅ sudah ada.

## Konvensi

- **Nama**: kata benda jamak, `kebab-case` (`/api/studio/papers/:id/questions`).
- **Auth**: cookie sesi Better Auth (`tsk.session_token`). Tidak ada token di localStorage. Semua rute butuh login kecuali yang ditandai publik.
- **Validasi**: `@Body(new ZodPipe(Schema))`, `@Param('id', new ZodPipe(z.uuid()))`. Gagal → `400 VALIDATION_FAILED` dengan `details: [{ path, message }]`.
- **Error** selalu berbentuk:
  ```json
  { "error": { "code": "PAPER_NOT_FOUND", "message": "…", "details": {} } }
  ```
  Kode (daftar lengkap di `apps/api/src/common/errors.ts`): `400 VALIDATION_FAILED | TOO_MANY_FILES | TOO_MANY_PAGES`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND | SCAN_NOT_FOUND`, `409 CONFLICT | INVALID_STATE`, `413 FILE_TOO_LARGE`, `415 UNSUPPORTED_FILE`, `422 CANNOT_PUBLISH` (rencana), `429 RATE_LIMITED | QUOTA_EXCEEDED`, `500 INTERNAL`. Endpoint `/api/auth/*` memakai bentuk error Better Auth (`{ code, message }`).
- **Paginasi**: cursor (`?cursor=…&limit=20`, maks. 100) → `{ items, nextCursor }`.
- **Konkurensi**: `PATCH` membawa `version`; tidak cocok → `409`.
- **Idempotensi**: `POST` yang membuat sesuatu dari klien (scan ✅, nanti sesi latihan dan impor lokal) menerima header `Idempotency-Key` (8–100 karakter `A-Za-z0-9_-`).
- **Versi**: belum perlu `/v1`. Perubahan yang merusak hanya untuk endpoint internal; endpoint publik hanya ditambah.

## Endpoint

### Publik (tanpa login) — sudah ada sebagian
| Metode | Path | Isi |
| --- | --- | --- |
| GET | `/api/papers` | Katalog paket publik terbit (sudah ada) |
| GET | `/api/papers/:slug` | Satu paket, **hanya soal yang bisa dimainkan** (sudah ada) |

### Auth (Better Auth) ✅
Lihat dokumen 04 untuk daftar endpoint `/api/auth/*`.

### Sistem
| GET | `/api/health` ✅ | Publik. `{ status: 'ok' }` atau 503 bila database mati |
| --- | --- | --- |

### Akun (`/api/me`)
| GET | `/api/me` ✅ | User + role + kuota scan |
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
| POST | `/api/studio/scans` ✅ | multipart: `files` (1 PDF atau 1–20 foto) + `title`, `subject`, `level` opsional → 202 `{ id, status, pageCount, ... }` |
| GET | `/api/studio/scans` ✅ | 50 scan terakhir saya |
| GET | `/api/studio/scans/:id` ✅ | Status + status per halaman + `draftPaperId` |
| POST | `/api/studio/scans/:id/retry` ✅ / `discard` ✅ | retry hanya dari `failed`; discard ditolak saat `processing`/`published` |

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
| — | (tidak ada endpoint worker) | Pekerjaan latar lewat BullMQ di proses worker, bukan lewat HTTP |
