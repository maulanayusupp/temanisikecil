<template>
	<svg
		viewBox="0 0 400 300"
		class="block h-auto w-full"
		role="img"
		:aria-label="`Sampul ${v.pill} ${v.label} ${v.sub}`"
		xmlns="http://www.w3.org/2000/svg">
		<!-- latar -->
		<rect width="400" height="300" :fill="v.tint" />
		<circle cx="58" cy="262" r="78" fill="#ffffff" opacity=".45" />
		<circle cx="356" cy="34" r="52" fill="#ffffff" opacity=".45" />

		<!-- kertas -->
		<rect x="206" y="38" width="168" height="222" rx="14" fill="#ffffff" opacity=".65" transform="rotate(6 290 149)" />
		<rect x="198" y="50" width="168" height="216" rx="14" fill="#2B2140" opacity=".06" />
		<rect x="194" y="44" width="168" height="216" rx="14" fill="#ffffff" />

		<!-- motif: bentuk (2–3) -->
		<g v-if="variant === 'a'" class="march" fill="none" :stroke="v.ink" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round" stroke-linejoin="round">
			<circle cx="240" cy="102" r="24" />
			<rect x="290" y="78" width="46" height="46" rx="4" />
			<path d="M240 160 L268 208 L212 208 Z" />
			<path :d="star5(314, 186, 20)" fill="#FBBF24" stroke="none" class="cover-twinkle" />
		</g>

		<!-- motif: garis (3–4) -->
		<g v-else-if="variant === 'b'">
			<g class="march" fill="none" :stroke="v.ink" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round" stroke-linejoin="round">
				<path d="M212 96 Q232 70 252 96 T292 96 T332 96 T346 90" />
				<path d="M212 156 L232 136 L252 156 L272 136 L292 156 L312 136 L332 156" />
			</g>
			<circle cx="219" cy="96" r="5" :fill="v.ink" />
			<circle cx="212" cy="156" r="5" :fill="v.ink" />
			<!-- apel -->
			<circle cx="270" cy="216" r="20" fill="#EF4444" />
			<circle cx="290" cy="216" r="20" fill="#EF4444" />
			<path d="M280 198 Q281 188 286 182" stroke="#7C2D12" stroke-width="4" stroke-linecap="round" fill="none" />
			<ellipse cx="294" cy="188" rx="9" ry="5" fill="#22C55E" transform="rotate(-25 294 188)" />
			<ellipse cx="268" cy="210" rx="5" ry="8" fill="#ffffff" opacity=".35" />
		</g>

		<!-- motif: huruf & angka (4–5) -->
		<g v-else-if="variant === 'c'" font-family="'Baloo 2', Poppins, sans-serif" font-weight="800">
			<text x="210" y="138" font-size="66" :fill="v.ink">A</text>
			<text x="258" y="138" font-size="66" fill="#F97316">b</text>
			<text x="300" y="138" font-size="66" fill="#0EA5E9">C</text>
			<text class="march" x="278" y="224" text-anchor="middle" font-size="56" fill="none" :stroke="v.ink" stroke-width="2.5" stroke-dasharray="6 4" letter-spacing="6">1 2 3</text>
		</g>

		<!-- motif: coding (Stage 1 & 2) -->
		<g v-else>
			<g :stroke="v.ink" stroke-opacity=".35" stroke-width="2" fill="none">
				<rect x="224" y="64" width="108" height="108" rx="8" />
				<path d="M260 64 V172 M296 64 V172 M224 100 H332 M224 136 H332" />
			</g>
			<!-- obstacle di stage 2 -->
			<rect v-if="variant === 'e'" x="265" y="105" width="26" height="26" rx="6" fill="#2B2140" opacity=".18" />
			<!-- jalur -->
			<path
				:d="variant === 'd' ? 'M242 82 H314 V142' : 'M242 82 V154 H300'"
				class="march" fill="none" :stroke="v.ink" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round" stroke-linejoin="round" />
			<path
				:d="variant === 'd' ? 'M306 140 L314 152 L322 140' : 'M298 146 L310 154 L298 162'"
				fill="none" :stroke="v.ink" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
			<!-- bintang -->
			<path :d="star5(314, 154, 13)" fill="#FBBF24" class="cover-twinkle" />
			<!-- robot (berjalan mengikuti jalur) -->
			<g :class="variant === 'd' ? 'robot-walk-d' : 'robot-walk-e'">
				<rect x="229" y="69" width="26" height="26" rx="7" fill="#F97316" />
				<circle cx="237" cy="80" r="2.6" fill="#2B2140" />
				<circle cx="247" cy="80" r="2.6" fill="#2B2140" />
				<path d="M242 69 V63" stroke="#F97316" stroke-width="3" stroke-linecap="round" />
			</g>
			<!-- blok perintah -->
			<g v-for="(deg, i) in commands" :key="i" :transform="`translate(${236 + i * 42} 214)`">
				<rect x="-17" y="-17" width="34" height="34" rx="9" :fill="v.ink" />
				<path :transform="`rotate(${deg})`" d="M-8 0 H8 M2 -6 L8 0 L2 6" stroke="#ffffff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
			</g>
		</g>

		<!-- label kiri -->
		<rect x="24" y="30" :width="v.pillW" height="32" rx="16" fill="#ffffff" />
		<text :x="24 + v.pillW / 2" y="51" text-anchor="middle" font-family="Poppins, sans-serif" font-size="14" font-weight="600" fill="#2B2140">{{ v.pill }}</text>
		<text x="24" :y="v.big ? 142 : 132" font-family="'Baloo 2', Poppins, sans-serif" font-weight="800" :font-size="v.big ? 72 : 44" :fill="v.ink">{{ v.label }}</text>
		<text x="26" :y="v.big ? 174 : 164" font-family="Poppins, sans-serif" font-size="18" font-weight="600" fill="#2B2140">{{ v.sub }}</text>
	</svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	variant: { type: String, default: 'a', validator: (v) => ['a', 'b', 'c', 'd', 'e'].includes(v) },
})

const VARIANTS = {
	a: { tint: '#E0F2FE', ink: '#0369A1', pill: 'Worksheet', pillW: 100, label: '2–3', sub: 'tahun', big: true },
	b: { tint: '#DCFCE7', ink: '#15803D', pill: 'Worksheet', pillW: 100, label: '3–4', sub: 'tahun', big: true },
	c: { tint: '#FFE4E6', ink: '#BE123C', pill: 'Worksheet', pillW: 100, label: '4–5', sub: 'tahun', big: true },
	d: { tint: '#EDE9FE', ink: '#6D28D9', pill: 'Coding', pillW: 78, label: 'Stage 1', sub: 'usia 5+', big: false },
	e: { tint: '#EDE9FE', ink: '#6D28D9', pill: 'Coding', pillW: 78, label: 'Stage 2', sub: 'usia 5+', big: false },
}

const v = computed(() => VARIANTS[props.variant] || VARIANTS.a)
const commands = computed(() => (props.variant === 'd' ? [0, 0, 90] : [90, 90, 0]))

// Bintang 5 sudut
const star5 = (cx, cy, r) => {
	const pts = []
	for (let i = 0; i < 10; i++) {
		const rad = i % 2 === 0 ? r : r * 0.45
		const a = (Math.PI / 5) * i - Math.PI / 2
		pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`)
	}
	return `M${pts.join(' L')} Z`
}
</script>

<style scoped>
.robot-walk-d {
	animation: robot-d 4.5s ease-in-out infinite;
}
.robot-walk-e {
	animation: robot-e 4.5s ease-in-out infinite;
}
@keyframes robot-d {
	0%, 12% { transform: translate(0, 0); opacity: 1; }
	40% { transform: translate(72px, 0); }
	62%, 86% { transform: translate(72px, 58px); opacity: 1; }
	92% { transform: translate(72px, 58px); opacity: 0; }
	93% { transform: translate(0, 0); opacity: 0; }
	100% { transform: translate(0, 0); opacity: 1; }
}
@keyframes robot-e {
	0%, 12% { transform: translate(0, 0); opacity: 1; }
	40% { transform: translate(0, 72px); }
	62%, 86% { transform: translate(58px, 72px); opacity: 1; }
	92% { transform: translate(58px, 72px); opacity: 0; }
	93% { transform: translate(0, 0); opacity: 0; }
	100% { transform: translate(0, 0); opacity: 1; }
}
.cover-twinkle {
	transform-box: fill-box;
	transform-origin: center;
	animation: cover-twinkle 2.4s ease-in-out infinite;
}
@keyframes cover-twinkle {
	0%, 100% { transform: scale(1) rotate(0deg); }
	50% { transform: scale(0.8) rotate(18deg); }
}
@media (prefers-reduced-motion: reduce) {
	.robot-walk-d, .robot-walk-e, .cover-twinkle { animation: none; }
}
</style>
