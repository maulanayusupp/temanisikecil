import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { createDatabase } from './client.js'

/**
 * Applies pending SQL migrations from src/db/migrations.
 * Run once per deploy (pre-deploy step), never from every instance at boot.
 * Use the direct (non-pooled) connection: DATABASE_URL_DIRECT if set.
 */
export async function runMigrations(url: string) {
  const db = createDatabase(url, 1)
  const here = path.dirname(fileURLToPath(import.meta.url))
  try {
    await migrate(db, { migrationsFolder: path.resolve(here, 'migrations') })
  } finally {
    await db.$client.end()
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
if (isMain) {
  const url = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL (or DATABASE_URL_DIRECT) is required')
  runMigrations(url)
    .then(() => console.log('migrations applied'))
    .catch((err) => {
      console.error(err)
      process.exit(1)
    })
}
