/** Plain, bilingual-ready email copy. Keep it short; parents read it on phones. */
export function verifyEmailText(name: string, url: string) {
  return {
    subject: 'Konfirmasi email Temanisikecil',
    text: `Halo ${name},\n\nKetuk tautan ini untuk mengonfirmasi email kamu:\n${url}\n\nTautan berlaku 24 jam. Kalau kamu tidak mendaftar, abaikan email ini.`,
  }
}

export function resetPasswordText(name: string, url: string) {
  return {
    subject: 'Atur ulang kata sandi Temanisikecil',
    text: `Halo ${name},\n\nKetuk tautan ini untuk membuat kata sandi baru:\n${url}\n\nTautan berlaku 1 jam dan hanya bisa dipakai sekali. Kalau kamu tidak memintanya, abaikan email ini; kata sandi kamu tidak berubah.`,
  }
}

export function deleteAccountText(name: string, url: string) {
  return {
    subject: 'Konfirmasi hapus akun Temanisikecil',
    text: `Halo ${name},\n\nKetuk tautan ini untuk menghapus akun dan semua data latihan anak secara permanen:\n${url}\n\nKalau kamu tidak memintanya, abaikan email ini.`,
  }
}
