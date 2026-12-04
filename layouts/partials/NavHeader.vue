<template>
	<header
		class="sticky top-0 z-40 transition-[background-color,box-shadow] duration-300"
		:class="isScrolled ? 'bg-cream/90 shadow-[0_6px_20px_-12px_rgba(43,33,64,0.35)] backdrop-blur-md' : 'bg-cream'">
		<nav class="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 lg:h-[72px]" aria-label="Navigasi utama">
			<!-- Logo -->
			<a href="/" class="group flex min-h-[44px] items-center gap-1.5" aria-label="temanisikecil, ke beranda">
				<span class="inline-flex origin-bottom transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110">
					<BrandMascot :size="36" still />
				</span>
				<span class="font-display text-[1.4rem] font-extrabold leading-none tracking-tight text-ink">temanisi<span class="text-brand">kecil</span></span>
			</a>

			<!-- Desktop links -->
			<div class="hidden items-center gap-1 lg:flex">
				<a
					v-for="item in navigation"
					:key="item.href"
					:href="item.href"
					class="rounded-xl px-3.5 py-2.5 text-[15px] font-medium transition-colors"
					:class="activeSection === item.href.slice(1) ? 'bg-white text-ink shadow-sm' : 'text-body hover:text-ink'"
					@click="onNavClick(item, $event)">
					{{ item.name }}
				</a>
				<a :href="LYNK_STORE" target="_blank" rel="noopener" class="btn-primary ml-3 min-h-[44px] px-5 text-[15px]">
					Beli di sini
				</a>
			</div>

			<!-- Hamburger -->
			<button
				type="button"
				class="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink shadow-[0_3px_0_rgba(43,33,64,0.12)] transition active:translate-y-0.5 lg:hidden"
				aria-label="Buka menu"
				:aria-expanded="mobileMenuOpen"
				@click="mobileMenuOpen = true">
				<Bars3Icon class="h-6 w-6" aria-hidden="true" />
			</button>
		</nav>

		<!-- progress scroll -->
		<div class="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-gradient-to-r from-decor via-star to-decor" :style="{ transform: `scaleX(${progress})` }" aria-hidden="true"></div>

		<!-- Mobile menu -->
		<TransitionRoot :show="mobileMenuOpen" as="template">
			<Dialog class="relative z-50 lg:hidden" @close="mobileMenuOpen = false">
				<TransitionChild
					as="template"
					enter="duration-200 ease-out" enter-from="opacity-0" enter-to="opacity-100"
					leave="duration-150 ease-in" leave-from="opacity-100" leave-to="opacity-0">
					<div class="fixed inset-0 bg-ink/40 backdrop-blur-sm" aria-hidden="true" />
				</TransitionChild>
				<TransitionChild
					as="template"
					enter="duration-300 ease-out" enter-from="translate-x-full" enter-to="translate-x-0"
					leave="duration-200 ease-in" leave-from="translate-x-0" leave-to="translate-x-full">
					<DialogPanel class="fixed inset-y-0 right-0 flex w-[86%] max-w-sm flex-col rounded-l-[28px] bg-cream shadow-2xl">
						<DialogTitle class="sr-only">Menu</DialogTitle>
						<div class="flex items-center justify-between px-5 py-4">
							<span class="flex items-center gap-1.5">
								<BrandMascot :size="40" />
								<span class="font-display text-xl font-extrabold text-ink">temanisi<span class="text-brand">kecil</span></span>
							</span>
							<button
								type="button"
								class="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink"
								aria-label="Tutup menu"
								@click="mobileMenuOpen = false">
								<XMarkIcon class="h-6 w-6" aria-hidden="true" />
							</button>
						</div>

						<div class="flex-1 space-y-2 overflow-y-auto px-4 py-2">
							<a
								v-for="(item, i) in navigation"
								:key="item.href"
								:href="item.href"
								class="flex min-h-[56px] items-center gap-3 rounded-2xl bg-white px-4 text-lg font-semibold text-ink shadow-[0_3px_0_rgba(43,33,64,0.08)] transition active:translate-y-0.5"
								@click="onNavClick(item, $event)">
								<span class="h-3 w-3 rounded-full" :style="{ backgroundColor: dots[i % dots.length] }" aria-hidden="true"></span>
								{{ item.name }}
							</a>
						</div>

						<div class="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
							<a :href="LYNK_STORE" target="_blank" rel="noopener" class="btn-primary w-full text-lg">Beli di sini</a>
						</div>
					</DialogPanel>
				</TransitionChild>
			</Dialog>
		</TransitionRoot>
	</header>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { Dialog, DialogPanel, DialogTitle, TransitionRoot, TransitionChild } from '@headlessui/vue'
import { Bars3Icon, XMarkIcon } from '@heroicons/vue/24/outline'
import { LYNK_STORE } from '~/utils/catalog'

const navigation = [
	{ name: 'Pilih usia', href: '#pilih' },
	{ name: 'Contoh', href: '#contoh' },
	{ name: 'Cara beli', href: '#cara' },
	{ name: 'Testimoni', href: '#testimonials' },
	{ name: 'FAQ', href: '#faq' },
]
const dots = ['#0369A1', '#15803D', '#BE123C', '#6D28D9', '#F97316']

const mobileMenuOpen = ref(false)
const isScrolled = ref(false)
const progress = ref(0)
const activeSection = ref('')
const sectionIds = navigation.map((n) => n.href.slice(1))

const updateActiveSection = () => {
	for (let i = sectionIds.length - 1; i >= 0; i--) {
		const el = document.getElementById(sectionIds[i])
		if (el && el.getBoundingClientRect().top <= 120) {
			activeSection.value = sectionIds[i]
			return
		}
	}
	activeSection.value = ''
}

const onScroll = () => {
	isScrolled.value = window.scrollY > 8
	const max = document.documentElement.scrollHeight - window.innerHeight
	progress.value = max > 0 ? Math.min(1, window.scrollY / max) : 0
	updateActiveSection()
}

onMounted(() => {
	onScroll()
	window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))

const onNavClick = (item, event) => {
	const el = document.getElementById(item.href.slice(1))
	if (!el) return
	event?.preventDefault?.()
	mobileMenuOpen.value = false
	// tunggu dialog tertutup (scroll lock dilepas) sebelum scroll
	setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
	history.replaceState(null, '', item.href)
}
</script>
