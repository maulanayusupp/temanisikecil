// =============================================================================
// The only way pages read practice content: through the API. Where the content
// is stored (JSON today, a database later) is the server's problem.
// =============================================================================
import type { Catalog, Paper } from '#shared/schemas'

export function useCatalog() {
	return useFetch<Catalog>('/api/papers', { key: 'practice-catalog' })
}

export function usePaper(id: MaybeRefOrGetter<string>) {
	return useFetch<Paper>(() => `/api/papers/${toValue(id)}`, {
		key: () => `practice-paper-${toValue(id)}`,
	})
}
