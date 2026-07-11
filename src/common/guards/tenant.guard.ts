/**
 * Tenant Guard — ensures every request is scoped to the JWT user's company.
 * Injects companyId into req.companyId so controllers never need to trust
 * a body/param companyId from the client.
 */
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (!req.user?.companyId) throw new ForbiddenException('No company linked to this account');
    // Inject companyId so every handler can use req.companyId safely
    req.companyId = req.user.companyId;
    return true;
  }
}
