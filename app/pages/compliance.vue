<template>
	<div class="mx-auto max-w-3xl px-5 pt-8 lg:pt-14">
		<p class="inline-flex rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-ink shadow-[0_3px_0_rgba(43,33,64,0.08)]">{{ t('compliance.hero.eyebrow') }}</p>
		<h1 class="mt-4 font-display text-[2.2rem] font-extrabold leading-[1.05] text-ink sm:text-5xl">{{ t('compliance.hero.title') }}</h1>
		<p class="mt-3 text-lg text-body">{{ t('compliance.hero.lead') }}</p>
		<p class="mt-1 text-sm text-body">{{ t('compliance.updated') }}</p>

		<div class="mt-6 rounded-card bg-[#FEF3C7] p-5 text-[#78350F]" role="note">
			<p class="font-semibold">{{ t('compliance.disclaimer', { organiser: OSN_SOURCE.organiser }) }}</p>
		</div>

		<!-- Printed straight from the data, so it can never overstate coverage. -->
		<table v-if="totals" class="mt-6 w-full overflow-hidden rounded-card bg-white text-left ring-1 ring-ink/5">
			<caption class="pb-2 text-left text-sm font-semibold text-body">{{ t('compliance.table.caption') }}</caption>
			<tbody>
				<tr class="border-b border-ink/5">
					<th scope="row" class="p-4 font-semibold text-ink">{{ t('compliance.table.papers') }}</th>
					<td class="p-4 text-right font-display text-xl font-extrabold text-brand">{{ number(totals.papers) }}</td>
				</tr>
				<tr class="border-b border-ink/5">
					<th scope="row" class="p-4 font-semibold text-ink">{{ t('compliance.table.playable') }}</th>
					<td class="p-4 text-right font-display text-xl font-extrabold text-brand">{{ number(totals.questions) }}</td>
				</tr>
				<tr>
					<th scope="row" class="p-4 font-semibold text-ink">{{ t('compliance.table.seasons') }}</th>
					<td class="p-4 text-right font-display text-xl font-extrabold text-brand">{{ number(totals.seasons) }}</td>
				</tr>
			</tbody>
		</table>

		<div class="legal mt-8 rounded-card bg-white p-5 shadow-[0_6px_0_rgba(43,33,64,0.06)] ring-1 ring-ink/5 sm:p-8">
			<section v-for="(section, i) in sections" :key="i">
				<h2>{{ section.heading }}</h2>
				<p v-for="(paragraph, j) in section.body" :key="j">{{ paragraph }}</p>
				<ul v-if="section.list.length">
					<li v-for="(item, k) in section.list" :key="k">{{ item }}</li>
				</ul>
			</section>
			<p class="!mt-8">
				<a :href="INSTAGRAM" target="_blank" rel="noopener" class="font-semibold text-brand underline underline-offset-4">@temanisikecil</a>
				·
				<NuxtLink to="/kebijakan-privasi" class="font-semibold text-brand underline underline-offset-4">{{ t('app.footer.privacy') }}</NuxtLink>
			</p>
		</div>
	</div>
</template>

<script setup lang="ts">
/**
 * What the practice feature is and is not, where the questions come from, and
 * what it does with data. Any change to practice rules, features or content
 * updates this page (both languages) in the same commit — see AGENTS.md.
 */
import { OSN_SOURCE } from '#shared/constants/practice'
import { bankTotals } from '~/features/practice/catalog'
import { INSTAGRAM } from '~/utils/catalog'

definePageMeta({ layout: 'practice' })

type Section = { heading: string; body: string[]; list: string[] }

const { t, tm } = useI18n()
const { number } = useFormat()

const { data: catalog } = await useCatalog()
const totals = computed(() => (catalog.value ? bankTotals(catalog.value) : null))

/** Sections are an array in the locale files, so one cannot go missing from a language. */
const sections = computed(() => tm<Section[]>('compliance.sections') ?? [])

usePageSeo(
	() => t('compliance.seo.title'),
	() => t('compliance.seo.description'),
	() => '/compliance',
)
</script>

<style scoped>
.legal :deep(h2) {
	@apply mt-8 font-display text-2xl font-extrabold leading-tight text-ink;
}
.legal section:first-child :deep(h2) {
	@apply mt-0;
}
.legal :deep(p),
.legal :deep(li) {
	@apply leading-relaxed text-body;
}
.legal :deep(p) {
	@apply mt-3;
}
.legal :deep(ul) {
	@apply mt-3 list-disc space-y-2 pl-5;
}
</style>
