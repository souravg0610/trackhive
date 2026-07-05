"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompanyService = void 0;
const common_1 = require("@nestjs/common");
const supabase_config_1 = require("../config/supabase.config");
let CompanyService = class CompanyService {
    get db() { return (0, supabase_config_1.getAdminClient)(); }
    async getMyCompany(companyId) {
        const { data, error } = await this.db.from('companies').select('*').eq('id', companyId).maybeSingle();
        if (error)
            throw new Error(error.message);
        if (!data)
            throw new common_1.NotFoundException('Company not found');
        return data;
    }
    async updateCompany(companyId, payload) {
        const allowed = ['company_name', 'phone', 'address', 'city', 'state', 'gstin', 'industry', 'company_size', 'logo', 'timezone', 'currency'];
        const updates = { updated_at: new Date().toISOString() };
        for (const key of allowed) {
            if (payload[key] !== undefined)
                updates[key] = payload[key];
        }
        const { data, error } = await this.db.from('companies').update(updates).eq('id', companyId).select().single();
        if (error)
            throw new Error(error.message);
        return data;
    }
    async getSettings(companyId) {
        const { data, error } = await this.db.from('company_settings').select('setting_key, setting_value').eq('company_id', companyId);
        if (error)
            throw new Error(error.message);
        const result = {};
        for (const row of (data || [])) {
            result[row.setting_key] = row.setting_value;
        }
        return result;
    }
    async updateSetting(companyId, key, value) {
        const { error } = await this.db.from('company_settings').upsert({
            company_id: companyId, setting_key: key, setting_value: value, updated_at: new Date().toISOString(),
        });
        if (error)
            throw new Error(error.message);
        return { success: true, key, value };
    }
    async getOrgSettings(companyId) {
        const { data, error } = await this.db.from('org_settings').select('*').eq('company_id', companyId).maybeSingle();
        if (error)
            throw new Error(error.message);
        if (!data)
            return {
                rolePermissions: {
                    'Super Administrator': ['dashboard', 'employees', 'tracking', 'attendance', 'shifts', 'payroll', 'leaves', 'visits', 'tasks', 'routes', 'geofence', 'reports', 'documents', 'notifications', 'settings'],
                    'Manager': ['dashboard', 'employees', 'tracking', 'attendance', 'shifts', 'payroll', 'leaves', 'visits', 'tasks', 'routes', 'geofence', 'reports', 'documents', 'notifications'],
                    'Field Agent': ['dashboard', 'tracking', 'attendance', 'leaves', 'visits', 'tasks', 'routes', 'notifications'],
                    'Sales Executive': ['dashboard', 'tracking', 'attendance', 'leaves', 'visits', 'tasks', 'routes', 'notifications'],
                    'Logistics Rider': ['dashboard', 'tracking', 'attendance', 'leaves', 'visits', 'tasks', 'routes', 'notifications'],
                },
                customRoles: ['Super Administrator', 'Manager', 'Field Agent', 'Sales Executive', 'Logistics Rider'],
                customDepartments: ['Operations', 'Sales', 'Logistics', 'Customer Support', 'Human Resources', 'Finance'],
                customBranches: ['HQ Office'],
            };
        return {
            rolePermissions: data.role_permissions ?? {},
            customRoles: data.custom_roles ?? [],
            customDepartments: data.custom_departments ?? [],
            customBranches: data.custom_branches ?? [],
        };
    }
    async updateOrgSettings(companyId, payload) {
        const { error } = await this.db.from('org_settings').upsert({
            company_id: companyId,
            ...(payload.rolePermissions ? { role_permissions: payload.rolePermissions } : {}),
            ...(payload.customRoles ? { custom_roles: payload.customRoles } : {}),
            ...(payload.customDepartments ? { custom_departments: payload.customDepartments } : {}),
            ...(payload.customBranches ? { custom_branches: payload.customBranches } : {}),
            updated_at: new Date().toISOString(),
        });
        if (error)
            throw new Error(error.message);
        return { success: true };
    }
};
exports.CompanyService = CompanyService;
exports.CompanyService = CompanyService = __decorate([
    (0, common_1.Injectable)()
], CompanyService);
//# sourceMappingURL=companies.service.js.map