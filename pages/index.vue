<template>
	<main>
		<HomeHeroBlock />
		<HomeAgePicker />
		<HomeSamplePages />
		<HomeHowItWorks />
		<HomeBundleCard />
		<HomeGallery />
		<HomeTestimonials />
		<HomeFaq />
	</main>
</template>

<script setup>
// Tanpa JS, tampilkan elemen v-reveal apa adanya
useHead({
	noscript: [{ innerHTML: '<style>[data-reveal]{opacity:1!important;transform:none!important}</style>' }],
})
</script>
