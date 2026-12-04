// =============================================================================
// Practice structure: the axes a paper is filed under and the rules of a
// session. Ids only — every label comes from i18n.
// =============================================================================
import type { Level, Round, Subject } from '../schemas/question'

/** Ordered youngest to oldest — the order they appear in every picker. */
export const LEVELS: Level[] = ['paud', 'tk-a', 'tk-b']
export const SUBJECTS: Subject[] = ['matematika', 'sains', 'bahasa-inggris']
export const ROUNDS: Round[] = ['penyisihan', 'final']

/** Where the OSN content came from, stated plainly on /kepatuhan. */
export const OSN_SOURCE = {
	organiser: 'Olimpiade Siswa Nasional (OSN)',
} as const

/**
 * Score bands pick the mascot's reaction and the closing message.
 * Encouragement, not assessment — never present a band as a grade.
 */
export const SCORE_BANDS = [
	{ id: 'great', min: 80 },
	{ id: 'good', min: 55 },
	{ id: 'keep-going', min: 0 },
] as const

export type ScoreBand = (typeof SCORE_BANDS)[number]['id']

/** localStorage keys. Bump the suffix to invalidate old shapes. */
export const PROGRESS_STORAGE_KEY = 'tsk-practice-progress-v1'
export const RESUME_STORAGE_KEY = 'tsk-practice-resume-v1'
export const SOUND_STORAGE_KEY = 'tsk-practice-sound-v1'

/** Most recent finished sessions kept on the device. */
export const PROGRESS_LIMIT = 60
/** Unfinished papers remembered at once; the oldest falls off. */
export const RESUME_LIMIT = 6
