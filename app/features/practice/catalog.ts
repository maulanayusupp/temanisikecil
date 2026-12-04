// =============================================================================
// Pure helpers over the catalogue: filtering, sorting and counting.
// Data comes from the API (/api/papers); nothing here knows where it is stored.
// =============================================================================
import type { Catalog, CatalogEntry, Level, Round, Subject } from '#shared/schemas'

/** A parent-facing filter over the catalogue. */
export interface PaperFilter {
	level: Level | 'all'
	subject: Subject | 'all'
	season: number | 'all'
	round: Round | 'all'
}

export const EMPTY_FILTER: PaperFilter = { level: 'all', subject: 'all', season: 'all', round: 'all' }

/**
 * Papers matching a filter, in a stable, human-sensible order.
 *
 * Papers without a season or round (hand-written) drop out when either is
 * narrowed — asking for "Season 3, final" is asking for OSN papers. They sort
 * after the exam papers.
 */
export function filterPapers(papers: CatalogEntry[], filter: PaperFilter): CatalogEntry[] {
	return papers
		.filter((paper) => filter.level === 'all' || paper.level === filter.level)
		.filter((paper) => filter.subject === 'all' || paper.subject === filter.subject)
		.filter((paper) => filter.season === 'all' || paper.season === filter.season)
		.filter((paper) => filter.round === 'all' || paper.round === filter.round)
		.filter((paper) => paper.playableCount > 0)
		.sort(
			(a, b) =>
				Number(a.origin !== 'osn') - Number(b.origin !== 'osn') ||
				(a.season ?? 0) - (b.season ?? 0) ||
				(a.round ?? '').localeCompare(b.round ?? '') ||
				a.subject.localeCompare(b.subject) ||
				a.level.localeCompare(b.level) ||
				(a.title ?? '').localeCompare(b.title ?? ''),
		)
}

/** OSN seasons present in the bank, ascending. */
export function seasonsIn(papers: CatalogEntry[]): number[] {
	return [...new Set(papers.map((paper) => paper.season))]
		.filter((season): season is number => season !== null)
		.sort((a, b) => a - b)
}

/**
 * Totals shown on the practice and compliance pages. Counts, not claims:
 * `questions` is what a visitor can actually answer, not what was read out.
 */
export function bankTotals(catalog: Catalog) {
	const papers = catalog.papers
	return {
		papers: papers.length,
		questions: papers.reduce((sum, paper) => sum + paper.playableCount, 0),
		seasons: seasonsIn(papers).length,
		subjects: new Set(papers.map((paper) => paper.subject)).size,
	}
}

/** Playable questions per level / subject / round, for the pickers. */
export function countBy(papers: CatalogEntry[], key: 'level' | 'subject' | 'round'): Record<string, number> {
	const out: Record<string, number> = {}
	for (const paper of papers) {
		const value = paper[key]
		if (value === null) continue
		out[value] = (out[value] ?? 0) + paper.playableCount
	}
	return out
}
