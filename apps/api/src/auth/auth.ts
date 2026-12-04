import { betterAuth, type BetterAuthOptions } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { APIError } from 'better-auth/api'
import { admin } from 'better-auth/plugins'
import { csv, type Env } from '../config/env.js'
import type { Database } from '../db/client.js'
import * as schema from '../db/schema/index.js'
import type { MailService } from '../mail/mail.service.js'
import { deleteAccountText, resetPasswordText, verifyEmailText } from '../mail/templates.js'
import { ac, roles } from './roles.js'

const DAY = 60 * 60 * 24

/**
 * Builds the Better Auth instance. Every choice here is explained, with the
 * edge case it covers, in docs/backend/04-auth-and-roles.md ("Edge cases").
 */
export function createAuth(deps: { env: Env; db: Database; mail: MailService }) {
  const { env, db, mail } = deps
  const adminEmails = new Set(csv(env.ADMIN_EMAILS).map((e) => e.toLowerCase()))
  const isProd = env.NODE_ENV === 'production'

  const options = {
    appName: 'Temanisikecil',
    secret: env.BETTER_AUTH_SECRET,
    // Auth runs behind the web app's /api proxy, so links in emails and the
    // Google callback use the web origin, not the API's internal address.
    baseURL: env.APP_URL,
    basePath: '/api/auth',
    trustedOrigins: [env.APP_URL, ...csv(env.TRUSTED_ORIGINS)],

    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
        rateLimit: schema.rateLimits,
      },
    }),

    emailAndPassword: {
      enabled: true,
      // No session until the email is confirmed: stops sign-ups with someone
      // else's address and keeps the "verified email" claim meaningful for linking.
      requireEmailVerification: true,
      minPasswordLength: 8,
      maxPasswordLength: 128, // bounds hashing cost (long-password DoS)
      autoSignIn: false,
      resetPasswordTokenExpiresIn: 60 * 60, // 1 hour, single use
      revokeSessionsOnPasswordReset: true, // a reset kicks out whoever had the old password
      sendResetPassword: async ({ user, url }) => {
        await mail.send({ to: user.email, kind: 'reset-password', ...resetPasswordText(user.name, url) })
      },
      // Someone signs up with an address that already has an account: answer
      // the same way as a new sign-up (no account enumeration) and tell the owner.
      onExistingUserSignUp: async ({ user }) => {
        await mail.send({
          to: user.email,
          kind: 'existing-sign-up',
          subject: 'Ada yang mencoba mendaftar dengan email kamu',
          text: 'Email ini sudah punya akun Temanisikecil. Kalau itu kamu, masuk saja atau pakai "Lupa kata sandi". Kalau bukan, abaikan email ini.',
        })
      },
    },

    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true, // signing in while unverified re-sends the link (rate limited)
      autoSignInAfterVerification: true,
      expiresIn: DAY,
      sendVerificationEmail: async ({ user, url }) => {
        await mail.send({ to: user.email, kind: 'verify-email', ...verifyEmailText(user.name, url) })
      },
    },

    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
              prompt: 'select_account', // shared family phones: always let them pick the account
            },
          }
        : {},

    account: {
      accountLinking: {
        enabled: true,
        // Google proves email ownership, so a Google sign-in may join an existing
        // email+password account with the same address, but only when that local
        // account is already verified (Better Auth's requireLocalEmailVerified gate,
        // which blocks the pre-registration takeover).
        trustedProviders: ['google'],
        allowDifferentEmails: false,
      },
    },

    user: {
      additionalFields: {
        plan: { type: 'string', input: false, defaultValue: 'free' },
        locale: { type: 'string', input: true, defaultValue: 'id', required: false },
      },
      changeEmail: { enabled: false }, // enable later with verification of the new address
      deleteUser: {
        enabled: true,
        // Deleting wipes children's practice data, so confirm by email first.
        sendDeleteAccountVerification: async ({ user, url }) => {
          await mail.send({ to: user.email, kind: 'delete-account', ...deleteAccountText(user.name, url) })
        },
      },
    },

    session: {
      expiresIn: 30 * DAY,
      updateAge: DAY, // sliding expiry, written at most once a day
      freshAge: DAY, // sensitive actions (delete account) need a sign-in from the last day
      cookieCache: { enabled: true, maxAge: 5 * 60 }, // fewer DB reads; bans/revokes apply within 5 min
    },

    rateLimit: {
      enabled: env.NODE_ENV !== 'test' || process.env.AUTH_RATE_LIMIT_IN_TESTS === '1',
      storage: 'database', // shared across API instances
      window: 60,
      max: 100,
      customRules: {
        '/sign-in/email': { window: 60, max: 5 },
        '/sign-up/email': { window: 60, max: 3 },
        '/request-password-reset': { window: 60 * 5, max: 3 },
        '/send-verification-email': { window: 60 * 5, max: 3 },
      },
    },

    advanced: {
      cookiePrefix: 'tsk',
      useSecureCookies: isProd,
      // Better Auth turns the Origin/CSRF check off when NODE_ENV=test; keep it on
      // everywhere so tests prove it works.
      disableOriginCheck: false,
      ipAddress: {
        // The web proxy and the platform edge append to X-Forwarded-For.
        ipAddressHeaders: ['x-forwarded-for'],
      },
      database: { generateId: () => crypto.randomUUID() },
    },

    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const email = String(user.email).toLowerCase()
            // Bootstrap admins from env; everyone else starts as member.
            // Role is never taken from the request (admin plugin input: false).
            const role = adminEmails.has(email) ? 'admin' : 'member'
            const locale = user.locale === 'en' ? 'en' : 'id'
            return { data: { ...user, role, locale } }
          },
        },
        update: {
          before: async (data) => {
            if ('locale' in data && data.locale !== 'id' && data.locale !== 'en') {
              throw new APIError('BAD_REQUEST', { message: 'locale must be id or en' })
            }
            return { data }
          },
        },
      },
    },

    plugins: [
      admin({
        ac,
        roles,
        defaultRole: 'member',
        adminRoles: ['admin'],
        impersonationSessionDuration: 60 * 30,
        bannedUserMessage: 'Akun ini diblokir. Hubungi kami kalau menurutmu ini keliru.',
      }),
    ],

    telemetry: { enabled: false },
  } satisfies BetterAuthOptions

  return betterAuth(options)
}

export type Auth = ReturnType<typeof createAuth>
export const AUTH = Symbol('AUTH')
