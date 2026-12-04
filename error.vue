<template>
	<main class="flex min-h-screen flex-col items-center justify-center bg-cream px-6 py-16 text-center">
		<BrandMascot :size="200" />
		<p class="mt-6 font-display text-6xl font-extrabold text-brand">{{ code }}</p>
		<h1 class="mt-1 font-display text-3xl font-extrabold text-ink sm:text-4xl">{{ title }}</h1>
		<p class="mt-2 max-w-sm text-body">{{ message }}</p>
		<button type="button" class="btn-primary mt-8 px-8 text-lg" @click="goHome">Kembali ke beranda</button>
	</main>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	error: { type: Object, default: () => ({}) },
})

const code = computed(() => props.error?.statusCode || 404)
const is404 = computed(() => Number(code.value) === 404)
const title = computed(() => (is404.value ? 'Ups, halamannya tidak ketemu' : 'Ups, ada yang salah'))
const message = computed(() =>
	is404.value
		? 'Sepertinya halaman ini sedang main petak umpet. Yuk balik ke beranda!'
		: 'Coba muat ulang halaman, atau kembali ke beranda.',
)

useHead({ title: computed(() => `${code.value} · Temanisikecil`) })

const goHome = () => clearError({ redirect: '/' })
</script>
