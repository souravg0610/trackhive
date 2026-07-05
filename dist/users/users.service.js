"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const base_service_1 = require("../common/dto/base.service");
const SUPER_ADMIN_ROLE = 'Super Administrator';
let UsersService = class UsersService extends base_service_1.BaseService {
    constructor() { super('users'); }
    async countSuperAdmins(companyId) {
        const { count, error } = await this.db
            .from('users')
            .select('*', { count: 'exact', head: true })
            .eq('company_id', companyId)
            .eq('role', SUPER_ADMIN_ROLE)
            .eq('status', 'active');
        if (error)
            throw new Error(error.message);
        return count ?? 0;
    }
    async getSuperAdmins(companyId) {
        const { data, error } = await this.db
            .from('users')
            .select('id, full_name, email, role, status, created_at')
            .eq('company_id', companyId)
            .eq('role', SUPER_ADMIN_ROLE)
            .eq('status', 'active');
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async transferSuperAdmin(companyId, fromUserId, toUserId, newRoleForOld = 'Manager') {
        const { data: target, error: tErr } = await this.db
            .from('users')
            .select('id, full_name, email, role, status')
            .eq('id', toUserId)
            .eq('company_id', companyId)
            .eq('status', 'active')
            .maybeSingle();
        if (tErr)
            throw new Error(tErr.message);
        if (!target)
            throw new common_1.NotFoundException('Target user not found in your company');
        const targetRole = target.role;
        if (targetRole === SUPER_ADMIN_ROLE) {
            throw new common_1.ConflictException('This user is already a Super Administrator');
        }
        if (toUserId === fromUserId) {
            throw new common_1.BadRequestException('You are already the Super Administrator');
        }
        if (newRoleForOld === SUPER_ADMIN_ROLE) {
            throw new common_1.BadRequestException('You must downgrade the current Super Administrator to a different role');
        }
        const { error: upErr } = await this.db
            .from('users')
            .update({ role: SUPER_ADMIN_ROLE, updated_at: new Date().toISOString() })
            .eq('id', toUserId)
            .eq('company_id', companyId);
        if (upErr)
            throw new Error(upErr.message);
        const { error: downErr } = await this.db
            .from('users')
            .update({ role: newRoleForOld, updated_at: new Date().toISOString() })
            .eq('id', fromUserId)
            .eq('company_id', companyId);
        if (downErr)
            throw new Error(downErr.message);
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
                .ilike('email', targetUser.email);
        }
        if (fromUser?.email) {
            await this.db.from('employees')
                .update({ role: newRoleForOld })
                .eq('company_id', companyId)
                .ilike('email', fromUser.email);
        }
        return {
            success: true,
            message: `Super Administrator transferred to ${target.full_name}. Your role is now ${newRoleForOld}.`,
            newSuperAdmin: {
                id: toUserId,
                name: target.full_name,
                email: target.email,
            },
        };
    }
    async changeRole(companyId, targetUserId, newRole, requestingUserId) {
        const { data: targetUser, error } = await this.db
            .from('users')
            .select('id, full_name, email, role')
            .eq('id', targetUserId)
            .eq('company_id', companyId)
            .maybeSingle();
        if (error)
            throw new Error(error.message);
        if (!targetUser)
            throw new common_1.NotFoundException('User not found in your company');
        const currentRole = targetUser.role;
        if (currentRole === SUPER_ADMIN_ROLE && newRole !== SUPER_ADMIN_ROLE) {
            const count = await this.countSuperAdmins(companyId);
            if (count <= 1) {
                throw new common_1.BadRequestException('Cannot remove the only Super Administrator. Transfer the role to another user first.');
            }
        }
        if (newRole === SUPER_ADMIN_ROLE && currentRole !== SUPER_ADMIN_ROLE) {
            const { data: requester } = await this.db
                .from('users')
                .select('role')
                .eq('id', requestingUserId)
                .maybeSingle();
            if (requester?.role !== SUPER_ADMIN_ROLE) {
                throw new common_1.BadRequestException('Only a Super Administrator can grant Super Admin role');
            }
        }
        const { data: updated, error: upErr } = await this.db
            .from('users')
            .update({ role: newRole, updated_at: new Date().toISOString() })
            .eq('id', targetUserId)
            .eq('company_id', companyId)
            .select()
            .single();
        if (upErr)
            throw new Error(upErr.message);
        if (targetUser.email) {
            await this.db.from('employees')
                .update({ role: newRole })
                .eq('company_id', companyId)
                .ilike('email', targetUser.email);
        }
        return {
            success: true,
            message: `Role updated to ${newRole} for ${targetUser.full_name}`,
            user: updated,
        };
    }
    async findAllWithRoles(companyId) {
        const { data, error } = await this.db
            .from('users')
            .select('id, full_name, email, role, status, last_login_at, created_at')
            .eq('company_id', companyId)
            .order('created_at');
        if (error)
            throw new Error(error.message);
        return data || [];
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], UsersService);
//# sourceMappingURL=users.service.js.map