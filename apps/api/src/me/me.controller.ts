import { Controller, Get } from '@nestjs/common'
import { Session, type UserSession } from '@thallesp/nestjs-better-auth'
import { SCAN_PAGE_QUOTA } from '../auth/roles.js'
import { toCurrentUser } from '../common/current-user.js'
import { ScansService } from '../scans/scans.service.js'

/** The signed-in user as the web app needs it (never the raw session row). */
@Controller('me')
export class MeController {
  constructor(private readonly scans: ScansService) {}

  @Get()
  async me(@Session() session: UserSession) {
    const user = toCurrentUser(session)
    const limit = SCAN_PAGE_QUOTA[user.role]
    return {
      id: user.id,
      name: session.user.name,
      email: user.email,
      emailVerified: session.user.emailVerified,
      image: session.user.image ?? null,
      role: user.role,
      plan: user.plan,
      locale: (session.user as { locale?: string }).locale ?? 'id',
      quota: {
        scanPagesPerMonth: Number.isFinite(limit) ? limit : null,
        scanPagesUsed: await this.scans.pagesUsedThisMonth(user.id),
      },
    }
  }
}
