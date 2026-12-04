import { Body, Controller, Get, Headers, HttpCode, Param, Post, UploadedFiles, UseInterceptors } from '@nestjs/common'
import { FilesInterceptor } from '@nestjs/platform-express'
import { Throttle } from '@nestjs/throttler'
import { Session, type UserSession } from '@thallesp/nestjs-better-auth'
import { memoryStorage } from 'multer'
import { toCurrentUser } from '../common/current-user.js'
import { ZodPipe } from '../common/zod.pipe.js'
import { loadEnv } from '../config/env.js'
import { type CreateScanInput, CreateScanSchema, IdempotencyKeySchema, ScanIdSchema } from './scans.dto.js'
import { ScansService, type UploadedScanFile } from './scans.service.js'

// multer limits are fixed at decoration time, so read them from env here.
const limits = (() => {
  const env = loadEnv()
  // One extra file is let through so the service can answer with TOO_MANY_FILES.
  return { fileSize: env.SCAN_MAX_FILE_MB * 1024 * 1024, files: env.SCAN_MAX_FILES + 1, fields: 10, parts: env.SCAN_MAX_FILES + 11 }
})()

/**
 * Upload photos or a PDF of printed questions and get a draft paper back.
 * All routes need a signed-in user (global Better Auth guard).
 */
@Controller('studio/scans')
export class ScansController {
  constructor(private readonly scans: ScansService) {}

  @Post()
  @HttpCode(202)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseInterceptors(FilesInterceptor('files', limits.files, { storage: memoryStorage(), limits }))
  create(
    @Session() session: UserSession,
    @UploadedFiles() files: UploadedScanFile[] | undefined,
    @Body(new ZodPipe(CreateScanSchema)) body: CreateScanInput,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    const key = new ZodPipe(IdempotencyKeySchema).transform(idempotencyKey)
    return this.scans.create(toCurrentUser(session), files ?? [], body, key)
  }

  @Get()
  list(@Session() session: UserSession) {
    return this.scans.list(toCurrentUser(session))
  }

  @Get(':id')
  get(@Session() session: UserSession, @Param('id', new ZodPipe(ScanIdSchema)) id: string) {
    return this.scans.get(toCurrentUser(session), id)
  }

  @Post(':id/retry')
  retry(@Session() session: UserSession, @Param('id', new ZodPipe(ScanIdSchema)) id: string) {
    return this.scans.retry(toCurrentUser(session), id)
  }

  @Post(':id/discard')
  discard(@Session() session: UserSession, @Param('id', new ZodPipe(ScanIdSchema)) id: string) {
    return this.scans.discard(toCurrentUser(session), id)
  }
}
