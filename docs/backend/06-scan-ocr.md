# 6. Scan / upload soal jadi soal digital

Tujuan: orang memotret atau men-scan lembar soal kertas, atau mengunggah PDF,
lalu sistem membuat **draf** paket soal (pertanyaan, pilihan, gambar yang
sudah dipotong, kunci jawaban yang ditandai). Manusia mengecek, baru terbit.
Tidak ada hasil scan yang tayang tanpa dicek.

Kode: `apps/api/src/scans/` (upload, pipeline, helper) dan `apps/api/src/ocr/`
(extractor). Test: `apps/api/test/scans.e2e.spec.ts`,
`apps/api/src/scans/helpers/helpers.spec.ts`.

## Alur

```
Browser                API (scans.service)                Worker (scan-pipeline)
  │ POST /api/studio/scans  ─▶ cek login, kuota, file
  │  (1 PDF atau 1–20 foto)    simpan file asli (bucket privat)
  │                            scan_jobs = uploaded → queued ─▶ BullMQ "process-scan"
  │ ◀── 202 { id, status }                                      │
  │                                                             ▼
  │                                           klaim job (processing)
  │                                           PDF → PNG per halaman (pdftoppm)
  │                                           normalisasi tiap halaman (sharp)
  │                                           ekstraksi per halaman (Claude / fake)
  │                                           kunci jawaban + daftar masalah per soal
  │                                           potong gambar, putihkan tanda jawaban
  │                                           buat paket draft (privat)
  │ GET /api/studio/scans/:id (polling 3 dtk) ◀── needs_review / failed
  │ layar review (belum dibuat) ─▶ ubah, pilih kunci, tandai ok ─▶ terbit
```

## Helper (sudah ada)

| Helper | File | Fungsi | Edge case |
| --- | --- | --- | --- |
| Deteksi tipe file | `helpers/file-type.ts` | Baca byte awal: JPG, PNG, WebP, HEIC, PDF | Nama file dan Content-Type diabaikan; SVG (bisa berisi skrip), GIF, Office, file < 12 byte ditolak |
| PDF | `helpers/pdf.ts` | Hitung halaman (`pdfinfo`), render PNG 150 dpi (`pdftoppm`) | PDF terkunci sandi → pesan jelas; PDF rusak ditolak saat upload; batas halaman dicek sebelum render; timeout per perintah; folder sementara selalu dihapus |
| Normalisasi halaman | `helpers/image.ts` | Putar sesuai EXIF, latar transparan jadi putih, kecilkan ke sisi panjang 1.600 px, WebP | Foto HP yang tersimpan miring; **metadata (lokasi GPS, perangkat) dihapus**; tidak pernah memperbesar; peringatan bila resolusi terlalu kecil; menolak "bom dekompresi" (> 60 juta piksel) |
| Potong gambar | `helpers/crop.ts` | Kotak relatif (0–1) → piksel, beri padding 1%, potong | Kotak di tepi dijepit ke dalam gambar; kotak terlalu kecil dibuang; **tanda jawaban (stabilo/lingkaran/centang) yang masuk ke gambar pilihan diputihkan** agar anak tidak melihat jawabannya |
| Kunci jawaban & cek soal | `helpers/answer-key.ts` | Tentukan kunci dari tanda yang terlihat + daftar masalah | Kunci hanya diambil kalau ada bukti tanda; huruf yang tidak ada di pilihan, pilihan < 2, huruf ganda/loncat, pilihan kosong, soal tanpa teks dan gambar, keyakinan < 0,6 → `needs-review` |
| Skema hasil | `scan-result.schema.ts` | Dua lapis Zod: format untuk model (sederhana) dan validasi ketat milik kita | Kotak di luar halaman, teks terlalu panjang, terlalu banyak soal/pilihan ditolak |

## Ekstraksi (OCR)

- **Kenapa model vision, bukan OCR biasa:** OCR biasa (mis. Google Cloud Vision, $1,50 per 1.000 halaman) hanya memberi teks dan posisi; kita masih harus menebak mana soal, pilihan, gambar, dan jawaban. Model vision langsung mengembalikan **JSON sesuai skema** kita.
- **Provider** dipilih lewat `OCR_PROVIDER`: `claude` (produksi) atau `fake` (dev/test, tanpa jaringan dan biaya).
- **Claude:** `client.beta.messages.parse` dengan `output_config.format` = skema Zod (`betaZodOutputFormat`), `effort: medium`, **fallback server-side** (`server-side-fallback-2026-07-01`, `fallbacks: 'default'`) bila model menolak halaman. SDK sudah mencoba ulang 429/5xx/timeout (`maxRetries: 3`).
- **Prompt** (`ocr/prompt.ts`, versi `scan-v1`): kutip teks apa adanya, jangan mengarang, `null` kalau ragu, pilihan selalu a–d, kotak gambar relatif, catat posisi tanda jawaban, **abaikan nama/tulisan tangan anak**. Ubah prompt = naikkan `PROMPT_VERSION`.
- **Model:** default `claude-opus-5-5` (`OCR_MODEL`). Biaya dicatat per job (`input_tokens`, `output_tokens`, `cost_usd`, `model`, `prompt_version`).

Perkiraan biaya per halaman (± 1.600 token masuk, ± 1.500 token keluar):

| Model | Harga per juta token (masuk / keluar) | ± per halaman | 1.000 halaman |
| --- | --- | --- | --- |
| Claude Opus 5.5 (default) | $4 / $20 | ± $0,04 | ± $40 |
| Claude Sonnet 5.5 | $2 / $10 | ± $0,02 | ± $20 |
| Claude Haiku 5.5 | $0,10 / $0,50 | ± $0,001 | ± $1 |

Pindah ke model yang lebih murah adalah keputusan pemilik, **setelah**
mengukur akurasinya di set uji (di bawah). Untuk scan besar yang tidak
mendesak, Batch API memberi diskon 50% (belum dibuat).

Untuk berkas **digital** asli (`.docx`/`.pdf` yang teksnya bisa dipilih),
pipeline deterministik `scripts/soal` tetap lebih akurat dan tetap dipakai.

## Aturan upload

| Aturan | Nilai | Error |
| --- | --- | --- |
| Isi | 1 PDF, **atau** 1–20 foto; tidak boleh campur | 400 `VALIDATION_FAILED` / `TOO_MANY_FILES` |
| Tipe | JPG, PNG, WebP, HEIC, PDF (dicek dari isi) | 415 `UNSUPPORTED_FILE` (+ `details.index`) |
| Ukuran per file | 15 MB (`SCAN_MAX_FILE_MB`) | 413 `FILE_TOO_LARGE` |
| Halaman per scan | 20 (`SCAN_MAX_PAGES`) | 400 `TOO_MANY_PAGES` |
| PDF bersandi / rusak | ditolak | 400 `UNSUPPORTED_FILE` |
| Kuota bulanan | lihat dokumen 04 | 429 `QUOTA_EXCEEDED` (+ `used`, `limit`) |
| Kirim ulang (jaringan putus) | header `Idempotency-Key` → job yang sama | — |
| Batas request | 10 upload/menit per user | 429 `RATE_LIMITED` |

## Status job

`uploaded` → `queued` → `processing` → `needs_review` (draf siap) atau
`failed` (tidak ada halaman yang terbaca, atau 3x gagal). Dari `failed` bisa
`retry`. `discard` kapan saja kecuali saat `processing` atau sudah
`published`. Halaman yang gagal dibaca ditandai `needs_manual` (diisi manual
di layar review), job tetap lanjut dengan halaman lain.

## Layar review (belum dibuat, fase B3)

Gambar halaman di kiri, soal hasil di kanan; ubah teks, geser/ubah kotak
potongan, pilih kunci, hapus soal yang salah baca, tambah soal yang terlewat.
Masalah per soal dari `reviewQuestion` ditampilkan sebagai daftar periksa.
Soal baru bisa `ok` setelah dicek; tombol Terbitkan memakai validasi yang
sama dengan editor materi.

## Kualitas & pengujian

- Siapkan **set uji** 30–50 foto soal asli (berbagai HP, cahaya, tulisan tangan, stabilo). Ukur: soal terdeteksi, teks benar, pilihan lengkap, kunci benar, kotak gambar tepat.
- Target sebelum dibuka ke publik: ≥ 90% soal terdeteksi lengkap, kunci yang ditandai terbaca ≥ 95%, dan **0** soal tayang tanpa review.

## Privasi

- Foto lembar soal bisa memuat nama/tulisan anak. UI meminta menutup nama; prompt melarang menyalin data pribadi; metadata foto dihapus.
- Gambar dikirim ke Anthropic (AS) = **transfer data ke luar negeri**. Cantumkan di kebijakan privasi, minta persetujuan saat pertama kali scan.
- File asli dan gambar halaman **dihapus otomatis 30 hari** setelah job selesai (sweeper). Yang disimpan hanya potongan gambar soal.
