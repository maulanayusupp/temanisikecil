<template>
	<div class="practice-shell flex min-h-screen flex-col">
		<a
			href="#isi"
			class="sr-only z-[60] rounded-2xl bg-ink px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
			{{ t('app.skip') }}
		</a>
		<SiteAppHeader />
		<main id="isi" class="flex-1">
			<slot />
		</main>
		<SiteAppFooter />
	</div>
</template>

<script setup lang="ts">
const { t, locale } = useI18n()

// The practice area can be read in English; tell the browser and screen readers.
useHead({ htmlAttrs: { lang: locale } })
</script>

<style>
/* Read by utils/scroll.ts so "next question" lands clear of the sticky header. */
.practice-shell {
	--header-height: 5rem;
}
</style>
