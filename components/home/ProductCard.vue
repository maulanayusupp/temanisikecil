<template>
	<article class="group flex h-full flex-col overflow-hidden rounded-card bg-white transition-transform duration-300 hover:-translate-y-1 shadow-[0_8px_0_rgba(43,33,64,0.06)] ring-1 ring-ink/10" :class="wide ? 'lg:flex-row' : ''">
		<div :class="wide ? 'lg:flex lg:w-1/2 lg:shrink-0 lg:items-center' : ''" :style="{ backgroundColor: age.tint }">
			<BrandWorksheetCover :variant="product.cover" class="transition-transform duration-500 group-hover:scale-[1.03]" />
		</div>
		<div class="flex flex-1 flex-col p-4 sm:p-6" :class="wide ? 'lg:justify-center lg:p-8' : ''">
			<h3 class="font-display text-2xl font-extrabold leading-tight text-ink" :class="wide ? 'lg:text-3xl' : ''">{{ product.name }}</h3>
			<p v-if="product.price" class="mt-1 font-display text-2xl font-extrabold text-brand">
				<span class="text-base font-bold text-body">Mulai</span> {{ formatRupiah(product.price) }}
			</p>
			<p class="mt-1 text-sm text-body">PDF digital · bisa dicetak ulang</p>
			<ul class="mt-4 flex flex-wrap gap-2" aria-label="Skill yang dilatih">
				<li
					v-for="skill in product.skills"
					:key="skill"
					class="rounded-full px-3 py-1.5 text-[13px] font-semibold"
					:style="{ backgroundColor: age.tint, color: age.ink }">
					{{ skill }}
				</li>
			</ul>
			<div class="grid grid-cols-2 gap-2.5" :class="wide ? 'mt-6' : 'mt-auto pt-6'">
				<a href="#contoh" class="btn-outline whitespace-nowrap px-2 text-[15px]" @click="toSamples">Lihat contoh</a>
				<a :href="product.href" target="_blank" rel="noopener" class="btn-ink whitespace-nowrap px-2 text-[15px]" :aria-label="`Beli ${product.name} di sini`">Beli di sini</a>
			</div>
		</div>
	</article>
</template>

<script setup>
import { computed } from 'vue'
import { ageById, formatRupiah } from '~/utils/catalog'

const props = defineProps({
	product: { type: Object, required: true },
	wide: { type: Boolean, default: false },
})

const age = computed(() => ageById(props.product.age))

const toSamples = (e) => {
	const el = document.getElementById('contoh')
	if (!el) return
	e.preventDefault()
	el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>
