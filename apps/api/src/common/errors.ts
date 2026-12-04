import { HttpException, HttpStatus } from '@nestjs/common'

/** Error codes the web app can switch on (docs/backend/08-api.md). */
export type ErrorCode =
  | 'VALIDATION_FAILED'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'SCAN_NOT_FOUND'
  | 'CONFLICT'
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_FILE'
  | 'TOO_MANY_FILES'
  | 'TOO_MANY_PAGES'
  | 'QUOTA_EXCEEDED'
  | 'INVALID_STATE'
  | 'RATE_LIMITED'
  | 'INTERNAL'

export class ApiError extends HttpException {
  constructor(
    status: HttpStatus,
    readonly code: ErrorCode,
    message: string,
    readonly details?: unknown,
  ) {
    super({ error: { code, message, details } }, status)
  }
}

export const notFound = (code: ErrorCode = 'NOT_FOUND', message = 'Not found') => new ApiError(HttpStatus.NOT_FOUND, code, message)
