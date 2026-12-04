<template>
	<dialog
		ref="dialog"
		class="w-[min(92vw,26rem)] rounded-card bg-cream p-0 text-ink shadow-[0_8px_0_rgba(43,33,64,0.12)] backdrop:bg-ink/50"
		aria-labelledby="confirm-title"
		@close="onClose"
		@cancel.prevent="emit('cancel')">
		<div class="flex flex-col items-center gap-3 p-6 text-center">
			<BrandMascot mood="thinking" :size="96" still />
			<h2 id="confirm-title" class="font-display text-2xl font-extrabold leading-tight">{{ title }}</h2>
			<p class="text-body">{{ body }}</p>
			<div class="mt-3 flex w-full flex-col gap-3">
				<button type="button" class="btn-primary w-full" @click="emit('cancel')">{{ cancelLabel }}</button>
				<button type="button" class="btn-outline w-full" @click="emit('confirm')">{{ confirmLabel }}</button>
			</div>
		</div>
	</dialog>
</template>

<script setup lang="ts">
/**
 * A modal question on the native <dialog>: showModal() gives focus trapping,
 * Escape, an inert page behind and top-layer stacking for free. The safe
 * choice (cancel) is the primary button.
 */
const props = defineProps<{
	open: boolean
	title: string
	body: string
	confirmLabel: string
	cancelLabel: string
}>()

const emit = defineEmits<{ confirm: []; cancel: [] }>()
const dialog = ref<HTMLDialogElement | null>(null)

watch(
	() => props.open,
	(open) => {
		const element = dialog.value
		if (!element) return
		if (open && !element.open) element.showModal()
		if (!open && element.open) element.close()
	},
	{ flush: 'post' },
)

// Escape closes the dialog natively; treat that as cancel.
function onClose() {
	if (props.open) emit('cancel')
}
</script>
