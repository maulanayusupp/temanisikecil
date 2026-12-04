import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import type { ScanQuestion } from '../scan-result.schema.js'
import { reviewQuestion } from './answer-key.js'
import { boxToRect, cropPicture } from './crop.js'
import { sniffFileType } from './file-type.js'
import { normalisePage } from './image.js'

const q = (over: Partial<ScanQuestion> = {}): ScanQuestion => ({
  number: 1,
  prompt: 'Berapa?',
  stemImageBoxes: [],
  options: [
    { key: 'a', text: '1', imageBoxes: [] },
    { key: 'b', text: '2', imageBoxes: [] },
  ],
  markedAnswer: 'a',
  answerEvidence: 'highlight',
  answerMarkBoxes: [],
  confidence: 0.9,
  notes: null,
  ...over,
})

describe('sniffFileType', () => {
  it('recognises the formats we accept from their bytes', async () => {
    const png = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#fff' } }).png().toBuffer()
    const jpg = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#fff' } }).jpeg().toBuffer()
    const webp = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#fff' } }).webp().toBuffer()
    expect(sniffFileType(png)).toBe('image/png')
    expect(sniffFileType(jpg)).toBe('image/jpeg')
    expect(sniffFileType(webp)).toBe('image/webp')
    expect(sniffFileType(Buffer.from('%PDF-1.7\n...........'))).toBe('application/pdf')
    expect(sniffFileType(Buffer.from('\0\0\0\x18ftypheic\0\0\0\0'))).toBe('image/heic')
  })

  it('rejects everything else, including SVG and tiny files', () => {
    expect(sniffFileType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'))).toBeNull()
    expect(sniffFileType(Buffer.from('GIF89a......'))).toBeNull()
    expect(sniffFileType(Buffer.from('PK\x03\x04 docx......'))).toBeNull()
    expect(sniffFileType(Buffer.from('abc'))).toBeNull()
  })
})

describe('reviewQuestion (answer key detection)', () => {
  it('accepts a visibly marked answer as the key, still as a draft', () => {
    expect(reviewQuestion(q())).toEqual({ answerKey: 'a', status: 'draft', problems: [] })
  })
  it('flags a missing mark', () => {
    const r = reviewQuestion(q({ markedAnswer: null, answerEvidence: 'none' }))
    expect(r).toMatchObject({ answerKey: null, status: 'needs-review' })
  })
  it('does not trust an answer without visible evidence', () => {
    const r = reviewQuestion(q({ markedAnswer: 'b', answerEvidence: 'none' }))
    expect(r.answerKey).toBeNull()
    expect(r.status).toBe('needs-review')
  })
  it('flags a marked letter that is not an option', () => {
    expect(reviewQuestion(q({ markedAnswer: 'd' })).problems.join()).toMatch(/not one of the options/)
  })
  it('flags too few, duplicate, skipped or empty options and low confidence', () => {
    expect(reviewQuestion(q({ options: [{ key: 'a', text: 'x', imageBoxes: [] }] })).problems.join()).toMatch(/fewer than 2/)
    expect(reviewQuestion(q({ options: [{ key: 'a', text: 'x', imageBoxes: [] }, { key: 'a', text: 'y', imageBoxes: [] }] })).problems.join()).toMatch(/duplicate/)
    expect(reviewQuestion(q({ options: [{ key: 'a', text: 'x', imageBoxes: [] }, { key: 'c', text: 'y', imageBoxes: [] }] })).problems.join()).toMatch(/consecutive/)
    expect(reviewQuestion(q({ options: [{ key: 'a', text: null, imageBoxes: [] }, { key: 'b', text: 'y', imageBoxes: [] }] })).problems.join()).toMatch(/option a is empty/)
    expect(reviewQuestion(q({ confidence: 0.3 })).problems.join()).toMatch(/low confidence/)
    expect(reviewQuestion(q({ prompt: null })).problems.join()).toMatch(/no text and no picture/)
  })
})

describe('boxToRect', () => {
  it('pads, clamps to the image and drops tiny boxes', () => {
    expect(boxToRect({ x: 0, y: 0, w: 0.5, h: 0.5 }, 1000, 1000)).toEqual({ left: 0, top: 0, width: 510, height: 510 })
    const edge = boxToRect({ x: 0.9, y: 0.9, w: 0.1, h: 0.1 }, 1000, 1000)!
    expect(edge.left + edge.width).toBeLessThanOrEqual(1000)
    expect(edge.top + edge.height).toBeLessThanOrEqual(1000)
    expect(boxToRect({ x: 0.5, y: 0.5, w: 0.001, h: 0.001 }, 1000, 1000, 0)).toBeNull()
  })
})

describe('cropPicture', () => {
  it('whitens answer marks that fall inside an option picture', async () => {
    const page = await sharp({ create: { width: 400, height: 400, channels: 3, background: '#000000' } }).webp().toBuffer()
    const crop = await cropPicture(page, { x: 0.25, y: 0.25, w: 0.5, h: 0.5 }, { maskBoxes: [{ x: 0.4, y: 0.4, w: 0.2, h: 0.2 }] })
    expect(crop).not.toBeNull()
    const { data, info } = await sharp(crop!.data).raw().toBuffer({ resolveWithObject: true })
    const at = (x: number, y: number) => data[(y * info.width + x) * info.channels]!
    expect(at(Math.floor(info.width / 2), Math.floor(info.height / 2))).toBeGreaterThan(200) // masked -> white
    expect(at(2, 2)).toBeLessThan(50) // outside the mask stays dark
  })
})

describe('normalisePage', () => {
  it('applies EXIF rotation, strips metadata, never enlarges and warns on low resolution', async () => {
    const rotated = await sharp({ create: { width: 300, height: 200, channels: 3, background: '#fff' } })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toBuffer()
    const out = await normalisePage(rotated)
    expect([out.width, out.height]).toEqual([200, 300]) // rotated upright, not upscaled
    const meta = await sharp(out.data).metadata()
    expect(meta.format).toBe('webp')
    expect(meta.exif).toBeUndefined()
    expect(out.warnings.join()).toMatch(/low resolution/)
  })

  it('shrinks big photos so the long side is 1600px', async () => {
    const big = await sharp({ create: { width: 3000, height: 4000, channels: 3, background: '#fff' } }).jpeg().toBuffer()
    const out = await normalisePage(big)
    expect(Math.max(out.width, out.height)).toBe(1600)
  })
})
