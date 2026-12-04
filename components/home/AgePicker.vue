<template>
	<section id="pilih" class="relative rounded-t-[32px] bg-white pb-14 pt-10 lg:pb-20 lg:pt-16">
		<!-- anchor lama (dipakai structured data di nuxt.config) -->
		<span id="products" class="absolute -top-2" aria-hidden="true"></span>

		<div class="mx-auto max-w-6xl px-5">
			<div v-reveal class="lg:text-center">
				<h2 class="section-title">Si kecil usia berapa?</h2>
				<p class="section-sub">Ketuk usianya, kami tunjukkan worksheet yang pas.</p>
			</div>

			<div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:mx-auto lg:mt-8 lg:max-w-3xl" role="group" aria-label="Pilih usia anak">
				<button
					v-for="(age, i) in AGE_GROUPS"
					:key="age.id"
					v-reveal="i * 70"
					type="button"
					:aria-pressed="selected === age.id"
					class="relative min-h-[64px] rounded-[20px] border-2 px-3 font-display text-xl font-extrabold transition-[background-color,color,box-shadow] duration-200 active:translate-y-0.5"
					:class="selected === age.id ? 'animate-pop text-white' : ''"
					:style="selected === age.id
						? { backgroundColor: age.ink, borderColor: age.ink, boxShadow: `0 5px 0 ${age.ink}55` }
						: { borderColor: age.tint, color: age.ink, backgroundColor: age.tint }"
					@click="pick(age.id)">
					{{ age.label }}
					<span v-if="burstKey && selected === age.id" :key="burstKey" aria-hidden="true">
						<span
							v-for="(d, k) in DOTS"
							:key="k"
							class="burst-dot"
							:style="{ '--dx': d[0] + 'px', '--dy': d[1] + 'px', backgroundColor: k % 2 ? '#FBBF24' : age.ink }"></span>
					</span>
				</button>
			</div>

			<div class="relative mt-8 lg:mt-12">
				<Transition name="card-swap" mode="out-in">
					<div :key="selected">
						<!-- satu produk -->
						<div v-if="products.length === 1" class="mx-auto max-w-md lg:max-w-5xl">
							<HomeProductCard :product="products[0]" wide />
						</div>
						<!-- beberapa produk (coding) -->
						<template v-else>
							<div class="snap-row lg:mx-0 lg:grid lg:grid-cols-2 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
								<div v-for="p in products" :key="p.id" class="w-[88%] max-w-sm sm:w-[60%] lg:w-auto lg:max-w-none">
									<HomeProductCard :product="p" />
								</div>
							</div>
							<p class="mt-1 text-center text-sm text-body lg:hidden" aria-hidden="true">Geser untuk lihat Stage 2 →</p>
						</template>
					</div>
				</Transition>
			</div>
		</div>
	</section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { AGE_GROUPS, PRODUCTS } from '~/utils/catalog'

const selected = ref(AGE_GROUPS[0].id)
const burstKey = ref(0)
// arah percikan (px)
const DOTS = [[0, -46], [40, -30], [56, 4], [36, 34], [-36, 34], [-56, 4], [-40, -30], [0, 44]]

const pick = (id) => {
	selected.value = id
	burstKey.value++
}
const products = computed(() => PRODUCTS.filter((p) => p.age === selected.value))
</script>
