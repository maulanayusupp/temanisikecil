import { execFile } from 'node:child_process'
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)

/**
 * PDF helpers built on poppler-utils (pdfinfo, pdftoppm), the same tools the
 * existing question pipeline uses. The worker image must have poppler installed.
 * Every call has a timeout and runs in its own temp folder.
 */
export class PdfError extends Error {
  constructor(
    message: string,
    readonly reason: 'encrypted' | 'corrupt' | 'too_many_pages' | 'tool_missing',
  ) {
    super(message)
  }
}

async function withTemp<T>(fn: (dir: string) => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(tmpdir(), 'tsk-pdf-'))
  try {
    return await fn(dir)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

function explain(err: unknown): PdfError {
  const e = err as NodeJS.ErrnoException & { stderr?: string }
  if (e.code === 'ENOENT') return new PdfError('poppler-utils is not installed', 'tool_missing')
  const stderr = String(e.stderr ?? e.message ?? '')
  if (/encrypt|password/i.test(stderr)) return new PdfError('PDF is password protected', 'encrypted')
  return new PdfError(`PDF could not be read: ${stderr.slice(0, 200)}`, 'corrupt')
}

export async function pdfPageCount(pdf: Buffer): Promise<number> {
  return withTemp(async (dir) => {
    const file = path.join(dir, 'in.pdf')
    await writeFile(file, pdf)
    try {
      const { stdout } = await run('pdfinfo', [file], { timeout: 20_000 })
      if (/^Encrypted:\s+yes/m.test(stdout)) throw new PdfError('PDF is password protected', 'encrypted')
      const m = stdout.match(/^Pages:\s+(\d+)/m)
      if (!m) throw new PdfError('PDF has no pages', 'corrupt')
      return Number(m[1])
    } catch (err) {
      throw err instanceof PdfError ? err : explain(err)
    }
  })
}

/**
 * Renders pages to PNG at a DPI that keeps the long side around 1600-2000 px
 * for A4 (150 dpi ≈ 1754 px). Returns buffers in page order.
 */
export async function pdfToPngPages(pdf: Buffer, opts: { maxPages: number; dpi?: number }): Promise<Buffer[]> {
  const pages = await pdfPageCount(pdf)
  if (pages > opts.maxPages) throw new PdfError(`PDF has ${pages} pages; the limit is ${opts.maxPages}`, 'too_many_pages')
  return withTemp(async (dir) => {
    const file = path.join(dir, 'in.pdf')
    await writeFile(file, pdf)
    try {
      await run('pdftoppm', ['-png', '-r', String(opts.dpi ?? 150), '-l', String(opts.maxPages), file, path.join(dir, 'p')], { timeout: 120_000 })
    } catch (err) {
      throw explain(err)
    }
    const names = (await readdir(dir)).filter((n) => n.startsWith('p') && n.endsWith('.png'))
    // pdftoppm pads numbers by page count (p-1.png or p-01.png): sort numerically
    names.sort((a, b) => Number(a.match(/(\d+)\.png$/)![1]) - Number(b.match(/(\d+)\.png$/)![1]))
    return Promise.all(names.map((n) => readFile(path.join(dir, n))))
  })
}
