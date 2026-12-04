<template>
	<div class="flex flex-col gap-5">
		<fieldset>
			<legend class="text-sm font-bold text-ink">{{ t('filters.level') }}</legend>
			<div class="mt-2 flex flex-wrap gap-2">
				<button type="button" class="chip" :class="chipClass(modelValue.level === 'all')" :aria-pressed="modelValue.level === 'all'" @click="patch({ level: 'all' })">
					{{ t('filters.allLevels') }}
				</button>
				<button
					v-for="level in LEVELS"
					:key="level"
					type="button"
					class="chip"
					:class="chipClass(modelValue.level === level)"
					:aria-pressed="modelValue.level === level"
					:style="modelValue.level === level ? undefined : { backgroundColor: LEVEL_STYLE[level].tint, color: LEVEL_STYLE[level].ink }"
					@click="patch({ level })">
					{{ levelLabel(level) }}
				</button>
			</div>
		</fieldset>

		<fieldset>
			<legend class="text-sm font-bold text-ink">{{ t('filters.subject') }}</legend>
			<div class="mt-2 flex flex-wrap gap-2">
				<button type="button" class="chip" :class="chipClass(modelValue.subject === 'all')" :aria-pressed="modelValue.subject === 'all'" @click="patch({ subject: 'all' })">
					{{ t('filters.allSubjects') }}
				</button>
				<button
					v-for="subject in SUBJECTS"
					:key="subject"
					type="button"
					class="chip"
					:class="chipClass(modelValue.subject === subject)"
					:aria-pressed="modelValue.subject === subject"
					@click="patch({ subject })">
					<component :is="SUBJECT_STYLE[subject].icon" class="h-4 w-4" aria-hidden="true" />
					{{ subjectLabel(subject) }}
				</button>
			</div>
		</fieldset>

		<div class="grid gap-5 sm:grid-cols-2">
			<fieldset>
				<legend class="text-sm font-bold text-ink">{{ t('filters.season') }}</legend>
				<div class="mt-2 flex flex-wrap gap-2">
					<button type="button" class="chip chip-sm" :class="chipClass(modelValue.season === 'all')" :aria-pressed="modelValue.season === 'all'" @click="patch({ season: 'all' })">
						{{ t('filters.allSeasons') }}
					</button>
					<button
						v-for="season in seasons"
						:key="season"
						type="button"
						class="chip chip-sm"
						:class="chipClass(modelValue.season === season)"
						:aria-pressed="modelValue.season === season"
						@click="patch({ season })">
						{{ t('paper.season', { n: season }) }}
					</button>
				</div>
			</fieldset>

			<fieldset>
				<legend class="text-sm font-bold text-ink">{{ t('filters.round') }}</legend>
				<div class="mt-2 flex flex-wrap gap-2">
					<button type="button" class="chip chip-sm" :class="chipClass(modelValue.round === 'all')" :aria-pressed="modelValue.round === 'all'" @click="patch({ round: 'all' })">
						{{ t('filters.allRounds') }}
					</button>
					<button
						v-for="round in ROUNDS"
						:key="round"
						type="button"
						class="chip chip-sm"
						:class="chipClass(modelValue.round === round)"
						:aria-pressed="modelValue.round === round"
						@click="patch({ round })">
						{{ roundLabel(round) }}
					</button>
				</div>
			</fieldset>
		</div>

		<p class="flex flex-wrap items-center gap-x-3 text-sm font-semibold text-body" aria-live="polite">
			{{ t('filters.resultCount', { n: resultCount }) }}
			<button v-if="!isDefault" type="button" class="min-h-[44px] font-semibold text-brand underline underline-offset-4" @click="patch({ ...EMPTY_FILTER })">
				{{ t('filters.reset') }}
			</button>
		</p>
	</div>
</template>

<script setup lang="ts">
/** The picker above the paper grid. Level first: it is the choice that matters most. */
import { LEVELS, ROUNDS, SUBJECTS } from '#shared/constants/practice'
import { EMPTY_FILTER, type PaperFilter } from '~/features/practice/catalog'

const { t } = useI18n()

const props = defineProps<{ modelValue: PaperFilter; seasons: number[]; resultCount: number }>()
const emit = defineEmits<{ 'update:modelValue': [PaperFilter] }>()

const { levelLabel, subjectLabel, roundLabel } = usePaperLabels()

function patch(part: Partial<PaperFilter>) {
	emit('update:modelValue', { ...props.modelValue, ...part })
}

const chipClass = (active: boolean) => (active ? 'bg-ink text-white shadow-[0_3px_0_#120D1D]' : 'bg-white text-ink ring-1 ring-ink/10 hover:bg-cream')

const isDefault = computed(() => JSON.stringify(props.modelValue) === JSON.stringify(EMPTY_FILTER))
</script>

<style scoped>
.chip {
	@apply inline-flex min-h-[44px] items-center gap-1.5 rounded-[20px] px-4 text-[15px] font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300;
}
.chip-sm {
	@apply px-3.5 text-sm;
}
</style>
