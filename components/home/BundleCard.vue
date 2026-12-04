<template>
	<section class="px-5 pb-14 lg:pb-20" aria-labelledby="bundle-title">
		<div v-reveal class="relative mx-auto max-w-5xl overflow-hidden rounded-[28px] bg-ink px-6 py-8 text-white sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
			<!-- dekorasi -->
			<svg class="pointer-events-none absolute -right-4 -top-4 h-24 w-24 animate-spin-slow text-star/90" viewBox="0 0 24 24" aria-hidden="true">
				<path d="M12 2l2.9 6.1 6.6.8-4.9 4.6 1.3 6.5L12 16.8 6.1 20l1.3-6.5L2.5 8.9l6.6-.8z" fill="currentColor" />
			</svg>
			<svg class="pointer-events-none absolute bottom-6 right-10 h-6 w-6 animate-twinkle text-sky-300" viewBox="0 0 24 24" aria-hidden="true">
				<path d="M12 0 Q12 12 24 12 Q12 12 12 24 Q12 12 0 12 Q12 12 12 0Z" fill="currentColor" />
			</svg>
			<div class="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-white/5" aria-hidden="true"></div>

			<div class="relative">
				<span class="inline-block rounded-full bg-star px-3 py-1 text-[13px] font-bold text-ink">Paling hemat</span>
				<h2 id="bundle-title" class="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">Paket Lengkap 2–5 Tahun</h2>
				<p class="mt-1 text-white/80">3 worksheet sekaligus, tumbuh bersama si kecil.</p>
				<p class="mt-4 flex items-baseline gap-3">
					<span class="font-display text-3xl font-extrabold text-star">[HARGA PAKET]</span>
					<s class="text-white/60">[HARGA NORMAL]</s>
				</p>
			</div>
			<a :href="LYNK_STORE" target="_blank" rel="noopener" class="btn-white btn-shine relative mt-6 w-full text-lg lg:mt-0 lg:w-auto lg:shrink-0 lg:px-8">
				Ambil paketnya
			</a>
		</div>
	</section>
</template>

<script setup>
import { LYNK_STORE } from '~/utils/catalog'
</script>
