<template>
	<main class="relative overflow-hidden pb-16 lg:pb-24">
		<!-- dekorasi -->
		<svg class="pointer-events-none absolute -left-8 top-10 h-16 w-28 animate-drift text-decor/30" viewBox="0 0 120 60" fill="none" aria-hidden="true">
			<path d="M6 40 C 22 8, 38 8, 50 30 S 80 52, 94 24 S 112 10, 116 20" stroke="currentColor" stroke-width="6" stroke-linecap="round" />
		</svg>
		<svg class="pointer-events-none absolute right-6 top-8 h-8 w-8 animate-twinkle text-star" viewBox="0 0 24 24" aria-hidden="true">
			<path d="M12 0 Q12 12 24 12 Q12 12 12 24 Q12 12 0 12 Q12 12 12 0Z" fill="currentColor" />
		</svg>

		<div class="mx-auto max-w-3xl px-5 pt-8 lg:pt-14">
			<div v-reveal class="flex items-end justify-between gap-4">
				<div>
					<p class="inline-flex rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-ink shadow-[0_3px_0_rgba(43,33,64,0.08)]">{{ eyebrow }}</p>
					<h1 class="mt-4 font-display text-[2.2rem] font-extrabold leading-[1.05] text-ink sm:text-5xl">{{ title }}</h1>
					<p class="mt-2 text-sm text-body">Terakhir diperbarui: {{ updated }}</p>
				</div>
				<BrandMascot :size="96" class="shrink-0 sm:hidden" />
				<BrandMascot :size="130" class="hidden shrink-0 sm:block" />
			</div>

			<div v-reveal="80" class="legal mt-8 rounded-card bg-white p-5 shadow-[0_6px_0_rgba(43,33,64,0.06)] ring-1 ring-ink/5 sm:p-8">
				<slot />
			</div>

			<div v-reveal="120" class="mt-8 flex flex-col gap-3 sm:flex-row">
				<NuxtLink to="/" class="btn-primary">Kembali ke beranda</NuxtLink>
				<a :href="INSTAGRAM" target="_blank" rel="noopener" class="btn-outline">
					<BrandInstagramIcon class="h-5 w-5" />
					Tanya lewat Instagram
				</a>
			</div>
		</div>
	</main>
</template>

<script setup>
import { INSTAGRAM, LEGAL_UPDATED } from '~/utils/catalog'

defineProps({
	title: { type: String, required: true },
	eyebrow: { type: String, default: 'Info penting' },
	updated: { type: String, default: LEGAL_UPDATED },
})
</script>

<style scoped>
.legal :deep(h2) {
	@apply mt-8 font-display text-2xl font-extrabold leading-tight text-ink first:mt-0;
}
.legal :deep(p),
.legal :deep(li) {
	@apply leading-relaxed text-body;
}
.legal :deep(p) {
	@apply mt-3;
}
.legal :deep(ul) {
	@apply mt-3 space-y-2 pl-5;
	list-style: disc;
}
.legal :deep(li)::marker {
	color: #F97316;
}
.legal :deep(a) {
	@apply font-semibold text-brand underline decoration-2 underline-offset-2 hover:text-brand-dark;
}
.legal :deep(strong) {
	@apply font-semibold text-ink;
}
</style>
