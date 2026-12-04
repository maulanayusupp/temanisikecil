<template>
	<section :aria-label="t('practice.questionOf', { n: position, total })">
		<!-- Kept on phones too: the rail shows the score, so this is the only position marker. -->
		<p class="inline-flex items-baseline gap-1 rounded-full bg-cream px-3 py-1 font-display font-extrabold text-ink">
			<span class="text-xl text-brand">{{ position }}</span>
			<span class="text-sm text-body">/ {{ total }}</span>
		</p>

		<h2 v-if="question.prompt" class="mt-3 font-display text-[1.45rem] font-extrabold leading-snug text-ink sm:text-2xl">{{ question.prompt }}</h2>
		<!-- Many questions carry the whole question inside the picture. -->
		<p v-else class="mt-3 font-display text-xl font-bold text-body">{{ t('practice.lookAtPicture') }}</p>

		<div v-if="question.images.length" class="mt-4 flex flex-wrap justify-center gap-3">
			<img
				v-for="src in question.images"
				:key="src"
				class="max-h-[38vh] w-auto max-w-full rounded-2xl bg-white object-contain sm:max-h-80"
				:src="src"
				:alt="t('practice.imageAlt', { n: question.n })"
				decoding="async" />
		</div>
	</section>
</template>

<script setup lang="ts">
import type { Question } from '#shared/schemas'

const { t } = useI18n()

defineProps<{ question: Question; position: number; total: number }>()
</script>
