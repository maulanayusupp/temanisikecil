import { index, integer, jsonb, numeric, pgEnum, pgTable, real, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { users } from './auth.js'
import { media, papers } from './content.js'

/**
 * Scan / upload-to-questions pipeline (docs/backend/06-scan-ocr.md).
 * The business status lives here, not only in the queue, so the UI and
 * retries never depend on queue internals.
 */
export const scanStatus = pgEnum('scan_status', [
  'uploaded', // files stored, not queued yet (queue was down)
  'queued',
  'processing',
  'needs_review', // draft paper ready for a human
  'published',
  'failed',
  'discarded',
])

export const scanPageStatus = pgEnum('scan_page_status', ['pending', 'extracted', 'needs_manual', 'failed'])

export const scanJobs = pgTable(
  'scan_jobs',
  {
    id: uuid().primaryKey().defaultRandom(),
    ownerId: text()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: scanStatus().notNull().default('uploaded'),
    title: text(),
    subject: text(),
    level: text(),
    sourceKind: text().notNull(), // 'images' | 'pdf'
    fileCount: integer().notNull(),
    pageCount: integer().notNull().default(0),
    model: text(),
    promptVersion: text(),
    inputTokens: integer().notNull().default(0),
    outputTokens: integer().notNull().default(0),
    costUsd: numeric({ precision: 10, scale: 5 }).notNull().default('0'),
    attempts: integer().notNull().default(0),
    lastError: text(),
    draftPaperId: uuid().references(() => papers.id, { onDelete: 'set null' }),
    /** Client-sent Idempotency-Key, so a retried upload does not create a second job. */
    idempotencyKey: text(),
    startedAt: timestamp({ withTimezone: true }),
    finishedAt: timestamp({ withTimezone: true }),
    /** Original files are deleted after this date (privacy: pages may show a child's name). */
    purgeAfter: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index().on(t.ownerId, t.createdAt),
    index().on(t.status),
    uniqueIndex().on(t.ownerId, t.idempotencyKey),
  ],
)

export const scanFiles = pgTable(
  'scan_files',
  {
    id: uuid().primaryKey().defaultRandom(),
    jobId: uuid()
      .notNull()
      .references(() => scanJobs.id, { onDelete: 'cascade' }),
    position: integer().notNull(),
    originalName: text(),
    mediaId: uuid()
      .notNull()
      .references(() => media.id, { onDelete: 'restrict' }),
  },
  (t) => [uniqueIndex().on(t.jobId, t.position)],
)

export const scanPages = pgTable(
  'scan_pages',
  {
    id: uuid().primaryKey().defaultRandom(),
    jobId: uuid()
      .notNull()
      .references(() => scanJobs.id, { onDelete: 'cascade' }),
    position: integer().notNull(),
    status: scanPageStatus().notNull().default('pending'),
    /** Normalised page image (rotated, resized, EXIF stripped). */
    mediaId: uuid().references(() => media.id, { onDelete: 'set null' }),
    result: jsonb().$type<unknown>(), // ScanPageResult, validated with Zod before saving
    confidence: real(),
    warnings: jsonb().$type<string[]>(),
    error: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex().on(t.jobId, t.position)],
)

export type ScanJob = typeof scanJobs.$inferSelect
