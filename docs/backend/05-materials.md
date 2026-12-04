# 5. Materi (CRUD) & manajemen materi

## Alur hidup sebuah paket soal

```
draft ──(lengkap & valid)──> published (private / unlisted)
  │                                │
  └──(minta publik)──> in_review ──(admin setuju)──> published (public)
                           │
                           └──(admin tolak + alasan)──> draft
published ──(arsip)──> archived      (tidak muncul di daftar, link lama tetap jalan untuk pemilik)
```

- Paket **tidak bisa terbit** kalau ada soal tanpa kunci, pilihan kurang dari 2, huruf ganda, atau gambar hilang. Validasi memakai aturan yang sama dengan `scripts/soal/lib/manual-paper.mjs` (dipindah ke `packages/shared` agar dipakai API dan form di Nuxt).
- Mengedit paket yang sudah terbit menaikkan `version`. Sesi latihan lama menyimpan `paper_version`, dan soal yang dihapus hanya di-soft-delete, jadi laporan lama tidak rusak.
- Paket OSN (`origin = osn`) hanya bisa diubah admin, dan perubahan disimpan juga sebagai override supaya impor ulang tidak menimpanya.

## Studio (UI)

| Halaman | Isi |
| --- | --- |
| `/studio` | Daftar materi saya: saring status, mata pelajaran, level; cari judul; tombol "Buat paket" dan "Scan soal" |
| `/studio/papers/new` | Judul, mata pelajaran, level, deskripsi |
| `/studio/papers/:id` | Editor: daftar soal (seret untuk mengurutkan), tambah/duplikat/hapus soal, pratinjau seperti yang dilihat anak, tombol Terbitkan |
| Editor soal | Pertanyaan (teks), gambar soal, 2–4 pilihan (teks dan/atau gambar), pilih kunci, penjelasan opsional |
| `/studio/scans/:id` | Review hasil scan (lihat dokumen OCR) |

Simpan otomatis tiap beberapa detik (`PATCH`), dengan penanda "Tersimpan".
Konflik dua tab: kirim `version`/`updated_at`; server menolak dengan `409`
kalau sudah berubah.

## Upload gambar

1. Browser minta izin upload: `POST /api/studio/media` (ukuran, tipe) → server cek kuota & tipe (PNG/JPG/WebP/HEIC), balas URL upload bertanda tangan (berlaku beberapa menit).
2. Browser upload langsung ke Storage (tidak lewat API, hemat bandwidth).
3. `POST /api/studio/media/:id/complete` → server mengecek file (tipe asli dari isi file, bukan nama), mengubah ke WebP lebar maks. 1.200 px dengan `sharp`, menghapus metadata EXIF (lokasi!), menghitung `sha256` untuk dedupe. Helper `normalisePage`/`cropPicture` dari modul scan dipakai ulang.
4. Gambar materi publik disalin ke bucket publik saat terbit; materi privat diberikan lewat signed URL berumur pendek.

## Manajemen materi (B5)

- **Koleksi**: kelompokkan paket ("Minggu 1", "Persiapan OSN").
- **Bagikan**: `unlisted` membuat link yang bisa dibuka siapa saja tanpa login; bisa dicabut (ganti slug).
- **Duplikat**: salin paket publik/OSN ke studio sendiri untuk dimodifikasi (origin `user`, sumber dicatat).
- **Arsip & hapus**: hapus = soft delete 30 hari, lalu dibersihkan job harian (file storage ikut dihapus kalau tidak dipakai paket lain).
- **Impor/ekspor**: ekspor paket ke JSON (format `content/manual`) dan impor balik.
