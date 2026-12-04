<template>
	<Html lang="id">
		<!-- Head -->
		<Head>
			<Title>Temanisikecil – Worksheet Edukatif Anak 2–5 Tahun &amp; Coding 5+</Title>
			<Meta name="description" content="Worksheet PDF edukatif untuk anak usia 2–5 tahun dan worksheet coding untuk usia 5+. Cetak di rumah, belajar sambil bermain: asah motorik halus, kreativitas, dan logika si kecil." />
		</Head>

		<!-- Header -->
		<nav-header />

		<!-- Content -->
		<slot />

		<!-- Footer -->
		<the-footer />

		<!-- Bar beli (mobile) -->
		<HomeStickyBuyBar />
	</Html>
</template>

<script>
import NavHeader from '@/layouts/partials/NavHeader.vue'
import TheFooter from '@/layouts/partials/TheFooter.vue'

export default {
	components: {
		NavHeader,
		TheFooter,
	},
}
</script>
