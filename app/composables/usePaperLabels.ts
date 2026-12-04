// =============================================================================
// Turning a paper's structural ids into words (and colours/icons) a parent reads.
// The single place that maps level/subject/round slugs to i18n keys.
// =============================================================================
import { BeakerIcon, CalculatorIcon, LanguageIcon } from '@heroicons/vue/24/outline'
import type { CatalogEntry, Level, Paper, Round, Subject } from '#shared/schemas'

type Describable = Pick<CatalogEntry | Paper, 'subject' | 'level' | 'round' | 'season' | 'title'>

/** Subject colours reuse the landing's tint/ink pairs, so text on them passes 4.5:1. */
export const SUBJECT_STYLE: Record<Subject, { tint: string; ink: string; icon: Component }> = {
	matematika: { tint: '#E0F2FE', ink: '#0369A1', icon: CalculatorIcon },
	sains: { tint: '#DCFCE7', ink: '#15803D', icon: BeakerIcon },
	'bahasa-inggris': { tint: '#EDE9FE', ink: '#6D28D9', icon: LanguageIcon },
}

export const LEVEL_STYLE: Record<Level, { tint: string; ink: string }> = {
	paud: { tint: '#DCFCE7', ink: '#15803D' },
	'tk-a': { tint: '#FFE4E6', ink: '#BE123C' },
	'tk-b': { tint: '#EDE9FE', ink: '#6D28D9' },
}

export function usePaperLabels() {
	const { t } = useI18n()

	const levelLabel = (level: Level) => t(`level.${level}`)
	const subjectLabel = (subject: Subject) => t(`subject.${subject}`)
	const roundLabel = (round: Round) => t(`round.${round}`)

	/**
	 * The full description used as a page title and card subtitle. A paper with
	 * its own title (hand-written) is shown as the author wrote it.
	 */
	const fullTitle = (paper: Describable) =>
		paper.title ??
		t('paper.fullTitle', {
			subject: subjectLabel(paper.subject),
			level: levelLabel(paper.level),
			round: roundLabel(paper.round as Round),
			season: paper.season ?? '',
		})

	return { levelLabel, subjectLabel, roundLabel, fullTitle }
}
