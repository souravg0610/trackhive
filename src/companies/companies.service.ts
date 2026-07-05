import { Injectable, NotFoundException } from '@nestjs/common';
import { getAdminClient } from '../config/supabase.config';

@Injectable()
export class CompanyService {
  private get db() { return getAdminClient(); }

  async getMyCompany(companyId: string) {
    const { data, error } = await this.db.from('companies').select('*').eq('id', companyId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw new NotFoundException('Company not found');
    return data;
  }

  async updateCompany(companyId: string, payload: Record<string, unknown>) {
    const allowed = ['company_name','phone','address','city','state','gstin','industry','company_size','logo','timezone','currency'];
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const key of allowed) {
      if (payload[key] !== undefined) updates[key] = payload[key];
    }
    const { data, error } = await this.db.from('companies').update(updates).eq('id', companyId).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async getSettings(companyId: string) {
    const { data, error } = await this.db.from('company_settings').select('setting_key, setting_value').eq('company_id', companyId);
    if (error) throw new Error(error.message);
    const result: Record<string, unknown> = {};
    for (const row of (data || []) as Record<string, unknown>[]) {
      result[row.setting_key as string] = row.setting_value;
    }
    return result;
  }

  async updateSetting(companyId: string, key: string, value: unknown) {
    const { error } = await this.db.from('company_settings').upsert({
      company_id: companyId, setting_key: key, setting_value: value, updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return { success: true, key, value };
  }

  async getOrgSettings(companyId: string) {
    const { data, error } = await this.db.from('org_settings').select('*').eq('company_id', companyId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return {
      rolePermissions: {
        'Super Administrator': ['dashboard','employees','tracking','attendance','shifts','payroll','leaves','visits','tasks','routes','geofence','reports','documents','notifications','settings'],
        'Manager': ['dashboard','employees','tracking','attendance','shifts','payroll','leaves','visits','tasks','routes','geofence','reports','documents','notifications'],
        'Field Agent': ['dashboard','tracking','attendance','leaves','visits','tasks','routes','notifications'],
        'Sales Executive': ['dashboard','tracking','attendance','leaves','visits','tasks','routes','notifications'],
        'Logistics Rider': ['dashboard','tracking','attendance','leaves','visits','tasks','routes','notifications'],
      },
      customRoles: ['Super Administrator','Manager','Field Agent','Sales Executive','Logistics Rider'],
      customDepartments: ['Operations','Sales','Logistics','Customer Support','Human Resources','Finance'],
      customBranches: ['HQ Office'],
    };
    // Map snake_case DB columns → camelCase for frontend
    return {
      rolePermissions:   (data.role_permissions   as Record<string, string[]>) ?? {},
      customRoles:       (data.custom_roles        as string[]) ?? [],
      customDepartments: (data.custom_departments  as string[]) ?? [],
      customBranches:    (data.custom_branches     as string[]) ?? [],
    };
  }

  async updateOrgSettings(companyId: string, payload: {
    rolePermissions?: Record<string, string[]>;
    customRoles?: string[];
    customDepartments?: string[];
    customBranches?: string[];
  }) {
    const { error } = await this.db.from('org_settings').upsert({
      company_id: companyId,
      ...(payload.rolePermissions   ? { role_permissions: payload.rolePermissions }     : {}),
      ...(payload.customRoles       ? { custom_roles: payload.customRoles }             : {}),
      ...(payload.customDepartments ? { custom_departments: payload.customDepartments } : {}),
      ...(payload.customBranches    ? { custom_branches: payload.customBranches }       : {}),
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return { success: true };
  }
}
