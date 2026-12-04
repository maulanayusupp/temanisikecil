<template>
	<LegalPage title="Kebijakan Privasi" eyebrow="Privasi kamu penting">
		<p>
			Kebijakan ini menjelaskan data apa yang dikumpulkan saat kamu mengunjungi
			<strong>www.temanisikecil.com</strong> dan bagaimana data itu dipakai.
		</p>

		<h2>Situs ini sederhana</h2>
		<p>
			Situs Temanisikecil adalah halaman informasi produk dan latihan soal gratis. Kami tidak menyediakan akun,
			formulir, atau kolom isian, jadi kami tidak meminta nama, email, alamat, atau nomor telepon kamu di situs ini.
		</p>

		<h2>Latihan soal: data yang disimpan di perangkat kamu</h2>
		<p>
			Saat si kecil mengerjakan <NuxtLink to="/practice">latihan soal</NuxtLink>, beberapa hal disimpan di penyimpanan
			browser perangkat kamu sendiri (localStorage dan satu cookie). Semuanya tidak pernah dikirim ke server kami:
		</p>
		<ul>
			<li>riwayat sesi latihan: berkas yang dikerjakan, jumlah benar, dan waktunya,</li>
			<li>latihan yang belum selesai: jawaban yang sudah dikerjakan, urutannya, dan waktu berhenti, supaya bisa dilanjutkan,</li>
			<li>pilihan suara jawaban (nyala atau mati),</li>
			<li>pilihan bahasa tampilan latihan (Indonesia atau Inggris), disimpan di cookie <code>tsk_locale</code>.</li>
		</ul>
		<p>
			Tombol <strong>Hapus catatan</strong> di halaman latihan menghapus riwayat dan latihan yang belum selesai.
			Membersihkan data situs lewat pengaturan browser juga menghapus semuanya. Jawaban dan nilai latihan tidak ikut
			dikirim ke Google Analytics.
		</p>

		<h2>Google Analytics dan cookie</h2>
		<p>
			Kami memakai Google Analytics untuk memahami cara situs ini digunakan dan memperbaikinya. Google Analytics
			memakai cookie dan mengumpulkan data penggunaan yang bersifat anonim, misalnya:
		</p>
		<ul>
			<li>halaman yang dikunjungi dan lama kunjungan,</li>
			<li>jenis perangkat, browser, dan sistem operasi,</li>
			<li>perkiraan lokasi (kota atau negara), bukan alamat persis.</li>
		</ul>
		<p>
			Data ini kami lihat dalam bentuk ringkasan dan tidak kami pakai untuk mengenali kamu secara pribadi.
			Data diproses oleh Google sesuai
			<a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Kebijakan Privasi Google</a>.
		</p>

		<h2>Pembelian dan pembayaran</h2>
		<p>
			Saat kamu menekan tombol <strong>Beli di sini</strong>, kamu diarahkan ke platform pembayaran pihak ketiga.
			Data yang kamu isi di sana (seperti nama, email, dan data pembayaran) dikelola oleh platform tersebut sesuai
			kebijakan privasinya sendiri. Kami tidak menyimpan data pembayaran kamu di situs ini.
		</p>

		<h2>Tautan ke situs lain</h2>
		<p>
			Situs ini berisi tautan ke layanan lain, seperti Instagram. Saat kamu membuka tautan tersebut, kebijakan privasi
			layanan itu yang berlaku.
		</p>

		<h2>Cara menolak pelacakan</h2>
		<ul>
			<li>Blokir atau hapus cookie lewat pengaturan browser kamu.</li>
			<li>
				Pasang
				<a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google Analytics Opt-out Browser Add-on</a>.
			</li>
		</ul>
		<p>Situs tetap bisa dipakai seperti biasa walaupun cookie analitik dimatikan.</p>

		<h2>Perubahan kebijakan</h2>
		<p>Kebijakan ini bisa kami perbarui sewaktu-waktu. Tanggal pembaruan terakhir tertera di bagian atas halaman.</p>

		<h2>Hubungi kami</h2>
		<p>
			Ada pertanyaan soal privasi? Kirim pesan ke Instagram
			<a :href="INSTAGRAM" target="_blank" rel="noopener">@temanisikecil</a>.
		</p>
	</LegalPage>
</template>

<script setup>
import { INSTAGRAM, SITE_URL } from '~/utils/catalog'

const title = 'Kebijakan Privasi – Temanisikecil'
const description = 'Kebijakan privasi Temanisikecil: data apa yang dikumpulkan lewat Google Analytics, cookie, pembayaran di platform pihak ketiga, dan cara menolak pelacakan.'

useSeoMeta({
	title,
	description,
	ogTitle: title,
	ogDescription: description,
	ogUrl: `${SITE_URL}/kebijakan-privasi`,
	twitterTitle: title,
	twitterDescription: description,
})
useHead({
	link: [{ rel: 'canonical', href: `${SITE_URL}/kebijakan-privasi` }],
})
</script>
