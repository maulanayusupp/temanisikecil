import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from './schema/index.js'

export type Database = NodePgDatabase<typeof schema> & { $client: pg.Pool }

export function createDatabase(url: string, max = 10): Database {
  const pool = new pg.Pool({
    connectionString: url,
    max,
    // Supabase pooler (transaction mode) closes idle connections; keep ours short-lived too.
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  })
  return drizzle(pool, { schema, casing: 'snake_case' }) as Database
}
