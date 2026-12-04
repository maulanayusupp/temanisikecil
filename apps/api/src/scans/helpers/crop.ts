import sharp from 'sharp'
import type { Box } from '../scan-result.schema.js'

export interface PixelRect {
  left: number
  top: number
  width: number
  height: number
}

/**
 * Turns a relative box into a pixel rectangle inside the image, with a small
 * padding (models tend to crop tight) and a minimum size. Always inside bounds.
 */
export function boxToRect(box: Box, imgW: number, imgH: number, pad = 0.01, minPx = 24): PixelRect | null {
  const x0 = Math.max(0, box.x - pad)
  const y0 = Math.max(0, box.y - pad)
  const x1 = Math.min(1, box.x + box.w + pad)
  const y1 = Math.min(1, box.y + box.h + pad)
  const left = Math.floor(x0 * imgW)
  const top = Math.floor(y0 * imgH)
  const width = Math.min(imgW - left, Math.ceil((x1 - x0) * imgW))
  const height = Math.min(imgH - top, Math.ceil((y1 - y0) * imgH))
  if (width < minPx || height < minPx) return null
  return { left, top, width, height }
}

function overlaps(a: PixelRect, b: PixelRect) {
  return a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height
}

/**
 * Crops one picture from a page. Answer marks (highlight/circle/tick) that
 * overlap the crop are painted white first, so the option pictures shown to
 * children never give the answer away (Kancil Pintar rule). Reviewers still
 * check every crop.
 */
export async function cropPicture(page: Buffer, box: Box, opts: { maskBoxes?: Box[] } = {}): Promise<{ data: Buffer; width: number; height: number } | null> {
  const meta = await sharp(page).metadata()
  const W = meta.width!
  const H = meta.height!
  const rect = boxToRect(box, W, H)
  if (!rect) return null

  const masks = (opts.maskBoxes ?? [])
    .map((m) => boxToRect(m, W, H, 0.004, 1))
    .filter((m): m is PixelRect => m !== null && overlaps(m, rect))
    .map((m) => {
      const left = Math.max(m.left, rect.left) - rect.left
      const top = Math.max(m.top, rect.top) - rect.top
      const width = Math.min(m.left + m.width, rect.left + rect.width) - rect.left - left
      const height = Math.min(m.top + m.height, rect.top + rect.height) - rect.top - top
      return { left, top, width, height }
    })
    .filter((m) => m.width > 0 && m.height > 0)

  let pipeline = sharp(page).extract(rect)
  if (masks.length) {
    pipeline = sharp(await pipeline.png().toBuffer()).composite(
      masks.map((m) => ({
        input: { create: { width: m.width, height: m.height, channels: 3 as const, background: '#ffffff' } },
        left: m.left,
        top: m.top,
      })),
    )
  }
  const { data, info } = await pipeline.webp({ quality: 85 }).toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}
