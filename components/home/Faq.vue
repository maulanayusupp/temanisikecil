<template>
	<section id="faq" class="pb-16 pt-4 lg:pb-24">
		<div class="mx-auto max-w-3xl px-5">
			<h2 v-reveal class="section-title lg:text-center">Pertanyaan umum</h2>
			<div class="mt-6 space-y-3">
				<div v-for="(item, i) in faqs" :key="item.q" v-reveal="i * 70" class="rounded-[20px] bg-white ring-1 ring-ink/5 shadow-[0_4px_0_rgba(43,33,64,0.05)]">
					<h3 class="font-sans">
						<button
							:id="`faq-q-${i}`"
							type="button"
							class="flex min-h-[56px] w-full items-center justify-between gap-4 rounded-[20px] px-5 py-3 text-left text-base font-semibold text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
							:aria-expanded="open === i"
							:aria-controls="`faq-a-${i}`"
							@click="open = open === i ? -1 : i">
							{{ item.q }}
							<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream transition-transform duration-300" :class="open === i ? 'rotate-180' : ''">
								<ChevronDownIcon class="h-5 w-5" aria-hidden="true" />
							</span>
						</button>
					</h3>
					<div
						:id="`faq-a-${i}`"
						role="region"
						:aria-labelledby="`faq-q-${i}`"
						class="grid transition-[grid-template-rows] duration-300 ease-out"
						:class="open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'">
						<div class="overflow-hidden" :inert="open !== i ? true : undefined">
							<p class="px-5 pb-5 text-body">{{ item.a }}</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>

<script setup>
import { ref } from 'vue'
import { ChevronDownIcon } from '@heroicons/vue/24/outline'

const open = ref(0)
const faqs = [
	{ q: 'Formatnya apa?', a: 'PDF digital, bisa dicetak sepuasnya dan diakses kapan saja.' },
	{ q: 'Bisa dipakai tanpa printer?', a: 'Bisa dibuka di HP, iPad, atau tablet.' },
	{ q: 'Cocok untuk usia berapa?', a: 'Tersedia worksheet per usia untuk 2–5 tahun, dan worksheet coding untuk usia 5+.' },
	{ q: 'Bagaimana cara belinya?', a: 'Klik tombol Beli di sini pada produk pilihan, lalu selesaikan pembayaran. File PDF langsung dikirim ke kamu.' },
]
</script>
