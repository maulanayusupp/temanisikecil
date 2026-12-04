<template>
	<section id="cara" class="py-14 lg:py-20">
		<!-- anchor lama (dipakai structured data di nuxt.config) -->
		<span id="features" aria-hidden="true"></span>
		<div class="mx-auto max-w-6xl px-5">
			<div v-reveal class="lg:text-center">
				<h2 class="section-title">Cuma 3 langkah</h2>
				<p class="section-sub">Dari pilih sampai main bareng, semuanya gampang.</p>
			</div>
			<ol class="mt-6 grid gap-3 lg:mt-10 lg:grid-cols-3 lg:gap-6">
				<li
					v-for="(step, i) in steps"
					:key="step.title"
					v-reveal="i * 100"
					class="flex items-center gap-4 rounded-card bg-white p-4 shadow-[0_5px_0_rgba(43,33,64,0.06)] ring-1 ring-ink/5 lg:flex-col lg:items-start lg:p-6">
					<div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl" :style="{ backgroundColor: step.tint, color: step.ink }">
						<component :is="step.icon" class="h-7 w-7" aria-hidden="true" />
					</div>
					<div>
						<h3 class="font-display text-xl font-extrabold leading-tight text-ink">{{ i + 1 }}. {{ step.title }}</h3>
						<p class="mt-0.5 text-sm text-body">{{ step.text }}</p>
					</div>
				</li>
			</ol>
		</div>
	</section>
</template>

<script setup>
import { CursorArrowRaysIcon, CreditCardIcon, PrinterIcon } from '@heroicons/vue/24/outline'

const steps = [
	{ title: 'Pilih sesuai usia', text: 'Tentukan worksheet yang pas untuk umur si kecil.', icon: CursorArrowRaysIcon, tint: '#E0F2FE', ink: '#0369A1' },
	{ title: 'Bayar dengan aman', text: 'Checkout aman, file PDF langsung dikirim.', icon: CreditCardIcon, tint: '#DCFCE7', ink: '#15803D' },
	{ title: 'Cetak & main bareng', text: 'Print di rumah dan belajar sambil bermain.', icon: PrinterIcon, tint: '#FFE4E6', ink: '#BE123C' },
]
</script>
