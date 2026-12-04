// GET /api/papers — the catalogue. Papers with nothing playable are left out.
import { paperRepository } from '../../repositories'

export default defineEventHandler(async () => {
	const catalog = await paperRepository.catalog()
	return { ...catalog, papers: catalog.papers.filter((paper) => paper.playableCount > 0) }
})
