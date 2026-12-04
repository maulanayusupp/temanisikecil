# 3. Model data & migrasi dari JSON

PostgreSQL, dikelola Drizzle. Skema ada di `apps/api/src/db/schema/*.ts`
(sumber kebenaran; tabel di bawah ringkasan). Nama tabel jamak `snake_case`
(`users`, `scan_jobs`), di bawah kadang ditulis tunggal. Id tabel konten
`uuid` (`gen_random_uuid()`); id tabel auth `text` berisi UUID dari Better Auth.
**Status:** tabel bertanda ✅ sudah ada di migrasi `0000_init`; sisanya rencana. Semua tabel punya `created_at`, `updated_at` (`timestamptz`). Tabel
konten punya `deleted_at` (soft delete) supaya laporan lama tetap bisa merujuk.

## Diagram ringkas

```
user ─┬─< child_profile ─< practice_session ─< attempt >─ question
      │                          │
      ├─< paper ─< question ─< question_option
      │     │         └─< question_media >─ media
      │     └─< paper_collection_item >─ collection
      ├─< media
      ├─< scan_job ─< scan_page
      │                 └─ (draft paper, origin = scan)
      └─< audit_log
```

## Tabel

### Akun ✅ (Better Auth + plugin admin, ditambah kolom kita)

| Tabel | Kolom penting |
| --- | --- |
| `users` | id, name, email (unik, huruf kecil), email_verified, image, **role** (`member` \| `author` \| `admin`, default `member`), banned, ban_reason, ban_expires, **plan** (`free`), locale (`id`\|`en`) |
| `sessions` | token (unik), expires_at, ip_address, user_agent, user_id, impersonated_by |
| `accounts` | provider_id (`credential` = email+sandi, `google`), account_id, user_id, password (hash, hanya `credential`), token OAuth |
| `verifications` | token verifikasi email, reset sandi, hapus akun (sekali pakai, ada kedaluwarsa) |
| `rate_limits` | penghitung rate limit Better Auth (di Postgres agar berlaku di semua instance) |

### Anak

| `child_profile` | |
| --- | --- |
| id, parent_user_id → user | pemilik |
| nickname (≤ 30 karakter) | **bukan nama lengkap** |
| birth_year (nullable) | untuk menyarankan level, bukan tanggal lahir |
| level_hint (`paud`\|`tk-a`\|`tk-b`, nullable) | |
| avatar (pilihan dari set ilustrasi, bukan foto) | |

### Materi (✅ `papers`, `questions`, `question_options`, `media`, `question_media`; lainnya rencana)

| `paper` | |
| --- | --- |
| id, **slug** (unik, dipakai URL; paket OSN memakai id lama mis. `s1-penyisihan-matematika-paud`) | |
| origin (`osn`\|`manual`\|`user`\|`scan`) | sama dengan `PaperOriginSchema` |
| owner_id → user (null = milik sistem/OSN) | |
| title, description | |
| subject, level, season (nullable), round (nullable) | enum sama dengan skema sekarang |
| visibility (`private`\|`unlisted`\|`public`) | `unlisted` = bisa dibuka lewat link |
| publish_status (`draft`\|`in_review`\|`published`\|`archived`) | publik perlu `in_review` → admin |
| version (int) | naik setiap kali paket terbit diubah |
| printed (jsonb) | masthead OSN (kutipan asli) |
| layout_source, answer_source, verified, warnings (jsonb) | metadata impor OSN |
| question_count, playable_count | dihitung ulang saat simpan (denormalisasi untuk katalog) |
| published_at, deleted_at | |

| `question` | |
| --- | --- |
| id, paper_id → paper | |
| **legacy_id** (unik, nullable) | id lama `<paper>-qNN`, supaya catatan latihan di browser bisa diimpor |
| position (int) | urutan di paket |
| type (`multiple-choice`, nanti tipe lain) | |
| prompt (text, nullable), explanation (text, nullable) | |
| answer_key (`a`–`d`, nullable) | |
| status (`ok`\|`needs-review`\|`draft`) | hanya `ok` + ada kunci yang disajikan |
| deleted_at | |

| `question_option` | question_id, key (`a`–`d`), text (nullable), position; unik (question_id, key) |
| --- | --- |
| `media` | id, owner_id, bucket, storage_key, mime, width, height, bytes, sha256 (dedupe), alt |
| `question_media` | question_id, option_key (null = gambar soal), media_id, position |
| `collection` / `collection_item` | koleksi/folder materi milik user (fase B5) |
| `skill` / `question_skill` | label kemampuan (berhitung, mengenal huruf, …) untuk laporan per kemampuan (opsional, B4+) |

### Latihan & laporan

| `practice_session` | |
| --- | --- |
| id, user_id, child_profile_id (nullable) | |
| paper_id, paper_version | versi paket saat dikerjakan |
| mode (`full`\|`focused`\|`shuffled`) | `focused` (ulang yang salah) **tidak** dihitung ke skor terbaik, sama seperti sekarang |
| seed, started_at, finished_at (nullable = belum selesai, menggantikan "resume" lokal) | |
| total, correct, score | diisi saat selesai |
| source (`web`\|`imported-local`) | |

| `attempt` | session_id, question_id, chosen, correct, tries (1–n), time_ms (nullable), answered_at; unik (session_id, question_id) |
| --- | --- |

### Scan ✅

| `scan_jobs` | id, owner_id, status (`uploaded`\|`queued`\|`processing`\|`needs_review`\|`published`\|`failed`\|`discarded`), title, subject, level, source_kind (`images`\|`pdf`), file_count, page_count, model, prompt_version, input_tokens, output_tokens, cost_usd, attempts, last_error, draft_paper_id, idempotency_key (unik per owner), started_at, finished_at, purge_after |
| --- | --- |
| `scan_files` | job_id, position, original_name, media_id (file asli di bucket privat) |
| `scan_pages` | job_id, position, status (`pending`\|`extracted`\|`needs_manual`\|`failed`), media_id (halaman yang sudah dinormalisasi), result (jsonb, `ScanPageResult` tervalidasi Zod), confidence, warnings, error |

Catatan reviewer per soal (masalah dari `reviewQuestion`) disimpan di
`papers.meta.reviewNotes[questionId]` sampai layar review dibuat.

### Audit ✅

| `audit_log` | id, actor_id, action (`paper.publish`, `paper.delete`, `user.role.change`, …), entity, entity_id, diff (jsonb), ip_hash, created_at |
| --- | --- |

## Index penting

- `paper (publish_status, visibility, subject, level)` untuk katalog.
- `paper (owner_id, updated_at desc)` untuk studio.
- `question (paper_id, position)`.
- `practice_session (child_profile_id, finished_at desc)`, `practice_session (user_id, paper_id)`.
- `attempt (question_id)` untuk statistik soal.

## Hubungan dengan skema Zod sekarang

`shared/schemas/paper.ts` sudah punya `origin`, `ownerId`, `visibility`,
`publishStatus`, `createdAt`, `updatedAt` (opsional). Repository DB memetakan
baris ke bentuk `Paper`/`CatalogEntry` yang **sama** dengan JSON sekarang,
jadi halaman dan API publik tidak berubah. Kolom baru (description, version,
explanation) ditambahkan ke skema sebagai opsional dulu.

## Migrasi dari JSON (fase B0)

1. `npm run db:migrate` (di `apps/api`) membuat tabel di staging.
2. `npm run db:seed:content` (belum ada) membaca `content/generated/*.json` (melewati `PaperSchema.parse`) dan meng-upsert ke `paper`/`question`/`question_option`/`media`, berdasarkan `slug` dan `legacy_id` (idempoten, aman dijalankan ulang).
3. Gambar `public/soal/**` **tetap** di `public/` dulu (sudah di CDN). `media.storage_key` menyimpan path publik; dipindah ke storage nanti kalau perlu.
4. Buat `GET /api/papers` dan `GET /api/papers/:slug` di NestJS yang menghasilkan bentuk `CatalogEntry`/`Paper` yang **sama** dengan API Nuxt sekarang.
5. Bandingkan otomatis: script `compare:content` memanggil API Nuxt lama dan API NestJS untuk ke-60 paket dan memastikan hasilnya identik. Baru setelah itu Nuxt diarahkan ke API baru dan `server/api/papers` + `server/repositories/json` dihapus.
6. Pipeline `soal:import` tetap menulis JSON; langkah 2 dijalankan setelah impor. (Nanti bisa diubah agar menulis langsung ke DB.)

Catatan latihan di browser (`tsk-practice-progress-v1`, `tsk-practice-resume-v1`)
diimpor saat login pertama lewat `POST /api/me/import-local` (dipetakan via
`legacy_id`), lalu localStorage dikosongkan setelah sukses.
