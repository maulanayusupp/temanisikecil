# 4. Login, role, dan izin

## Login

- **Better Auth** dengan adapter Drizzle; tabel di database kita sendiri.
- Cara masuk: **Google** (paling mudah untuk orang tua) dan **email** (magic link; password opsional). Nomor HP/WhatsApp OTP bisa ditambah nanti (butuh penyedia SMS/WA berbayar).
- Sesi: cookie `httpOnly`, `Secure`, `SameSite=Lax`; masa berlaku 30 hari, diperbarui saat dipakai. Logout menghapus sesi di DB.
- Latihan soal **tetap bisa tanpa login**. Tombol "Simpan ke akun" muncul setelah selesai latihan.
- Halaman yang butuh login: `/studio/**`, `/reports/**`, `/account/**`, `/admin/**` (middleware rute di app + pengecekan ulang di server; server selalu jadi penentu).

## Role

| Role | Siapa | Bisa |
| --- | --- | --- |
| `member` | Default setiap akun (orang tua) | Latihan, profil anak, laporan anak sendiri, **membuat materi privat/unlisted**, scan dengan kuota |
| `author` | Guru/kontributor yang disetujui admin | Semua di atas + mengajukan materi **publik**, kuota scan lebih besar |
| `admin` | Pemilik / tim | Moderasi materi publik, kelola user & role, lihat audit log, kelola paket OSN |

Nanti untuk sekolah: plugin **organization** Better Auth (sekolah → kelas →
guru/murid). Tidak dibangun sekarang, tapi `paper.owner_id` bisa
diperluas dengan `organization_id`.

## Izin (satu tempat)

`server/services/permissions.ts`:

```ts
can(user, 'paper:read', paper)     // published+public, atau unlisted via slug, atau pemilik, atau admin
can(user, 'paper:update', paper)   // pemilik (bukan OSN), atau admin
can(user, 'paper:publish-public', paper) // author/admin; member hanya private/unlisted
can(user, 'child:read', child)     // parent_user_id === user.id
can(user, 'report:read', child)    // sama dengan child:read
can(user, 'scan:create')           // cek kuota bulanan per plan/role
```

Setiap handler memanggil `can()`; ditolak → `403` dengan kode error yang
jelas. Ada test unit untuk tabel izin ini.

## Kuota & batas (awal)

| | member | author | admin |
| --- | --- | --- | --- |
| Halaman scan / bulan | 20 | 200 | tanpa batas |
| Paket soal privat | 50 | 500 | — |
| Ukuran upload per file | 10 MB | 10 MB | 20 MB |

Angka bisa diubah di `shared/constants/limits.ts`.
