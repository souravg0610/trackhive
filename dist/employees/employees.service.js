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
exports.EmployeesService = void 0;
const common_1 = require("@nestjs/common");
const base_service_1 = require("../common/dto/base.service");
const auth_service_1 = require("../auth/auth.service");
const supabase_config_1 = require("../config/supabase.config");
let EmployeesService = class EmployeesService extends base_service_1.BaseService {
    constructor(authService) {
        super('employees');
        this.authService = authService;
    }
    async findAllWithStats(companyId) {
        const { data, error } = await this.db.from('employees')
            .select('*').eq('company_id', companyId).eq('is_active', true).order('name');
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async getDirectReports(companyId, employeeId) {
        const { data: mgr } = await this.db.from('employees')
            .select('name, email').eq('company_id', companyId).eq('id', employeeId).maybeSingle();
        if (!mgr)
            return [];
        const { data, error } = await this.db.from('employees')
            .select('*')
            .eq('company_id', companyId)
            .eq('is_active', true)
            .or(`reporting_manager.ilike.${mgr.name},reporting_manager.ilike.${mgr.email}`)
            .order('name');
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async getReportingManager(companyId, employeeId) {
        const { data: emp } = await this.db.from('employees')
            .select('reporting_manager').eq('company_id', companyId).eq('id', employeeId).maybeSingle();
        if (!emp || !emp.reporting_manager)
            return null;
        const managerRef = emp.reporting_manager;
        const { data } = await this.db.from('employees')
            .select('id, name, role, department, email, phone, avatar, work_location')
            .eq('company_id', companyId)
            .eq('is_active', true)
            .or(`name.ilike.${managerRef},email.ilike.${managerRef}`)
            .maybeSingle();
        return data || null;
    }
    async getOrgTree(companyId) {
        const { data, error } = await this.db.from('employees')
            .select('id, name, role, department, email, reporting_manager, avatar, work_location, status')
            .eq('company_id', companyId)
            .eq('is_active', true)
            .order('name');
        if (error)
            throw new Error(error.message);
        const employees = (data || []);
        const nameToId = {};
        employees.forEach(e => { nameToId[e.name.toLowerCase()] = e.id; });
        const nodes = employees.map(e => ({
            id: e.id,
            name: e.name,
            role: e.role,
            department: e.department,
            email: e.email,
            avatar: e.avatar,
            workLocation: e.work_location,
            status: e.status,
            reportingManager: e.reporting_manager,
            managerId: e.reporting_manager
                ? nameToId[e.reporting_manager.toLowerCase()] || null
                : null,
            directReports: [],
        }));
        const nodeMap = {};
        nodes.forEach(n => { nodeMap[n.id] = n; });
        const roots = [];
        nodes.forEach(n => {
            if (n.managerId && nodeMap[n.managerId]) {
                nodeMap[n.managerId].directReports.push(n);
            }
            else {
                roots.push(n);
            }
        });
        return roots;
    }
    async createWithAccount(companyId, payload) {
        const email = payload.email;
        const name = payload.name;
        const role = payload.role || 'Field Agent';
        await this.authService.inviteEmployee(companyId, email, name, role);
        const id = 'EMP' + Date.now().toString(36).toUpperCase();
        return this.create(companyId, { ...payload, id, is_active: true });
    }
    async deactivate(companyId, id) {
        return this.update(companyId, id, {
            is_active: false, status: 'inactive',
            last_working_day: new Date().toISOString().split('T')[0],
        });
    }
    async getByDepartment(companyId, department) {
        const { data, error } = await this.db.from('employees')
            .select('*').eq('company_id', companyId).eq('department', department).eq('is_active', true);
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async generateTempPassword(companyId, employeeId) {
        const { data: emp } = await this.db.from('employees')
            .select('id, name, email, role').eq('company_id', companyId)
            .eq('id', employeeId).maybeSingle();
        if (!emp)
            throw new Error('Employee not found');
        const email = emp.email?.toLowerCase().trim();
        if (!email)
            throw new Error('Employee has no email address');
        const arr = new Uint8Array(12);
        crypto.getRandomValues(arr);
        const tempPassword = Array.from(arr, b => b.toString(36)).join('').slice(0, 10) + '!A1';
        const sb = (0, supabase_config_1.getAdminClient)();
        const { data: listData } = await sb.auth.admin.listUsers({ perPage: 1000 });
        const existing = listData?.users?.find((u) => u.email?.toLowerCase() === email);
        if (existing) {
            await sb.auth.admin.updateUserById(existing.id, { password: tempPassword });
            await sb.from('users').upsert({
                id: existing.id, company_id: companyId,
                full_name: emp.name, email,
                role: emp.role || 'Field Agent', status: 'active',
            }, { onConflict: 'id' });
        }
        else {
            const { data: created, error } = await sb.auth.admin.createUser({
                email, password: tempPassword, email_confirm: true,
                user_metadata: { full_name: emp.name },
            });
            if (error)
                throw new Error(error.message);
            if (created?.user?.id) {
                await sb.from('users').upsert({
                    id: created.user.id, company_id: companyId,
                    full_name: emp.name, email,
                    role: emp.role || 'Field Agent', status: 'active',
                }, { onConflict: 'id' });
            }
        }
        return {
            success: true, email, name: emp.name, tempPassword,
            message: `Password set for ${emp.name}. Share securely.`,
        };
    }
    async bulkGenerateTempPasswords(companyId) {
        const { data: employees } = await this.db.from('employees')
            .select('id, name, email, role')
            .eq('company_id', companyId).eq('is_active', true)
            .not('email', 'is', null).neq('email', '');
        const results = [];
        const list = employees || [];
        for (let i = 0; i < list.length; i += 5) {
            const batch = list.slice(i, i + 5);
            const settled = await Promise.allSettled(batch.map(emp => this.generateTempPassword(companyId, emp.id)));
            settled.forEach((r, idx) => {
                const emp = batch[idx];
                if (r.status === 'fulfilled') {
                    results.push({ name: r.value.name, email: r.value.email, tempPassword: r.value.tempPassword, success: true });
                }
                else {
                    results.push({ name: emp.name, email: emp.email || '', tempPassword: '', success: false, error: r.reason?.message });
                }
            });
            if (i + 5 < list.length)
                await new Promise(r => setTimeout(r, 500));
        }
        return {
            results,
            succeeded: results.filter(r => r.success).length,
            failed: results.filter(r => !r.success).length,
        };
    }
};
exports.EmployeesService = EmployeesService;
exports.EmployeesService = EmployeesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], EmployeesService);
//# sourceMappingURL=employees.service.js.map