<template>
	<div class="grid gap-3 sm:grid-cols-3">
		<NuxtLink
			v-for="level in LEVELS"
			:key="level"
			:to="{ path: '/practice', query: { level } }"
			class="flex flex-col rounded-card p-5 shadow-[0_5px_0_rgba(43,33,64,0.06)] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
			:style="{ backgroundColor: LEVEL_STYLE[level].tint, color: LEVEL_STYLE[level].ink }">
			<span class="font-display text-2xl font-extrabold">{{ levelLabel(level) }}</span>
			<span class="text-sm font-medium">{{ t(`level.age.${level}`) }}</span>
			<span class="mt-3 text-sm font-semibold">{{ t('paper.questionCount', { n: number(counts[level] ?? 0) }) }}</span>
			<span class="mt-2 inline-flex items-center gap-1 text-sm font-bold">
				{{ t('practiceHome.levels.cta') }}
				<ArrowRightIcon class="h-4 w-4" aria-hidden="true" />
			</span>
		</NuxtLink>
	</div>
</template>

<script setup lang="ts">
/** Three big doors into the bank, one per age group. They set the level filter. */
import { ArrowRightIcon } from '@heroicons/vue/24/outline'
import { LEVELS } from '#shared/constants/practice'

const { t } = useI18n()

defineProps<{ counts: Record<string, number> }>()

const { levelLabel } = usePaperLabels()
const { number } = useFormat()
</script>
