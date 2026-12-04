<template>
	<button
		type="button"
		class="group relative flex w-full items-center gap-3 rounded-2xl border-2 bg-white p-3 text-left transition-[transform,box-shadow,border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 disabled:cursor-default"
		:class="[stateClass, compact ? 'flex-col items-stretch gap-2' : '', state === 'idle' ? 'active:translate-y-0.5' : '']"
		:disabled="disabled"
		:aria-pressed="chosen">
		<!-- The letter stays visible so a parent can read the choice aloud ("pilih b"). -->
		<span
			class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-lg font-extrabold uppercase"
			:class="keyClass"
			aria-hidden="true">{{ option.key }}</span>

		<span class="flex min-w-0 flex-1 flex-wrap items-center gap-2" :class="compact ? 'justify-center' : ''">
			<img
				v-for="src in option.images"
				:key="src"
				class="max-h-36 w-auto max-w-full rounded-xl object-contain"
				:class="compact ? 'mx-auto max-h-32' : ''"
				:src="src"
				alt=""
				loading="lazy"
				decoding="async" />
			<span v-if="option.text" class="text-lg font-semibold text-ink">{{ option.text }}</span>
		</span>

		<!-- Outcome in text as well as colour, so nothing depends on telling green from red. -->
		<span
			v-if="mark"
			class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white"
			:class="[mark === 'correct' ? 'bg-[#15803D]' : 'bg-[#BE123C]', compact ? 'absolute right-2 top-2' : '']">
			<CheckIcon v-if="mark === 'correct'" class="h-5 w-5" aria-hidden="true" />
			<XMarkIcon v-else class="h-5 w-5" aria-hidden="true" />
			<span class="sr-only">{{ mark === 'correct' ? t('practice.optionCorrect') : t('practice.optionWrong') }}</span>
		</span>
	</button>
</template>

<script setup lang="ts">
/**
 * One answer choice: words, a picture, or both.
 * `tried` = picked already and wrong while the answer is still hidden. It reads
 * as wrong and cannot be picked again, but says nothing about where the right
 * answer is — that is the whole point of the second go.
 */
import { CheckIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import type { QuestionOption } from '#shared/schemas'

const { t } = useI18n()

const props = withDefaults(
	defineProps<{
		option: QuestionOption
		revealed?: boolean
		chosen?: boolean
		correct?: boolean
		tried?: boolean
		disabled?: boolean
		/** Grid layout: letter above the picture, so it fits a narrow phone cell. */
		compact?: boolean
	}>(),
	{ revealed: false, chosen: false, correct: false, tried: false, disabled: false, compact: false },
)

const state = computed(() => {
	if (!props.revealed) return props.tried ? 'wrong' : 'idle'
	if (props.correct) return 'correct'
	if (props.chosen) return 'wrong'
	return 'muted'
})

/** A tick or a cross — never a tick before the answer is due. */
const mark = computed(() => {
	if (!props.revealed) return props.tried ? 'wrong' : null
	if (props.correct) return 'correct'
	return props.chosen ? 'wrong' : null
})

const stateClass = computed(
	() =>
		({
			idle: 'border-ink/10 shadow-[0_4px_0_rgba(43,33,64,0.08)] hover:border-decor',
			correct: 'border-[#15803D] bg-[#DCFCE7] shadow-[0_4px_0_rgba(21,128,61,0.25)]',
			wrong: 'border-[#BE123C] bg-[#FFE4E6]',
			muted: 'border-ink/10 opacity-60',
		})[state.value],
)

const keyClass = computed(
	() =>
		({
			idle: 'bg-cream text-ink group-hover:bg-[#FFEDD5] group-hover:text-brand',
			correct: 'bg-[#15803D] text-white',
			wrong: 'bg-[#BE123C] text-white',
			muted: 'bg-cream text-body',
		})[state.value],
)
</script>
