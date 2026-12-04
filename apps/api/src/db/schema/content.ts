import { sql } from 'drizzle-orm'
import { index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { users } from './auth.js'

export const paperOrigin = pgEnum('paper_origin', ['osn', 'manual', 'user', 'scan'])
export const visibility = pgEnum('visibility', ['private', 'unlisted', 'public'])
export const publishStatus = pgEnum('publish_status', ['draft', 'in_review', 'published', 'archived'])
export const questionStatus = pgEnum('question_status', ['ok', 'needs-review', 'draft'])

const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}

export const papers = pgTable(
  'papers',
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    origin: paperOrigin().notNull(),
    ownerId: text().references(() => users.id, { onDelete: 'set null' }), // null = system paper
    title: text().notNull(),
    description: text(),
    subject: text().notNull(),
    level: text().notNull(),
    season: text(),
    round: text(),
    visibility: visibility().notNull().default('private'),
    publishStatus: publishStatus().notNull().default('draft'),
    version: integer().notNull().default(1),
    meta: jsonb().$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    questionCount: integer().notNull().default(0),
    playableCount: integer().notNull().default(0),
    publishedAt: timestamp({ withTimezone: true }),
    deletedAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index().on(t.publishStatus, t.visibility, t.subject, t.level),
    index().on(t.ownerId, t.updatedAt),
  ],
)

export const questions = pgTable(
  'questions',
  {
    id: uuid().primaryKey().defaultRandom(),
    paperId: uuid()
      .notNull()
      .references(() => papers.id, { onDelete: 'cascade' }),
    legacyId: text().unique(), // old "<paper>-qNN" id, for importing device progress
    position: integer().notNull(),
    type: text().notNull().default('multiple-choice'),
    prompt: text(),
    explanation: text(),
    answerKey: text(), // a-d
    status: questionStatus().notNull().default('draft'),
    deletedAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  (t) => [index().on(t.paperId, t.position)],
)

export const questionOptions = pgTable(
  'question_options',
  {
    id: uuid().primaryKey().defaultRandom(),
    questionId: uuid()
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    key: text().notNull(), // a-d
    text: text(),
    position: integer().notNull(),
  },
  (t) => [uniqueIndex().on(t.questionId, t.key)],
)

export const media = pgTable(
  'media',
  {
    id: uuid().primaryKey().defaultRandom(),
    ownerId: text().references(() => users.id, { onDelete: 'set null' }),
    bucket: text().notNull(), // 'private' | 'public'
    storageKey: text().notNull(),
    mime: text().notNull(),
    bytes: integer().notNull(),
    width: integer(),
    height: integer(),
    sha256: text().notNull(),
    alt: text(),
    ...timestamps,
  },
  (t) => [uniqueIndex().on(t.bucket, t.storageKey), index().on(t.ownerId, t.sha256)],
)

export const questionMedia = pgTable(
  'question_media',
  {
    id: uuid().primaryKey().defaultRandom(),
    questionId: uuid()
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    optionKey: text(), // null = picture for the question itself
    mediaId: uuid()
      .notNull()
      .references(() => media.id, { onDelete: 'restrict' }),
    position: integer().notNull().default(0),
  },
  (t) => [index().on(t.questionId)],
)

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid().primaryKey().defaultRandom(),
    actorId: text().references(() => users.id, { onDelete: 'set null' }),
    action: text().notNull(), // e.g. scan.create, paper.publish, user.role.change
    entity: text().notNull(),
    entityId: text(),
    diff: jsonb().$type<Record<string, unknown>>(),
    ipHash: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.entity, t.entityId), index().on(t.actorId, t.createdAt)],
)

export type Paper = typeof papers.$inferSelect
export type Media = typeof media.$inferSelect
