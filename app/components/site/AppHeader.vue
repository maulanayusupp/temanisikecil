<template>
	<header class="sticky top-0 z-50 px-3 pt-2.5 sm:px-5 lg:pt-4">
		<nav
			class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-[22px] bg-cream/90 pl-3 pr-2 ring-1 ring-ink/10 backdrop-blur-xl lg:h-16 lg:rounded-[26px] lg:pl-4"
			:aria-label="t('app.navLabel')">
			<NuxtLink
				to="/"
				class="flex min-h-[44px] items-center gap-1.5 rounded-2xl pr-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
				:aria-label="t('app.brandHome')">
				<BrandMascot :size="32" still />
				<span class="hidden font-display text-[1.3rem] font-extrabold leading-none tracking-tight text-ink min-[400px]:inline">temanisi<span class="text-brand">kecil</span></span>
			</NuxtLink>

			<div class="flex items-center gap-1 sm:gap-2">
				<NuxtLink
					to="/practice"
					class="inline-flex min-h-[44px] items-center rounded-2xl px-3 text-[15px] font-semibold text-ink transition hover:bg-white/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
					:aria-current="isPractice ? 'page' : undefined"
					:class="isPractice ? 'bg-white shadow-[0_3px_0_rgba(43,33,64,0.08)]' : ''">
					{{ t('app.nav.practice') }}
				</NuxtLink>
				<NuxtLink
					to="/#pilih"
					class="hidden min-h-[44px] items-center rounded-2xl px-3 text-[15px] font-semibold text-ink transition hover:bg-white/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 sm:inline-flex">
					{{ t('app.nav.worksheets') }}
				</NuxtLink>
				<SiteLanguageSwitcher />
			</div>
		</nav>
	</header>
</template>

<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const isPractice = computed(() => route.path === '/practice')
</script>
