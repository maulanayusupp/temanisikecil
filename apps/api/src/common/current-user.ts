import type { UserSession } from '@thallesp/nestjs-better-auth'
import type { Role } from '../auth/roles.js'

/** The user shape our services need, taken from the Better Auth session. */
export interface CurrentUser {
  id: string
  email: string
  role: Role
  plan: string
}

export function toCurrentUser(session: UserSession): CurrentUser {
  const u = session.user as UserSession['user'] & { role?: string; plan?: string }
  const r = String(u.role ?? '')
  const role: Role = r === 'admin' || r === 'author' ? r : 'member'
  return { id: u.id, email: u.email, role, plan: u.plan ?? 'free' }
}
