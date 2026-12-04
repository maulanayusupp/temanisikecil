import { createAccessControl } from 'better-auth/plugins/access'
import { adminAc, defaultStatements, userAc } from 'better-auth/plugins/admin/access'

/**
 * System roles (docs/backend/04-auth-and-roles.md).
 *  - member: every new account (parents). Private/unlisted material, scans with a quota.
 *  - author: approved teachers/contributors. Can submit material for public listing.
 *  - admin: owner/team. Moderation, users, system papers.
 * Ownership checks (is this MY paper/child?) live in services, not here.
 */
export const ROLES = ['member', 'author', 'admin'] as const
export type Role = (typeof ROLES)[number]

export const statement = {
  ...defaultStatements, // user/session management used by the admin plugin endpoints
  paper: ['create', 'submit-public', 'moderate', 'edit-system'],
  scan: ['create'],
} as const

export const ac = createAccessControl(statement)

export const roles = {
  member: ac.newRole({ ...userAc.statements, paper: ['create'], scan: ['create'] }),
  author: ac.newRole({ ...userAc.statements, paper: ['create', 'submit-public'], scan: ['create'] }),
  admin: ac.newRole({ ...adminAc.statements, paper: ['create', 'submit-public', 'moderate', 'edit-system'], scan: ['create'] }),
}

/** Monthly scan page quota per role (docs/backend/04). Infinity = no limit. */
export const SCAN_PAGE_QUOTA: Record<Role, number> = { member: 20, author: 200, admin: Number.POSITIVE_INFINITY }

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value)
}
