import sharp from 'sharp'

/** A white page with a few dark blocks, like a worksheet photo. */
export async function fakePagePng(width = 1200, height = 1700): Promise<Buffer> {
  const block = (left: number, top: number) => ({
    input: { create: { width: 200, height: 150, channels: 3 as const, background: '#333333' } },
    left,
    top,
  })
  return sharp({ create: { width, height, channels: 3, background: '#ffffff' } })
    .composite([block(150, 200), block(150, 1050), block(650, 1050)])
    .png()
    .toBuffer()
}

/** Minimal valid PDF with `pages` blank A4 pages (no external tools needed). */
export function blankPdf(pages: number): Buffer {
  const objs: string[] = []
  const kids = Array.from({ length: pages }, (_, i) => `${3 + i} 0 R`).join(' ')
  objs.push('<< /Type /Catalog /Pages 2 0 R >>')
  objs.push(`<< /Type /Pages /Kids [${kids}] /Count ${pages} >>`)
  for (let i = 0; i < pages; i++) objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] >>')
  let out = '%PDF-1.4\n'
  const offsets: number[] = []
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(out))
    out += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xref = Buffer.byteLength(out)
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  out += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(out, 'latin1')
}
