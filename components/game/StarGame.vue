<template>
	<div
		ref="rootRef"
		class="star-game absolute inset-2 z-30 overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FFF1DC]/95 to-[#FFF7EA]/95 ring-1 ring-ink/10 shadow-[0_18px_50px_-20px_rgba(43,33,64,0.45)] backdrop-blur-sm sm:inset-3"
		role="dialog"
		aria-modal="false"
		aria-label="Game tangkap bintang"
		tabindex="-1">
		<canvas
			ref="canvasRef"
			class="absolute inset-0 h-full w-full"
			:class="phase === 'play' ? 'cursor-pointer' : ''"
			style="touch-action: none"
			aria-hidden="true"
			@pointerdown="onPointer"></canvas>

		<!-- skor "+1" yang melayang -->
		<span
			v-for="p in pops"
			:key="p.id"
			class="score-pop pointer-events-none absolute font-display text-2xl font-extrabold"
			:style="{ left: `${p.x}px`, top: `${p.y}px`, color: p.color }"
			aria-hidden="true">+{{ p.value }}</span>

		<!-- HUD -->
		<div class="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
			<div class="flex items-center gap-2">
				<div class="flex h-11 items-center gap-1.5 rounded-full bg-white px-3.5 shadow-[0_3px_0_rgba(43,33,64,0.1)]" aria-live="polite">
					<svg class="h-5 w-5 text-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.1 6.6.8-4.9 4.6 1.3 6.5L12 16.8 6.1 20l1.3-6.5L2.5 8.9l6.6-.8z" fill="currentColor" /></svg>
					<span :key="score" class="score-num inline-block min-w-[1.5ch] font-display text-xl font-extrabold text-ink">{{ score }}</span>
					<span class="sr-only">bintang</span>
				</div>
				<div class="relative flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[0_3px_0_rgba(43,33,64,0.1)]" :aria-label="`Sisa waktu ${Math.ceil(timeLeft)} detik`" role="timer">
					<svg class="absolute inset-0 h-11 w-11 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
						<circle cx="22" cy="22" r="17" fill="none" stroke="#FFEDD5" stroke-width="4" />
						<circle cx="22" cy="22" r="17" fill="none" :stroke="timeLeft <= 5 ? '#BE123C' : '#F97316'" stroke-width="4" stroke-linecap="round" :stroke-dasharray="RING" :stroke-dashoffset="RING * (1 - timeLeft / DURATION)" />
					</svg>
					<span class="relative font-display text-sm font-extrabold text-ink">{{ Math.ceil(timeLeft) }}</span>
				</div>
			</div>
			<div class="flex items-center gap-2">
				<button
					type="button"
					class="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink shadow-[0_3px_0_rgba(43,33,64,0.12)] transition active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
					:aria-label="muted ? 'Nyalakan suara' : 'Matikan suara'"
					:aria-pressed="muted ? 'true' : 'false'"
					@click="toggleMute">
					<svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke-width="1.6" />
						<path v-if="!muted" d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" />
						<path v-else d="M16 9.5l5 5M21 9.5l-5 5" />
					</svg>
				</button>
				<button
					ref="closeRef"
					type="button"
					class="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink shadow-[0_3px_0_rgba(43,33,64,0.12)] transition active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
					aria-label="Tutup game"
					@click="emit('close')">
					<svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
				</button>
			</div>
		</div>

		<!-- combo -->
		<p
			v-if="combo >= 3 && phase === 'play'"
			:key="combo"
			class="combo pointer-events-none absolute inset-x-0 top-16 mx-auto w-max rounded-full bg-brand px-4 py-1.5 font-display text-lg font-extrabold text-white shadow-[0_4px_0_#9A3412] sm:top-20 sm:text-xl"
			aria-hidden="true">
			Combo x{{ combo }}!
		</p>

		<!-- petunjuk awal -->
		<Transition name="hint">
			<p v-if="phase === 'intro'" class="pointer-events-none absolute inset-x-0 top-1/2 mx-auto w-max -translate-y-1/2 rounded-full bg-ink px-5 py-3 font-display text-xl font-extrabold text-white shadow-[0_5px_0_#120D1D] sm:text-2xl">
				Tangkap bintangnya!
			</p>
		</Transition>

		<!-- layar akhir -->
		<Transition name="end">
			<div v-if="phase === 'end'" class="absolute inset-0 flex items-center justify-center p-4 pt-16 sm:pt-4">
				<div class="w-full max-w-sm rounded-card bg-white p-6 text-center shadow-[0_8px_0_rgba(43,33,64,0.08)] ring-1 ring-ink/5">
					<div class="flex justify-center"><BrandMascot :size="120" /></div>
					<p class="mt-2 font-display text-3xl font-extrabold leading-tight text-ink" role="status">Hebat! Kamu dapat {{ score }} bintang</p>
					<p class="mt-1 text-sm text-body">
						<template v-if="newBest && score > 0">Rekor baru!</template>
						<template v-else>Rekor kamu: {{ best }} bintang</template>
					</p>
					<div class="mt-5 grid gap-3">
						<button ref="againRef" type="button" class="btn-primary" @click="restart">Main lagi</button>
						<button type="button" class="btn-outline" @click="browse">Lihat worksheet</button>
					</div>
				</div>
			</div>
		</Transition>

		<p v-if="!supported" class="absolute inset-0 flex items-center justify-center p-6 text-center font-display text-2xl font-extrabold text-ink">Hore! Terima kasih sudah mampir.</p>
	</div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { createRenderer, GLYPHS, hexToRgb, SHAPE } from '~/lib/star-game'
import { buzz, useGameSfx } from '~/composables/useGameSfx'

const props = defineProps({
	// titik asal ledakan bintang (px, relatif ke area game)
	origin: { type: Object, default: null },
})
const emit = defineEmits(['close', 'browse'])

const DURATION = 20
const RING = 2 * Math.PI * 17
const BEST_KEY = 'tsk-star-best'
const PALETTE = ['#F97316', '#FBBF24', '#38BDF8', '#22C55E', '#8B5CF6', '#FF8FA3'].map(hexToRgb)
const GOLD = hexToRgb('#FBBF24')
const MAX_ITEMS = 13

const rootRef = ref(null)
const canvasRef = ref(null)
const closeRef = ref(null)
const againRef = ref(null)

const phase = ref('intro') // intro | play | end
const score = ref(0)
const timeLeft = ref(DURATION)
const best = ref(0)
const newBest = ref(false)
const pops = ref([])
const supported = ref(true)
const combo = ref(0)

const sfx = useGameSfx()
const muted = sfx.muted
let lastCatch = 0
let lastTickSec = 4
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

let renderer = null
let raf = 0
let last = 0
let running = false
let visible = true
let W = 1
let H = 1
let elapsed = 0
let remaining = DURATION
let spawnIn = 0
let introLeft = 1.1
let popId = 0
let items = []
let particles = []
let io = null
let ro = null
const sprites = []

const rand = (a, b) => a + Math.random() * (b - a)
const pick = (arr) => arr[(Math.random() * arr.length) | 0]

const track = (name, params) => {
	try {
		useGtag().gtag('event', name, params)
	} catch (e) {
		// analytics opsional
	}
}

/* ---------- entitas ---------- */
function spawnItem() {
	const r = Math.random()
	const kind = r < 0.08 ? 'gold' : r < 0.55 ? 'star' : r < 0.78 ? 'heart' : 'letter'
	const size = kind === 'gold' ? 84 : kind === 'star' ? rand(58, 72) : kind === 'heart' ? rand(54, 64) : 58
	const fromBottom = Math.random() < 0.7
	items.push({
		kind,
		x: rand(size / 2 + 6, W - size / 2 - 6),
		y: fromBottom ? H + size / 2 : -size / 2,
		vy: fromBottom ? -rand(70, 125) : rand(50, 85),
		sway: rand(18, 40),
		phase: rand(0, Math.PI * 2),
		size,
		rot: rand(-0.3, 0.3),
		vr: kind === 'letter' ? rand(-0.4, 0.4) : rand(-0.9, 0.9),
		color: kind === 'gold' ? GOLD : kind === 'heart' ? hexToRgb('#FF8FA3') : pick(PALETTE),
		glyph: (Math.random() * GLYPHS.length) | 0,
		value: kind === 'gold' ? 5 : 1,
		age: 0,
	})
}

function burst(x, y, n, colors, power = 1) {
	for (let i = 0; i < n; i++) {
		const a = rand(0, Math.PI * 2)
		const sp = rand(90, 320) * power
		const life = rand(0.55, 1.05)
		particles.push({
			x,
			y,
			vx: Math.cos(a) * sp,
			vy: Math.sin(a) * sp - 60 * power,
			life,
			max: life,
			size: rand(10, 20),
			shape: Math.random() < 0.35 ? SHAPE.STAR : SHAPE.DOT,
			rot: rand(0, 6),
			vr: rand(-6, 6),
			color: colors ? pick(colors) : pick(PALETTE),
		})
	}
	if (particles.length > 700) particles.splice(0, particles.length - 700)
}

/* ---------- loop ---------- */
function update(dt) {
	elapsed += dt
	if (phase.value === 'intro') {
		introLeft -= dt
		if (introLeft <= 0) {
			phase.value = 'play'
			spawnIn = 0
			lastTickSec = 4
			sfx.startMusic()
		}
	} else if (phase.value === 'play') {
		remaining = Math.max(0, remaining - dt)
		const t = remaining
		// update reaktif dibulatkan ke 0,1 detik supaya HUD tidak re-render tiap frame
		const shown = Math.ceil(t * 10) / 10
		if (shown !== timeLeft.value) timeLeft.value = shown
		const sec = Math.ceil(t)
		if (sec <= 3 && sec > 0 && sec < lastTickSec) {
			lastTickSec = sec
			sfx.tick(sec === 1)
		}
		if (combo.value && performance.now() - lastCatch > 1200) combo.value = 0
		spawnIn -= dt
		if (spawnIn <= 0 && items.length < MAX_ITEMS) {
			spawnItem()
			spawnIn = rand(0.32, 0.65)
		}
		if (t <= 0) finish()
	}

	for (const it of items) {
		it.age += dt
		it.y += it.vy * dt
		it.x += Math.sin(elapsed * 1.6 + it.phase) * it.sway * dt
		it.rot += it.vr * dt
	}
	items = items.filter((it) => it.y > -it.size && it.y < H + it.size)

	for (const p of particles) {
		p.life -= dt
		p.vy += 420 * dt
		p.vx *= 0.985
		p.x += p.vx * dt
		p.y += p.vy * dt
		p.rot += p.vr * dt
	}
	particles = particles.filter((p) => p.life > 0)
}

function render() {
	sprites.length = 0
	for (const it of items) {
		const pulse = it.kind === 'gold' ? 1 + Math.sin(elapsed * 8) * 0.06 : 1
		const fadeIn = Math.min(1, it.age * 4)
		sprites.push({
			x: it.x,
			y: it.y,
			size: it.size * pulse * (0.6 + 0.4 * fadeIn),
			color: [it.color[0], it.color[1], it.color[2], fadeIn],
			shape: it.kind === 'heart' ? SHAPE.HEART : it.kind === 'letter' ? SHAPE.LETTER : SHAPE.STAR,
			rot: it.rot,
			glyph: it.glyph,
		})
	}
	for (const p of particles) {
		const k = p.life / p.max
		sprites.push({
			x: p.x,
			y: p.y,
			size: p.size * (0.4 + 0.6 * k),
			color: [p.color[0], p.color[1], p.color[2], Math.min(1, k * 1.5)],
			shape: p.shape,
			rot: p.rot,
			glyph: 0,
		})
	}
	renderer?.draw(sprites)
}

function frame(now) {
	if (!running) return
	const dt = Math.min(0.05, (now - last) / 1000 || 0)
	last = now
	update(dt)
	render()
	raf = requestAnimationFrame(frame)
}

function start() {
	if (running || !renderer) return
	running = true
	sfx.resume()
	last = performance.now()
	raf = requestAnimationFrame(frame)
}
function stop() {
	running = false
	cancelAnimationFrame(raf)
	// tab tersembunyi / game di luar layar: semua suara berhenti
	sfx.pause()
}
const syncRunning = () => (visible && !document.hidden ? start() : stop())

/* ---------- interaksi ---------- */
function onPointer(e) {
	if (phase.value !== 'play') return
	sfx.unlock()
	const rect = canvasRef.value.getBoundingClientRect()
	const x = e.clientX - rect.left
	const y = e.clientY - rect.top
	for (let i = items.length - 1; i >= 0; i--) {
		const it = items[i]
		const hit = it.size * 0.6 + 8 // area ketuk dibuat longgar untuk anak
		if ((it.x - x) ** 2 + (it.y - y) ** 2 <= hit * hit) {
			items.splice(i, 1)
			score.value += it.value
			const now = performance.now()
			combo.value = now - lastCatch < 900 ? combo.value + 1 : 1
			lastCatch = now
			if (it.kind === 'gold') {
				sfx.gold()
				buzz([18, 40, 28])
				shake()
			} else {
				sfx.pop(combo.value - 1)
				buzz(10)
			}
			burst(it.x, it.y, it.kind === 'gold' ? 34 : 16, it.kind === 'gold' ? [GOLD, hexToRgb('#F97316'), [1, 1, 1]] : [it.color, GOLD], it.kind === 'gold' ? 1.3 : 1)
			const id = ++popId
			pops.value.push({ id, x: it.x, y: it.y - it.size / 2, value: it.value, color: it.kind === 'gold' ? '#B45309' : '#2B2140' })
			setTimeout(() => (pops.value = pops.value.filter((p) => p.id !== id)), 750)
			return
		}
	}
}

function shake() {
	if (reduceMotion() || !rootRef.value?.animate) return
	rootRef.value.animate(
		[{ transform: 'translate(0,0)' }, { transform: 'translate(-5px,2px)' }, { transform: 'translate(4px,-3px)' }, { transform: 'translate(-3px,1px)' }, { transform: 'translate(0,0)' }],
		{ duration: 280, easing: 'ease-out' },
	)
}

function toggleMute() {
	const next = !muted.value
	sfx.setMuted(next)
	if (!next) {
		sfx.unlock()
		sfx.click()
	}
}

function browse() {
	sfx.click()
	emit('browse')
}

async function finish() {
	phase.value = 'end'
	combo.value = 0
	sfx.stopMusic()
	sfx.fanfare()
	for (const it of items) burst(it.x, it.y, 6)
	items = []
	if (score.value > best.value) {
		best.value = score.value
		newBest.value = true
		try {
			localStorage.setItem(BEST_KEY, String(best.value))
		} catch (e) {
			// localStorage tidak tersedia
		}
	}
	track('mascot_game_end', { score: score.value })
	await nextTick()
	againRef.value?.focus({ preventScroll: true })
}

function restart() {
	sfx.unlock()
	sfx.click()
	sfx.jingle()
	combo.value = 0
	score.value = 0
	remaining = DURATION
	timeLeft.value = DURATION
	newBest.value = false
	introLeft = 0.9
	phase.value = 'intro'
	burst(W / 2, H * 0.6, 50, null, 1.2)
	track('mascot_game_start', { replay: true })
	closeRef.value?.focus({ preventScroll: true })
}

const onKey = (e) => {
	if (e.key === 'Escape') {
		e.preventDefault()
		emit('close')
	}
}

function resize() {
	const rect = rootRef.value.getBoundingClientRect()
	W = Math.max(1, rect.width)
	H = Math.max(1, rect.height)
	renderer?.resize(W, H, Math.min(2, window.devicePixelRatio || 1))
}

onMounted(async () => {
	// masih dalam ketukan maskot (aktivasi pengguna), jadi AudioContext boleh dibuat
	sfx.unlock()
	try {
		best.value = Number(localStorage.getItem(BEST_KEY)) || 0
	} catch (e) {
		best.value = 0
	}
	try {
		await document.fonts?.load('800 48px "Baloo 2"')
	} catch (e) {
		// font fallback
	}
	renderer = createRenderer(canvasRef.value)
	if (!renderer) {
		supported.value = false
		return
	}
	resize()
	ro = new ResizeObserver(resize)
	ro.observe(rootRef.value)
	io = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting && entry.intersectionRatio > 0.15
		syncRunning()
	}, { threshold: [0, 0.15, 0.5] })
	io.observe(rootRef.value)
	document.addEventListener('visibilitychange', syncRunning)
	window.addEventListener('keydown', onKey)

	const ox = props.origin?.x ?? W * 0.75
	const oy = props.origin?.y ?? H * 0.4
	burst(ox, oy, 80, null, 1.25)
	sfx.boing()
	setTimeout(() => sfx.jingle(), 260)
	track('mascot_game_start', { replay: false })
	closeRef.value?.focus({ preventScroll: true })
	start()
})

onBeforeUnmount(() => {
	stop()
	io?.disconnect()
	ro?.disconnect()
	document.removeEventListener('visibilitychange', syncRunning)
	window.removeEventListener('keydown', onKey)
	renderer?.destroy()
	renderer = null
	sfx.dispose()
})
</script>

<style scoped>
.score-pop {
	transform: translate(-50%, -50%);
	animation: score-pop 0.75s ease-out forwards;
	text-shadow: 0 2px 0 #fff;
}
@keyframes score-pop {
	0% { opacity: 0; transform: translate(-50%, -30%) scale(0.6); }
	20% { opacity: 1; transform: translate(-50%, -60%) scale(1.15); }
	100% { opacity: 0; transform: translate(-50%, -160%) scale(1); }
}
.score-num {
	animation: score-bump 0.3s ease-out;
}
@keyframes score-bump {
	40% { transform: scale(1.3); }
}
.hint-enter-active, .hint-leave-active { transition: opacity 0.25s ease, transform 0.3s cubic-bezier(0.3, 1.4, 0.5, 1); }
.hint-enter-from, .hint-leave-to { opacity: 0; transform: translateY(-50%) scale(0.8); }
.end-enter-active { transition: opacity 0.3s ease, transform 0.4s cubic-bezier(0.3, 1.3, 0.5, 1); }
.end-enter-from { opacity: 0; transform: scale(0.9); }
.star-game { animation: game-in 0.35s cubic-bezier(0.3, 1.3, 0.5, 1); }
@keyframes game-in { from { opacity: 0; transform: scale(0.96); } }
.combo { transform-origin: center; animation: combo-pop 0.45s cubic-bezier(0.3, 1.5, 0.5, 1); }
@keyframes combo-pop { from { opacity: 0; transform: scale(0.5) rotate(-6deg); } }
@media (prefers-reduced-motion: reduce) {
	.score-pop, .score-num, .star-game, .combo { animation: none; }
	.score-pop { opacity: 0; }
}
</style>
