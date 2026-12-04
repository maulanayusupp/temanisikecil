// =============================================================================
// Practice results contract. Stored on the device today (localStorage); the
// same shapes are what a server-side report will read later.
// =============================================================================
import { z } from 'zod'
import { OptionKeySchema } from './question'

export const AttemptSchema = z.object({
	questionId: z.string(),
	/** The option settled on — the last one picked before the answer was shown. */
	chosen: OptionKeySchema,
	correct: z.boolean(),
})

/**
 * A paper left part-answered. Only settled answers are stored, so
 * `attempts.length` is both the score so far and the question to resume at.
 * `shuffled` and `seed` reproduce the exact order the questions were dealt in.
 */
export const ResumeStateSchema = z.object({
	paperId: z.string(),
	attempts: z.array(AttemptSchema),
	shuffled: z.boolean(),
	seed: z.number(),
	/** Questions the paper had when this was saved; a re-import may change it. */
	total: z.number(),
	savedAt: z.string(),
})

export const SessionResultSchema = z.object({
	paperId: z.string(),
	total: z.number(),
	correct: z.number(),
	/** Whole percent, 0–100. */
	score: z.number(),
	finishedAt: z.string(),
})

export type Attempt = z.infer<typeof AttemptSchema>
export type ResumeState = z.infer<typeof ResumeStateSchema>
export type SessionResult = z.infer<typeof SessionResultSchema>
