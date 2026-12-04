<template>
	<article class="group relative flex flex-col rounded-card bg-white p-5 shadow-[0_5px_0_rgba(43,33,64,0.06)] ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:shadow-[0_8px_0_rgba(43,33,64,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
		<div class="flex items-center justify-between gap-2">
			<span class="inline-flex h-11 w-11 items-center justify-center rounded-2xl" :style="{ backgroundColor: subject.tint, color: subject.ink }">
				<component :is="subject.icon" class="h-6 w-6" aria-hidden="true" />
			</span>
			<span class="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink">
				{{ paper.season === null ? t('paper.own') : t('paper.season', { n: paper.season }) }}
			</span>
		</div>

		<h3 class="mt-4 font-display text-xl font-extrabold leading-tight text-ink">
			<!-- The whole card is the link (stretched ::after), one tab stop. -->
			<NuxtLink :to="`/practice/${paper.id}`" class="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:ring-4 focus-visible:after:ring-orange-300">
				{{ paper.title ?? subjectLabel(paper.subject) }}
			</NuxtLink>
		</h3>
		<p class="mt-1 text-sm text-body">
			<span class="font-semibold" :style="{ color: level.ink }">{{ levelLabel(paper.level) }}</span>
			<template v-if="paper.round"> · {{ roundLabel(paper.round) }}</template>
			<template v-if="paper.printedDate"> · {{ paper.printedDate }}</template>
		</p>

		<div class="mt-4 flex flex-wrap gap-2">
			<span class="rounded-full px-3 py-1 text-xs font-semibold" :style="{ backgroundColor: subject.tint, color: subject.ink }">
				{{ t('paper.questionCount', { n: paper.playableCount }) }}
			</span>
			<span v-if="best !== null && best !== undefined" class="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
				<StarIcon class="h-3.5 w-3.5" aria-hidden="true" />
				{{ t('paper.best', { score: percent(best) }) }}
			</span>
		</div>
	</article>
</template>

<script setup lang="ts">
/** One paper in the browse grid. The subject's colour and icon are its constant cue. */
import { StarIcon } from '@heroicons/vue/24/solid'
import type { CatalogEntry } from '#shared/schemas'

const { t } = useI18n()

const props = defineProps<{ paper: CatalogEntry; best?: number | null }>()

const { subjectLabel, levelLabel, roundLabel } = usePaperLabels()
const { percent } = useFormat()
const subject = computed(() => SUBJECT_STYLE[props.paper.subject])
const level = computed(() => LEVEL_STYLE[props.paper.level])
</script>
