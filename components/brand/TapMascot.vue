<template>
	<button
		type="button"
		class="relative inline-flex select-none rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
		:aria-label="label"
		@click="poke">
		<Transition name="bubble">
			<span
				v-if="talking"
				class="absolute top-0 z-10 -translate-y-full whitespace-nowrap rounded-2xl bg-white px-3 py-1.5 font-display font-extrabold text-ink shadow-[0_4px_0_rgba(43,33,64,0.1)]"
				:class="[bubbleAlign === 'end' ? 'right-2' : 'left-1/2 -translate-x-1/2', size > 200 ? 'text-xl' : 'text-sm']"
				role="status">
				{{ line }}
				<span
					class="absolute top-full -ml-1.5 h-0 w-0 border-x-[6px] border-t-[7px] border-x-transparent border-t-white"
					:class="bubbleAlign === 'end' ? 'right-12' : 'left-1/2'"
					aria-hidden="true"></span>
			</span>
		</Transition>
		<span :key="bounceKey" :class="bounceKey ? 'boing' : ''" class="inline-flex">
			<BrandMascot :size="size" />
		</span>
	</button>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue'

const props = defineProps({
	size: { type: Number, default: 130 },
	label: { type: String, default: 'Sapa maskot' },
	// kalau diisi, selalu dipakai sebagai isi balon kata (mis. ajakan main game)
	say: { type: String, default: '' },
	// 'end' = balon rata kanan, untuk maskot di tepi kanan layar sempit
	bubbleAlign: { type: String, default: 'center' },
})
const emit = defineEmits(['poke'])

const LINES = ['Halo! 👋', 'Yuk belajar!', 'Ayo mewarnai!', 'Seru, kan?', 'Hihi, geli!']
const talking = ref(false)
const line = ref(LINES[0])
const bounceKey = ref(0)
let n = 0
let timer

const poke = (e) => {
	bounceKey.value++
	line.value = props.say || LINES[n++ % LINES.length]
	emit('poke', e.currentTarget)
	talking.value = true
	clearTimeout(timer)
	timer = setTimeout(() => (talking.value = false), 1800)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>
