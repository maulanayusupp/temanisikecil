<template>
	<section id="home" ref="heroRef" class="relative overflow-hidden">
		<!-- dekorasi melayang -->
		<svg class="pointer-events-none absolute -left-6 top-24 h-16 w-28 animate-drift text-decor/40 lg:left-6 lg:top-32" viewBox="0 0 120 60" fill="none" aria-hidden="true">
			<path d="M6 40 C 22 8, 38 8, 50 30 S 80 52, 94 24 S 112 10, 116 20" stroke="currentColor" stroke-width="6" stroke-linecap="round" />
		</svg>
		<svg class="pointer-events-none absolute right-4 top-6 h-10 w-10 animate-twinkle text-star" viewBox="0 0 24 24" aria-hidden="true">
			<path d="M12 0 Q12 12 24 12 Q12 12 12 24 Q12 12 0 12 Q12 12 12 0Z" fill="currentColor" />
		</svg>
		<div class="pointer-events-none absolute bottom-10 right-[38%] hidden h-3 w-3 animate-drift-slow rounded-full bg-sky-300 sm:block" aria-hidden="true"></div>
		<div class="pointer-events-none absolute bottom-24 left-[8%] h-2.5 w-2.5 animate-drift-slow rounded-full bg-rose-300" aria-hidden="true"></div>
		<div class="pointer-events-none absolute right-[12%] top-[45%] h-4 w-4 animate-drift rounded-full bg-emerald-300/80" aria-hidden="true"></div>

		<div class="relative mx-auto max-w-6xl px-5 pb-12 pt-6 sm:pt-10 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-10 lg:pb-24 lg:pt-16">
			<div>
				<p v-reveal class="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-ink shadow-[0_3px_0_rgba(43,33,64,0.08)] sm:text-sm">
					<span class="relative flex h-2.5 w-2.5" aria-hidden="true">
						<span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
						<span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500"></span>
					</span>
					Kurangi screen time, tambah skill time
				</p>

				<div class="mt-5 flex items-start gap-2 lg:block">
					<div class="flex-1">
						<h1 v-reveal="80" class="font-display text-[2.35rem] font-extrabold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[4rem]">
							Waktu layar jadi <span class="text-brand">waktu <span class="relative inline-block">belajar<svg class="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full text-star lg:-bottom-2 lg:h-4" viewBox="0 0 200 16" preserveAspectRatio="none" fill="none" aria-hidden="true"><path class="draw-in" d="M4 11 C 50 3, 110 3, 196 9" stroke="currentColor" stroke-width="6" stroke-linecap="round" /></svg></span></span> yang seru
						</h1>
					</div>
					<div class="-mr-3 -mt-2 shrink-0 lg:hidden">
						<BrandTapMascot :size="130" bubble-align="end" label="Main tangkap bintang" :say="mascotLine" @poke="openGame" />
					</div>
				</div>

				<p v-reveal="160" class="mt-4 max-w-xl text-base leading-relaxed text-body sm:text-lg lg:mt-6">
					Worksheet PDF untuk usia 2–5 tahun dan coding untuk 5+. Cetak di rumah, belajar sambil bermain.
				</p>

				<div v-reveal="240" class="mt-7">
					<a href="#pilih" class="btn-primary btn-shine w-full text-lg sm:w-auto sm:px-8" @click="scrollTo('pilih', $event)">
						Pilih worksheet sesuai usia
						<ArrowDownIcon class="h-5 w-5" aria-hidden="true" />
					</a>
				</div>

				<p v-reveal="300" class="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-body">
					<span class="tracking-wider text-star [text-shadow:0_1px_0_#B45309]" aria-hidden="true">★★★★★</span>
					<span><strong class="font-semibold text-ink">4.9/5</strong> rating</span>
					<span aria-hidden="true">·</span>
					<span>Dipercaya ratusan orang tua</span>
				</p>
			</div>

			<!-- maskot besar (desktop) -->
			<div class="relative hidden justify-center lg:flex">
				<div class="absolute inset-6 rounded-full bg-white/70" aria-hidden="true"></div>
				<div class="absolute -right-2 top-10 h-24 w-24 animate-spin-slow rounded-[28px] bg-[#FFE4E6]" aria-hidden="true"></div>
				<div class="absolute bottom-6 left-4 h-16 w-16 animate-drift rounded-full bg-[#E0F2FE]" aria-hidden="true"></div>
				<BrandTapMascot :size="360" class="relative" label="Main tangkap bintang" :say="mascotLine" @poke="openGame" />
			</div>
		</div>

		<!-- Mini game (dimuat hanya setelah maskot diketuk) -->
		<StarGame v-if="gameOpen" :origin="gameOrigin" @close="closeGame" @browse="browse" />
	</section>
</template>

<script setup>
import { computed, defineAsyncComponent, nextTick, onMounted, ref } from 'vue'
import { ArrowDownIcon } from '@heroicons/vue/24/outline'

// Dimuat lazy: kode game & WebGL baru diunduh saat maskot pertama kali diketuk
const StarGame = defineAsyncComponent(() => import('~/components/game/StarGame.vue'))

const heroRef = ref(null)
const gameOpen = ref(false)
const gameOrigin = ref(null)
const reduceMotion = ref(false)
let trigger = null

const mascotLine = computed(() => (reduceMotion.value ? 'Hore!' : 'Yuk main! Tangkap bintangnya!'))

// dicek di client sebelum ketukan pertama, supaya balon kata sudah benar saat diketuk
onMounted(() => {
	reduceMotion.value = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
})

const openGame = (btn) => {
	// reduced motion: cukup balon "Hore!", game tidak dimulai otomatis
	if (reduceMotion.value || gameOpen.value) return
	trigger = btn
	const hero = heroRef.value.getBoundingClientRect()
	const b = btn.getBoundingClientRect()
	const inset = window.innerWidth >= 640 ? 12 : 8
	gameOrigin.value = { x: b.left + b.width / 2 - hero.left - inset, y: b.top + b.height / 2 - hero.top - inset }
	gameOpen.value = true
}

const closeGame = async () => {
	gameOpen.value = false
	await nextTick()
	trigger?.focus({ preventScroll: true })
}

const browse = () => {
	gameOpen.value = false
	document.getElementById('pilih')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const scrollTo = (id, e) => {
	const el = document.getElementById(id)
	if (!el) return
	e?.preventDefault()
	el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>
