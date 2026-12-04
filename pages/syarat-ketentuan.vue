<template>
	<LegalPage title="Syarat & Ketentuan" eyebrow="Sebelum membeli">
		<p>
			Dengan membeli atau memakai produk Temanisikecil, kamu dianggap setuju dengan syarat dan ketentuan berikut.
		</p>

		<h2>Produk</h2>
		<p>
			Semua produk Temanisikecil adalah <strong>produk digital berupa file PDF</strong> yang bisa dibuka di perangkat
			dan dicetak sendiri di rumah. Tidak ada produk fisik yang dikirim.
		</p>

		<h2>Pembelian dan pembayaran</h2>
		<p>
			Pembelian diselesaikan di platform pembayaran pihak ketiga. Setelah pembayaran berhasil, file dikirim lewat
			platform tersebut. Proses pembayaran mengikuti ketentuan platform itu.
		</p>

		<h2>Tidak ada refund</h2>
		<p>
			Karena berupa produk digital yang langsung bisa diunduh, <strong>pembelian tidak dapat dikembalikan atau
			di-refund</strong>. Silakan cek contoh isi di halaman utama sebelum membeli. Kalau ada kendala saat mengunduh
			file, hubungi kami lewat Instagram.
		</p>

		<!-- TODO(owner): konfirmasi klausul pemakaian pribadi/keluarga dan larangan distribusi ini
		     (misalnya apakah boleh dipakai di kelas/sekolah) sebelum dianggap final. -->
		<h2>Hak cipta dan pemakaian</h2>
		<ul>
			<li>Desain, ilustrasi, dan isi worksheet adalah milik Temanisikecil dan dilindungi hak cipta.</li>
			<li>File boleh dicetak berulang kali untuk <strong>pemakaian pribadi dan keluarga</strong>.</li>
			<li>
				File <strong>tidak boleh dijual ulang, dibagikan ulang, atau diunggah</strong> ke tempat umum (grup, situs,
				media sosial, atau penyimpanan publik), baik gratis maupun berbayar.
			</li>
		</ul>

		<h2>Pemakaian oleh anak</h2>
		<p>
			Worksheet adalah sarana pendukung belajar, bukan pengganti pendidikan formal atau saran ahli. Orang tua atau
			pendamping sebaiknya menemani anak saat mengerjakan, termasuk saat memakai gunting, krayon, atau alat lain.
		</p>

		<h2>Perubahan ketentuan</h2>
		<p>Syarat dan ketentuan ini bisa kami perbarui sewaktu-waktu. Tanggal pembaruan terakhir tertera di bagian atas halaman.</p>

		<h2>Hubungi kami</h2>
		<p>
			Pertanyaan soal produk atau ketentuan ini bisa dikirim ke Instagram
			<a :href="INSTAGRAM" target="_blank" rel="noopener">@temanisikecil</a>.
		</p>
	</LegalPage>
</template>

<script setup>
import { INSTAGRAM, SITE_URL } from '~/utils/catalog'

const title = 'Syarat & Ketentuan – Temanisikecil'
const description = 'Syarat dan ketentuan pembelian worksheet digital Temanisikecil: produk PDF, pembayaran di platform pihak ketiga, tanpa refund, dan aturan hak cipta.'

useSeoMeta({
	title,
	description,
	ogTitle: title,
	ogDescription: description,
	ogUrl: `${SITE_URL}/syarat-ketentuan`,
	twitterTitle: title,
	twitterDescription: description,
})
useHead({
	link: [{ rel: 'canonical', href: `${SITE_URL}/syarat-ketentuan` }],
})
</script>
