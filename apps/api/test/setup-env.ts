// Loaded before every test file (vitest setupFiles). Values here win over .env.
import { tmpdir } from 'node:os'
import path from 'node:path'

Object.assign(process.env, {
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: process.env.TEST_DATABASE_URL ?? 'postgres://postgres@localhost:5432/tsk_test',
  REDIS_URL: process.env.TEST_REDIS_URL ?? 'redis://localhost:6379/15',
  BETTER_AUTH_SECRET: 'test-secret-test-secret-test-secret-123',
  ADMIN_EMAILS: 'owner@example.com',
  MAIL_DRIVER: 'log',
  STORAGE_DRIVER: 'local',
  STORAGE_LOCAL_DIR: path.join(tmpdir(), 'tsk-api-test-storage'),
  OCR_PROVIDER: 'fake',
  SCAN_MAX_FILE_MB: '1',
  SCAN_MAX_FILES: '5',
  SCAN_MAX_PAGES: '6',
  GOOGLE_CLIENT_ID: '',
  GOOGLE_CLIENT_SECRET: '',
})
delete process.env.GOOGLE_CLIENT_ID
delete process.env.GOOGLE_CLIENT_SECRET
