<template>
	<div v-if="paper" class="mx-auto max-w-3xl px-5 pt-6 lg:pt-10">
		<NuxtLink to="/practice" class="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl text-sm font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300">
			<ArrowLeftIcon class="h-4 w-4" aria-hidden="true" />
			{{ t('paper.backToList') }}
		</NuxtLink>

		<header class="mb-4 mt-2 sm:mb-6">
			<!-- Hidden on phones: round and season are already in the heading. -->
			<p class="hidden text-sm font-semibold text-body sm:block">
				<template v-if="paper.season !== null && paper.round">
					{{ t('paper.season', { n: paper.season }) }} · {{ roundLabel(paper.round) }}
				</template>
				<template v-else>
					{{ t('paper.own') }} · {{ subjectLabel(paper.subject) }} · {{ levelLabel(paper.level) }}
				</template>
				<template v-if="paper.printed.date"> · {{ paper.printed.date }}</template>
			</p>
			<h1 class="font-display text-[1.7rem] font-extrabold leading-tight text-ink sm:text-4xl">{{ heading }}</h1>
		</header>

		<PracticeStage :paper="paper" />

		<p v-if="paper.origin === 'osn'" class="mt-8 text-sm text-body">
			{{ t('paper.sourceNote', { organiser: OSN_SOURCE.organiser }) }}
			<NuxtLink to="/compliance" class="font-semibold text-brand underline underline-offset-4">{{ t('app.footer.compliance') }}</NuxtLink>
		</p>

		<UiConfirmDialog
			:open="asking"
			:title="t('practice.leave.title')"
			:body="t('practice.leave.body')"
			:cancel-label="t('practice.leave.stay')"
			:confirm-label="t('practice.leave.go')"
			@cancel="stay"
			@confirm="leave" />
	</div>
</template>

<script setup lang="ts">
import { ArrowLeftIcon } from '@heroicons/vue/24/outline'
import { OSN_SOURCE } from '#shared/constants/practice'

definePageMeta({ layout: 'practice' })

const route = useRoute()
const { t } = useI18n()
const paperId = computed(() => String(route.params.paper))

const { data: paper, error } = await usePaper(paperId)
if (error.value || !paper.value) {
	throw createError({ statusCode: 404, statusMessage: 'Paper not found', fatal: true })
}

const { subjectLabel, levelLabel, roundLabel, fullTitle } = usePaperLabels()
const heading = computed(() => (paper.value ? fullTitle(paper.value) : ''))

usePageSeo(
	() => heading.value,
	() => t('paper.seoDescription', { title: heading.value }),
	() => `/practice/${paperId.value}`,
)

// Asks before an unfinished paper is abandoned; armed by PracticeStage.
const { asking, leave, stay } = useLeaveGuard()
</script>
