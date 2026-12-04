import { describe, expect, it } from 'vitest'
import { loadEnv } from './env.js'

const base = { DATABASE_URL: 'postgres://x', BETTER_AUTH_SECRET: 'x'.repeat(32) }

describe('loadEnv', () => {
  it('fills safe defaults for development', () => {
    const env = loadEnv({ ...base })
    expect(env).toMatchObject({ NODE_ENV: 'development', STORAGE_DRIVER: 'local', OCR_PROVIDER: 'fake', OCR_MODEL: 'claude-opus-5-5' })
  })
  it('refuses a short auth secret', () => {
    expect(() => loadEnv({ ...base, BETTER_AUTH_SECRET: 'short' })).toThrow(/BETTER_AUTH_SECRET/)
  })
  it('refuses dev-only drivers and http in production', () => {
    expect(() => loadEnv({ ...base, NODE_ENV: 'production', APP_URL: 'http://x.com' })).toThrow(/MAIL_DRIVER[\s\S]*OCR_PROVIDER[\s\S]*APP_URL/)
  })
  it('requires credentials for the drivers that need them', () => {
    expect(() => loadEnv({ ...base, OCR_PROVIDER: 'claude' })).toThrow(/ANTHROPIC_API_KEY/)
    expect(() => loadEnv({ ...base, STORAGE_DRIVER: 's3' })).toThrow(/S3_ENDPOINT/)
    expect(() => loadEnv({ ...base, GOOGLE_CLIENT_ID: 'id' })).toThrow(/GOOGLE_CLIENT_ID/)
  })
})
