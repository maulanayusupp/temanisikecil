<template>
	<section id="pilih" class="relative rounded-t-[32px] bg-white pb-14 pt-10 lg:pb-20 lg:pt-16">
		<!-- anchor lama (dipakai structured data di nuxt.config) -->
		<span id="products" class="absolute -top-2" aria-hidden="true"></span>

		<div class="mx-auto max-w-6xl px-5">
			<div v-reveal class="lg:text-center">
				<h2 class="section-title">Si kecil usia berapa?</h2>
				<p class="section-sub">Semua worksheet ada di bawah. Ketuk usia si kecil untuk menyaring yang pas.</p>
			</div>

			<div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5 lg:mx-auto lg:mt-8 lg:max-w-4xl" role="group" aria-label="Pilih usia anak">
				<button
					v-for="(age, i) in chips"
					:key="age.id"
					v-reveal="i * 70"
					type="button"
					:aria-pressed="selected === age.id"
					class="relative min-h-[60px] rounded-[20px] border-2 px-3 font-display text-xl font-extrabold transition-[background-color,color,box-shadow] duration-200 active:translate-y-0.5"
					:class="[selected === age.id ? 'animate-pop text-white' : '', age.id === 'all' ? 'col-span-2 sm:col-span-1' : '']"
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
						<!-- semua produk -->
						<div v-if="selected === 'all'" class="mx-auto grid max-w-md gap-5 sm:max-w-none sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
							<div v-for="(p, i) in products" :key="p.id" v-reveal="(i % 3) * 90">
								<HomeProductCard :product="p" />
							</div>
						</div>
						<!-- satu produk -->
						<div v-else-if="products.length === 1" class="mx-auto max-w-md lg:max-w-5xl">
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

const ALL = { id: 'all', label: 'Semua', tint: '#FFEDD5', ink: '#C2410C' }
const chips = [ALL, ...AGE_GROUPS]
// dibagikan dengan pintasan usia di menu header (NavHeader.vue)
const selected = useState('selectedAge', () => 'all')
const burstKey = ref(0)
// arah percikan (px)
const DOTS = [[0, -46], [40, -30], [56, 4], [36, 34], [-36, 34], [-56, 4], [-40, -30], [0, 44]]

const pick = (id) => {
	selected.value = id
	burstKey.value++
}
const products = computed(() =>
	selected.value === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.age === selected.value),
)
</script>
