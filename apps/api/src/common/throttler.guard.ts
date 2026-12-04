import { Injectable } from '@nestjs/common'
import { ThrottlerGuard } from '@nestjs/throttler'

/**
 * Rate limit per signed-in user when there is a session, otherwise per IP.
 * Per-user keys stop one family behind a shared mobile IP (CGNAT, common in
 * Indonesia) from blocking each other.
 */
@Injectable()
export class UserThrottlerGuard extends ThrottlerGuard {
  protected override async getTracker(req: Record<string, any>): Promise<string> {
    const userId = req.session?.user?.id ?? req.user?.id
    return userId ? `user:${userId}` : `ip:${req.ip}`
  }
}
