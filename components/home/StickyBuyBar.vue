<template>
	<div class="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-cream/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
		<div class="mx-auto flex max-w-xl items-center gap-3">
			<a
				:href="INSTAGRAM"
				target="_blank"
				rel="noopener"
				aria-label="Tanya lewat Instagram"
				class="btn-outline h-[52px] w-[52px] shrink-0 px-0">
				<BrandInstagramIcon class="h-6 w-6" />
			</a>
			<a :href="LYNK_STORE" target="_blank" rel="noopener" class="btn-primary h-[52px] flex-1 text-lg">
				Beli di Lynk
			</a>
		</div>
	</div>
</template>

<script setup>
import { INSTAGRAM, LYNK_STORE } from '~/utils/catalog'
</script>
