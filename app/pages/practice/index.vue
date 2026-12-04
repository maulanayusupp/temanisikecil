<template>
	<div>
		<!-- Hero: every number is counted from the bank. -->
		<section class="mx-auto max-w-6xl px-5 pt-8 lg:pt-12">
			<div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
				<div class="max-w-2xl">
					<p class="inline-flex rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-ink shadow-[0_3px_0_rgba(43,33,64,0.08)]">{{ t('practiceHome.eyebrow') }}</p>
					<h1 class="mt-4 font-display text-[2.2rem] font-extrabold leading-[1.05] text-ink sm:text-5xl">{{ t('practiceHome.title') }}</h1>
					<p v-if="totals" class="mt-3 text-lg text-body">
						{{ t('practiceHome.lead', { questions: number(totals.questions), papers: number(totals.papers) }) }}
					</p>
					<ul class="mt-4 flex flex-wrap gap-2 text-sm font-semibold text-ink">
						<li v-for="point in ['free', 'noAccount', 'onDevice']" :key="point" class="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-ink/5">
							<CheckCircleIcon class="h-4 w-4 text-[#15803D]" aria-hidden="true" />
							{{ t(`practiceHome.points.${point}`) }}
						</li>
					</ul>
				</div>
				<BrandMascot :size="150" class="hidden self-center lg:block" />
			</div>
		</section>

		<section class="mx-auto mt-8 max-w-6xl px-5">
			<h2 class="section-title text-left">{{ t('practiceHome.levels.title') }}</h2>
			<div class="mt-4">
				<PracticeLevelDoors :counts="levelCounts" />
			</div>
		</section>

		<section id="daftar" class="mx-auto mt-10 max-w-6xl px-5">
			<h2 class="section-title text-left">{{ t('practiceHome.listTitle') }}</h2>
			<div class="mt-4 rounded-[32px] bg-white p-5 shadow-[0_6px_0_rgba(43,33,64,0.06)] ring-1 ring-ink/5 sm:p-6">
				<PracticePaperFilters v-model="filter" :seasons="seasons" :result-count="visible.length" />
			</div>

			<!-- Device-only history; read on mount, so never rendered on the server. -->
			<div v-if="loaded && summary.sessions > 0" class="mt-4 flex flex-col gap-3 rounded-card bg-[#FFEDD5] p-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<p class="font-display text-lg font-extrabold text-ink">{{ t('progress.title') }}</p>
					<p class="text-sm text-ink">
						{{ t('progress.summary', { sessions: number(summary.sessions), papers: number(summary.papers), accuracy: percent(summary.accuracy) }) }}
					</p>
				</div>
				<button type="button" class="btn-outline min-h-[44px] px-4 text-sm" @click="confirmClear = true">
					<TrashIcon class="h-4 w-4" aria-hidden="true" />
					{{ t('progress.clear') }}
				</button>
			</div>

			<div v-if="visible.length" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<PracticePaperCard v-for="paper in visible" :key="paper.id" :paper="paper" :best="bestFor(paper.id)" />
			</div>
			<div v-else class="mt-6 flex flex-col items-center gap-3 rounded-card bg-white p-8 text-center ring-1 ring-ink/5">
				<BrandMascot mood="thinking" :size="120" />
				<h3 class="font-display text-2xl font-extrabold text-ink">{{ t('practice.noMatchTitle') }}</h3>
				<p class="text-body">{{ t('practice.noMatchBody') }}</p>
			</div>
		</section>

		<section class="mx-auto mt-14 max-w-6xl px-5">
			<h2 class="section-title text-left">{{ t('practiceHome.steps.title') }}</h2>
			<ol class="mt-4 grid gap-4 sm:grid-cols-3">
				<li v-for="(step, i) in ['pick', 'answer', 'repeat']" :key="step" class="rounded-card bg-white p-5 ring-1 ring-ink/5">
					<span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand font-display text-lg font-extrabold text-white">{{ i + 1 }}</span>
					<h3 class="mt-3 font-display text-xl font-extrabold text-ink">{{ t(`practiceHome.steps.${step}.title`) }}</h3>
					<p class="mt-1 text-body">{{ t(`practiceHome.steps.${step}.body`) }}</p>
				</li>
			</ol>
			<p class="mt-6 text-sm text-body">
				{{ t('practiceHome.note') }}
				<NuxtLink to="/compliance" class="font-semibold text-brand underline underline-offset-4">{{ t('app.footer.compliance') }}</NuxtLink>
			</p>
		</section>

		<UiConfirmDialog
			:open="confirmClear"
			:title="t('progress.clearConfirm.title')"
			:body="t('progress.clearConfirm.body')"
			:cancel-label="t('progress.clearConfirm.cancel')"
			:confirm-label="t('progress.clearConfirm.confirm')"
			@cancel="confirmClear = false"
			@confirm="onClear" />
	</div>
</template>

<script setup lang="ts">
import { CheckCircleIcon, TrashIcon } from '@heroicons/vue/24/outline'
import type { Level, Round, Subject } from '#shared/schemas'
import { bankTotals, countBy, filterPapers, seasonsIn, type PaperFilter } from '~/features/practice/catalog'

definePageMeta({ layout: 'practice' })

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const { data: catalog } = await useCatalog()

/**
 * The URL is the single source of truth for the filters: the level doors link
 * straight in, and Vue Router reuses this component when only the query changes.
 */
function readQuery(): PaperFilter {
	return {
		level: (route.query.level as Level) ?? 'all',
		subject: (route.query.subject as Subject) ?? 'all',
		season: route.query.season ? Number(route.query.season) : 'all',
		round: (route.query.round as Round) ?? 'all',
	}
}

const filter = ref<PaperFilter>(readQuery())

watch(
	() => route.query,
	() => {
		const next = readQuery()
		if (JSON.stringify(next) !== JSON.stringify(filter.value)) filter.value = next
	},
)

/** Narrowing writes itself into the URL (replace, so back is not flooded). */
watch(
	filter,
	(value) => {
		const query: Record<string, string> = {}
		if (value.level !== 'all') query.level = value.level
		if (value.subject !== 'all') query.subject = value.subject
		if (value.season !== 'all') query.season = String(value.season)
		if (value.round !== 'all') query.round = value.round
		if (JSON.stringify(query) === JSON.stringify(route.query)) return
		router.replace({ query })
	},
	{ deep: true },
)

const papers = computed(() => catalog.value?.papers ?? [])
const totals = computed(() => (catalog.value ? bankTotals(catalog.value) : null))
const levelCounts = computed(() => countBy(papers.value, 'level'))
const seasons = computed(() => seasonsIn(papers.value))
const visible = computed(() => filterPapers(papers.value, filter.value))

const { bestFor, summary, loaded, clear } = useProgress()
const { percent, number } = useFormat()

const confirmClear = ref(false)
function onClear() {
	clear()
	confirmClear.value = false
}

usePageSeo(
	() => t('practiceHome.seo.title'),
	() => t('practiceHome.seo.description'),
	() => '/practice',
)
</script>
