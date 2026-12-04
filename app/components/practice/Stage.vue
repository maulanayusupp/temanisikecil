<template>
	<div ref="stage" class="relative flex flex-col gap-3 sm:gap-5">
		<!-- Left part-answered: continue, or start again? -->
		<PracticeResumePrompt v-if="offer" :state="offer" :total="total" @resume="onResume" @restart="onStartOver" />

		<!-- Playing -->
		<template v-else-if="phase !== 'finished' && current">
			<div class="flex items-center gap-3">
				<PracticeProgressRail :position="position" :total="total" :correct="correctCount" />
				<button
					type="button"
					class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-ink ring-1 ring-ink/10 transition hover:bg-cream focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
					:aria-pressed="!sound.muted.value"
					:aria-label="sound.muted.value ? t('practice.soundOn') : t('practice.soundOff')"
					@click="sound.toggle()">
					<SpeakerXMarkIcon v-if="sound.muted.value" class="h-5 w-5" aria-hidden="true" />
					<SpeakerWaveIcon v-else class="h-5 w-5" aria-hidden="true" />
				</button>
			</div>

			<div class="rounded-card bg-white p-4 shadow-[0_6px_0_rgba(43,33,64,0.06)] ring-1 ring-ink/5 sm:p-6">
				<PracticeQuestionCard :question="current" :position="position" :total="total" />

				<!-- Picture-only options sit side by side, as on the printed paper. -->
				<div class="mt-5 grid gap-3" :class="pictureOnly ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1'">
					<PracticeOptionButton
						v-for="option in current.options"
						:key="option.key"
						:option="option"
						:revealed="phase === 'revealed'"
						:chosen="chosen === option.key"
						:correct="current.answer === option.key"
						:tried="tried.includes(option.key)"
						:disabled="phase !== 'answering' || tried.includes(option.key)"
						:compact="pictureOnly"
						@click="onChoose(option.key)" />
				</div>
			</div>

			<!--
				Pinned to the bottom of a phone screen once the question stops waiting on
				the child, so "next" is under the thumb. While the question is open, that
				space belongs to the question.
			-->
			<div
				class="flex items-center gap-3 sm:flex-nowrap sm:justify-between"
				:class="[
					phase === 'revealed' ? 'flex-nowrap' : 'flex-wrap',
					phase !== 'answering' ? 'max-sm:sticky max-sm:bottom-0 max-sm:z-40 max-sm:-mx-5 max-sm:gap-2 max-sm:border-t-2 max-sm:border-ink/10 max-sm:bg-cream max-sm:px-4 max-sm:pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] max-sm:pt-2' : '',
				]">
				<!-- While pinned it floats over the card: one short row, mascot at 44px. -->
				<div class="flex min-w-0 flex-1 items-center gap-3" :class="phase !== 'answering' ? 'max-sm:gap-2' : ''">
					<BrandMascot :mood="mood" :size="phase !== 'answering' ? 44 : 72" class="shrink-0 sm:hidden" />
					<BrandMascot :mood="mood" :size="110" class="hidden shrink-0 sm:block" />
					<p class="min-w-0 max-w-[24ch] font-display font-bold leading-tight text-ink sm:text-lg" :class="phase !== 'answering' ? 'text-sm' : 'text-base'" aria-live="polite">
						<template v-if="phase === 'answering'">{{ t('practice.pickOne') }}</template>
						<template v-else>{{ feedback }}</template>
					</p>
				</div>

				<!-- Wrong, but the question is still open. -->
				<div v-if="phase === 'retry'" class="flex w-full gap-2 sm:w-auto sm:gap-3">
					<button type="button" class="btn-primary flex-1 sm:flex-none" @click="retry">
						{{ t('practice.retry') }}
						<ArrowPathIcon class="h-5 w-5" aria-hidden="true" />
					</button>
					<button type="button" class="btn-outline flex-1 sm:flex-none" @click="reveal">{{ t('practice.showAnswer') }}</button>
				</div>

				<button v-else-if="phase === 'revealed'" type="button" class="btn-primary shrink-0 max-sm:px-4" @click="onNext">
					{{ isLast ? t('practice.seeResult') : t('practice.nextQuestion') }}
					<ArrowRightIcon class="h-5 w-5" aria-hidden="true" />
				</button>
			</div>
		</template>

		<!-- Nothing to play -->
		<div v-else-if="total === 0" class="flex flex-col items-center gap-3 rounded-card bg-white p-8 text-center ring-1 ring-ink/5">
			<BrandMascot :size="130" />
			<h2 class="font-display text-2xl font-extrabold text-ink">{{ t('practice.emptyTitle') }}</h2>
			<p class="text-body">{{ t('practice.emptyBody') }}</p>
		</div>

		<!-- Finished -->
		<PracticeResultPanel
			v-else
			:paper="paper"
			:score="score"
			:correct="correctCount"
			:total="total"
			:band="band"
			:wrong-count="wrongIds.length"
			:focused="focus !== null"
			@again="onRestart({ shuffle: false })"
			@shuffle="onRestart({ shuffle: true })"
			@replay-wrong="onReplayWrong" />
	</div>
</template>

<script setup lang="ts">
/**
 * The composition root of a practice session: question, options, mascot,
 * progress and the results screen. The mascot's mood is derived from session
 * state, never set by hand, so the two cannot disagree.
 */
import { ArrowPathIcon, ArrowRightIcon, SpeakerWaveIcon, SpeakerXMarkIcon } from '@heroicons/vue/24/outline'
import type { OptionKey, Paper, ResumeState } from '#shared/schemas'
import { isPlayable } from '#shared/utils/question'
import { clearResume, loadResumeStates, resumeFor } from '~/features/practice/stores/resume'
import { scrollToElement } from '~/utils/scroll'

type MascotMood = 'idle' | 'thinking' | 'cheer' | 'oops'

const props = defineProps<{ paper: Paper }>()
const { t } = useI18n()
const stage = ref<HTMLElement | null>(null)

const questions = computed(() => props.paper.questions.filter(isPlayable))
const practice = usePractice(props.paper.id, questions)
const {
	current, position, total, phase, chosen, tried, correctCount, score, band, isLast, wasCorrect,
	choose, retry, reveal, next, restart, resumeFrom, replayWrong, focus, wrongIds,
} = practice

/** An unfinished run of this paper. Read on mount only (no localStorage during SSR). */
const offer = ref<ResumeState | null>(null)
onMounted(() => {
	offer.value = resumeFor(loadResumeStates(), props.paper, total.value)
})

function onResume() {
	if (!offer.value) return
	resumeFrom(offer.value)
	offer.value = null
}

function onStartOver() {
	clearResume(props.paper.id)
	offer.value = null
}

/** Every option is a picture with no words: lay them out as a grid. */
const pictureOnly = computed(
	() => current.value?.options.every((option) => option.images.length && !option.text) ?? false,
)

const mood = computed<MascotMood>(() => {
	if (phase.value === 'finished') return score.value >= 55 ? 'cheer' : 'idle'
	if (phase.value === 'retry') return 'oops'
	if (phase.value === 'revealed') return wasCorrect.value ? 'cheer' : 'oops'
	return 'thinking'
})

/** Announced to screen readers the moment an answer is judged. */
const feedback = computed(() => {
	if (phase.value === 'retry') return t('practice.feedbackRetry')
	if (phase.value !== 'revealed') return ''
	if (!wasCorrect.value) return t('practice.feedbackWrong')
	// Getting there on a second go earns more praise, not less: they kept trying.
	return tried.value.length > 1 ? t('practice.feedbackCorrectRetry') : t('practice.feedbackCorrect')
})

const sound = usePracticeSfx()

function onChoose(key: OptionKey) {
	if (phase.value !== 'answering' || !current.value) return
	const wanted = current.value.answer === key
	choose(key)
	if (wanted) sound.playCorrect()
	else sound.playWrong()
}

/** "Next" is tapped below the fold; bring the new question (or result) into view. */
async function showQuestionFromTop() {
	await nextTick()
	scrollToElement(stage.value)
}

function onNext() {
	next()
	void showQuestionFromTop()
}

function onRestart(options: { shuffle: boolean }) {
	restart(options)
	void showQuestionFromTop()
}

function onReplayWrong() {
	replayWrong()
	void showQuestionFromTop()
}

/** A part-answered paper arms the leave guard. */
const inProgress = usePracticeInProgress()
watchEffect(() => {
	const started = practice.attempts.value.length > 0 || tried.value.length > 0
	inProgress.value = started && phase.value !== 'finished'
})
onBeforeUnmount(() => {
	inProgress.value = false
})
</script>
