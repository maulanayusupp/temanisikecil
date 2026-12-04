// =============================================================================
// PaperRepository backed by the JSON files in content/.
//
// The files are bundled as Nitro server assets (nuxt.config → nitro.serverAssets),
// which works identically in dev and production. Not public/: the bank must not
// be fetchable as raw files, and a missing file should be an error, not a zero.
// =============================================================================
import { CatalogSchema, PaperSchema, type Catalog, type Paper } from '#shared/schemas'
import type { PaperRepository } from '../types'

const storage = () => useStorage('assets:content')

let cachedCatalog: Catalog | null = null
const cachedPapers = new Map<string, Paper>()

export const jsonPaperRepository: PaperRepository = {
	async catalog() {
		if (cachedCatalog) return cachedCatalog
		const raw = await storage().getItem('generated/catalog.json')
		if (!raw) throw createError({ statusCode: 500, statusMessage: 'Question bank catalogue is missing' })
		cachedCatalog = CatalogSchema.parse(raw)
		return cachedCatalog
	},

	async get(id) {
		// Ids are slugs; anything else cannot name a file and must not reach the storage key.
		if (!/^[a-z0-9-]+$/.test(id)) return null
		const hit = cachedPapers.get(id)
		if (hit) return hit
		const raw = await storage().getItem(`generated/papers/${id}.json`)
		if (!raw) return null
		const paper = PaperSchema.parse(raw)
		cachedPapers.set(id, paper)
		return paper
	},
}
