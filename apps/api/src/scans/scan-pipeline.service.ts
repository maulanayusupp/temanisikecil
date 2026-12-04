import { createHash, randomBytes } from 'node:crypto'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { and, eq, inArray, lt, sql } from 'drizzle-orm'
import type { Database } from '../db/client.js'
import { InjectDb } from '../db/db.module.js'
import { media, papers, questionMedia, questionOptions, questions, scanFiles, scanJobs, scanPages } from '../db/schema/index.js'
import { ExtractionError, OCR_PROVIDER, type OcrProvider } from '../ocr/ocr.types.js'
import { StorageService } from '../storage/storage.service.js'
import { reviewQuestion } from './helpers/answer-key.js'
import { cropPicture } from './helpers/crop.js'
import { isImage, type ScanFileKind } from './helpers/file-type.js'
import { normalisePage } from './helpers/image.js'
import { pdfToPngPages } from './helpers/pdf.js'
import type { Box, ScanPageResult } from './scan-result.schema.js'
import { ORIGINALS_RETENTION_DAYS } from './scans.constants.js'

interface PageWork {
  position: number
  image: Buffer // normalised webp
  width: number
  height: number
  mediaId: string
  result: ScanPageResult | null
}

/**
 * Worker side: turns the uploaded files of one scan job into a DRAFT paper.
 * Safe to run twice for the same job (BullMQ retry, sweeper): it skips jobs
 * that are already done and rebuilds pages/draft from scratch otherwise.
 */
@Injectable()
export class ScanPipeline {
  private readonly logger = new Logger(ScanPipeline.name)

  constructor(
    @InjectDb() private readonly db: Database,
    private readonly storage: StorageService,
    @Inject(OCR_PROVIDER) private readonly ocr: OcrProvider,
  ) {}

  async run(scanJobId: string): Promise<'done' | 'skipped' | 'failed'> {
    // Claim the job atomically: only one worker moves it to processing.
    const [job] = await this.db
      .update(scanJobs)
      .set({ status: 'processing', attempts: sql`${scanJobs.attempts} + 1`, startedAt: new Date(), lastError: null })
      .where(and(eq(scanJobs.id, scanJobId), inArray(scanJobs.status, ['uploaded', 'queued', 'processing'])))
      .returning()
    if (!job) return 'skipped' // discarded, already reviewed, or unknown

    try {
      await this.resetPreviousAttempt(scanJobId)
      const pages = await this.preparePages(job)
      let inputTokens = 0
      let outputTokens = 0
      let cost = 0
      let model: string | null = null

      for (const page of pages) {
        try {
          const out = await this.ocr.extractPage({
            image: page.image,
            pageNumber: page.position,
            pageCount: pages.length,
            hints: { subject: job.subject, level: job.level },
          })
          page.result = out.result
          inputTokens += out.inputTokens
          outputTokens += out.outputTokens
          cost += out.costUsd
          model = out.model
          const conf = out.result.questions.length ? Math.min(...out.result.questions.map((q) => q.confidence)) : null
          await this.db
            .update(scanPages)
            .set({ status: 'extracted', result: out.result, confidence: conf, warnings: out.result.pageWarnings })
            .where(and(eq(scanPages.jobId, job.id), eq(scanPages.position, page.position)))
        } catch (err) {
          // A transient error on the whole job (e.g. API down) should retry the job.
          if (err instanceof ExtractionError && err.retryable && pages.every((p) => !p.result)) throw err
          const message = err instanceof Error ? err.message : String(err)
          this.logger.warn(`scan ${job.id} page ${page.position}: ${message}`)
          await this.db
            .update(scanPages)
            .set({ status: 'needs_manual', error: message.slice(0, 500) })
            .where(and(eq(scanPages.jobId, job.id), eq(scanPages.position, page.position)))
        }
      }

      const extracted = pages.filter((p) => p.result)
      if (!extracted.length) {
        await this.finish(job.id, 'failed', { lastError: 'No page could be read. Try clearer photos, or type the questions in the editor.', inputTokens, outputTokens, cost, model })
        return 'failed'
      }

      const paperId = await this.buildDraft(job, pages)
      await this.finish(job.id, 'needs_review', { draftPaperId: paperId, inputTokens, outputTokens, cost, model })
      return 'done'
    } catch (err) {
      await this.db
        .update(scanJobs)
        .set({ lastError: (err as Error).message.slice(0, 500) })
        .where(eq(scanJobs.id, scanJobId))
      throw err // BullMQ retries with backoff; markFailed() runs after the last attempt
    }
  }

  /** Called by the processor when BullMQ gives up on a job. */
  async markFailed(scanJobId: string, reason: string) {
    await this.db
      .update(scanJobs)
      .set({ status: 'failed', lastError: reason.slice(0, 500), finishedAt: new Date() })
      .where(and(eq(scanJobs.id, scanJobId), inArray(scanJobs.status, ['uploaded', 'queued', 'processing'])))
  }

  private async finish(
    id: string,
    status: 'needs_review' | 'failed',
    v: { draftPaperId?: string; lastError?: string; inputTokens: number; outputTokens: number; cost: number; model: string | null },
  ) {
    const purgeAfter = new Date(Date.now() + ORIGINALS_RETENTION_DAYS * 86_400_000)
    await this.db
      .update(scanJobs)
      .set({
        status,
        draftPaperId: v.draftPaperId,
        lastError: v.lastError ?? null,
        inputTokens: v.inputTokens,
        outputTokens: v.outputTokens,
        costUsd: v.cost.toFixed(5),
        model: v.model,
        promptVersion: this.ocr.promptVersion,
        finishedAt: new Date(),
        purgeAfter,
      })
      .where(eq(scanJobs.id, id))
  }

  /** A retried job starts clean: old page rows and an old draft are removed. */
  private async resetPreviousAttempt(jobId: string) {
    const job = await this.db.query.scanJobs.findFirst({ where: eq(scanJobs.id, jobId) })
    await this.db.delete(scanPages).where(eq(scanPages.jobId, jobId))
    if (job?.draftPaperId) {
      await this.db.update(scanJobs).set({ draftPaperId: null }).where(eq(scanJobs.id, jobId))
      await this.db.delete(papers).where(and(eq(papers.id, job.draftPaperId), eq(papers.publishStatus, 'draft')))
    }
  }

  private async preparePages(job: typeof scanJobs.$inferSelect): Promise<PageWork[]> {
    const files = await this.db
      .select({ position: scanFiles.position, key: media.storageKey, mime: media.mime })
      .from(scanFiles)
      .innerJoin(media, eq(media.id, scanFiles.mediaId))
      .where(eq(scanFiles.jobId, job.id))
      .orderBy(scanFiles.position)

    const raw: Buffer[] = []
    for (const f of files) {
      const buf = await this.storage.get('private', f.key)
      if (isImage(f.mime as ScanFileKind)) raw.push(buf)
      else raw.push(...(await pdfToPngPages(buf, { maxPages: job.pageCount || 20 })))
    }

    const pages: PageWork[] = []
    for (const [i, buf] of raw.entries()) {
      const position = i + 1
      const norm = await normalisePage(buf)
      const key = `scans/${job.ownerId}/${job.id}/page-${position}.webp`
      await this.storage.put('private', key, norm.data, 'image/webp')
      const [m] = await this.db
        .insert(media)
        .values({
          ownerId: job.ownerId,
          bucket: 'private',
          storageKey: key,
          mime: 'image/webp',
          bytes: norm.data.length,
          width: norm.width,
          height: norm.height,
          sha256: createHash('sha256').update(norm.data).digest('hex'),
        })
        .onConflictDoUpdate({ target: [media.bucket, media.storageKey], set: { bytes: norm.data.length, width: norm.width, height: norm.height } })
        .returning({ id: media.id })
      await this.db.insert(scanPages).values({ jobId: job.id, position, status: 'pending', mediaId: m!.id, warnings: norm.warnings })
      pages.push({ position, image: norm.data, width: norm.width, height: norm.height, mediaId: m!.id, result: null })
    }
    if (pages.length !== job.pageCount) {
      await this.db.update(scanJobs).set({ pageCount: pages.length }).where(eq(scanJobs.id, job.id))
    }
    return pages
  }

  private async saveCrop(ownerId: string, jobId: string, name: string, page: PageWork, box: Box, maskBoxes: Box[]) {
    const crop = await cropPicture(page.image, box, { maskBoxes })
    if (!crop) return null
    const key = `scans/${ownerId}/${jobId}/crops/${name}.webp`
    await this.storage.put('private', key, crop.data, 'image/webp')
    const [m] = await this.db
      .insert(media)
      .values({
        ownerId,
        bucket: 'private',
        storageKey: key,
        mime: 'image/webp',
        bytes: crop.data.length,
        width: crop.width,
        height: crop.height,
        sha256: createHash('sha256').update(crop.data).digest('hex'),
      })
      .onConflictDoUpdate({ target: [media.bucket, media.storageKey], set: { bytes: crop.data.length } })
      .returning({ id: media.id })
    return m!.id
  }

  private async buildDraft(job: typeof scanJobs.$inferSelect, pages: PageWork[]): Promise<string> {
    const slug = `scan-${job.id.slice(0, 8)}-${randomBytes(3).toString('hex')}`
    const [paper] = await this.db
      .insert(papers)
      .values({
        slug,
        origin: 'scan',
        ownerId: job.ownerId,
        title: job.title ?? 'Hasil scan',
        subject: job.subject ?? 'umum',
        level: job.level ?? 'paud',
        visibility: 'private',
        publishStatus: 'draft',
        meta: { scanJobId: job.id },
      })
      .returning({ id: papers.id })

    let position = 0
    for (const page of pages) {
      if (!page.result) continue
      for (const q of page.result.questions) {
        position += 1
        const review = reviewQuestion(q)
        const [row] = await this.db
          .insert(questions)
          .values({
            paperId: paper!.id,
            position,
            prompt: q.prompt,
            answerKey: review.answerKey,
            status: review.status,
            explanation: null,
          })
          .returning({ id: questions.id })
        const qid = row!.id

        if (q.options.length) {
          await this.db.insert(questionOptions).values(
            // de-duplicate letters so the unique index never breaks the job
            [...new Map(q.options.map((o) => [o.key, o])).values()].map((o, i) => ({ questionId: qid, key: o.key, text: o.text, position: i })),
          )
        }

        const notes = [...review.problems, ...(q.notes ? [q.notes] : [])]
        if (notes.length) {
          await this.db
            .update(papers)
            .set({ meta: sql`jsonb_set(${papers.meta}, ${`{reviewNotes,${qid}}`}::text[], ${JSON.stringify(notes)}::jsonb, true)` })
            .where(eq(papers.id, paper!.id))
        }

        for (const [i, box] of q.stemImageBoxes.entries()) {
          const mediaId = await this.saveCrop(job.ownerId, job.id, `q${position}-stem-${i + 1}`, page, box, [])
          if (mediaId) await this.db.insert(questionMedia).values({ questionId: qid, optionKey: null, mediaId, position: i })
        }
        for (const opt of q.options) {
          for (const [i, box] of opt.imageBoxes.entries()) {
            // Hide answer marks inside option pictures.
            const mediaId = await this.saveCrop(job.ownerId, job.id, `q${position}-${opt.key}-${i + 1}`, page, box, q.answerMarkBoxes)
            if (mediaId) await this.db.insert(questionMedia).values({ questionId: qid, optionKey: opt.key, mediaId, position: i })
          }
        }
      }
    }
    await this.db.update(papers).set({ questionCount: position, playableCount: 0 }).where(eq(papers.id, paper!.id))
    return paper!.id
  }

  /**
   * Housekeeping, run on a schedule by the worker:
   *  - queue jobs stuck in 'uploaded' (Redis was down at upload time)
   *  - delete original uploads and page images after their retention date
   * Returns the ids it re-queued so the caller can add them to the queue.
   */
  async sweep(now = new Date()): Promise<{ requeue: string[]; purged: number }> {
    const stuck = await this.db
      .select({ id: scanJobs.id })
      .from(scanJobs)
      .where(and(eq(scanJobs.status, 'uploaded'), lt(scanJobs.createdAt, new Date(now.getTime() - 2 * 60_000))))
      .limit(100)

    const expired = await this.db
      .select({ id: scanJobs.id })
      .from(scanJobs)
      .where(lt(scanJobs.purgeAfter, now))
      .limit(50)

    let purged = 0
    for (const { id } of expired) {
      const rows = await this.db
        .select({ mediaId: media.id, key: media.storageKey })
        .from(scanFiles)
        .innerJoin(media, eq(media.id, scanFiles.mediaId))
        .where(eq(scanFiles.jobId, id))
      const pageRows = await this.db
        .select({ mediaId: media.id, key: media.storageKey })
        .from(scanPages)
        .innerJoin(media, eq(media.id, scanPages.mediaId))
        .where(eq(scanPages.jobId, id))
      for (const r of [...rows, ...pageRows]) await this.storage.delete('private', r.key)
      await this.db.delete(scanFiles).where(eq(scanFiles.jobId, id))
      await this.db.update(scanPages).set({ mediaId: null }).where(eq(scanPages.jobId, id))
      const ids = [...rows, ...pageRows].map((r) => r.mediaId)
      if (ids.length) await this.db.delete(media).where(inArray(media.id, ids))
      await this.db.update(scanJobs).set({ purgeAfter: null }).where(eq(scanJobs.id, id))
      purged += 1
    }
    return { requeue: stuck.map((s) => s.id), purged }
  }
}
