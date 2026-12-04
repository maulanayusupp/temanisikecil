// Runtime helpers over questions. Type-only imports, so the browser bundle
// never pulls in zod.
import type { Question } from '../schemas/question'

/** The questions a child is actually given: fully resolved ones, in order. */
export function isPlayable(question: Question): boolean {
	return question.status === 'ok' && question.answer !== null
}
