/**
 * Detects the real file type from its first bytes. Never trust the file
 * name or the browser's Content-Type: both are chosen by the uploader.
 * Only formats the pipeline can process are recognised; SVG (can carry
 * scripts), GIF, TIFF, Office files etc. are rejected.
 */
export type ScanFileKind = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/heic' | 'application/pdf'

export function sniffFileType(buf: Buffer): ScanFileKind | null {
  if (buf.length < 12) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg'
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp'
  if (buf.toString('ascii', 4, 8) === 'ftyp') {
    const brand = buf.toString('ascii', 8, 12)
    if (['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brand)) return 'image/heic'
  }
  // %PDF- may be preceded by a little junk in some scanners' output
  const head = buf.toString('latin1', 0, Math.min(buf.length, 1024))
  if (head.includes('%PDF-')) return 'application/pdf'
  return null
}

export const isImage = (k: ScanFileKind) => k !== 'application/pdf'
