<template>
	<div class="flex flex-col items-center rounded-card bg-white p-6 text-center shadow-[0_6px_0_rgba(43,33,64,0.06)] ring-1 ring-ink/5 sm:p-10">
		<BrandMascot :mood="band === 'keep-going' ? 'idle' : 'cheer'" :size="150" :label="t('practice.mascotAlt')" />
		<p class="mt-4 inline-flex rounded-full bg-[#FFEDD5] px-3.5 py-1 text-sm font-semibold text-brand">{{ t(`practice.band.${band}.eyebrow`) }}</p>
		<h2 class="mt-3 font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl">{{ t(`practice.band.${band}.headline`) }}</h2>

		<p class="mt-4 flex flex-col items-center">
			<span class="font-display text-6xl font-extrabold text-brand">{{ percent(score) }}</span>
			<span class="text-body">{{ t('practice.resultDetail', { correct, total }) }}</span>
		</p>

		<p class="mt-3 text-sm font-semibold text-ink">
			{{ fullTitle(paper) }}
			<!-- Says plainly that this number is not a run of the whole paper. -->
			<template v-if="focused"> · {{ t('practice.focusedRun') }}</template>
		</p>

		<div class="mt-6 flex w-full max-w-sm flex-col gap-3">
			<!-- The drill leads: the missed questions are the reason to still be here. -->
			<button v-if="wrongCount > 0" type="button" class="btn-primary" @click="$emit('replayWrong')">
				<ArrowPathIcon class="h-5 w-5" aria-hidden="true" />
				{{ t('practice.replayWrong', { n: wrongCount }) }}
			</button>
			<button type="button" :class="wrongCount > 0 ? 'btn-outline' : 'btn-primary'" @click="$emit('again')">
				<ArrowPathIcon class="h-5 w-5" aria-hidden="true" />
				{{ t(focused ? 'practice.tryWholePaper' : 'practice.tryAgain') }}
			</button>
			<!-- Hidden on a focused result: it would restart the whole paper, same as above. -->
			<button v-if="!focused" type="button" class="btn-outline" @click="$emit('shuffle')">
				<ArrowsRightLeftIcon class="h-5 w-5" aria-hidden="true" />
				{{ t('practice.shuffleAgain') }}
			</button>
			<NuxtLink to="/practice" class="inline-flex min-h-[48px] items-center justify-center rounded-2xl font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300">
				{{ t('practice.pickAnother') }}
			</NuxtLink>
		</div>

		<p class="mt-4 max-w-md text-sm text-body">{{ focused ? t('practice.focusedNote') : t('practice.resultNote') }}</p>
	</div>
</template>

<script setup lang="ts">
/** The end of a session. Encouragement, not a grade: no ranking, no comparison. */
import { ArrowPathIcon, ArrowsRightLeftIcon } from '@heroicons/vue/24/outline'
import type { ScoreBand } from '#shared/constants/practice'
import type { Paper } from '#shared/schemas'

const { t } = useI18n()

defineProps<{
	paper: Paper
	score: number
	correct: number
	total: number
	band: ScoreBand
	/** How many were answered wrong — 0 hides the drill. */
	wrongCount: number
	/** True when this result is itself a run over previously-wrong questions. */
	focused: boolean
}>()
defineEmits<{ again: []; shuffle: []; replayWrong: [] }>()

const { percent } = useFormat()
const { fullTitle } = usePaperLabels()
</script>
