<template>
	<section id="testimonials" class="py-14 lg:py-20">
		<div class="mx-auto max-w-6xl px-5">
			<div v-reveal class="lg:text-center">
				<h2 class="section-title">Kata orang tua</h2>
				<p class="section-sub">Cerita dari mereka yang sudah mencoba.</p>
			</div>
			<div class="snap-row mt-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
				<figure
					v-for="(t, i) in testimonials"
					:key="t.name"
					v-reveal="i * 100"
					class="flex w-[82%] max-w-sm flex-col rounded-card bg-white p-5 shadow-[0_5px_0_rgba(43,33,64,0.06)] ring-1 ring-ink/5 sm:w-[55%] lg:w-auto lg:max-w-none lg:p-7">
					<div class="text-lg tracking-wider text-star [text-shadow:0_1px_0_#B45309]" aria-label="5 dari 5 bintang">★★★★★</div>
					<blockquote class="mt-3 flex-1 leading-relaxed text-ink">“{{ t.quote }}”</blockquote>
					<figcaption class="mt-5 flex items-center gap-3">
						<span class="flex h-11 w-11 items-center justify-center rounded-full font-display text-lg font-extrabold" :style="{ backgroundColor: t.tint, color: t.ink }" aria-hidden="true">
							{{ t.name.charAt(0) }}
						</span>
						<span>
							<span class="block font-semibold text-ink">{{ t.name }}</span>
							<span class="block text-sm text-body">{{ t.role }}</span>
						</span>
					</figcaption>
				</figure>
			</div>
		</div>
	</section>
</template>

<script setup>
const testimonials = [
	{
		name: 'Sarah',
		role: 'Ibu dari Aisyah (4 tahun)',
		quote: 'Anak saya jadi lebih semangat belajar! Worksheet ini benar-benar membantu perkembangan motorik dan kreativitasnya. Highly recommended!',
		tint: '#E0F2FE', ink: '#0369A1',
	},
	{
		name: 'Dinda',
		role: 'Ibu dari Rafi (5 tahun)',
		quote: 'Worksheet dari Temanisikecil seru banget! Anak saya jadi bisa belajar sambil bermain tanpa bosan. Worth it banget!',
		tint: '#EDE9FE', ink: '#6D28D9',
	},
	{
		name: 'Rina',
		role: 'Ibu dari Keenan (3 tahun)',
		quote: 'Bagus banget! Desainnya menarik, anak jadi lebih fokus dan menikmati setiap aktivitas di dalam worksheetnya. Sangat membantu!',
		tint: '#DCFCE7', ink: '#15803D',
	},
]
</script>
