import { Redis } from 'ioredis'
import pg from 'pg'
import { runMigrations } from '../src/db/migrate.js'

/** Fresh schema + empty queue database once per test run. */
export default async function setup() {
  const url = process.env.TEST_DATABASE_URL ?? 'postgres://postgres@localhost:5432/tsk_test'
  const client = new pg.Client({ connectionString: url })
  await client.connect()
  await client.query('drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;')
  await client.end()
  await runMigrations(url)

  const redis = new Redis(process.env.TEST_REDIS_URL ?? 'redis://localhost:6379/15')
  await redis.flushdb()
  redis.disconnect()
}
