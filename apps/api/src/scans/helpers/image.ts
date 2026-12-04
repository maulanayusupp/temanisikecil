import sharp from 'sharp'

/** Refuse decompression bombs: a 10 MB file can claim to be 100k x 100k px. */
const MAX_INPUT_PIXELS = 60_000_000
/** Long side sent to the extractor: readable for small print, cheap in tokens. */
export const PAGE_LONG_SIDE = 1600
const MIN_SHORT_SIDE = 500

export interface NormalisedPage {
  data: Buffer // webp
  width: number
  height: number
  warnings: string[]
}

/**
 * Prepares one page photo/render for extraction and storage:
 *  - applies the EXIF orientation (phones store photos sideways + a rotate flag)
 *  - flattens transparency onto white
 *  - resizes so the long side is at most PAGE_LONG_SIDE (never enlarges)
 *  - strips ALL metadata (GPS location, device, owner name)
 *  - encodes as WebP
 */
export async function normalisePage(input: Buffer): Promise<NormalisedPage> {
  const warnings: string[] = []
  const img = sharp(input, { limitInputPixels: MAX_INPUT_PIXELS, failOn: 'error' })
  const meta = await img.metadata()
  if (!meta.width || !meta.height) throw new Error('image has no size')

  const { data, info } = await img
    .rotate() // EXIF orientation, then drops the tag
    .flatten({ background: '#ffffff' })
    .resize({ width: PAGE_LONG_SIDE, height: PAGE_LONG_SIDE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true })

  if (Math.min(info.width, info.height) < MIN_SHORT_SIDE) {
    warnings.push(`low resolution (${info.width}x${info.height}); small text may be misread`)
  }
  return { data, width: info.width, height: info.height, warnings }
}
