import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { accounts, sessions, users } from '../src/db/schema/index.js'
import { cookieHeader, createTestApp, ORIGIN, signUpVerified, type TestApp, tokenFromMail, uniqueEmail } from './helpers/app.js'

/** Edge cases listed in docs/backend/04-auth-and-roles.md ("Edge cases"). */
describe('auth (Better Auth on NestJS)', () => {
  let t: TestApp

  beforeAll(async () => {
    t = await createTestApp()
  })
  afterAll(async () => {
    await t.close()
  })

  it('sign-up does not start a session before the email is verified', async () => {
    const email = uniqueEmail()
    const res = await t.http.post('/api/auth/sign-up/email').set('origin', ORIGIN).send({ name: 'Ibu A', email, password: 'rahasia-123' }).expect(200)
    expect(cookieHeader(res)).not.toContain('session_token')
    expect(t.mail.outbox.some((m) => m.to === email && m.kind === 'verify-email')).toBe(true)

    const signIn = await t.http.post('/api/auth/sign-in/email').set('origin', ORIGIN).send({ email, password: 'rahasia-123' })
    expect(signIn.status).toBe(403)
    expect(signIn.body.code).toBe('EMAIL_NOT_VERIFIED')
  })

  it('verified users sign in with a secure session cookie and can read /api/me', async () => {
    const email = uniqueEmail()
    await t.http.post('/api/auth/sign-up/email').set('origin', ORIGIN).send({ name: 'Ibu B', email, password: 'rahasia-123' }).expect(200)
    await t.http.get(`/api/auth/verify-email?token=${tokenFromMail(t.mail, email, 'verify-email')}`)
    const res = await t.http.post('/api/auth/sign-in/email').set('origin', ORIGIN).send({ email, password: 'rahasia-123' }).expect(200)

    const setCookie = (res.headers['set-cookie'] as unknown as string[]).find((c) => c.startsWith('tsk.session_token='))
    expect(setCookie).toBeDefined()
    expect(setCookie).toMatch(/HttpOnly/i)
    expect(setCookie).toMatch(/SameSite=Lax/i)

    const me = await t.http.get('/api/me').set('cookie', cookieHeader(res)).expect(200)
    expect(me.body).toMatchObject({ email, role: 'member', plan: 'free', emailVerified: true, quota: { scanPagesPerMonth: 20, scanPagesUsed: 0 } })
    expect(me.body).not.toHaveProperty('password')
  })

  it('protects routes by default and uses the shared error shape', async () => {
    const res = await t.http.get('/api/me').expect(401)
    expect(res.body).toEqual({ error: { code: 'UNAUTHENTICATED', message: expect.any(String) } })
  })

  it('stores emails lowercased and does not reveal that an address is taken', async () => {
    const email = uniqueEmail('Dup')
    await t.http.post('/api/auth/sign-up/email').set('origin', ORIGIN).send({ name: 'Satu', email, password: 'rahasia-123' }).expect(200)
    const again = await t.http.post('/api/auth/sign-up/email').set('origin', ORIGIN).send({ name: 'Dua', email: email.toUpperCase(), password: 'lain-lagi-456' })
    expect(again.status).toBe(200) // same answer as a new sign-up
    const rows = await t.db.select().from(users).where(eq(users.email, email.toLowerCase()))
    expect(rows).toHaveLength(1)
    expect(rows[0]!.name).toBe('Satu')
    expect(t.mail.outbox.some((m) => m.to === email.toLowerCase() && m.kind === 'existing-sign-up')).toBe(true)
  })

  it('ignores a role or plan sent by the client at sign-up', async () => {
    const email = uniqueEmail()
    const res = await t.http
      .post('/api/auth/sign-up/email')
      .set('origin', ORIGIN)
      .send({ name: 'Peretas', email, password: 'rahasia-123', role: 'admin', plan: 'pro' })
    // Better Auth rejects fields marked input:false outright.
    expect([200, 400]).toContain(res.status)
    const [row] = await t.db.select().from(users).where(eq(users.email, email))
    if (row) {
      expect(row.role).toBe('member')
      expect(row.plan).toBe('free')
    }
  })

  it('bootstraps admins from ADMIN_EMAILS only', async () => {
    const admin = await signUpVerified(t, 'owner@example.com')
    const me = await t.http.get('/api/me').set('cookie', admin.cookie).expect(200)
    expect(me.body.role).toBe('admin')
    expect(me.body.quota.scanPagesPerMonth).toBeNull()
  })

  it('rejects short passwords and wrong passwords', async () => {
    const short = await t.http.post('/api/auth/sign-up/email').set('origin', ORIGIN).send({ name: 'X', email: uniqueEmail(), password: '123' })
    expect(short.status).toBe(400)

    const user = await signUpVerified(t)
    const wrong = await t.http.post('/api/auth/sign-in/email').set('origin', ORIGIN).send({ email: user.email, password: 'salah-sekali' })
    expect(wrong.status).toBe(401)
  })

  it('refuses auth requests from an untrusted origin (CSRF)', async () => {
    const user = await signUpVerified(t)
    const res = await t.http.post('/api/auth/sign-in/email').set('origin', 'https://evil.example').send({ email: user.email, password: user.password })
    expect(res.status).toBe(403)
  })

  it('password reset is single use and signs out every old session', async () => {
    const user = await signUpVerified(t)
    await t.http.get('/api/me').set('cookie', user.cookie).expect(200)

    await t.http.post('/api/auth/request-password-reset').set('origin', ORIGIN).send({ email: user.email, redirectTo: `${ORIGIN}/reset` }).expect(200)
    const token = tokenFromMail(t.mail, user.email, 'reset-password')
    await t.http.post('/api/auth/reset-password').set('origin', ORIGIN).send({ token, newPassword: 'baru-sekali-789' }).expect(200)

    // old session is gone (cookie cache may hold it up to 5 min in prod; tests read the DB)
    const userRow = await t.db.query.users.findFirst({ where: eq(users.email, user.email) })
    const left = await t.db.select().from(sessions).where(eq(sessions.userId, userRow!.id))
    expect(left).toHaveLength(0)

    const reuse = await t.http.post('/api/auth/reset-password').set('origin', ORIGIN).send({ token, newPassword: 'lagi-lagi-000' })
    expect(reuse.status).toBe(400)
    await t.http.post('/api/auth/sign-in/email').set('origin', ORIGIN).send({ email: user.email, password: 'baru-sekali-789' }).expect(200)
  })

  it('does not reveal whether an email exists when asking for a reset', async () => {
    const res = await t.http.post('/api/auth/request-password-reset').set('origin', ORIGIN).send({ email: uniqueEmail('nobody'), redirectTo: `${ORIGIN}/reset` })
    expect(res.status).toBe(200)
  })

  it('validates locale on profile update', async () => {
    const user = await signUpVerified(t)
    const bad = await t.http.post('/api/auth/update-user').set('origin', ORIGIN).set('cookie', user.cookie).send({ locale: 'fr' })
    expect(bad.status).toBe(400)
    await t.http.post('/api/auth/update-user').set('origin', ORIGIN).set('cookie', user.cookie).send({ locale: 'en' }).expect(200)
  })

  it('keeps the password hash out of reach and only on credential accounts', async () => {
    const user = await signUpVerified(t)
    const row = await t.db.query.users.findFirst({ where: eq(users.email, user.email) })
    const accs = await t.db.select().from(accounts).where(eq(accounts.userId, row!.id))
    expect(accs).toHaveLength(1)
    expect(accs[0]!.providerId).toBe('credential')
    expect(accs[0]!.password).not.toContain('baru') // hashed
    const session = await t.http.get('/api/auth/get-session').set('cookie', user.cookie).expect(200)
    expect(JSON.stringify(session.body)).not.toContain(accs[0]!.password!)
  })
})

describe('auth rate limits', () => {
  let t: TestApp

  beforeAll(async () => {
    process.env.AUTH_RATE_LIMIT_IN_TESTS = '1'
    t = await createTestApp()
  })
  afterAll(async () => {
    delete process.env.AUTH_RATE_LIMIT_IN_TESTS
    await t.close()
  })

  it('blocks repeated sign-in attempts from one IP', async () => {
    const email = uniqueEmail()
    const statuses: number[] = []
    for (let i = 0; i < 7; i++) {
      const res = await t.http
        .post('/api/auth/sign-in/email')
        .set('origin', ORIGIN)
        .set('x-forwarded-for', '203.0.113.7')
        .send({ email, password: 'salah-salah-1' })
      statuses.push(res.status)
    }
    expect(statuses.slice(0, 5).every((s) => s === 401)).toBe(true)
    expect(statuses.at(-1)).toBe(429)
  })
})
