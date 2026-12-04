<template>
	<footer class="bg-ink pb-28 text-white lg:pb-0" aria-labelledby="footer-heading">
		<h2 id="footer-heading" class="sr-only">Footer</h2>
		<div class="mx-auto max-w-6xl px-5 py-12 lg:py-14">
			<div class="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
				<div>
					<a href="/" class="inline-flex items-center gap-2">
						<BrandMascot :size="44" still />
						<span class="font-display text-2xl font-extrabold">temanisi<span class="text-[#FDBA74]">kecil</span></span>
					</a>
					<p class="mt-2 max-w-xs text-sm text-white/75">Worksheet edukatif untuk si kecil. Kurangi screen time, tambah skill time.</p>
				</div>
				<div class="flex flex-col gap-2 sm:flex-row sm:gap-3">
					<a :href="INSTAGRAM" target="_blank" rel="noopener" class="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-white/10 px-4 font-medium transition hover:bg-white/20">
						<BrandInstagramIcon class="h-5 w-5" />
						@temanisikecil
					</a>
					<a :href="LYNK_STORE" target="_blank" rel="noopener" class="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-white/10 px-4 font-medium transition hover:bg-white/20">
						<ShoppingBagIcon class="h-5 w-5" aria-hidden="true" />
						Toko kami
					</a>
				</div>
			</div>
			<div class="mt-10 flex flex-col gap-4 border-t border-white/15 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
				<p class="text-white/70">&copy; {{ year }} Temanisikecil. All rights reserved.</p>
				<nav class="flex flex-wrap gap-x-5 gap-y-1" aria-label="Info legal">
					<NuxtLink to="/practice" class="inline-flex min-h-[44px] items-center font-medium text-white/85 underline-offset-4 hover:text-white hover:underline">Latihan Soal</NuxtLink>
					<NuxtLink to="/kebijakan-privasi" class="inline-flex min-h-[44px] items-center font-medium text-white/85 underline-offset-4 hover:text-white hover:underline">Kebijakan Privasi</NuxtLink>
					<NuxtLink to="/syarat-ketentuan" class="inline-flex min-h-[44px] items-center font-medium text-white/85 underline-offset-4 hover:text-white hover:underline">Syarat &amp; Ketentuan</NuxtLink>
				</nav>
			</div>
		</div>
	</footer>
</template>

<script setup>
import { ShoppingBagIcon } from '@heroicons/vue/24/outline'
import { INSTAGRAM, LYNK_STORE } from '~/utils/catalog'

const year = new Date().getFullYear()
</script>
