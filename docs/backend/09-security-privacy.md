# 9. Keamanan, privasi, dan UU PDP

> Bukan nasihat hukum. Sebelum fitur akun dibuka ke publik, minta konsultan
> hukum memeriksa kebijakan privasi dan alur persetujuan.

## Konteks hukum (dicek Desember 2026)

- **UU No. 27/2022 (UU PDP)** sudah berlaku. Peraturan pelaksananya, **PP 33/2026**, ditandatangani 16 Juli 2026 dan **berlaku 16 Januari 2027**.
- Yang relevan untuk kita (ringkasan dari analisis firma hukum DFDL, bukan teks PP):
  - Dasar pemrosesan harus jelas (persetujuan, kontrak, dll.); persetujuan harus bebas, jelas, spesifik.
  - **Data anak** termasuk data pribadi yang bersifat spesifik dan butuh perlindungan khusus → persetujuan orang tua, data seminimal mungkin.
  - Permintaan subjek data (akses, koreksi, tarik persetujuan, hapus) ditangani dalam **3 × 24 jam**.
  - Kebocoran data: beri tahu subjek data dan otoritas dalam **3 × 24 jam** sejak dipastikan.
  - Wajib catatan aktivitas pemrosesan (ROPA) dan kebijakan retensi/insiden.
  - **Transfer ke luar negeri** (database di Singapura, OCR di AS) diatur bertingkat; mekanisme adequacy dan klausul baku bergantung pada lembaga pengawas yang **belum terbentuk**. Ini alasan utama perlu pemeriksaan hukum, dan alasan rancangan ini menyiapkan opsi hosting di Indonesia (dokumen 01).

## Minimisasi data (keputusan desain)

| Data | Disimpan? |
| --- | --- |
| Orang tua: nama, email, foto profil Google | Ya (untuk login) |
| Anak: nama panggilan, tahun lahir (opsional), avatar ilustrasi | Ya |
| Anak: nama lengkap, tanggal lahir, sekolah, foto, suara | **Tidak** |
| Jawaban & skor latihan | Ya, terhubung ke profil anak |
| Foto lembar soal (scan) | Sementara, dihapus 30 hari setelah selesai |
| IP address | Tidak disimpan mentah; hanya hash untuk rate limit/audit |

## Keamanan aplikasi

- **Semua akses data lewat API NestJS.** Browser tidak memegang kunci database atau storage. Kunci S3 hanya di API/worker. Kalau memakai Supabase, RLS dinyalakan dengan deny-all untuk `anon`/`authenticated` sebagai lapisan kedua.
- **Izin dicek di server**: role lewat Better Auth (`@Roles`, `@UserHasPermission`), kepemilikan di service (milik orang lain = 404), tidak pernah mengandalkan sembunyi tombol di UI. Test untuk "user A tidak bisa membaca anak/paket privat user B".
- **Validasi input** dengan Zod (`ZodPipe`) di setiap endpoint, env divalidasi saat start; batas panjang teks dan jumlah soal/pilihan.
- **Skor dihitung di server** dari kunci jawaban; kunci tidak dikirim ke browser sebelum soal dijawab untuk sesi yang tersimpan di akun (latihan publik tanpa akun boleh tetap seperti sekarang).
- **Upload**: cek tipe dari isi file (bukan nama), batas ukuran/jumlah/halaman, hapus EXIF/GPS, ubah ke WebP, tolak bom dekompresi, kunci storage dibuat server (bukan dari nama file). Tidak ada SVG dari pengguna (bisa berisi skrip). Detail: dokumen 06.
- **Rate limit**: Better Auth (login/daftar/reset, di Postgres) + throttler NestJS per user (atau per IP bila belum login; penting karena banyak pengguna seluler berbagi IP).
- **Header keamanan**: helmet di API (HSTS, nosniff, frame, referrer). CSP halaman diatur di Nuxt (izinkan Google Fonts, gtag).
- **CSRF**: cookie `SameSite=Lax` + pemeriksaan `Origin` Better Auth (dipaksa aktif juga di test).
- **Rahasia** hanya di environment variable platform hosting; rotasi kalau ada yang bocor. Tidak ada `.env` di git (sudah di `.gitignore`).
- **Dependensi**: Dependabot/Renovate + `npm audit` di CI (saat ini ada peringatan audit dari dependensi lama yang perlu dibereskan).
- **Audit log** untuk aksi penting (scan dibuat ✅; nanti publish, hapus, ubah role).
- **Log** JSON tanpa cookie, header authorization, atau isi upload.
- **Backup & pemulihan**: lihat dokumen 01. Uji restore tiap kuartal.

## Hak pengguna

- Unduh semua data saya (`GET /api/me/export`), hapus akun (`DELETE /api/me`, data latihan anak ikut terhapus; materi publik bisa dialihkan ke anonim atau dihapus).
- Tarik persetujuan scan kapan saja.
- Kontak privasi tercantum di kebijakan privasi (saat ini Instagram; sebaiknya ditambah email khusus).

## Yang harus ikut diperbarui saat backend rilis

- `/kebijakan-privasi`: akun, profil anak, penyimpanan di Supabase (Singapura), scan lewat Anthropic (AS), email, retensi (file scan 30 hari), hak pengguna, kontak.
- `/syarat-ketentuan`: aturan materi buatan pengguna (hak cipta: hanya unggah soal yang boleh dipakai, larangan konten tidak pantas, moderasi).
- `/compliance` (kedua bahasa).
