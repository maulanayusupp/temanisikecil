<template>
	<svg
		:width="size"
		:height="size"
		viewBox="0 0 200 200"
		class="mascot"
		:class="{ 'mascot--still': still }"
		role="img"
		aria-label="Maskot krayon Temanisikecil"
		xmlns="http://www.w3.org/2000/svg">
		<!-- bayangan -->
		<ellipse cx="100" cy="188" rx="46" ry="7" fill="#2B2140" opacity=".08" class="mascot__shadow" />

		<g class="mascot__body">
			<!-- sparkles -->
			<path class="mascot__spark mascot__spark--a" :d="star(160, 26, 11)" fill="#FBBF24" />
			<path class="mascot__spark mascot__spark--b" :d="star(42, 40, 7)" fill="#38BDF8" />

			<!-- ujung krayon -->
			<path d="M66 62 L100 12 L134 62 Z" fill="#FDE3BF" />
			<path d="M89 28 L100 12 L111 28 Z" :fill="color" />

			<!-- lengan kiri -->
			<path d="M62 124 Q40 116 34 94" :stroke="color" stroke-width="11" stroke-linecap="round" fill="none" />
			<circle cx="33" cy="91" r="9" fill="#FDE3BF" />

			<!-- lengan kanan (melambai) -->
			<g class="mascot__wave">
				<path d="M138 124 Q162 112 168 86" :stroke="color" stroke-width="11" stroke-linecap="round" fill="none" />
				<circle cx="169" cy="83" r="9" fill="#FDE3BF" />
			</g>

			<!-- badan -->
			<rect x="60" y="58" width="80" height="124" rx="24" :fill="color" />
			<rect x="60" y="148" width="80" height="10" fill="#2B2140" opacity=".14" />
			<rect x="67" y="69" width="66" height="6" rx="3" fill="#ffffff" opacity=".35" />

			<!-- mata (berkedip) -->
			<g class="mascot__eyes">
				<circle cx="86" cy="102" r="7.5" fill="#2B2140" />
				<circle cx="114" cy="102" r="7.5" fill="#2B2140" />
				<circle cx="88.5" cy="99.5" r="2.6" fill="#ffffff" />
				<circle cx="116.5" cy="99.5" r="2.6" fill="#ffffff" />
			</g>

			<!-- pipi & senyum -->
			<ellipse cx="76" cy="119" rx="7" ry="4.5" fill="#FF8FA3" />
			<ellipse cx="124" cy="119" rx="7" ry="4.5" fill="#FF8FA3" />
			<path d="M89 119 Q100 132 111 119" stroke="#2B2140" stroke-width="4" stroke-linecap="round" fill="none" />
		</g>
	</svg>
</template>

<script setup>
defineProps({
	size: { type: [Number, String], default: 220 },
	color: { type: String, default: '#F97316' },
	still: { type: Boolean, default: false },
})

// Bintang 4 sudut
const star = (cx, cy, r) =>
	`M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z`
</script>

<style scoped>
.mascot {
	overflow: visible;
}
.mascot__body {
	animation: mascot-float 3s ease-in-out infinite;
}
.mascot__shadow {
	transform-origin: 100px 188px;
	animation: mascot-shadow 3s ease-in-out infinite;
}
.mascot__wave {
	transform-origin: 138px 124px;
	animation: mascot-wave 2.4s ease-in-out infinite;
}
.mascot__eyes {
	transform-origin: 100px 102px;
	animation: mascot-blink 4s infinite;
}
.mascot__spark {
	transform-box: fill-box;
	transform-origin: center;
	animation: mascot-twinkle 2.2s ease-in-out infinite;
}
.mascot__spark--b {
	animation-delay: 1.1s;
}
.mascot--still .mascot__body,
.mascot--still .mascot__shadow,
.mascot--still .mascot__wave {
	animation: none;
}

@keyframes mascot-float {
	0%, 100% { transform: translateY(0); }
	50% { transform: translateY(-8px); }
}
@keyframes mascot-shadow {
	0%, 100% { transform: scaleX(1); }
	50% { transform: scaleX(0.85); }
}
@keyframes mascot-wave {
	0%, 60%, 100% { transform: rotate(0deg); }
	15% { transform: rotate(-14deg); }
	30% { transform: rotate(6deg); }
	45% { transform: rotate(-10deg); }
}
@keyframes mascot-blink {
	0%, 92%, 100% { transform: scaleY(1); }
	95% { transform: scaleY(0.1); }
}
@keyframes mascot-twinkle {
	0%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
	50% { transform: scale(0.6) rotate(25deg); opacity: 0.6; }
}
@media (prefers-reduced-motion: reduce) {
	.mascot__body, .mascot__shadow, .mascot__wave, .mascot__eyes, .mascot__spark {
		animation: none;
	}
}
</style>
