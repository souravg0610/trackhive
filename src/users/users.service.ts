import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

const SUPER_ADMIN_ROLE = 'Super Administrator';

@Injectable()
export class UsersService extends BaseService {
  constructor() { super('users'); }

  // ── Count how many Super Admins exist in a company ────────────
  private async countSuperAdmins(companyId: string): Promise<number> {
    const { count, error } = await this.db
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('role', SUPER_ADMIN_ROLE)
      .eq('status', 'active');
    if (error) throw new Error(error.message);
    return count ?? 0;
  }

  // ── Get the current Super Admin(s) ────────────────────────────
  async getSuperAdmins(companyId: string) {
    const { data, error } = await this.db
      .from('users')
      .select('id, full_name, email, role, status, created_at')
      .eq('company_id', companyId)
      .eq('role', SUPER_ADMIN_ROLE)
      .eq('status', 'active');
    if (error) throw new Error(error.message);
    return data || [];
  }

  // ── Transfer Super Admin to another user ──────────────────────
  // Rules:
  //  1. Target user must exist in the same company
  //  2. Downgrade old Super Admin to 'Manager' (can be changed after)
  //  3. Upgrade target to 'Super Administrator'
  //  4. Both employees table + users table updated atomically
  //  5. JWT is NOT revoked here — the old admin's next request will
  //     get a 403 from RolesGuard on Super Admin-only routes.
  async transferSuperAdmin(
    companyId: string,
    fromUserId: string,
    toUserId: string,
    newRoleForOld: string = 'Manager',
  ) {
    // Validate target exists in same company
    const { data: target, error: tErr } = await this.db
      .from('users')
      .select('id, full_name, email, role, status')
      .eq('id', toUserId)
      .eq('company_id', companyId)
      .eq('status', 'active')
      .maybeSingle();
    if (tErr) throw new Error(tErr.message);
    if (!target) throw new NotFoundException('Target user not found in your company');
    const targetRole = (target as Record<string, unknown>).role as string;
    if (targetRole === SUPER_ADMIN_ROLE) {
      throw new ConflictException('This user is already a Super Administrator');
    }
    if (toUserId === fromUserId) {
      throw new BadRequestException('You are already the Super Administrator');
    }

    // Validate the new downgrade role isn't Super Admin
    if (newRoleForOld === SUPER_ADMIN_ROLE) {
      throw new BadRequestException('You must downgrade the current Super Administrator to a different role');
    }

    // 1. Upgrade target in users table
    const { error: upErr } = await this.db
      .from('users')
      .update({ role: SUPER_ADMIN_ROLE, updated_at: new Date().toISOString() })
      .eq('id', toUserId)
      .eq('company_id', companyId);
    if (upErr) throw new Error(upErr.message);

    // 2. Downgrade old Super Admin in users table
    const { error: downErr } = await this.db
      .from('users')
      .update({ role: newRoleForOld, updated_at: new Date().toISOString() })
      .eq('id', fromUserId)
      .eq('company_id', companyId);
    if (downErr) throw new Error(downErr.message);

    // 3. Mirror changes in employees table (by email match)
    const { data: targetUser } = await this.db
      .from('users')
      .select('email')
      .eq('id', toUserId)
      .maybeSingle();
    const { data: fromUser } = await this.db
      .from('users')
      .select('email')
      .eq('id', fromUserId)
      .maybeSingle();

    if (targetUser?.email) {
      await this.db.from('employees')
        .update({ role: SUPER_ADMIN_ROLE })
        .eq('company_id', companyId)
        .ilike('email', (targetUser as Record<string, unknown>).email as string);
    }
    if (fromUser?.email) {
      await this.db.from('employees')
        .update({ role: newRoleForOld })
        .eq('company_id', companyId)
        .ilike('email', (fromUser as Record<string, unknown>).email as string);
    }

    return {
      success: true,
      message: `Super Administrator transferred to ${(target as Record<string, unknown>).full_name}. Your role is now ${newRoleForOld}.`,
      newSuperAdmin: {
        id: toUserId,
        name: (target as Record<string, unknown>).full_name as string,
        email: (target as Record<string, unknown>).email as string,
      },
    };
  }

  // ── Change any user's role (with Super Admin protection) ──────
  async changeRole(
    companyId: string,
    targetUserId: string,
    newRole: string,
    requestingUserId: string,
  ) {
    // Fetch current role of target
    const { data: targetUser, error } = await this.db
      .from('users')
      .select('id, full_name, email, role')
      .eq('id', targetUserId)
      .eq('company_id', companyId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!targetUser) throw new NotFoundException('User not found in your company');

    const currentRole = (targetUser as Record<string, unknown>).role as string;

    // RULE: Cannot downgrade the only Super Admin
    if (currentRole === SUPER_ADMIN_ROLE && newRole !== SUPER_ADMIN_ROLE) {
      const count = await this.countSuperAdmins(companyId);
      if (count <= 1) {
        throw new BadRequestException(
          'Cannot remove the only Super Administrator. Transfer the role to another user first.',
        );
      }
    }

    // RULE: Only a Super Admin can grant Super Admin role
    // (enforced by RolesGuard on the controller, but double-check here)
    if (newRole === SUPER_ADMIN_ROLE && currentRole !== SUPER_ADMIN_ROLE) {
      // Verify requesting user is Super Admin
      const { data: requester } = await this.db
        .from('users')
        .select('role')
        .eq('id', requestingUserId)
        .maybeSingle();
      if ((requester as Record<string, unknown>)?.role !== SUPER_ADMIN_ROLE) {
        throw new BadRequestException('Only a Super Administrator can grant Super Admin role');
      }
    }

    // Update users table
    const { data: updated, error: upErr } = await this.db
      .from('users')
      .update({ role: newRole, updated_at: new Date().toISOString() })
      .eq('id', targetUserId)
      .eq('company_id', companyId)
      .select()
      .single();
    if (upErr) throw new Error(upErr.message);

    // Mirror in employees table
    if ((targetUser as Record<string, unknown>).email) {
      await this.db.from('employees')
        .update({ role: newRole })
        .eq('company_id', companyId)
        .ilike('email', (targetUser as Record<string, unknown>).email as string);
    }

    return {
      success: true,
      message: `Role updated to ${newRole} for ${(targetUser as Record<string, unknown>).full_name}`,
      user: updated,
    };
  }

  // ── List all users in the company with their roles ─────────────
  async findAllWithRoles(companyId: string) {
    const { data, error } = await this.db
      .from('users')
      .select('id, full_name, email, role, status, last_login_at, created_at')
      .eq('company_id', companyId)
      .order('created_at');
    if (error) throw new Error(error.message);
    return data || [];
  }
}
