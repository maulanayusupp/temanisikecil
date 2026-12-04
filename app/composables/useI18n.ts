// =============================================================================
// Interface text for the practice area, in Indonesian (default) and English.
//
// Deliberately tiny instead of @nuxtjs/i18n: that module put ~30 KB (gzip) of
// vue-i18n into the entry bundle of every page, including the landing page,
// which is never translated. This file is only imported by practice pages, so
// the messages and this code load only there.
//
// One URL per page: the language only changes the text. The visitor's choice
// lives in the `tsk_locale` cookie, so the server renders the same language
// the browser will hydrate. No browser-language guessing: many Indonesian
// parents run their phones in English.
//
// Messages: i18n/locales/{id,en}.json, same keys and placeholders in both
// (`npm run i18n:check`). Placeholders are `{name}`. Arrays of sections are
// read whole with tm().
// =============================================================================
import en from '~~/i18n/locales/en.json'
import id from '~~/i18n/locales/id.json'
import { LOCALE_COOKIE } from '#shared/constants/site'

export type Locale = 'id' | 'en'
type Params = Record<string, string | number | undefined>

const MESSAGES: Record<Locale, unknown> = { id, en }

function lookup(tree: unknown, key: string): unknown {
	let node = tree
	for (const part of key.split('.')) {
		if (node === null || typeof node !== 'object') return undefined
		node = (node as Record<string, unknown>)[part]
	}
	return node
}

function interpolate(text: string, params?: Params): string {
	if (!params) return text
	return text.replace(/\{(\w+)\}/g, (match, name: string) => (params[name] !== undefined ? String(params[name]) : match))
}

export function useI18n() {
	const cookie = useCookie<string | null>(LOCALE_COOKIE, { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
	const locale = useState<Locale>('tsk-locale', () => (cookie.value === 'en' ? 'en' : 'id'))

	/** Translate a key. Falls back to Indonesian, then to the key itself (visible, so it gets noticed). */
	function t(key: string, params?: Params): string {
		const value = lookup(MESSAGES[locale.value], key) ?? lookup(MESSAGES.id, key)
		return typeof value === 'string' ? interpolate(value, params) : key
	}

	/** The raw message tree under a key (arrays of sections, for example). */
	function tm<T = unknown>(key: string): T {
		return (lookup(MESSAGES[locale.value], key) ?? lookup(MESSAGES.id, key)) as T
	}

	function setLocale(code: Locale) {
		cookie.value = code
		locale.value = code
	}

	return { t, tm, locale, setLocale }
}
