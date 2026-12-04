<template>
	<header
		ref="rootRef"
		class="sticky top-0 z-50 px-3 pt-2.5 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.3,1.2,0.5,1)] sm:px-5 lg:pt-4"
		:class="hidden ? 'max-lg:-translate-y-[130%]' : ''"
		@keydown="onKeydown">
		<nav
			class="relative mx-auto flex max-w-6xl items-center justify-between overflow-hidden rounded-[22px] pl-3 pr-2 ring-1 backdrop-blur-xl transition-[height,box-shadow,background-color] duration-300 lg:rounded-[26px] lg:pl-4"
			:class="[
				compact ? 'h-14 bg-cream/90 shadow-[0_10px_30px_-12px_rgba(43,33,64,0.35)] ring-ink/10 lg:h-16' : 'h-16 bg-cream/70 ring-ink/5 lg:h-[72px]',
				menuOpen ? 'bg-cream shadow-[0_10px_30px_-12px_rgba(43,33,64,0.35)]' : '',
			]"
			aria-label="Navigasi utama">
			<!-- Logo -->
			<a href="/" class="group flex min-h-[44px] items-center gap-1.5 rounded-2xl pr-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300" aria-label="temanisikecil, ke beranda" @click="onLogoClick">
				<span class="logo-mark inline-flex origin-bottom">
					<BrandMascot :size="compact ? 34 : 38" still class="transition-[width,height] duration-300" />
				</span>
				<span class="font-display text-[1.35rem] font-extrabold leading-none tracking-tight text-ink lg:text-[1.45rem]">temanisi<span class="text-brand">kecil</span></span>
			</a>

			<!-- Desktop links -->
			<div class="hidden items-center gap-3 lg:flex">
				<div ref="linksRef" class="relative flex items-center rounded-2xl bg-white/60 p-1 ring-1 ring-ink/5">
					<!-- indikator aktif yang bergeser -->
					<span
						class="pointer-events-none absolute bottom-1 top-1 rounded-xl bg-white shadow-[0_3px_0_rgba(43,33,64,0.08)] ring-1 ring-ink/5 transition-[left,width,opacity] duration-500 [transition-timing-function:cubic-bezier(0.3,1.35,0.5,1)]"
						:style="indicator"
						aria-hidden="true">
						<span class="absolute -bottom-[3px] left-1/2 h-1.5 w-6 -translate-x-1/2 rounded-full bg-decor"></span>
					</span>
					<a
						v-for="(item, i) in navigation"
						:key="item.href"
						:ref="(el) => (linkEls[i] = el)"
						:href="linkHref(item)"
						class="nav-link relative z-10 rounded-xl px-3.5 py-2 text-[15px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
						:class="activeSection === item.id ? 'text-ink' : 'text-body hover:text-ink'"
						:aria-current="activeSection === item.id ? 'location' : undefined"
						@click="onNavClick(item, $event)">
						<span class="inline-block">{{ item.name }}</span>
					</a>
				</div>
				<!-- Practice lives on its own pages; this is its only entry point on the landing header. -->
				<NuxtLink to="/practice" class="inline-flex min-h-[44px] items-center rounded-xl px-2 text-[15px] font-semibold text-body transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300">
					Latihan soal
				</NuxtLink>
				<a :href="LYNK_STORE" target="_blank" rel="noopener" class="btn-primary btn-shine min-h-[44px] px-5 text-[15px]">
					Beli di sini
				</a>
			</div>

			<!-- Tombol menu (hamburger → X) -->
			<button
				ref="menuBtnRef"
				type="button"
				class="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink shadow-[0_3px_0_rgba(43,33,64,0.12)] transition active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 lg:hidden"
				:aria-label="menuOpen ? 'Tutup menu' : 'Buka menu'"
				:aria-expanded="menuOpen"
				aria-controls="mobile-menu"
				@click="toggleMenu">
				<span class="burger" :class="{ 'is-open': menuOpen }" aria-hidden="true">
					<span></span><span></span><span></span>
				</span>
			</button>

			<!-- progress scroll -->
			<span class="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left bg-gradient-to-r from-decor via-star to-decor" :style="{ transform: `scaleX(${progress})` }" aria-hidden="true"></span>
		</nav>

		<!-- Menu mobile -->
		<Transition name="sheet">
			<div
				v-if="menuOpen"
				id="mobile-menu"
				class="absolute inset-x-3 top-full mt-2 max-h-[calc(100dvh-96px)] origin-top overflow-y-auto rounded-[28px] bg-cream p-4 shadow-[0_24px_60px_-20px_rgba(43,33,64,0.45)] ring-1 ring-ink/10 sm:inset-x-5 lg:hidden"
				role="dialog"
				aria-modal="true"
				aria-label="Menu">
				<ul class="space-y-2">
					<li v-for="(item, i) in navigation" :key="item.href" class="animate-menu-in" :style="{ animationDelay: `${60 + i * 45}ms` }">
						<a
							:href="linkHref(item)"
							class="group flex min-h-[56px] items-center gap-3 rounded-2xl bg-white px-4 text-lg font-semibold text-ink shadow-[0_3px_0_rgba(43,33,64,0.07)] transition active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
							:class="activeSection === item.id ? 'ring-2 ring-decor/60' : ''"
							:aria-current="activeSection === item.id ? 'location' : undefined"
							@click="onNavClick(item, $event)">
							<span class="flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-6" :style="{ backgroundColor: item.tint, color: item.ink }" aria-hidden="true">
								<component :is="item.icon" class="h-5 w-5" />
							</span>
							{{ item.name }}
							<ChevronRightIcon class="ml-auto h-5 w-5 text-body/60" aria-hidden="true" />
						</a>
					</li>
				</ul>

				<div class="mt-5 animate-menu-in" :style="{ animationDelay: `${60 + navigation.length * 45}ms` }">
					<p class="px-1 text-sm font-semibold text-body">Langsung ke usia</p>
					<div class="mt-2 grid grid-cols-4 gap-2">
						<button
							v-for="age in AGE_GROUPS"
							:key="age.id"
							type="button"
							class="min-h-[52px] rounded-2xl px-1 font-display text-lg font-extrabold leading-none transition active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
							:style="{ backgroundColor: age.tint, color: age.ink }"
							:aria-label="`Lihat worksheet ${age.label}`"
							@click="jumpToAge(age.id)">
							{{ age.id === '5+' ? '5+' : age.id.replace('-', '–') }}
						</button>
					</div>
				</div>

				<NuxtLink
					to="/practice"
					class="mt-5 flex min-h-[56px] animate-menu-in items-center gap-3 rounded-2xl bg-white px-4 text-lg font-semibold text-ink shadow-[0_3px_0_rgba(43,33,64,0.07)] transition active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
					:style="{ animationDelay: `${85 + navigation.length * 45}ms` }"
					@click="closeMenu(false)">
					<span class="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]" aria-hidden="true">
						<PencilSquareIcon class="h-5 w-5" />
					</span>
					Latihan soal gratis
					<ChevronRightIcon class="ml-auto h-5 w-5 text-body/60" aria-hidden="true" />
				</NuxtLink>

				<div class="mt-5 flex gap-3 animate-menu-in" :style="{ animationDelay: `${110 + navigation.length * 45}ms` }">
					<a :href="INSTAGRAM" target="_blank" rel="noopener" class="btn-outline h-[52px] w-[52px] shrink-0 px-0" aria-label="Tanya lewat Instagram">
						<BrandInstagramIcon class="h-6 w-6" />
					</a>
					<a :href="LYNK_STORE" target="_blank" rel="noopener" class="btn-primary btn-shine h-[52px] flex-1 text-lg">Beli di sini</a>
				</div>
			</div>
		</Transition>

		<!-- Backdrop -->
		<Transition name="fade">
			<div v-if="menuOpen" class="fixed inset-0 -z-10 bg-ink/35 backdrop-blur-[2px] lg:hidden" aria-hidden="true" @click="closeMenu()"></div>
		</Transition>
	</header>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
	ChevronRightIcon,
	CursorArrowRaysIcon,
	EyeIcon,
	ListBulletIcon,
	ChatBubbleLeftRightIcon,
	QuestionMarkCircleIcon,
	PencilSquareIcon,
} from '@heroicons/vue/24/outline'
import { AGE_GROUPS, INSTAGRAM, LYNK_STORE } from '~/utils/catalog'

const navigation = [
	{ id: 'pilih', name: 'Pilih usia', href: '#pilih', icon: CursorArrowRaysIcon, tint: '#E0F2FE', ink: '#0369A1' },
	{ id: 'contoh', name: 'Contoh', href: '#contoh', icon: EyeIcon, tint: '#DCFCE7', ink: '#15803D' },
	{ id: 'cara', name: 'Cara beli', href: '#cara', icon: ListBulletIcon, tint: '#FFE4E6', ink: '#BE123C' },
	{ id: 'testimonials', name: 'Testimoni', href: '#testimonials', icon: ChatBubbleLeftRightIcon, tint: '#EDE9FE', ink: '#6D28D9' },
	{ id: 'faq', name: 'FAQ', href: '#faq', icon: QuestionMarkCircleIcon, tint: '#FFEDD5', ink: '#C2410C' },
]

const selectedAge = useState('selectedAge', () => 'all')
const route = useRoute()
const isHome = computed(() => route.path === '/')
// Di halaman lain (mis. kebijakan privasi), link section menuju beranda
const linkHref = (item) => (isHome.value ? item.href : `/${item.href}`)

const rootRef = ref(null)
const menuBtnRef = ref(null)
const linksRef = ref(null)
const linkEls = ref([])

const menuOpen = ref(false)
const compact = ref(false)
const hidden = ref(false)
const progress = ref(0)
const activeSection = ref('')
const indicator = ref({ left: '4px', width: '0px', opacity: 0 })

/* ---------- indikator aktif (desktop) ---------- */
const updateIndicator = () => {
	const i = navigation.findIndex((n) => n.id === activeSection.value)
	const el = linkEls.value[i]
	if (!el) {
		indicator.value = { ...indicator.value, opacity: 0 }
		return
	}
	indicator.value = { left: `${el.offsetLeft}px`, width: `${el.offsetWidth}px`, opacity: 1 }
}
watch(activeSection, () => nextTick(updateIndicator))

/* ---------- scroll: spy, progress, compact, sembunyi saat scroll ke bawah ---------- */
let lastY = 0
let ticking = false
const onScroll = () => {
	if (ticking) return
	ticking = true
	requestAnimationFrame(() => {
		const y = window.scrollY
		compact.value = y > 12
		const max = document.documentElement.scrollHeight - window.innerHeight
		progress.value = max > 0 ? Math.min(1, y / max) : 0

		if (!menuOpen.value) {
			const delta = y - lastY
			if (y < 120) hidden.value = false
			else if (delta > 6) hidden.value = true
			else if (delta < -6) hidden.value = false
		}
		lastY = y

		let current = ''
		for (const item of navigation) {
			const el = document.getElementById(item.id)
			if (el && el.getBoundingClientRect().top <= 140) current = item.id
		}
		activeSection.value = current
		ticking = false
	})
}

/* ---------- menu mobile ---------- */
const lockScroll = (on) => {
	document.documentElement.style.overflow = on ? 'hidden' : ''
}
const focusables = () =>
	rootRef.value
		? [...rootRef.value.querySelectorAll('a[href], button:not([disabled])')].filter((el) => el.offsetParent !== null)
		: []

const openMenu = async () => {
	menuOpen.value = true
	hidden.value = false
	lockScroll(true)
	await nextTick()
	rootRef.value?.querySelector('#mobile-menu a')?.focus({ preventScroll: true })
}
const closeMenu = (restoreFocus = true) => {
	if (!menuOpen.value) return
	menuOpen.value = false
	lockScroll(false)
	if (restoreFocus) menuBtnRef.value?.focus({ preventScroll: true })
}
const toggleMenu = () => (menuOpen.value ? closeMenu() : openMenu())

const onKeydown = (e) => {
	if (!menuOpen.value) return
	if (e.key === 'Escape') {
		e.preventDefault()
		closeMenu()
	} else if (e.key === 'Tab') {
		// jebak fokus di dalam header + menu
		const els = focusables()
		if (!els.length) return
		const first = els[0]
		const last = els[els.length - 1]
		if (e.shiftKey && document.activeElement === first) {
			e.preventDefault()
			last.focus()
		} else if (!e.shiftKey && document.activeElement === last) {
			e.preventDefault()
			first.focus()
		}
	}
}

const scrollToId = (id) => {
	const el = document.getElementById(id)
	if (!el) return false
	// tunggu scroll lock dilepas
	requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }))
	return true
}

const onNavClick = (item, event) => {
	if (!document.getElementById(item.id)) {
		// bukan di beranda: biarkan link /#section berjalan normal
		closeMenu(false)
		return
	}
	event?.preventDefault?.()
	closeMenu(false)
	scrollToId(item.id)
	history.replaceState(null, '', item.href)
}

const jumpToAge = (id) => {
	selectedAge.value = id
	closeMenu(false)
	if (!isHome.value) {
		navigateTo('/#pilih')
		return
	}
	scrollToId('pilih')
	history.replaceState(null, '', '#pilih')
}

const onLogoClick = (e) => {
	if (window.location.pathname !== '/') return
	e.preventDefault()
	closeMenu(false)
	window.scrollTo({ top: 0, behavior: 'smooth' })
	history.replaceState(null, '', '/')
}

const onResize = () => {
	if (window.innerWidth >= 1024) closeMenu(false)
	updateIndicator()
}

onMounted(() => {
	lastY = window.scrollY
	onScroll()
	window.addEventListener('scroll', onScroll, { passive: true })
	window.addEventListener('resize', onResize, { passive: true })
	document.fonts?.ready.then(updateIndicator)
})
onUnmounted(() => {
	window.removeEventListener('scroll', onScroll)
	window.removeEventListener('resize', onResize)
	lockScroll(false)
})
</script>

<style scoped>
/* Logo: maskot bergoyang saat hover */
.group:hover .logo-mark,
.group:focus-visible .logo-mark {
	animation: logo-bob 0.7s ease-in-out;
}
@keyframes logo-bob {
	0%, 100% { transform: rotate(0) translateY(0); }
	25% { transform: rotate(-12deg) translateY(-3px); }
	50% { transform: rotate(8deg) translateY(-4px); }
	75% { transform: rotate(-4deg) translateY(-1px); }
}

/* Link: goyang kecil saat hover */
.nav-link:hover > span {
	animation: link-wiggle 0.45s ease-in-out;
}
@keyframes link-wiggle {
	0%, 100% { transform: translateY(0) rotate(0); }
	30% { transform: translateY(-3px) rotate(-3deg); }
	60% { transform: translateY(0) rotate(2deg); }
}

/* Hamburger → X */
.burger {
	position: relative;
	width: 20px;
	height: 14px;
}
.burger span {
	position: absolute;
	left: 0;
	height: 2.5px;
	width: 100%;
	border-radius: 9999px;
	background: currentColor;
	transition: transform 0.35s cubic-bezier(0.3, 1.3, 0.5, 1), opacity 0.2s ease, top 0.25s ease 0.1s, width 0.25s ease;
}
.burger span:nth-child(1) { top: 0; }
.burger span:nth-child(2) { top: 5.75px; width: 70%; }
.burger span:nth-child(3) { top: 11.5px; }
.burger.is-open span {
	top: 5.75px;
	transition: top 0.2s ease, transform 0.35s cubic-bezier(0.3, 1.3, 0.5, 1) 0.12s, opacity 0.2s ease;
}
.burger.is-open span:nth-child(1) { transform: rotate(45deg); }
.burger.is-open span:nth-child(2) { opacity: 0; transform: scaleX(0.2); }
.burger.is-open span:nth-child(3) { transform: rotate(-45deg); }

/* Panel menu & backdrop */
.sheet-enter-active {
	transition: opacity 0.25s ease, transform 0.4s cubic-bezier(0.3, 1.25, 0.5, 1);
}
.sheet-leave-active {
	transition: opacity 0.18s ease, transform 0.2s ease;
}
.sheet-enter-from,
.sheet-leave-to {
	opacity: 0;
	transform: translateY(-12px) scale(0.96);
}
.fade-enter-active,
.fade-leave-active {
	transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
	opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
	.logo-mark,
	.nav-link > span,
	.burger span {
		animation: none !important;
		transition: none !important;
	}
}
</style>
