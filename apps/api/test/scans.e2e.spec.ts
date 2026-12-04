import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { media, questionMedia, questionOptions, questions, scanJobs, users } from '../src/db/schema/index.js'
import { FakeOcrProvider } from '../src/ocr/fake.provider.js'
import { ScanPipeline } from '../src/scans/scan-pipeline.service.js'
import { StorageService } from '../src/storage/storage.service.js'
import { createTestApp, signUpVerified, type TestApp } from './helpers/app.js'
import { blankPdf, fakePagePng } from './helpers/files.js'

/** Upload -> job -> draft paper (docs/backend/06-scan-ocr.md). */
describe('scan: upload photos or a PDF and turn them into draft questions', () => {
  let t: TestApp
  let alice: { cookie: string; email: string }
  let bob: { cookie: string; email: string }
  let png: Buffer

  beforeAll(async () => {
    t = await createTestApp()
    alice = await signUpVerified(t)
    bob = await signUpVerified(t)
    png = await fakePagePng()
  })
  afterAll(async () => {
    await t.close()
  })

  const upload = (cookie: string) => t.http.post('/api/studio/scans').set('cookie', cookie)

  it('needs a signed-in user', async () => {
    await t.http.post('/api/studio/scans').attach('files', png, 'page.png').expect(401)
  })

  it('rejects an empty upload', async () => {
    const res = await upload(alice.cookie).field('title', 'Kosong').expect(400)
    expect(res.body.error.code).toBe('VALIDATION_FAILED')
  })

  it('checks the real file type, not the name (SVG named .png is refused)', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')
    const res = await upload(alice.cookie).attach('files', svg, { filename: 'soal.png', contentType: 'image/png' }).expect(415)
    expect(res.body.error).toMatchObject({ code: 'UNSUPPORTED_FILE', details: { index: 0 } })
  })

  it('refuses files over the size limit', async () => {
    const big = Buffer.concat([png, Buffer.alloc(1.2 * 1024 * 1024)])
    const res = await upload(alice.cookie).attach('files', big, 'big.png').expect(413)
    expect(res.body.error.code).toBe('FILE_TOO_LARGE')
  })

  it('refuses too many files', async () => {
    let req = upload(alice.cookie)
    for (let i = 0; i < 6; i++) req = req.attach('files', png, `p${i}.png`)
    const res = await req.expect(400)
    expect(res.body.error.code).toBe('TOO_MANY_FILES')
  })

  it('refuses a PDF mixed with photos', async () => {
    const res = await upload(alice.cookie).attach('files', blankPdf(1), 'a.pdf').attach('files', png, 'b.png').expect(400)
    expect(res.body.error.code).toBe('VALIDATION_FAILED')
  })

  it('refuses a PDF with more pages than allowed', async () => {
    const res = await upload(alice.cookie).attach('files', blankPdf(7), 'long.pdf').expect(400)
    expect(res.body.error.code).toBe('TOO_MANY_PAGES')
  })

  it('refuses a broken PDF', async () => {
    const res = await upload(alice.cookie).attach('files', Buffer.from('%PDF-1.4\nnot really a pdf'), 'x.pdf').expect(400)
    expect(res.body.error.code).toBe('UNSUPPORTED_FILE')
  })

  it('validates the text fields', async () => {
    const res = await upload(alice.cookie).field('level', 'sd-6').attach('files', png, 'p.png').expect(400)
    expect(res.body.error.code).toBe('VALIDATION_FAILED')
  })

  it('accepts photos, answers 202 and queues the job; a retried request with the same Idempotency-Key returns the same job', async () => {
    const first = await upload(alice.cookie)
      .set('idempotency-key', 'upload-abc-123')
      .field('title', 'Latihan berhitung')
      .field('subject', 'matematika')
      .field('level', 'tk-a')
      .attach('files', png, 'hal1.png')
      .attach('files', png, 'hal2.png')
      .expect(202)
    expect(first.body).toMatchObject({ status: 'queued', pageCount: 2, fileCount: 2, sourceKind: 'images' })

    const again = await upload(alice.cookie).set('idempotency-key', 'upload-abc-123').attach('files', png, 'hal1.png').expect(202)
    expect(again.body.id).toBe(first.body.id)
  })

  it("hides other people's scans (404, not 403)", async () => {
    const mine = await upload(alice.cookie).attach('files', png, 'p.png').expect(202)
    await t.http.get(`/api/studio/scans/${mine.body.id}`).set('cookie', bob.cookie).expect(404)
    await t.http.post(`/api/studio/scans/${mine.body.id}/discard`).set('cookie', bob.cookie).expect(404)
    await t.http.get('/api/studio/scans/not-a-uuid').set('cookie', alice.cookie).expect(400)
  })

  it('only failed scans can be retried; published ones cannot be discarded', async () => {
    const job = await upload(alice.cookie).attach('files', png, 'p.png').expect(202)
    const retry = await t.http.post(`/api/studio/scans/${job.body.id}/retry`).set('cookie', alice.cookie).expect(409)
    expect(retry.body.error.code).toBe('INVALID_STATE')
    await t.db.update(scanJobs).set({ status: 'published' }).where(eq(scanJobs.id, job.body.id))
    await t.http.post(`/api/studio/scans/${job.body.id}/discard`).set('cookie', alice.cookie).expect(409)
  })

  it('enforces the monthly page quota for members', async () => {
    const carol = await signUpVerified(t)
    const user = await t.db.query.users.findFirst({ where: eq(users.email, carol.email) })
    await t.db.insert(scanJobs).values({ ownerId: user!.id, status: 'needs_review', sourceKind: 'images', fileCount: 19, pageCount: 19 })
    const res = await upload(carol.cookie).attach('files', png, 'a.png').attach('files', png, 'b.png').expect(429)
    expect(res.body.error).toMatchObject({ code: 'QUOTA_EXCEEDED', details: { used: 19, limit: 20 } })
    // discarded scans do not count
    await t.db.update(scanJobs).set({ status: 'discarded' }).where(eq(scanJobs.ownerId, user!.id))
    await upload(carol.cookie).attach('files', png, 'a.png').attach('files', png, 'b.png').expect(202)
  })

  describe('worker pipeline (fake extractor)', () => {
    let pipeline: ScanPipeline

    beforeAll(() => {
      pipeline = new ScanPipeline(t.db, t.app.get(StorageService), new FakeOcrProvider())
    })

    it('turns 2 photos into a private draft paper; nothing is playable until a human reviews it', async () => {
      const created = await upload(alice.cookie).field('title', 'Dua halaman').attach('files', png, '1.png').attach('files', png, '2.png').expect(202)
      expect(await pipeline.run(created.body.id)).toBe('done')

      const status = await t.http.get(`/api/studio/scans/${created.body.id}`).set('cookie', alice.cookie).expect(200)
      expect(status.body).toMatchObject({ status: 'needs_review', pageCount: 2 })
      expect(status.body.pages.map((p: { status: string }) => p.status)).toEqual(['extracted', 'extracted'])

      const paper = await t.db.query.papers.findFirst({ where: (p, { eq }) => eq(p.id, status.body.draftPaperId) })
      expect(paper).toMatchObject({ origin: 'scan', visibility: 'private', publishStatus: 'draft', questionCount: 4, playableCount: 0 })

      const qs = await t.db.select().from(questions).where(eq(questions.paperId, paper!.id)).orderBy(questions.position)
      expect(qs.map((q) => q.position)).toEqual([1, 2, 3, 4])
      // q1: clean read with a circled answer -> draft with key b
      expect(qs[0]).toMatchObject({ answerKey: 'b', status: 'draft' })
      // q2: no answer marked -> needs-review, no key
      expect(qs[1]).toMatchObject({ answerKey: null, status: 'needs-review' })
      expect(qs.every((q) => q.status !== 'ok')).toBe(true)

      const opts = await t.db.select().from(questionOptions).where(eq(questionOptions.questionId, qs[0]!.id))
      expect(opts.map((o) => o.key).sort()).toEqual(['a', 'b', 'c'])

      // pictures were cropped: 1 stem picture on q1, 2 option pictures on q2
      const pics1 = await t.db.select().from(questionMedia).where(eq(questionMedia.questionId, qs[0]!.id))
      const pics2 = await t.db.select().from(questionMedia).where(eq(questionMedia.questionId, qs[1]!.id))
      expect(pics1).toHaveLength(1)
      expect(pics2.map((p) => p.optionKey).sort()).toEqual(['a', 'b'])
    })

    it('running the same job twice does nothing the second time', async () => {
      const created = await upload(alice.cookie).attach('files', png, '1.png').expect(202)
      expect(await pipeline.run(created.body.id)).toBe('done')
      expect(await pipeline.run(created.body.id)).toBe('skipped')
    })

    it('turns each PDF page into a page image', async () => {
      const created = await upload(alice.cookie).attach('files', blankPdf(2), 'soal.pdf').expect(202)
      expect(created.body).toMatchObject({ sourceKind: 'pdf', pageCount: 2 })
      expect(await pipeline.run(created.body.id)).toBe('done')
      const status = await t.http.get(`/api/studio/scans/${created.body.id}`).set('cookie', alice.cookie).expect(200)
      expect(status.body.pages).toHaveLength(2)
    })

    it('marks the job failed with a friendly message when no page can be read', async () => {
      const failing = new ScanPipeline(t.db, t.app.get(StorageService), {
        promptVersion: 'x',
        extractPage: async () => {
          throw new Error('unreadable')
        },
      })
      const created = await upload(alice.cookie).attach('files', png, '1.png').expect(202)
      expect(await failing.run(created.body.id)).toBe('failed')
      const status = await t.http.get(`/api/studio/scans/${created.body.id}`).set('cookie', alice.cookie).expect(200)
      expect(status.body.status).toBe('failed')
      expect(status.body.lastError).toMatch(/No page could be read/)
      expect(status.body.pages[0].status).toBe('needs_manual')
    })

    it('deletes original uploads after the retention date', async () => {
      const created = await upload(alice.cookie).attach('files', png, '1.png').expect(202)
      await pipeline.run(created.body.id)
      await t.db.update(scanJobs).set({ purgeAfter: new Date(Date.now() - 1000) }).where(eq(scanJobs.id, created.body.id))
      const before = await t.db.select().from(media).where(eq(media.ownerId, (await t.db.query.users.findFirst({ where: eq(users.email, alice.email) }))!.id))
      const { purged } = await pipeline.sweep()
      expect(purged).toBeGreaterThanOrEqual(1)
      const after = await t.db.select().from(media).where(eq(media.ownerId, (await t.db.query.users.findFirst({ where: eq(users.email, alice.email) }))!.id))
      expect(after.length).toBeLessThan(before.length)
      const job = await t.db.query.scanJobs.findFirst({ where: eq(scanJobs.id, created.body.id) })
      expect(job!.purgeAfter).toBeNull()
    })
  })
})
