<template>
	<div class="flex items-center rounded-2xl bg-white/70 p-1 ring-1 ring-ink/5" role="group" :aria-label="t('app.language')">
		<button
			v-for="item in options"
			:key="item.code"
			type="button"
			class="inline-flex h-9 min-w-[44px] items-center justify-center rounded-xl px-2 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
			:class="locale === item.code ? 'bg-ink text-white' : 'text-ink hover:bg-white'"
			:aria-pressed="locale === item.code"
			:lang="item.code"
			:title="item.name"
			@click="choose(item.code)">
			{{ item.short }}
		</button>
	</div>
</template>

<script setup lang="ts">
const { t, locale, setLocale } = useI18n()

const options = [
	{ code: 'id', short: 'ID', name: 'Bahasa Indonesia' },
	{ code: 'en', short: 'EN', name: 'English' },
] as const

function choose(code: 'id' | 'en') {
	setLocale(code)
}
</script>
