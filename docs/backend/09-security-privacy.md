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

- **Semua akses data lewat server.** Browser tidak memegang kunci database. `SUPABASE_SERVICE_ROLE_KEY` hanya di server. RLS dinyalakan dengan deny-all untuk `anon`/`authenticated` sebagai lapisan kedua.
- **Izin dicek di server** di setiap handler (`can()`), tidak pernah mengandalkan sembunyi tombol di UI. Test untuk "user A tidak bisa membaca anak/paket privat user B".
- **Validasi input** dengan Zod di setiap endpoint; batas panjang teks dan jumlah soal/pilihan.
- **Skor dihitung di server** dari kunci jawaban; kunci tidak dikirim ke browser sebelum soal dijawab untuk sesi yang tersimpan di akun (latihan publik tanpa akun boleh tetap seperti sekarang).
- **Upload**: signed URL berumur pendek, cek tipe dari isi file, batas ukuran, hapus EXIF, ubah ke WebP. Tidak ada SVG dari pengguna (bisa berisi skrip).
- **Rate limit**: login, upload, scan, dan endpoint tulis (per user + per IP hash).
- **Header keamanan**: CSP (izinkan Google Fonts, gtag, Supabase storage), HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors 'none'`. Bisa memakai modul `nuxt-security`.
- **CSRF**: cookie `SameSite=Lax` + Better Auth origin check; endpoint tulis hanya menerima JSON.
- **Rahasia** hanya di environment variable Vercel; rotasi kalau ada yang bocor. Tidak ada `.env` di git (sudah di `.gitignore`).
- **Dependensi**: Dependabot/Renovate + `npm audit` di CI (saat ini ada peringatan audit dari dependensi lama yang perlu dibereskan).
- **Audit log** untuk aksi penting (publish, hapus, ubah role).
- **Backup & pemulihan**: lihat dokumen 01. Uji restore tiap kuartal.

## Hak pengguna

- Unduh semua data saya (`GET /api/me/export`), hapus akun (`DELETE /api/me`, data latihan anak ikut terhapus; materi publik bisa dialihkan ke anonim atau dihapus).
- Tarik persetujuan scan kapan saja.
- Kontak privasi tercantum di kebijakan privasi (saat ini Instagram; sebaiknya ditambah email khusus).

## Yang harus ikut diperbarui saat backend rilis

- `/kebijakan-privasi`: akun, profil anak, penyimpanan di Supabase (Singapura), OCR lewat Anthropic (AS), email, retensi, hak pengguna, kontak.
- `/syarat-ketentuan`: aturan materi buatan pengguna (hak cipta: hanya unggah soal yang boleh dipakai, larangan konten tidak pantas, moderasi).
- `/compliance` (kedua bahasa).
