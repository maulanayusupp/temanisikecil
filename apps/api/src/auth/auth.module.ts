import { Module } from '@nestjs/common'
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth'
import { ENV, type Env } from '../config/env.js'
import type { Database } from '../db/client.js'
import { DB } from '../db/db.module.js'
import { MailService } from '../mail/mail.service.js'
import { createAuth } from './auth.js'

/**
 * Mounts Better Auth at /api/auth/* and registers its global guard:
 * every route needs a session unless marked @AllowAnonymous() / @OptionalAuth().
 */
@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      inject: [ENV, DB, MailService],
      useFactory: (env: Env, db: Database, mail: MailService) => ({
        auth: createAuth({ env, db, mail }),
        bodyParser: { json: { limit: '1mb' }, urlencoded: { limit: '1mb', extended: false } },
      }),
    }),
  ],
})
export class AuthModule {}
