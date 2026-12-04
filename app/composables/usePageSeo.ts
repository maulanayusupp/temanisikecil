// =============================================================================
// Per-page SEO for the practice area: title, description, OG/Twitter and a
// canonical link. Reactive, so it follows the chosen language.
// =============================================================================
import { SITE_URL } from '~/utils/catalog'

export function usePageSeo(title: () => string, description: () => string, path: () => string) {
	const fullTitle = () => `${title()} – Temanisikecil`
	useSeoMeta({
		title: fullTitle,
		description,
		ogTitle: fullTitle,
		ogDescription: description,
		ogUrl: () => `${SITE_URL}${path()}`,
		twitterTitle: fullTitle,
		twitterDescription: description,
	})
	useHead({
		link: [{ rel: 'canonical', href: () => `${SITE_URL}${path()}`, key: 'canonical' }],
	})
}
