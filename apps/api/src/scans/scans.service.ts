import { createHash, randomUUID } from 'node:crypto'
import { InjectQueue } from '@nestjs/bullmq'
import { HttpStatus, Injectable, Logger } from '@nestjs/common'
import type { Queue } from 'bullmq'
import { and, desc, eq, gte, ne, sql } from 'drizzle-orm'
import { Inject } from '@nestjs/common'
import { SCAN_PAGE_QUOTA } from '../auth/roles.js'
import { ApiError, notFound } from '../common/errors.js'
import type { CurrentUser } from '../common/current-user.js'
import { ENV, type Env } from '../config/env.js'
import type { Database } from '../db/client.js'
import { InjectDb } from '../db/db.module.js'
import { auditLogs, media, scanFiles, scanJobs, scanPages } from '../db/schema/index.js'
import { StorageService } from '../storage/storage.service.js'
import { type ScanFileKind, sniffFileType } from './helpers/file-type.js'
import { PdfError, pdfPageCount } from './helpers/pdf.js'
import type { CreateScanInput } from './scans.dto.js'
import { JOB_PROCESS, SCAN_QUEUE } from './scans.constants.js'

export interface UploadedScanFile {
  originalname: string
  size: number
  buffer: Buffer
}

const EXT: Record<ScanFileKind, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'application/pdf': 'pdf',
}

/**
 * Upload side of the scan pipeline: checks, stores originals, creates the job
 * and queues it. Heavy work happens in ScanPipeline on the worker.
 */
@Injectable()
export class ScansService {
  private readonly logger = new Logger(ScansService.name)

  constructor(
    @InjectDb() private readonly db: Database,
    @Inject(ENV) private readonly env: Env,
    private readonly storage: StorageService,
    @InjectQueue(SCAN_QUEUE) private readonly queue: Queue,
  ) {}

  async create(user: CurrentUser, files: UploadedScanFile[], input: CreateScanInput, idempotencyKey?: string) {
    // Same key from the same user = the client retried; return the first job.
    if (idempotencyKey) {
      const existing = await this.db.query.scanJobs.findFirst({
        where: and(eq(scanJobs.ownerId, user.id), eq(scanJobs.idempotencyKey, idempotencyKey)),
      })
      if (existing) return this.toDto(existing)
    }

    if (!files.length) throw new ApiError(HttpStatus.BAD_REQUEST, 'VALIDATION_FAILED', 'Upload at least one file (field "files")')
    if (files.length > this.env.SCAN_MAX_FILES) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'TOO_MANY_FILES', `At most ${this.env.SCAN_MAX_FILES} files per scan`)
    }

    const kinds = files.map((f, i) => {
      const kind = sniffFileType(f.buffer)
      if (!kind) {
        throw new ApiError(HttpStatus.UNSUPPORTED_MEDIA_TYPE, 'UNSUPPORTED_FILE', `File ${i + 1} is not a JPG, PNG, WebP, HEIC or PDF`, { index: i })
      }
      return kind
    })
    const pdfCount = kinds.filter((k) => k === 'application/pdf').length
    if (pdfCount > 1 || (pdfCount === 1 && files.length > 1)) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'VALIDATION_FAILED', 'Send one PDF, or one or more photos, not both')
    }
    const sourceKind = pdfCount ? 'pdf' : 'images'

    let pages = files.length
    if (sourceKind === 'pdf') {
      try {
        pages = await pdfPageCount(files[0]!.buffer)
      } catch (err) {
        if (err instanceof PdfError && err.reason === 'encrypted') {
          throw new ApiError(HttpStatus.BAD_REQUEST, 'UNSUPPORTED_FILE', 'This PDF is password protected. Remove the password and try again.')
        }
        if (err instanceof PdfError && err.reason === 'tool_missing') throw err
        throw new ApiError(HttpStatus.BAD_REQUEST, 'UNSUPPORTED_FILE', 'This PDF could not be read')
      }
    }
    if (pages > this.env.SCAN_MAX_PAGES) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'TOO_MANY_PAGES', `At most ${this.env.SCAN_MAX_PAGES} pages per scan; this upload has ${pages}`)
    }
    await this.assertQuota(user, pages)

    const jobId = randomUUID()
    try {
      await this.db.transaction(async (tx) => {
        await tx.insert(scanJobs).values({
          id: jobId,
          ownerId: user.id,
          status: 'uploaded',
          title: input.title,
          subject: input.subject,
          level: input.level,
          sourceKind,
          fileCount: files.length,
          pageCount: pages,
          idempotencyKey,
        })
        for (const [i, file] of files.entries()) {
          const kind = kinds[i]!
          const key = `scans/${user.id}/${jobId}/original-${i + 1}.${EXT[kind]}`
          await this.storage.put('private', key, file.buffer, kind)
          const [row] = await tx
            .insert(media)
            .values({
              ownerId: user.id,
              bucket: 'private',
              storageKey: key,
              mime: kind,
              bytes: file.size,
              sha256: createHash('sha256').update(file.buffer).digest('hex'),
            })
            .returning({ id: media.id })
          await tx.insert(scanFiles).values({ jobId, position: i + 1, originalName: file.originalname.slice(0, 200), mediaId: row!.id })
        }
        await tx.insert(auditLogs).values({ actorId: user.id, action: 'scan.create', entity: 'scan_job', entityId: jobId, diff: { pages, sourceKind } })
      })
    } catch (err) {
      // Two parallel requests with the same Idempotency-Key: the unique index
      // lets one win; the other returns the winner's job.
      if (idempotencyKey && (err as { code?: string }).code === '23505') {
        const existing = await this.db.query.scanJobs.findFirst({
          where: and(eq(scanJobs.ownerId, user.id), eq(scanJobs.idempotencyKey, idempotencyKey)),
        })
        if (existing) return this.toDto(existing)
      }
      throw err
    }

    await this.enqueue(jobId)
    const job = await this.db.query.scanJobs.findFirst({ where: eq(scanJobs.id, jobId) })
    return this.toDto(job!)
  }

  /** Queues a job. If Redis is down the job stays 'uploaded' and the sweeper queues it later. */
  async enqueue(jobId: string) {
    try {
      await this.queue.add(JOB_PROCESS, { scanJobId: jobId }, {
        jobId: `scan-${jobId}`, // BullMQ ignores a second add with the same id
        attempts: 3,
        backoff: { type: 'exponential', delay: 30_000 },
        removeOnComplete: 1000,
        removeOnFail: 5000,
      })
      await this.db.update(scanJobs).set({ status: 'queued' }).where(and(eq(scanJobs.id, jobId), eq(scanJobs.status, 'uploaded')))
    } catch (err) {
      this.logger.error(`could not queue scan ${jobId}: ${(err as Error).message}`)
    }
  }

  async list(user: CurrentUser) {
    const rows = await this.db.query.scanJobs.findMany({
      where: and(eq(scanJobs.ownerId, user.id), ne(scanJobs.status, 'discarded')),
      orderBy: [desc(scanJobs.createdAt)],
      limit: 50,
    })
    return { items: rows.map((r) => this.toDto(r)) }
  }

  async get(user: CurrentUser, id: string) {
    const job = await this.findOwned(user, id)
    const pages = await this.db.query.scanPages.findMany({ where: eq(scanPages.jobId, id), orderBy: [scanPages.position] })
    return {
      ...this.toDto(job),
      pages: pages.map((p) => ({ position: p.position, status: p.status, confidence: p.confidence, warnings: p.warnings ?? [], error: p.error })),
    }
  }

  async retry(user: CurrentUser, id: string) {
    const job = await this.findOwned(user, id)
    if (job.status !== 'failed') throw new ApiError(HttpStatus.CONFLICT, 'INVALID_STATE', `Only failed scans can be retried (this one is ${job.status})`)
    await this.db.update(scanJobs).set({ status: 'uploaded', lastError: null, attempts: 0 }).where(eq(scanJobs.id, id))
    await this.queue.remove(`scan-${id}`).catch(() => undefined) // allow re-adding the same BullMQ id
    await this.enqueue(id)
    return this.get(user, id)
  }

  async discard(user: CurrentUser, id: string) {
    const job = await this.findOwned(user, id)
    if (job.status === 'published') throw new ApiError(HttpStatus.CONFLICT, 'INVALID_STATE', 'A published scan cannot be discarded; archive the paper instead')
    if (job.status === 'processing') throw new ApiError(HttpStatus.CONFLICT, 'INVALID_STATE', 'Wait until processing finishes')
    await this.db.update(scanJobs).set({ status: 'discarded', purgeAfter: new Date() }).where(eq(scanJobs.id, id))
    return { id, status: 'discarded' as const }
  }

  /** Pages used this calendar month (Asia/Jakarta), excluding discarded scans. */
  async pagesUsedThisMonth(userId: string): Promise<number> {
    const [row] = await this.db
      .select({ used: sql<string>`coalesce(sum(${scanJobs.pageCount}), 0)` })
      .from(scanJobs)
      .where(
        and(
          eq(scanJobs.ownerId, userId),
          ne(scanJobs.status, 'discarded'),
          gte(scanJobs.createdAt, sql`date_trunc('month', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta'`),
        ),
      )
    return Number(row?.used ?? 0)
  }

  private async assertQuota(user: CurrentUser, pages: number) {
    const limit = SCAN_PAGE_QUOTA[user.role]
    if (!Number.isFinite(limit)) return
    const used = await this.pagesUsedThisMonth(user.id)
    if (used + pages > limit) {
      throw new ApiError(HttpStatus.TOO_MANY_REQUESTS, 'QUOTA_EXCEEDED', `Monthly scan limit reached (${used}/${limit} pages used)`, { used, limit })
    }
  }

  private async findOwned(user: CurrentUser, id: string) {
    const job = await this.db.query.scanJobs.findFirst({ where: eq(scanJobs.id, id) })
    // Someone else's job looks exactly like a missing one (no id probing).
    if (!job || (job.ownerId !== user.id && user.role !== 'admin')) throw notFound('SCAN_NOT_FOUND', 'Scan not found')
    return job
  }

  toDto(job: typeof scanJobs.$inferSelect) {
    return {
      id: job.id,
      status: job.status,
      title: job.title,
      subject: job.subject,
      level: job.level,
      sourceKind: job.sourceKind,
      fileCount: job.fileCount,
      pageCount: job.pageCount,
      draftPaperId: job.draftPaperId,
      lastError: job.status === 'failed' ? job.lastError : null,
      createdAt: job.createdAt,
      finishedAt: job.finishedAt,
    }
  }
}
