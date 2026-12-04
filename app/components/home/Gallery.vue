<template>
	<section id="gallery" class="pb-4 pt-14 lg:pt-20">
		<div class="mx-auto max-w-6xl px-5">
			<div v-reveal class="lg:text-center">
				<h2 class="section-title">Si kecil lagi asyik belajar</h2>
				<p class="section-sub">Foto kiriman orang tua yang sudah memakai worksheet kami.</p>
			</div>
			<div class="snap-row mt-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
				<figure
					v-for="(item, i) in items"
					:key="item.src"
					v-reveal="i * 100"
					class="relative w-[70%] max-w-xs overflow-hidden rounded-card bg-white sm:w-[45%] lg:w-auto lg:max-w-none"
					:class="i % 2 ? 'rotate-1' : '-rotate-1'">
					<img :src="item.src" :alt="item.alt" loading="lazy" class="aspect-[4/5] w-full object-cover" />
					<figcaption class="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 px-3 py-2 text-sm font-semibold text-ink">{{ item.caption }}</figcaption>
				</figure>
			</div>
		</div>
	</section>
</template>

<script setup>
const items = [
	{ src: '/assets/images/testimonials/testimonial_1.jpeg', alt: 'Anak sedang mengerjakan worksheet', caption: 'Belajar dengan gembira!' },
	{ src: '/assets/images/testimonials/testimonial_2.jpeg', alt: 'Hasil karya anak', caption: 'Kreativitas tanpa batas!' },
	{ src: '/assets/images/testimonials/testimonial_3.jpeg', alt: 'Anak fokus belajar', caption: 'Fokus & berkembang!' },
]
</script>
