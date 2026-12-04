import type { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from '../../src/app.module.js'
import { configureApp } from '../../src/bootstrap.js'
import { loadEnv } from '../../src/config/env.js'
import type { Database } from '../../src/db/client.js'
import { DB } from '../../src/db/db.module.js'
import { MailService } from '../../src/mail/mail.service.js'

export interface TestApp {
  app: INestApplication
  http: ReturnType<typeof request>
  db: Database
  mail: MailService
  close: () => Promise<void>
}

export async function createTestApp(): Promise<TestApp> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile()
  const app = moduleRef.createNestApplication({ bodyParser: false, logger: false })
  configureApp(app, loadEnv())
  await app.init()
  return {
    app,
    http: request(app.getHttpServer()),
    db: app.get<Database>(DB),
    mail: app.get(MailService),
    close: () => app.close(),
  }
}

export const ORIGIN = 'http://localhost:3000'

let counter = 0
export const uniqueEmail = (prefix = 'user') => `${prefix}-${Date.now()}-${counter++}@example.com`

/** Pulls the token out of the last verification / reset email sent to `email`. */
export function tokenFromMail(mail: MailService, email: string, kind: string): string {
  const msg = [...mail.outbox].reverse().find((m) => m.to === email.toLowerCase() && m.kind === kind)
  if (!msg) throw new Error(`no ${kind} mail for ${email}`)
  const url = msg.text.match(/https?:\/\/\S+/)?.[0]
  if (!url) throw new Error('no link in mail')
  const u = new URL(url)
  return u.searchParams.get('token') ?? u.pathname.split('/').pop()!
}

export function cookieHeader(res: request.Response): string {
  const raw = res.headers['set-cookie'] as unknown as string[] | undefined
  return (raw ?? []).map((c) => c.split(';')[0]).join('; ')
}

/** Signs up, verifies the email and signs in. Returns the session cookie. */
export async function signUpVerified(t: TestApp, email = uniqueEmail(), password = 'rahasia-123') {
  await t.http.post('/api/auth/sign-up/email').set('origin', ORIGIN).send({ name: 'Orang Tua', email, password }).expect(200)
  const token = tokenFromMail(t.mail, email, 'verify-email')
  await t.http.get(`/api/auth/verify-email?token=${token}`).set('origin', ORIGIN)
  const res = await t.http.post('/api/auth/sign-in/email').set('origin', ORIGIN).send({ email, password }).expect(200)
  return { email, password, cookie: cookieHeader(res) }
}
