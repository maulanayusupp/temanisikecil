import type { INestApplication } from '@nestjs/common'
import type { NestExpressApplication } from '@nestjs/platform-express'
import helmet from 'helmet'
import type { Env } from './config/env.js'

/** HTTP settings shared by main.ts and the e2e tests. */
export function configureApp(app: INestApplication, env: Env) {
  const express = app as NestExpressApplication
  // Client IP for rate limits comes from X-Forwarded-For set by our proxies only.
  express.set('trust proxy', env.TRUST_PROXY_HOPS)
  express.disable('x-powered-by')
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'same-site' } }))
  // Same paths as the web proxy: browser -> web /api/** -> here /api/**.
  app.setGlobalPrefix('api')
  app.enableShutdownHooks()
  return app
}
