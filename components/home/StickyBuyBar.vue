<template>
	<div
		class="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-cream/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-500 [transition-timing-function:cubic-bezier(0.3,1.3,0.5,1)] lg:hidden"
		:class="shown ? 'translate-y-0' : 'translate-y-[120%]'"
		:inert="shown ? undefined : true">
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
				Beli di sini
			</a>
		</div>
	</div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { INSTAGRAM, LYNK_STORE } from '~/utils/catalog'

// Muncul setelah pengguna mulai scroll melewati bagian atas hero
const shown = ref(false)
const onScroll = () => {
	shown.value = window.scrollY > 280
}
onMounted(() => {
	onScroll()
	window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>
