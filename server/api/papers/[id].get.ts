// GET /api/papers/:id — one paper with ONLY its playable questions.
// Held-back (`needs-review`) and draft questions never leave the server.
import { isPlayable } from '#shared/utils/question'
import { paperRepository } from '../../repositories'

export default defineEventHandler(async (event) => {
	const id = getRouterParam(event, 'id') ?? ''
	const paper = await paperRepository.get(id)
	if (!paper || paper.playableCount === 0) {
		throw createError({ statusCode: 404, statusMessage: 'Paper not found' })
	}
	return { ...paper, questions: paper.questions.filter(isPlayable) }
})
