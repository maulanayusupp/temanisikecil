// Data produk & kelompok usia (dipakai di beberapa komponen home).
// `price` (angka rupiah, harga termurah) diisi null sampai sumber harga tersedia;
// kartu produk menyembunyikan baris harga bila null.
export const LYNK_STORE = 'https://lynk.id/temanisikecil'
export const INSTAGRAM = 'https://www.instagram.com/temanisikecil'

export const AGE_GROUPS = [
  { id: '2-3', label: '2–3 tahun', tint: '#E0F2FE', ink: '#0369A1' },
  { id: '3-4', label: '3–4 tahun', tint: '#DCFCE7', ink: '#15803D' },
  { id: '4-5', label: '4–5 tahun', tint: '#FFE4E6', ink: '#BE123C' },
  { id: '5+', label: '5+ coding', tint: '#EDE9FE', ink: '#6D28D9' },
]

const WORKSHEET_SKILLS = ['Motorik halus', 'Kreativitas', 'Problem solving']
const CODING_SKILLS = ['Logika', 'Pola & algoritma', 'Problem solving']

export const PRODUCTS = [
  { id: 'ws-2-3', age: '2-3', cover: 'a', name: 'Worksheet Anak 2–3 Tahun', href: 'https://lynk.id/temanisikecil/ElDE5OM', fallback: '/assets/images/products/1.png', price: null, skills: WORKSHEET_SKILLS },
  { id: 'ws-3-4', age: '3-4', cover: 'b', name: 'Worksheet Anak 3–4 Tahun', href: 'https://lynk.id/temanisikecil/QgRrXya', fallback: '/assets/images/products/2.png', price: null, skills: WORKSHEET_SKILLS },
  { id: 'ws-4-5', age: '4-5', cover: 'c', name: 'Worksheet Anak 4–5 Tahun', href: 'https://lynk.id/temanisikecil/E9wXaKM', fallback: '/assets/images/products/3.png', price: null, skills: WORKSHEET_SKILLS },
  { id: 'code-1', age: '5+', cover: 'd', name: 'Coding Worksheet Stage 1', href: 'https://lynk.id/temanisikecil/pb5jWnm', fallback: '/assets/images/products/4.png', price: null, skills: CODING_SKILLS },
  { id: 'code-2', age: '5+', cover: 'e', name: 'Coding Worksheet Stage 2', href: 'https://lynk.id/temanisikecil/Lp91y6b', fallback: '/assets/images/products/5.png', price: null, skills: CODING_SKILLS },
]

export const SITE_URL = 'https://www.temanisikecil.com'

// Dipakai di FAQ (components/home/Faq.vue) dan FAQPage JSON-LD (nuxt.config.ts)
export const FAQS = [
  { q: 'Formatnya apa?', a: 'PDF digital, bisa dicetak sepuasnya dan diakses kapan saja.' },
  { q: 'Bisa dipakai tanpa printer?', a: 'Bisa dibuka di HP, iPad, atau tablet.' },
  { q: 'Cocok untuk usia berapa?', a: 'Tersedia worksheet per usia untuk 2–5 tahun, dan worksheet coding untuk usia 5+.' },
  { q: 'Bagaimana cara belinya?', a: 'Klik tombol Beli di sini pada produk pilihan, lalu selesaikan pembayaran. Link download langsung dikirim ke email kamu.' },
  { q: 'Ukuran kertasnya apa?', a: 'Ukuran A4, siap dicetak di rumah.' },
  { q: 'Bagaimana file dikirim setelah bayar?', a: 'Setelah pembayaran berhasil, link download dikirim ke email kamu.' },
  { q: 'Kalau file hilang, bisa diunduh ulang?', a: 'Bisa. Unduh ulang lewat link di email pembelian kamu.' },
  { q: 'Metode pembayaran apa saja?', a: 'Pilihannya tampil di halaman pembayaran, misalnya transfer bank. Metode yang tersedia mengikuti platform pembayaran.' },
  { q: 'Apa beda Coding Stage 1 dan Stage 2?', a: 'Bedanya di tingkat kesulitan. Stage 1 untuk pemula, Stage 2 lanjutan setelah menyelesaikan Stage 1.' },
  { q: 'Boleh dipakai untuk sekolah atau dijual ulang?', a: 'Worksheet hanya untuk pemakaian pribadi dan keluarga. File tidak boleh dijual ulang, dibagikan, atau digandakan untuk kelas maupun sekolah.' },
  { q: 'Apakah bisa refund?', a: 'Karena berupa produk digital, pembelian tidak dapat dikembalikan atau di-refund. Yuk cek dulu contoh isinya di bagian "Intip isinya" sebelum membeli.' },
]
// TODO(owner): jumlah halaman per worksheet belum diketahui. Jangan tampilkan sampai ada datanya.

export const LEGAL_UPDATED = '4 Desember 2026'

export const formatRupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export const ageById = (id) => AGE_GROUPS.find((a) => a.id === id) || AGE_GROUPS[0]
