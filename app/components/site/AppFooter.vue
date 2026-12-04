<template>
	<footer class="mt-16 bg-ink text-white">
		<div class="mx-auto max-w-6xl px-5 py-10">
			<div class="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
				<div class="max-w-md">
					<NuxtLink to="/" class="inline-flex items-center gap-2">
						<BrandMascot :size="40" still />
						<span class="font-display text-2xl font-extrabold">temanisi<span class="text-[#FDBA74]">kecil</span></span>
					</NuxtLink>
					<p class="mt-2 text-sm text-white/75">{{ t('app.footer.note', { organiser: OSN_SOURCE.organiser }) }}</p>
				</div>
				<nav class="flex flex-col gap-1 text-sm sm:flex-row sm:flex-wrap sm:gap-x-5" :aria-label="t('app.navLabel')">
					<NuxtLink to="/practice" class="footer-link">{{ t('app.nav.practice') }}</NuxtLink>
					<NuxtLink to="/compliance" class="footer-link">{{ t('app.footer.compliance') }}</NuxtLink>
					<NuxtLink to="/kebijakan-privasi" class="footer-link">{{ t('app.footer.privacy') }}</NuxtLink>
					<NuxtLink to="/syarat-ketentuan" class="footer-link">{{ t('app.footer.terms') }}</NuxtLink>
					<NuxtLink to="/" class="footer-link">{{ t('app.footer.worksheets') }}</NuxtLink>
				</nav>
			</div>
			<p class="mt-8 border-t border-white/15 pt-5 text-sm text-white/70">{{ t('app.footer.copyright', { year }) }}</p>
		</div>
	</footer>
</template>

<script setup lang="ts">
import { OSN_SOURCE } from '#shared/constants/practice'

const { t } = useI18n()

const year = new Date().getFullYear()
</script>

<style scoped>
.footer-link {
	@apply inline-flex min-h-[44px] items-center font-medium text-white/85 underline-offset-4 hover:text-white hover:underline;
}
</style>
