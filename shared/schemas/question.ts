// =============================================================================
// Question contract.
//
// One schema for everything that produces or reads a question: the OSN import
// pipeline, hand-written papers, the API, and later the authoring form and the
// OCR scanner. Types are inferred from the schema, never written twice.
// =============================================================================
import { z } from 'zod'

export const SubjectSchema = z.enum(['matematika', 'sains', 'bahasa-inggris'])
export const LevelSchema = z.enum(['paud', 'tk-a', 'tk-b'])
export const RoundSchema = z.enum(['penyisihan', 'final'])
export const OptionKeySchema = z.enum(['a', 'b', 'c', 'd'])

/**
 * `ok` is served. `needs-review` is never served: a half-read question is worse
 * for a five-year-old than a missing one. `draft` is for authored or scanned
 * questions that a person has not checked yet (future CRUD / OCR).
 */
export const QuestionStatusSchema = z.enum(['ok', 'needs-review', 'draft'])

/** Only multiple choice exists today. The engine switches on this, so new types plug in. */
export const QuestionTypeSchema = z.enum(['multiple-choice'])

export const QuestionOptionSchema = z.object({
	key: OptionKeySchema,
	/** Printed text of the option, or null when the option is a picture. */
	text: z.string().nullable(),
	/** Illustrations belonging to this option, in printed order. */
	images: z.array(z.string()),
})

export const QuestionSchema = z.object({
	/** Stable id, `<paper-id>-qNN`. Results and resume entries point at it. */
	id: z.string().min(1),
	/** Defaults to multiple choice so the generated JSON does not need rewriting. */
	type: QuestionTypeSchema.default('multiple-choice'),
	/** Its number on the printed paper (or position in an authored set). */
	n: z.number().int().positive(),
	prompt: z.string().nullable(),
	images: z.array(z.string()),
	options: z.array(QuestionOptionSchema),
	answer: OptionKeySchema.nullable(),
	status: QuestionStatusSchema,
})

export type Subject = z.infer<typeof SubjectSchema>
export type Level = z.infer<typeof LevelSchema>
export type Round = z.infer<typeof RoundSchema>
export type OptionKey = z.infer<typeof OptionKeySchema>
export type QuestionStatus = z.infer<typeof QuestionStatusSchema>
export type QuestionType = z.infer<typeof QuestionTypeSchema>
export type QuestionOption = z.infer<typeof QuestionOptionSchema>
export type Question = z.infer<typeof QuestionSchema>
