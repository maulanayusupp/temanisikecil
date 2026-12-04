import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common'
import type { Response } from 'express'
import { ApiError, type ErrorCode } from './errors.js'

const CODE_BY_STATUS: Partial<Record<number, ErrorCode>> = {
  400: 'VALIDATION_FAILED',
  401: 'UNAUTHENTICATED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  413: 'FILE_TOO_LARGE',
  415: 'UNSUPPORTED_FILE',
  429: 'RATE_LIMITED',
}

/**
 * Every error leaves the API as { error: { code, message, details? } }.
 * Unknown errors become 500 INTERNAL without leaking stack traces or SQL.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions')

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>()
    if (res.headersSent) return

    if (exception instanceof ApiError) {
      res.status(exception.getStatus()).json(exception.getResponse())
      return
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus()
      const body = exception.getResponse()
      const message = typeof body === 'string' ? body : ((body as { message?: unknown }).message ?? exception.message)
      res.status(status).json({
        error: { code: CODE_BY_STATUS[status] ?? (status >= 500 ? 'INTERNAL' : 'VALIDATION_FAILED'), message: Array.isArray(message) ? message.join('; ') : String(message) },
      })
      return
    }
    // multer limits (file size / count) surface as MulterError
    const name = (exception as { name?: string; code?: string })?.name
    const code = (exception as { code?: string })?.code
    if (name === 'MulterError') {
      const status = code === 'LIMIT_FILE_SIZE' ? HttpStatus.PAYLOAD_TOO_LARGE : HttpStatus.BAD_REQUEST
      const apiCode: ErrorCode = code === 'LIMIT_FILE_SIZE' ? 'FILE_TOO_LARGE' : code === 'LIMIT_FILE_COUNT' ? 'TOO_MANY_FILES' : 'VALIDATION_FAILED'
      res.status(status).json({ error: { code: apiCode, message: (exception as Error).message } })
      return
    }
    this.logger.error(exception instanceof Error ? exception.stack : String(exception))
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: { code: 'INTERNAL', message: 'Something went wrong' } })
  }
}
