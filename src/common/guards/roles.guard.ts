import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

// ── Permission levels ──────────────────────────────────────────
// Instead of hardcoding role names, we use permission LEVELS.
// This means any custom role added by a Super Admin works automatically.
//
// ADMIN_ROLES   — can manage everything (hardcoded system roles only)
// @Roles()      — no decorator = any authenticated user in the company
// @Roles('Super Administrator') — only Super Admin
// @Roles('Super Administrator', 'Manager') — admin-level only
//
// The key insight: if @Roles includes only admin-level roles,
// we block field roles. But if the request is a GET (read),
// we allow ANY authenticated user — they can read their own data.

const SYSTEM_ADMIN_ROLES = ['Super Administrator', 'Manager'];
const SYSTEM_SUPER_ONLY  = ['Super Administrator'];

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(), context.getClass(),
    ]);

    // No @Roles decorator — any authenticated user can access
    if (!requiredRoles?.length) return true;

    const request = context.switchToHttp().getRequest();
    const { user, method } = request;
    if (!user) throw new ForbiddenException('No user in request');

    // Super Administrator always passes
    if (user.role === 'Super Administrator') return true;

    // Check if ALL required roles are admin-level (Super Administrator / Manager)
    // This means it's a write/admin operation
    const isAdminOnlyRoute = requiredRoles.every(r =>
      SYSTEM_ADMIN_ROLES.includes(r)
    );

    const isSuperOnlyRoute = requiredRoles.every(r =>
      SYSTEM_SUPER_ONLY.includes(r)
    );

    // Super-only routes (delete, system config) — hard block for everyone else
    if (isSuperOnlyRoute) {
      throw new ForbiddenException('Only Super Administrator can perform this action');
    }

    // Admin-level routes — allow Manager, block others
    if (isAdminOnlyRoute) {
      // GET requests on admin routes — allow any authenticated user
      // (they can read their own data; service layer filters by employeeId)
      if (method === 'GET') return true;

      // Non-GET (POST, PUT, DELETE) — require Manager or Super Admin
      if (user.role === 'Manager') return true;

      throw new ForbiddenException('This action requires Manager or Super Administrator role');
    }

    // Mixed routes (some admin, some field roles listed) — allow if user matches any
    const hasRole = requiredRoles.some(r => user.role === r);
    if (hasRole) return true;

    // Fallback: allow GET for any authenticated user in the company
    if (method === 'GET') return true;

    throw new ForbiddenException(`Insufficient permissions for this action`);
  }
}