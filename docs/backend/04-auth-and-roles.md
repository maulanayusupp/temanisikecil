# 4. Login, role, izin, dan edge case

Kode: `apps/api/src/auth/auth.ts` (semua opsi Better Auth, dengan komentar),
`apps/api/src/auth/roles.ts` (role, izin, kuota). Test:
`apps/api/test/auth.e2e.spec.ts`.

## Login

- **Better Auth 1.7** di dalam NestJS lewat `@thallesp/nestjs-better-auth`. Endpoint di `/api/auth/*` (mis. `POST /api/auth/sign-up/email`, `POST /api/auth/sign-in/email`, `GET /api/auth/verify-email`, `POST /api/auth/request-password-reset`, `POST /api/auth/reset-password`, `POST /api/auth/sign-in/social` untuk Google, `GET /api/auth/get-session`, `POST /api/auth/sign-out`).
- Cara masuk: **email + kata sandi** (verifikasi email wajib) dan **Google** (aktif bila `GOOGLE_CLIENT_ID/SECRET` diisi; `prompt: select_account` karena HP keluarga sering dipakai bersama). WhatsApp OTP bisa ditambah nanti (penyedia berbayar).
- Sesi: cookie `tsk.session_token`, `httpOnly`, `SameSite=Lax`, `Secure` di produksi; berlaku 30 hari, diperpanjang paling sering sekali sehari; cache cookie 5 menit (blokir/cabut sesi berlaku paling lambat 5 menit).
- **Guard global**: semua rute API butuh sesi, kecuali yang diberi `@AllowAnonymous()` (mis. `/api/health`, nanti katalog publik) atau `@OptionalAuth()`.
- Latihan soal **tetap bisa tanpa login**.
- `baseURL` Better Auth = domain web (`APP_URL`), karena API dipanggil lewat proxy Nuxt. Link di email dan callback Google memakai domain web.

## Role

| Role | Siapa | Bisa |
| --- | --- | --- |
| `member` | Default setiap akun | Latihan, profil anak, laporan anak sendiri, materi privat/unlisted, scan 20 halaman/bulan |
| `author` | Guru/kontributor yang disetujui admin | + mengajukan materi publik, scan 200 halaman/bulan |
| `admin` | Pemilik / tim | Moderasi, kelola user & role (endpoint plugin admin Better Auth), scan tanpa batas |

- Role disimpan di `users.role` lewat **plugin admin** Better Auth, dengan access control (`roles.ts`): izin `paper: create | submit-public | moderate | edit-system`, `scan: create`, plus izin bawaan plugin admin untuk kelola user/sesi.
- Di controller: `@Roles(['admin'])` untuk rute admin, atau `@UserHasPermission({ permission: { paper: ['moderate'] } })`.
- **Kepemilikan** (paket ini milik saya? anak ini anak saya?) dicek di service, bukan lewat role. Milik orang lain dijawab **404** (bukan 403) supaya id tidak bisa ditebak-tebak.
- Admin pertama: email di `ADMIN_EMAILS` otomatis jadi admin saat mendaftar. Setelah itu role diubah lewat panel admin.
- Nanti untuk sekolah: plugin organization Better Auth (sekolah → kelas → guru/murid).

## Kuota

| | member | author | admin |
| --- | --- | --- | --- |
| Halaman scan / bulan (zona Asia/Jakarta) | 20 | 200 | tanpa batas |
| File per scan / halaman per scan | 20 / 20 | 20 / 20 | 20 / 20 |
| Ukuran per file | 15 MB | 15 MB | 15 MB |

Angka di `roles.ts` (`SCAN_PAGE_QUOTA`) dan env `SCAN_MAX_*`. Scan yang
dibuang tidak dihitung.

## Edge case yang sudah ditangani

| Kasus | Penanganan | Test |
| --- | --- | --- |
| Daftar pakai email orang lain | Tidak ada sesi sebelum email diverifikasi (`requireEmailVerification`); masuk sebelum verifikasi → 403 `EMAIL_NOT_VERIFIED` dan link dikirim ulang | ✅ |
| Email huruf besar/kecil berbeda | Disimpan huruf kecil; `Test@x.com` dan `test@x.com` akun yang sama | ✅ |
| Cek apakah email sudah terdaftar (enumerasi) | Daftar ulang dengan email terpakai dijawab sama seperti pendaftaran baru; pemilik email diberi tahu lewat email. Minta reset sandi untuk email yang tidak ada juga dijawab 200 | ✅ |
| Klien mengirim `role: 'admin'` atau `plan` saat daftar | Field `input: false`; role ditentukan server (member, atau admin dari `ADMIN_EMAILS`) | ✅ |
| Pengambilalihan akun lewat Google (penyerang daftar duluan dengan email korban, belum diverifikasi) | Google hanya ditautkan otomatis ke akun email yang **sudah terverifikasi** (`trustedProviders: ['google']` + gerbang `requireLocalEmailVerified` Better Auth) | pustaka |
| CSRF dari situs lain | Better Auth menolak request dengan `Origin` yang tidak ada di `trustedOrigins` (kita paksa tetap aktif di test) + cookie `SameSite=Lax` | ✅ |
| Tebak sandi berulang | Rate limit Better Auth di Postgres: masuk 5/menit, daftar 3/menit, reset & kirim verifikasi 3/5 menit per IP; plus throttler umum 120/menit per user atau IP | ✅ |
| IP palsu lewat header | `trust proxy` sesuai jumlah proxy (`TRUST_PROXY_HOPS`); Better Auth membaca `x-forwarded-for` | sebagian |
| Sandi terlalu pendek/panjang | 8–128 karakter (batas atas mencegah hashing yang sangat mahal) | ✅ |
| Link reset dipakai dua kali / sudah lama | Token sekali pakai, berlaku 1 jam | ✅ |
| Sesi lama setelah sandi direset | Semua sesi dicabut (`revokeSessionsOnPasswordReset`) | ✅ |
| Hapus akun tidak sengaja | Butuh konfirmasi lewat email + sesi yang masih "segar" (≤ 1 hari) | belum |
| Pengguna diblokir | Plugin admin menolak masuk dengan pesan jelas; sesi yang ada habis paling lambat 5 menit | belum |
| Nilai `locale` aneh | Hanya `id`/`en`; selain itu 400 | ✅ |
| Hash sandi bocor ke respons | `/api/me` dan `get-session` tidak pernah memuat `password`; hash hanya di `accounts` provider `credential` | ✅ |
| Email gagal terkirim | Kegagalan dicatat di log, tidak memutus alur; pengguna bisa minta link baru (dibatasi rate limit) | — |
| HP dipakai bersama | Google selalu menampilkan pilihan akun; tombol keluar mencabut sesi di server | — |

## Yang belum

- Halaman login di Nuxt, email sungguhan (Resend + SPF/DKIM), hapus akun lengkap (data anak + file), panel admin, 2FA untuk admin (plugin `twoFactor`), "keluar dari semua perangkat" di UI.
