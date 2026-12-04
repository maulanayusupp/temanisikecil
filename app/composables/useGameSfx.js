// Efek suara game "Tangkap Bintang", disintesis langsung dengan Web Audio API
// (tanpa file audio, tanpa library). AudioContext baru dibuat di dalam ketukan
// pengguna (aturan autoplay browser) dan ditutup saat game ditutup.
import { ref } from 'vue'

const MUTE_KEY = 'tsk-star-sound' // '0' = suara mati
const MASTER = 0.25
// melodi latar pentatonik (C mayor), sangat pelan
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]
const MELODY = [0, 2, 4, 2, 3, 1, 2, -1, 4, 3, 2, 0, 1, 2, 0, -1]

export function useGameSfx() {
	const muted = ref(false)
	try {
		muted.value = localStorage.getItem(MUTE_KEY) === '0'
	} catch (e) {
		// localStorage tidak tersedia
	}

	let ctx = null
	let master = null
	let musicGain = null
	let musicTimer = 0
	let musicStep = 0
	let musicNext = 0
	let wantMusic = false

	// panggil di dalam handler ketukan/tombol
	function unlock() {
		if (typeof window === 'undefined') return null
		if (!ctx) {
			const AC = window.AudioContext || window.webkitAudioContext
			if (!AC) return null
			// Safari 17+: ikuti tombol senyap perangkat
			try {
				if (navigator.audioSession) navigator.audioSession.type = 'ambient'
			} catch (e) {
				// tidak didukung
			}
			ctx = new AC()
			const comp = ctx.createDynamicsCompressor()
			comp.threshold.value = -18
			comp.knee.value = 12
			comp.ratio.value = 6
			comp.attack.value = 0.003
			comp.release.value = 0.2
			master = ctx.createGain()
			master.gain.value = muted.value ? 0 : MASTER
			master.connect(comp)
			comp.connect(ctx.destination)
			musicGain = ctx.createGain()
			musicGain.gain.value = 0.22
			musicGain.connect(master)
		}
		if (ctx.state === 'suspended') ctx.resume().catch(() => {})
		return ctx
	}

	const ready = () => ctx && ctx.state !== 'closed' && !muted.value

	// satu nada dengan envelope; semua efek dibangun dari sini
	function tone({ freq, to, type = 'sine', at = 0, dur = 0.15, vol = 0.5, attack = 0.005, out = master }) {
		const t = ctx.currentTime + at
		const osc = ctx.createOscillator()
		const g = ctx.createGain()
		osc.type = type
		osc.frequency.setValueAtTime(freq, t)
		if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur)
		g.gain.setValueAtTime(0.0001, t)
		g.gain.exponentialRampToValueAtTime(vol, t + attack)
		g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
		osc.connect(g)
		g.connect(out)
		osc.start(t)
		osc.stop(t + dur + 0.02)
	}

	function noise({ at = 0, dur = 0.12, vol = 0.2, freq = 1800, q = 0.8, to }) {
		const t = ctx.currentTime + at
		const len = Math.ceil(ctx.sampleRate * dur)
		const buf = ctx.createBuffer(1, len, ctx.sampleRate)
		const data = buf.getChannelData(0)
		for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
		const src = ctx.createBufferSource()
		src.buffer = buf
		const f = ctx.createBiquadFilter()
		f.type = 'bandpass'
		f.Q.value = q
		f.frequency.setValueAtTime(freq, t)
		if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur)
		const g = ctx.createGain()
		g.gain.setValueAtTime(0.0001, t)
		g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3)
		g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
		src.connect(f)
		f.connect(g)
		g.connect(master)
		src.start(t)
	}

	const sfx = {
		// maskot "boing": sinus dengan pitch membengkok
		boing() {
			if (!ready()) return
			tone({ freq: 180, to: 520, dur: 0.12, vol: 0.5 })
			tone({ freq: 520, to: 260, at: 0.1, dur: 0.22, vol: 0.4 })
		},
		// jingle mulai: arpeggio naik 3 nada
		jingle() {
			if (!ready()) return
			;[523.25, 659.25, 783.99].forEach((f, i) => {
				tone({ freq: f, type: 'triangle', at: i * 0.11, dur: 0.22, vol: 0.4 })
			})
			tone({ freq: 1046.5, type: 'sine', at: 0.33, dur: 0.35, vol: 0.25 })
		},
		// pop gelembung; combo menaikkan nada
		pop(combo = 0) {
			if (!ready()) return
			const base = 420 * Math.pow(2, Math.min(combo, 8) / 12) * (0.94 + Math.random() * 0.12)
			tone({ freq: base, to: base * 2.2, dur: 0.09, vol: 0.45 })
			tone({ freq: base * 2, type: 'triangle', at: 0.03, dur: 0.06, vol: 0.12 })
		},
		// bintang emas: lonceng dengan kilau
		gold() {
			if (!ready()) return
			;[1318.5, 1568, 2093].forEach((f, i) => {
				tone({ freq: f, at: i * 0.07, dur: 0.6, vol: 0.28 })
				tone({ freq: f * 2.76, at: i * 0.07, dur: 0.25, vol: 0.06 })
			})
			for (let i = 0; i < 6; i++) tone({ freq: 2600 + Math.random() * 1600, at: 0.12 + i * 0.05, dur: 0.08, vol: 0.06 })
		},
		// tik untuk 3 detik terakhir
		tick(last = false) {
			if (!ready()) return
			tone({ freq: last ? 1100 : 880, type: 'square', dur: 0.05, vol: 0.12, attack: 0.002 })
		},
		// fanfare akhir
		fanfare() {
			if (!ready()) return
			const notes = [523.25, 659.25, 783.99, 1046.5]
			notes.forEach((f, i) => tone({ freq: f, type: 'triangle', at: i * 0.12, dur: i === 3 ? 0.7 : 0.18, vol: 0.38 }))
			tone({ freq: 659.25, type: 'sine', at: 0.36, dur: 0.7, vol: 0.18 })
			tone({ freq: 783.99, type: 'sine', at: 0.36, dur: 0.7, vol: 0.14 })
		},
		// klik lembut untuk tombol di dalam game
		click() {
			if (!ready()) return
			noise({ dur: 0.08, vol: 0.12, freq: 2400, to: 900, q: 1.2 })
			tone({ freq: 660, to: 880, dur: 0.05, vol: 0.12 })
		},
		whoosh() {
			if (!ready()) return
			noise({ dur: 0.3, vol: 0.16, freq: 400, to: 2400, q: 0.7 })
		},
	}

	// penjadwal melodi latar (lookahead), berhenti saat bisu
	function scheduleMusic() {
		if (!ctx || ctx.state !== 'running') return
		if (muted.value) {
			musicNext = ctx.currentTime + 0.05
			return
		}
		const beat = 0.3
		while (musicNext < ctx.currentTime + 0.4) {
			const n = MELODY[musicStep % MELODY.length]
			const at = Math.max(0, musicNext - ctx.currentTime)
			if (n >= 0) tone({ freq: PENTA[n], type: 'triangle', at, dur: 0.26, vol: 0.3, attack: 0.02, out: musicGain })
			if (musicStep % 4 === 0) tone({ freq: PENTA[0] / 2, type: 'sine', at, dur: 0.5, vol: 0.25, attack: 0.02, out: musicGain })
			musicStep++
			musicNext += beat
		}
	}
	function startMusic() {
		wantMusic = true
		if (!ctx || musicTimer) return
		musicNext = ctx.currentTime + 0.05
		musicTimer = setInterval(scheduleMusic, 100)
	}
	function stopMusic() {
		wantMusic = false
		clearInterval(musicTimer)
		musicTimer = 0
	}

	function setMuted(v) {
		muted.value = v
		try {
			localStorage.setItem(MUTE_KEY, v ? '0' : '1')
		} catch (e) {
			// localStorage tidak tersedia
		}
		if (master && ctx) {
			master.gain.cancelScheduledValues(ctx.currentTime)
			master.gain.setTargetAtTime(v ? 0 : MASTER, ctx.currentTime, 0.03)
		}
	}

	// tab tersembunyi: hentikan semua suara; kembali: lanjutkan
	function pause() {
		clearInterval(musicTimer)
		musicTimer = 0
		if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {})
	}
	function resume() {
		if (!ctx || ctx.state === 'closed') return
		ctx.resume().then(() => {
			if (wantMusic && !musicTimer) {
				musicNext = ctx.currentTime + 0.05
				musicTimer = setInterval(scheduleMusic, 100)
			}
		}).catch(() => {})
	}

	function dispose() {
		stopMusic()
		if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {})
		ctx = null
		master = null
		musicGain = null
	}

	return { muted, unlock, setMuted, startMusic, stopMusic, pause, resume, dispose, state: () => ctx?.state ?? 'none', ...sfx }
}

// getaran singkat, hanya kalau didukung dan pengguna tidak minta animasi dikurangi
export function buzz(pattern) {
	if (typeof navigator === 'undefined' || !navigator.vibrate) return
	if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
	try {
		navigator.vibrate(pattern)
	} catch (e) {
		// diabaikan
	}
}
