import { BullModule } from '@nestjs/bullmq'
import { Module } from '@nestjs/common'
import { APP_FILTER, APP_GUARD } from '@nestjs/core'
import { ThrottlerModule } from '@nestjs/throttler'
import { LoggerModule } from 'nestjs-pino'
import { AuthModule } from './auth/auth.module.js'
import { AllExceptionsFilter } from './common/http-exception.filter.js'
import { UserThrottlerGuard } from './common/throttler.guard.js'
import { ConfigModule } from './config/config.module.js'
import { ENV, type Env, loadEnv } from './config/env.js'
import { DbModule } from './db/db.module.js'
import { HealthController } from './health/health.controller.js'
import { MailModule } from './mail/mail.module.js'
import { MeController } from './me/me.controller.js'
import { ScansModule } from './scans/scans.module.js'
import { StorageModule } from './storage/storage.module.js'

/** Modules shared by the HTTP app and the worker. */
export const coreImports = [
  ConfigModule,
  LoggerModule.forRootAsync({
    useFactory: () => {
      const env = loadEnv()
      return {
        pinoHttp: {
          level: env.LOG_LEVEL,
          transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
          // Never log cookies, auth headers or uploaded bodies.
          redact: ['req.headers.cookie', 'req.headers.authorization', 'res.headers["set-cookie"]'],
          autoLogging: { ignore: (req) => req.url === '/api/health' },
        },
      }
    },
  }),
  DbModule,
  MailModule,
  StorageModule,
  BullModule.forRootAsync({
    inject: [ENV],
    useFactory: (env: Env) => ({
      connection: { url: env.REDIS_URL, maxRetriesPerRequest: null },
      prefix: 'tsk',
    }),
  }),
]

@Module({
  imports: [
    ...coreImports,
    AuthModule,
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: 60_000, limit: 120 }],
      // Off in tests unless a test turns it on; Better Auth has its own limits.
      skipIf: () => process.env.NODE_ENV === 'test' && process.env.THROTTLE_IN_TESTS !== '1',
    }),
    ScansModule,
  ],
  controllers: [HealthController, MeController],
  providers: [
    { provide: APP_GUARD, useClass: UserThrottlerGuard },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
