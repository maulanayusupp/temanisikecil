import { Controller, Get, HttpStatus, Res } from '@nestjs/common'
import { AllowAnonymous } from '@thallesp/nestjs-better-auth'
import { SkipThrottle } from '@nestjs/throttler'
import { sql } from 'drizzle-orm'
import type { Response } from 'express'
import type { Database } from '../db/client.js'
import { InjectDb } from '../db/db.module.js'

/** Liveness/readiness for the platform. No secrets, no versions. */
@Controller('health')
@AllowAnonymous()
@SkipThrottle()
export class HealthController {
  constructor(@InjectDb() private readonly db: Database) {}

  @Get()
  async check(@Res({ passthrough: true }) res: Response) {
    try {
      await this.db.execute(sql`select 1`)
      return { status: 'ok' }
    } catch {
      res.status(HttpStatus.SERVICE_UNAVAILABLE)
      return { status: 'degraded', db: 'down' }
    }
  }
}
