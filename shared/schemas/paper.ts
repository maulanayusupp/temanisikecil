// =============================================================================
// Paper (question set) contract.
//
// A paper is any set of questions practised together. `origin` says where it
// came from: `osn` papers are read off a printed exam by scripts/soal and carry
// a season and a round; `manual` papers are written by hand in content/manual.
// `user` (authored in the studio) and `scan` (OCR of a hard copy) are reserved
// for the CRUD and scanning features, so the JSON and a future database share
// one shape. Fields those features need are optional until they exist.
// =============================================================================
import { z } from 'zod'
import { LevelSchema, QuestionSchema, RoundSchema, SubjectSchema } from './question'

export const PaperOriginSchema = z.enum(['osn', 'manual', 'user', 'scan'])
export const VisibilitySchema = z.enum(['public', 'private'])
export const PublishStatusSchema = z.enum(['draft', 'published'])

/** What the paper's masthead actually printed — quoted, never paraphrased. */
export const PrintedMastheadSchema = z.object({
	title: z.string().nullable(),
	level: z.string().nullable(),
	date: z.string().nullable(),
	raw: z.array(z.string()),
})

/** Ownership and lifecycle. All optional today; required once accounts exist. */
const lifecycle = {
	ownerId: z.string().optional(),
	visibility: VisibilitySchema.optional(),
	publishStatus: PublishStatusSchema.optional(),
	createdAt: z.string().optional(),
	updatedAt: z.string().optional(),
}

export const PaperSchema = z.object({
	id: z.string().min(1),
	origin: PaperOriginSchema,
	/** Names a hand-written paper. Null for OSN papers, which compose a title. */
	title: z.string().nullable(),
	/** Null when the paper belongs to no OSN season or round. */
	season: z.number().int().nullable(),
	round: RoundSchema.nullable(),
	subject: SubjectSchema,
	level: LevelSchema,
	printed: PrintedMastheadSchema,
	layoutSource: z.enum(['pdf', 'docx', 'manual']),
	answerSource: z.enum(['pdf', 'docx', 'manual']),
	verified: z.boolean(),
	questionCount: z.number().int().nonnegative(),
	playableCount: z.number().int().nonnegative(),
	warnings: z.array(z.string()),
	questions: z.array(QuestionSchema),
	...lifecycle,
})

/** The lightweight index the catalogue page boots from. */
export const CatalogEntrySchema = z.object({
	id: z.string().min(1),
	origin: PaperOriginSchema,
	title: z.string().nullable(),
	season: z.number().int().nullable(),
	round: RoundSchema.nullable(),
	subject: SubjectSchema,
	level: LevelSchema,
	printedDate: z.string().nullable(),
	questionCount: z.number().int().nonnegative(),
	playableCount: z.number().int().nonnegative(),
	verified: z.boolean(),
	warningCount: z.number().int().nonnegative(),
	...lifecycle,
})

export const CatalogSchema = z.object({
	generatedFrom: z.string(),
	paperCount: z.number().int().nonnegative(),
	questionCount: z.number().int().nonnegative(),
	playableCount: z.number().int().nonnegative(),
	papers: z.array(CatalogEntrySchema),
})

export type PaperOrigin = z.infer<typeof PaperOriginSchema>
export type PrintedMasthead = z.infer<typeof PrintedMastheadSchema>
export type Paper = z.infer<typeof PaperSchema>
export type CatalogEntry = z.infer<typeof CatalogEntrySchema>
export type Catalog = z.infer<typeof CatalogSchema>
