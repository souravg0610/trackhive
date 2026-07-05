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
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const supabase_config_1 = require("../config/supabase.config");
let AuthService = AuthService_1 = class AuthService {
    constructor(jwtService) {
        this.jwtService = jwtService;
        this.logger = new common_1.Logger(AuthService_1.name);
    }
    async signUp(dto) {
        const sb = (0, supabase_config_1.getAdminClient)();
        const emailLower = dto.email.toLowerCase().trim();
        const { data: authData, error: authErr } = await sb.auth.admin.createUser({
            email: emailLower,
            password: dto.password,
            email_confirm: true,
            user_metadata: { full_name: dto.fullName },
        });
        if (authErr)
            throw new common_1.ConflictException(authErr.message);
        const authUserId = authData.user.id;
        const companyId = crypto.randomUUID();
        const { error: companyErr } = await sb.from('companies').insert({
            id: companyId,
            company_name: dto.companyName,
            email: emailLower,
            phone: dto.phone,
            industry: dto.industry || null,
            company_size: dto.companySize || null,
            address: dto.address || null,
            plan: 'free',
            status: 'active',
        });
        if (companyErr)
            throw new common_1.BadRequestException(companyErr.message);
        await sb.from('users').insert({
            id: authUserId, company_id: companyId,
            full_name: dto.fullName, email: emailLower,
            role: 'Super Administrator', status: 'active',
        });
        const empId = 'EMP' + Date.now().toString(36).toUpperCase();
        await sb.from('employees').insert({
            id: empId, company_id: companyId,
            name: dto.fullName, role: 'Super Administrator',
            department: 'Operations', status: 'active',
            email: emailLower, phone: dto.phone,
            is_active: true, joining_date: new Date().toISOString().split('T')[0],
            created_by: dto.fullName,
        });
        await sb.from('org_settings').insert({
            company_id: companyId,
            role_permissions: {
                'Super Administrator': ['dashboard', 'employees', 'tracking', 'attendance', 'shifts', 'payroll', 'leaves', 'visits', 'tasks', 'routes', 'geofence', 'reports', 'documents', 'notifications', 'settings'],
                'Manager': ['dashboard', 'employees', 'tracking', 'attendance', 'shifts', 'payroll', 'leaves', 'visits', 'tasks', 'routes', 'geofence', 'reports', 'documents', 'notifications'],
                'Field Agent': ['dashboard', 'tracking', 'attendance', 'leaves', 'visits', 'tasks', 'routes', 'notifications'],
                'Sales Executive': ['dashboard', 'tracking', 'attendance', 'leaves', 'visits', 'tasks', 'routes', 'notifications'],
                'Logistics Rider': ['dashboard', 'tracking', 'attendance', 'leaves', 'visits', 'tasks', 'routes', 'notifications'],
            },
            custom_roles: ['Super Administrator', 'Manager', 'Field Agent', 'Sales Executive', 'Logistics Rider'],
            custom_departments: ['Operations', 'Sales', 'Logistics', 'Customer Support', 'Human Resources'],
            custom_branches: ['HQ Office'],
        });
        await sb.from('leave_types').insert([
            { company_id: companyId, type_name: 'Casual Leave', code: 'CL', total_days: 12 },
            { company_id: companyId, type_name: 'Sick Leave', code: 'SL', total_days: 8 },
            { company_id: companyId, type_name: 'Earned Leave', code: 'EL', total_days: 18 },
            { company_id: companyId, type_name: 'Comp Off', code: 'CO', total_days: 6 },
        ]);
        await sb.from('subscriptions').insert({
            company_id: companyId, plan: 'free', max_employees: 10,
            expires_at: new Date(Date.now() + 30 * 86400000).toISOString(),
        });
        const payload = { sub: authUserId, email: emailLower, companyId, role: 'Super Administrator', name: dto.fullName };
        return { token: this.jwtService.sign(payload), user: payload, companyId };
    }
    async signIn(email, password) {
        const sb = (0, supabase_config_1.getAnonClient)();
        const emailLower = email.toLowerCase().trim();
        const { data, error } = await sb.auth.signInWithPassword({ email: emailLower, password });
        if (error || !data.session)
            throw new common_1.UnauthorizedException(error?.message || 'Invalid credentials');
        const userId = data.user.id;
        let companyId = '';
        let fullName = emailLower.split('@')[0];
        let role = 'Field Agent';
        const { data: u } = await sb.from('users').select('company_id, full_name, role').eq('id', userId).maybeSingle();
        if (u?.company_id) {
            companyId = u.company_id;
            fullName = u.full_name || fullName;
            role = u.role || role;
        }
        else {
            const { data: emp } = await sb.from('employees').select('company_id, name, role').ilike('email', emailLower).maybeSingle();
            if (emp?.company_id) {
                companyId = emp.company_id;
                fullName = emp.name || fullName;
                role = emp.role || role;
                await (0, supabase_config_1.getAdminClient)().from('users').upsert({ id: userId, company_id: companyId, full_name: fullName, email: emailLower, role, status: 'active' });
            }
        }
        if (!companyId)
            throw new common_1.UnauthorizedException('No company linked. Contact your administrator.');
        const { data: freshUser } = await (0, supabase_config_1.getAdminClient)()
            .from('users').select('role, full_name').eq('id', userId).maybeSingle();
        if (freshUser?.role)
            role = freshUser.role;
        if (freshUser?.full_name)
            fullName = freshUser.full_name || fullName;
        await (0, supabase_config_1.getAdminClient)().from('users').update({ last_login_at: new Date().toISOString() }).eq('id', userId);
        const payload = { sub: userId, email: emailLower, companyId, role, name: fullName };
        const token = this.jwtService.sign(payload);
        const refreshToken = this.jwtService.sign(payload, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' });
        return { token, refreshToken, user: payload };
    }
    async refreshToken(oldToken) {
        try {
            const decoded = this.jwtService.verify(oldToken, { ignoreExpiration: true });
            const payload = { sub: decoded.sub, email: decoded.email, companyId: decoded.companyId, role: decoded.role, name: decoded.name };
            return { token: this.jwtService.sign(payload) };
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
    async inviteEmployee(companyId, employeeEmail, employeeName, role) {
        const sb = (0, supabase_config_1.getAdminClient)();
        const arr = new Uint8Array(12);
        crypto.getRandomValues(arr);
        const tempPassword = Array.from(arr, b => b.toString(36)).join('').slice(0, 10) + '!A1';
        const { data: authData, error } = await sb.auth.admin.createUser({
            email: employeeEmail.toLowerCase(),
            password: tempPassword,
            email_confirm: true,
            user_metadata: { full_name: employeeName },
        });
        if (error && !error.message.includes('already been registered')) {
            throw new common_1.BadRequestException(error.message);
        }
        if (authData?.user?.id) {
            await sb.from('users').upsert({
                id: authData.user.id, company_id: companyId,
                full_name: employeeName, email: employeeEmail.toLowerCase(),
                role, status: 'active',
            });
        }
        return { success: true, tempPassword, message: `Account created for ${employeeName}` };
    }
    async validatePayload(payload) {
        return { userId: payload.sub, email: payload.email, companyId: payload.companyId, role: payload.role, name: payload.name };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map