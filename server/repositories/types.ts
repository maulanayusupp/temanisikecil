// =============================================================================
// Data access contract.
//
// The API talks to these interfaces only. Today the implementation reads the
// JSON in content/; later a database implementation slots in behind the same
// interface (see index.ts) and no page or API route has to change.
// =============================================================================
import type { Catalog, Paper } from '#shared/schemas'

export interface PaperRepository {
	/** The index of every published paper. */
	catalog(): Promise<Catalog>
	/** One paper in full, or null when the id is unknown. */
	get(id: string): Promise<Paper | null>
	// Later, for the studio (CRUD): create, update, remove, listByOwner.
}
