<template>
	<div class="flex min-w-0 flex-1 items-center gap-3">
		<div
			class="h-3.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white ring-1 ring-ink/10"
			role="progressbar"
			:aria-valuenow="position"
			:aria-valuemin="0"
			:aria-valuemax="total"
			:aria-label="t('practice.progressLabel')">
			<span class="block h-full rounded-full bg-decor transition-[width] duration-300 motion-reduce:transition-none" :style="{ width: `${fill}%` }" />
		</div>
		<p class="flex shrink-0 items-center gap-1 text-sm font-semibold text-ink">
			<StarIcon class="h-4 w-4 text-star" aria-hidden="true" />
			{{ t('practice.tally', { correct, total }) }}
		</p>
	</div>
</template>

<script setup lang="ts">
/** How far through the paper we are, plus the running tally of right answers. */
import { StarIcon } from '@heroicons/vue/24/solid'

const { t } = useI18n()

const props = defineProps<{ position: number; total: number; correct: number }>()
const fill = computed(() => (props.total === 0 ? 0 : (props.position / props.total) * 100))
</script>
