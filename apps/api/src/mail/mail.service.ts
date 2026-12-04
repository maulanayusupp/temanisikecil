import { Inject, Injectable, Logger } from '@nestjs/common'
import { ENV, type Env } from '../config/env.js'

export interface MailMessage {
  to: string
  subject: string
  text: string
  html?: string
  /** Tag for logs/tests, e.g. 'verify-email', 'reset-password'. */
  kind: string
}

/**
 * Sends transactional email. Driver 'log' prints the message (and keeps the
 * last ones in memory for tests); 'resend' calls the Resend HTTP API.
 * Sending never throws into the auth flow: a failed send is logged, and the
 * user can ask for a new link (Better Auth endpoints are rate limited).
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name)
  /** Only filled by the log driver. */
  readonly outbox: MailMessage[] = []

  constructor(@Inject(ENV) private readonly env: Env) {}

  async send(message: MailMessage): Promise<void> {
    if (this.env.MAIL_DRIVER === 'log') {
      this.outbox.push(message)
      if (this.outbox.length > 50) this.outbox.shift()
      if (this.env.NODE_ENV !== 'test') this.logger.log(`[mail:${message.kind}] to=${message.to} ${message.subject}\n${message.text}`)
      return
    }
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: this.env.MAIL_FROM, to: [message.to], subject: message.subject, text: message.text, html: message.html }),
        signal: AbortSignal.timeout(10_000),
      })
      if (!res.ok) this.logger.error(`mail send failed (${res.status}) kind=${message.kind}`)
    } catch (err) {
      this.logger.error(`mail send error kind=${message.kind}: ${(err as Error).message}`)
    }
  }
}
