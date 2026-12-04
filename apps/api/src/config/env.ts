import { z } from 'zod'

/**
 * Every environment variable the API reads, validated once at boot.
 * A missing or malformed value stops the process with a clear message
 * instead of failing later inside a request.
 */
const bool = z
  .enum(['true', 'false', '1', '0'])
  .transform((v) => v === 'true' || v === '1')

export const EnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3001),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),

    /** Public origin of the web app (the browser only ever talks to this origin). */
    APP_URL: z.url().default('http://localhost:3000'),
    /** Extra origins allowed to call auth endpoints (comma separated), e.g. a preview URL. */
    TRUSTED_ORIGINS: z.string().default(''),
    /** Number of reverse proxies in front of the API (web proxy + platform edge). Used for client IP. */
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(1),

    DATABASE_URL: z.string().min(1),
    DATABASE_POOL_MAX: z.coerce.number().int().positive().default(10),
    REDIS_URL: z.string().default('redis://localhost:6379'),

    BETTER_AUTH_SECRET: z.string().min(32, 'BETTER_AUTH_SECRET must be at least 32 characters'),
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    /** Comma separated emails that become admin the first time they sign up (bootstrap only). */
    ADMIN_EMAILS: z.string().default(''),

    MAIL_DRIVER: z.enum(['log', 'resend']).default('log'),
    MAIL_FROM: z.string().default('Temanisikecil <no-reply@temanisikecil.com>'),
    RESEND_API_KEY: z.string().optional(),

    STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
    STORAGE_LOCAL_DIR: z.string().default('./storage'),
    S3_ENDPOINT: z.string().optional(),
    S3_REGION: z.string().default('ap-southeast-1'),
    S3_ACCESS_KEY_ID: z.string().optional(),
    S3_SECRET_ACCESS_KEY: z.string().optional(),
    S3_BUCKET_PRIVATE: z.string().default('media-private'),
    S3_BUCKET_PUBLIC: z.string().default('media-public'),
    S3_FORCE_PATH_STYLE: bool.default(true),

    OCR_PROVIDER: z.enum(['claude', 'fake']).default('fake'),
    ANTHROPIC_API_KEY: z.string().optional(),
    /** Model used for extraction. Change only after measuring on the test set (docs/backend/06). */
    OCR_MODEL: z.string().default('claude-opus-5-5'),

    SCAN_MAX_FILE_MB: z.coerce.number().positive().default(15),
    SCAN_MAX_FILES: z.coerce.number().int().positive().default(20),
    SCAN_MAX_PAGES: z.coerce.number().int().positive().default(20),
  })
  .superRefine((env, ctx) => {
    if (env.MAIL_DRIVER === 'resend' && !env.RESEND_API_KEY) {
      ctx.addIssue({ code: 'custom', path: ['RESEND_API_KEY'], message: 'required when MAIL_DRIVER=resend' })
    }
    if (env.STORAGE_DRIVER === 's3' && !(env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY && env.S3_ENDPOINT)) {
      ctx.addIssue({ code: 'custom', path: ['S3_ENDPOINT'], message: 'S3_ENDPOINT, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY are required when STORAGE_DRIVER=s3' })
    }
    if (env.OCR_PROVIDER === 'claude' && !env.ANTHROPIC_API_KEY) {
      ctx.addIssue({ code: 'custom', path: ['ANTHROPIC_API_KEY'], message: 'required when OCR_PROVIDER=claude' })
    }
    if (Boolean(env.GOOGLE_CLIENT_ID) !== Boolean(env.GOOGLE_CLIENT_SECRET)) {
      ctx.addIssue({ code: 'custom', path: ['GOOGLE_CLIENT_ID'], message: 'set both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, or neither' })
    }
    if (env.NODE_ENV === 'production') {
      if (env.MAIL_DRIVER === 'log') ctx.addIssue({ code: 'custom', path: ['MAIL_DRIVER'], message: 'log mailer is not allowed in production' })
      if (env.OCR_PROVIDER === 'fake') ctx.addIssue({ code: 'custom', path: ['OCR_PROVIDER'], message: 'fake OCR is not allowed in production' })
      if (!env.APP_URL.startsWith('https://')) ctx.addIssue({ code: 'custom', path: ['APP_URL'], message: 'must be https in production' })
    }
  })

export type Env = z.infer<typeof EnvSchema>

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(source)
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`)
    throw new Error(`Invalid environment:\n${lines.join('\n')}`)
  }
  return parsed.data
}

export const ENV = Symbol('ENV')

export function csv(value: string): string[] {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}
