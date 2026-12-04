// Renderer untuk mini game "Tangkap Bintang".
// WebGL: semua sprite (bintang, hati, huruf, partikel) digambar dalam SATU draw call (gl.POINTS),
// bentuknya dibuat di fragment shader (SDF). Fallback: Canvas 2D.
//
// Sprite: { x, y, size, color: [r,g,b,a] (0..1), shape, rot, glyph }
//   shape 0 = titik bercahaya (partikel), 1 = bintang, 2 = hati, 3 = gelembung huruf

export const SHAPE = { DOT: 0, STAR: 1, HEART: 2, LETTER: 3 }
export const GLYPHS = ['A', 'B', 'C', '1', '2', '3']

const FLOATS = 10 // x, y, size, r, g, b, a, shape, rot, glyph
const MAX_SPRITES = 900

export const hexToRgb = (hex) => {
	const n = parseInt(hex.slice(1), 16)
	return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

const VS = `
attribute vec2 aPos;
attribute float aSize;
attribute vec4 aColor;
attribute float aShape;
attribute float aRot;
attribute float aGlyph;
uniform vec2 uRes;
uniform float uDpr;
uniform float uMaxPoint;
varying vec4 vColor;
varying float vShape;
varying float vRot;
varying float vGlyph;
void main() {
	vec2 c = aPos / uRes * 2.0 - 1.0;
	gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
	gl_PointSize = min(aSize * uDpr, uMaxPoint);
	vColor = aColor;
	vShape = aShape;
	vRot = aRot;
	vGlyph = aGlyph;
}`

const FS = `
precision mediump float;
varying vec4 vColor;
varying float vShape;
varying float vRot;
varying float vGlyph;
uniform sampler2D uAtlas;
uniform float uGlyphs;

float dot2(vec2 v) { return dot(v, v); }

// Inigo Quilez, sdStar5
float sdStar5(vec2 p, float r, float rf) {
	const vec2 k1 = vec2(0.809016994375, -0.587785252292);
	const vec2 k2 = vec2(-0.809016994375, -0.587785252292);
	p.x = abs(p.x);
	p -= 2.0 * max(dot(k1, p), 0.0) * k1;
	p -= 2.0 * max(dot(k2, p), 0.0) * k2;
	p.x = abs(p.x);
	p.y -= r;
	vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0.0, 1.0);
	float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
	return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}

// Inigo Quilez, sdHeart
float sdHeart(vec2 p) {
	p.x = abs(p.x);
	if (p.y + p.x > 1.0) return sqrt(dot2(p - vec2(0.25, 0.75))) - sqrt(2.0) / 4.0;
	return sqrt(min(dot2(p - vec2(0.0, 1.0)), dot2(p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y);
}

void main() {
	vec2 uv = gl_PointCoord * 2.0 - 1.0;
	uv.y = -uv.y;
	float s = sin(vRot);
	float c = cos(vRot);
	vec2 p = mat2(c, -s, s, c) * uv;
	vec3 col = vColor.rgb;
	float a = 0.0;

	if (vShape < 0.5) {
		float d = length(uv);
		a = 1.0 - smoothstep(0.0, 1.0, d);
		a *= a;
		col += (1.0 - d) * 0.35;
	} else if (vShape < 1.5) {
		float d = sdStar5(p, 0.8, 0.45);
		float fill = 1.0 - smoothstep(-0.02, 0.03, d);
		float glow = exp(-max(d, 0.0) * 8.0) * 0.55;
		float shine = (1.0 - smoothstep(-0.5, -0.1, d)) * smoothstep(0.0, 0.6, p.y) * 0.35;
		col = mix(col + shine, mix(col, vec3(1.0), 0.45), (1.0 - fill));
		a = max(fill, glow);
	} else if (vShape < 2.5) {
		vec2 q = p * 0.66 + vec2(0.0, 0.5);
		float d = sdHeart(q) / 0.66;
		float fill = 1.0 - smoothstep(-0.02, 0.03, d);
		float glow = exp(-max(d, 0.0) * 8.0) * 0.5;
		col = mix(col, mix(col, vec3(1.0), 0.45), (1.0 - fill));
		a = max(fill, glow);
	} else {
		float d = length(uv);
		float fill = 1.0 - smoothstep(0.84, 0.9, d);
		float glow = exp(-max(d - 0.88, 0.0) * 14.0) * 0.45;
		vec2 gc = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
		float t = texture2D(uAtlas, vec2((vGlyph + clamp(gc.x, 0.0, 1.0)) / uGlyphs, clamp(gc.y, 0.0, 1.0))).a;
		col = mix(col, vec3(1.0), t * fill);
		col = mix(col, mix(col, vec3(1.0), 0.45), 1.0 - fill);
		a = max(fill, glow);
	}
	a *= vColor.a;
	gl_FragColor = vec4(col * a, a);
}`

const buildAtlas = () => {
	const cell = 128
	const cv = document.createElement('canvas')
	cv.width = cell * GLYPHS.length
	cv.height = cell
	const ctx = cv.getContext('2d')
	ctx.fillStyle = '#fff'
	ctx.textAlign = 'center'
	ctx.textBaseline = 'middle'
	ctx.font = `800 ${cell * 0.62}px "Baloo 2", Poppins, sans-serif`
	GLYPHS.forEach((g, i) => ctx.fillText(g, i * cell + cell / 2, cell * 0.56))
	return cv
}

const compile = (gl, type, src) => {
	const sh = gl.createShader(type)
	gl.shaderSource(sh, src)
	gl.compileShader(sh)
	if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
		const log = gl.getShaderInfoLog(sh)
		gl.deleteShader(sh)
		throw new Error(log || 'shader compile failed')
	}
	return sh
}

// Cek dukungan di canvas sementara, supaya canvas asli masih bisa dipakai untuk 2D kalau gagal
const probeWebGL = () => {
	const gl = document.createElement('canvas').getContext('webgl')
	if (!gl) return 0
	const range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)
	gl.getExtension('WEBGL_lose_context')?.loseContext()
	return range ? range[1] : 0
}

function createWebGLRenderer(canvas) {
	const maxPoint = probeWebGL()
	if (maxPoint < 64) return null
	const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
	if (!gl) return null

	const prog = gl.createProgram()
	gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS))
	gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS))
	gl.linkProgram(prog)
	if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
	gl.useProgram(prog)

	const data = new Float32Array(MAX_SPRITES * FLOATS)
	const buf = gl.createBuffer()
	gl.bindBuffer(gl.ARRAY_BUFFER, buf)
	gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)

	const stride = FLOATS * 4
	const attr = (name, size, offset) => {
		const loc = gl.getAttribLocation(prog, name)
		gl.enableVertexAttribArray(loc)
		gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset * 4)
	}
	attr('aPos', 2, 0)
	attr('aSize', 1, 2)
	attr('aColor', 4, 3)
	attr('aShape', 1, 7)
	attr('aRot', 1, 8)
	attr('aGlyph', 1, 9)

	const tex = gl.createTexture()
	gl.bindTexture(gl.TEXTURE_2D, tex)
	gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buildAtlas())
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

	const uRes = gl.getUniformLocation(prog, 'uRes')
	const uDpr = gl.getUniformLocation(prog, 'uDpr')
	gl.uniform1f(gl.getUniformLocation(prog, 'uMaxPoint'), maxPoint)
	gl.uniform1f(gl.getUniformLocation(prog, 'uGlyphs'), GLYPHS.length)
	gl.uniform1i(gl.getUniformLocation(prog, 'uAtlas'), 0)

	gl.enable(gl.BLEND)
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
	gl.clearColor(0, 0, 0, 0)

	let w = 1
	let h = 1
	return {
		type: 'webgl',
		resize(width, height, dpr) {
			w = width
			h = height
			canvas.width = Math.round(width * dpr)
			canvas.height = Math.round(height * dpr)
			gl.viewport(0, 0, canvas.width, canvas.height)
			gl.uniform2f(uRes, w, h)
			gl.uniform1f(uDpr, dpr)
		},
		draw(sprites) {
			const n = Math.min(sprites.length, MAX_SPRITES)
			for (let i = 0; i < n; i++) {
				const s = sprites[i]
				const o = i * FLOATS
				data[o] = s.x
				data[o + 1] = s.y
				data[o + 2] = s.size
				data[o + 3] = s.color[0]
				data[o + 4] = s.color[1]
				data[o + 5] = s.color[2]
				data[o + 6] = s.color[3]
				data[o + 7] = s.shape
				data[o + 8] = s.rot || 0
				data[o + 9] = s.glyph || 0
			}
			gl.clear(gl.COLOR_BUFFER_BIT)
			if (!n) return
			gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * FLOATS))
			gl.drawArrays(gl.POINTS, 0, n)
		},
		destroy() {
			gl.deleteBuffer(buf)
			gl.deleteTexture(tex)
			gl.deleteProgram(prog)
			gl.getExtension('WEBGL_lose_context')?.loseContext()
		},
	}
}

function createCanvasRenderer(canvas) {
	const ctx = canvas.getContext('2d')
	if (!ctx) return null
	let dpr = 1
	const rgba = (c, a) => `rgba(${(c[0] * 255) | 0},${(c[1] * 255) | 0},${(c[2] * 255) | 0},${a})`
	const starPath = (r) => {
		ctx.beginPath()
		for (let i = 0; i < 10; i++) {
			const rad = i % 2 ? r * 0.45 : r
			const a = (Math.PI / 5) * i - Math.PI / 2
			ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad)
		}
		ctx.closePath()
	}
	const heartPath = (r) => {
		ctx.beginPath()
		ctx.moveTo(0, r * 0.75)
		ctx.bezierCurveTo(-r * 1.2, 0, -r * 0.6, -r * 0.95, 0, -r * 0.35)
		ctx.bezierCurveTo(r * 0.6, -r * 0.95, r * 1.2, 0, 0, r * 0.75)
		ctx.closePath()
	}
	return {
		type: 'canvas2d',
		resize(width, height, ratio) {
			dpr = ratio
			canvas.width = Math.round(width * dpr)
			canvas.height = Math.round(height * dpr)
		},
		draw(sprites) {
			ctx.setTransform(1, 0, 0, 1, 0, 0)
			ctx.clearRect(0, 0, canvas.width, canvas.height)
			for (const s of sprites) {
				const r = s.size / 2
				ctx.setTransform(dpr, 0, 0, dpr, s.x * dpr, s.y * dpr)
				ctx.rotate(-(s.rot || 0))
				ctx.fillStyle = rgba(s.color, s.color[3])
				if (s.shape === SHAPE.DOT) {
					ctx.beginPath()
					ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2)
					ctx.fill()
				} else if (s.shape === SHAPE.STAR) {
					starPath(r * 0.8)
					ctx.fill()
				} else if (s.shape === SHAPE.HEART) {
					heartPath(r * 0.85)
					ctx.fill()
				} else {
					ctx.beginPath()
					ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2)
					ctx.fill()
					ctx.fillStyle = `rgba(255,255,255,${s.color[3]})`
					ctx.font = `800 ${r}px "Baloo 2", Poppins, sans-serif`
					ctx.textAlign = 'center'
					ctx.textBaseline = 'middle'
					ctx.fillText(GLYPHS[s.glyph || 0], 0, r * 0.08)
				}
			}
		},
		destroy() {},
	}
}

export function createRenderer(canvas, { forceCanvas = false } = {}) {
	if (!forceCanvas) {
		try {
			const r = createWebGLRenderer(canvas)
			if (r) return r
		} catch (e) {
			// lanjut ke fallback 2D
		}
	}
	return createCanvasRenderer(canvas)
}
