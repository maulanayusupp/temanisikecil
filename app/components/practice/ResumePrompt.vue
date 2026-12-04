<template>
	<div class="flex flex-col items-center gap-4 rounded-card bg-white p-6 text-center shadow-[0_6px_0_rgba(43,33,64,0.06)] ring-1 ring-ink/5 sm:flex-row sm:items-start sm:text-left">
		<BrandMascot mood="thinking" :size="96" class="shrink-0" />
		<div class="flex-1">
			<h2 class="font-display text-2xl font-extrabold text-ink">{{ t('practice.resume.title') }}</h2>
			<p v-if="lastWorked" class="mt-1 text-body">{{ t(lastWorked.key, lastWorked.params) }}</p>
			<p class="mt-1 font-semibold text-ink">{{ t('practice.resume.position', { n: number(answered), total: number(total) }) }}</p>
			<div class="mt-4 flex flex-col gap-3 sm:flex-row">
				<button type="button" class="btn-primary" @click="$emit('resume')">
					{{ t('practice.resume.continue', { n: number(answered + 1) }) }}
					<ArrowRightIcon class="h-5 w-5" aria-hidden="true" />
				</button>
				<button type="button" class="btn-outline" @click="$emit('restart')">{{ t('practice.resume.fromStart') }}</button>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
/**
 * Offered when this paper was left part-answered. Continuing is the primary
 * action but never automatic: it says when and how far, and the grown-up decides.
 */
import { ArrowRightIcon } from '@heroicons/vue/24/outline'
import type { ResumeState } from '#shared/schemas'

const { t } = useI18n()

const props = defineProps<{ state: ResumeState; total: number }>()
defineEmits<{ resume: []; restart: [] }>()

const { number, time, dateLong, daysAgo } = useFormat()

const lastWorked = computed(() => {
	const saved = props.state.savedAt
	if (Number.isNaN(new Date(saved).getTime())) return null
	const days = daysAgo(saved)
	if (days === 0) return { key: 'practice.resume.today', params: { time: time(saved) } }
	if (days === 1) return { key: 'practice.resume.yesterday', params: { time: time(saved) } }
	return { key: 'practice.resume.on', params: { time: time(saved), date: dateLong(saved) } }
})

const answered = computed(() => props.state.attempts.length)
</script>
