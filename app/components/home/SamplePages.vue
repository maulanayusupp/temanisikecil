<template>
	<section id="contoh" class="bg-white pb-14 lg:pb-20">
		<div class="mx-auto max-w-6xl px-5">
			<div v-reveal class="lg:text-center">
				<h2 class="section-title">Intip isinya</h2>
				<p class="section-sub">Geser untuk lihat contoh halaman.</p>
			</div>

			<div class="snap-row mt-6 lg:mx-auto lg:justify-center lg:gap-8 lg:overflow-visible">
				<figure v-for="(page, i) in pages" :key="page.title" v-reveal="i * 100" class="w-[200px] lg:w-[240px]">
					<div class="rounded-[22px] p-2.5 transition-transform duration-300 hover:-rotate-1 hover:-translate-y-1" :style="{ backgroundColor: page.tint }">
						<!-- 1: garis putus-putus -->
						<svg v-if="i === 0" viewBox="0 0 200 260" class="block h-auto w-full rounded-2xl bg-white" role="img" :aria-label="`Contoh halaman: ${page.title}`">
							<text x="100" y="34" text-anchor="middle" font-family="'Baloo 2', Poppins, sans-serif" font-weight="800" font-size="17" fill="#2B2140">{{ page.title }}</text>
							<g class="march" fill="none" :stroke="page.ink" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round" stroke-linejoin="round">
								<path d="M28 86 Q46 60 64 86 T100 86 T136 86 T172 86" />
								<path d="M28 150 L46 128 L64 150 L82 128 L100 150 L118 128 L136 150 L154 128 L172 150" />
								<path d="M28 210 H172" />
							</g>
							<g :fill="page.ink">
								<circle cx="28" cy="86" r="5" /><circle cx="28" cy="150" r="5" /><circle cx="28" cy="210" r="5" />
							</g>
							<g fill="#FBBF24">
								<circle cx="172" cy="86" r="6" /><circle cx="172" cy="150" r="6" /><circle cx="172" cy="210" r="6" />
							</g>
						</svg>

						<!-- 2: labirin -->
						<svg v-else-if="i === 1" viewBox="0 0 200 260" class="block h-auto w-full rounded-2xl bg-white" role="img" :aria-label="`Contoh halaman: ${page.title}`">
							<text x="100" y="34" text-anchor="middle" font-family="'Baloo 2', Poppins, sans-serif" font-weight="800" font-size="17" fill="#2B2140">{{ page.title }}</text>
							<g fill="none" :stroke="page.ink" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
								<path d="M25 90 V215 H140" />
								<path d="M175 180 V55 H62" />
								<path d="M62 55 V120" />
								<path d="M25 152 H100" />
								<path d="M100 90 V185" />
								<path d="M138 55 V92 H118" />
								<path d="M140 125 V180" />
								<path d="M62 185 H100" />
							</g>
							<!-- kelinci -->
							<g transform="translate(42 72)"><g class="hop">
								<ellipse cx="-5" cy="-14" rx="3.5" ry="9" fill="#F9A8D4" />
								<ellipse cx="5" cy="-14" rx="3.5" ry="9" fill="#F9A8D4" />
								<circle r="10" fill="#FBCFE8" />
								<circle cx="-3.5" cy="-1" r="1.6" fill="#2B2140" /><circle cx="3.5" cy="-1" r="1.6" fill="#2B2140" />
							</g></g>
							<!-- rumah -->
							<g transform="translate(158 228)">
								<path d="M-16 -2 L0 -16 L16 -2 Z" fill="#F97316" />
								<rect x="-12" y="-2" width="24" height="18" rx="2" fill="#FDE3BF" />
								<rect x="-4" y="5" width="8" height="11" rx="1.5" fill="#C2410C" />
							</g>
						</svg>

						<!-- 3: kode panah -->
						<svg v-else viewBox="0 0 200 260" class="block h-auto w-full rounded-2xl bg-white" role="img" :aria-label="`Contoh halaman: ${page.title}`">
							<text x="100" y="34" text-anchor="middle" font-family="'Baloo 2', Poppins, sans-serif" font-weight="800" font-size="17" fill="#2B2140">{{ page.title }}</text>
							<g :stroke="page.ink" stroke-opacity=".35" stroke-width="2" fill="none">
								<rect x="40" y="52" width="120" height="120" rx="8" />
								<path d="M70 52 V172 M100 52 V172 M130 52 V172 M40 82 H160 M40 112 H160 M40 142 H160" />
							</g>
							<path class="march" d="M55 67 H145 V88" fill="none" :stroke="page.ink" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round" />
							<g class="robot-walk">
								<rect x="44" y="56" width="22" height="22" rx="6" fill="#F97316" />
								<circle cx="51" cy="66" r="2.2" fill="#2B2140" /><circle cx="59" cy="66" r="2.2" fill="#2B2140" />
							</g>
							<path d="M145 85 L148.5 92 L156 93 L150.5 98 L152 105.5 L145 102 L138 105.5 L139.5 98 L134 93 L141.5 92 Z" fill="#FBBF24" />
							<g v-for="(deg, k) in [0, 0, 0, 90]" :key="k" :transform="`translate(${43 + k * 38} 210)`">
								<rect x="-15" y="-15" width="30" height="30" rx="8" :fill="page.ink" />
								<path :transform="`rotate(${deg})`" d="M-7 0 H7 M1.5 -5.5 L7 0 L1.5 5.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
							</g>
						</svg>
					</div>
					<figcaption class="mt-3 text-center text-sm font-semibold text-body">{{ page.caption }}</figcaption>
				</figure>
			</div>
		</div>
	</section>
</template>

<script setup>
const pages = [
	{ title: 'Tebalkan garisnya', caption: 'Motorik halus · 2–3 th', tint: '#E0F2FE', ink: '#0369A1' },
	{ title: 'Bantu kelinci pulang', caption: 'Logika & fokus · 3–4 th', tint: '#DCFCE7', ink: '#15803D' },
	{ title: 'Ikuti kode panahnya', caption: 'Coding dasar · 5+', tint: '#EDE9FE', ink: '#6D28D9' },
]
</script>

<style scoped>
.robot-walk {
	animation: robot-walk 4.5s ease-in-out infinite;
}
@keyframes robot-walk {
	0%, 12% { transform: translate(0, 0); opacity: 1; }
	45% { transform: translate(90px, 0); }
	62%, 86% { transform: translate(90px, 30px); opacity: 1; }
	92% { transform: translate(90px, 30px); opacity: 0; }
	93% { transform: translate(0, 0); opacity: 0; }
	100% { transform: translate(0, 0); opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
	.robot-walk { animation: none; }
}
</style>
