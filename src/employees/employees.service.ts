import { Injectable } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';
import { AuthService } from '../auth/auth.service';
import { getAdminClient } from '../config/supabase.config';

@Injectable()
export class EmployeesService extends BaseService {
  constructor(private authService: AuthService) { super('employees'); }

  async findAllWithStats(companyId: string) {
    const { data, error } = await this.db.from('employees')
      .select('*').eq('company_id', companyId).eq('is_active', true).order('name');
    if (error) throw new Error(error.message);
    return data || [];
  }

  // ── Hierarchy: get direct reports for a manager ───────────────
  // Returns all employees where reporting_manager matches this employee's name or email
  async getDirectReports(companyId: string, employeeId: string) {
    const { data: mgr } = await this.db.from('employees')
      .select('name, email').eq('company_id', companyId).eq('id', employeeId).maybeSingle();
    if (!mgr) return [];

    const { data, error } = await this.db.from('employees')
      .select('*')
      .eq('company_id', companyId)
      .eq('is_active', true)
      .or(`reporting_manager.ilike.${(mgr as Record<string,unknown>).name},reporting_manager.ilike.${(mgr as Record<string,unknown>).email}`)
      .order('name');
    if (error) throw new Error(error.message);
    return data || [];
  }

  // ── Hierarchy: get reporting manager details ───────────────────
  async getReportingManager(companyId: string, employeeId: string) {
    const { data: emp } = await this.db.from('employees')
      .select('reporting_manager').eq('company_id', companyId).eq('id', employeeId).maybeSingle();
    if (!emp || !(emp as Record<string,unknown>).reporting_manager) return null;

    const managerRef = (emp as Record<string,unknown>).reporting_manager as string;
    const { data } = await this.db.from('employees')
      .select('id, name, role, department, email, phone, avatar, work_location')
      .eq('company_id', companyId)
      .eq('is_active', true)
      .or(`name.ilike.${managerRef},email.ilike.${managerRef}`)
      .maybeSingle();
    return data || null;
  }

  // ── Hierarchy: get full org tree for a company ────────────────
  async getOrgTree(companyId: string) {
    const { data, error } = await this.db.from('employees')
      .select('id, name, role, department, email, reporting_manager, avatar, work_location, status')
      .eq('company_id', companyId)
      .eq('is_active', true)
      .order('name');
    if (error) throw new Error(error.message);

    const employees = (data || []) as Record<string, unknown>[];

    // Build name→id map
    const nameToId: Record<string, string> = {};
    employees.forEach(e => { nameToId[(e.name as string).toLowerCase()] = e.id as string; });

    // Build tree nodes
    const nodes = employees.map(e => ({
      id:              e.id,
      name:            e.name,
      role:            e.role,
      department:      e.department,
      email:           e.email,
      avatar:          e.avatar,
      workLocation:    e.work_location,
      status:          e.status,
      reportingManager: e.reporting_manager,
      managerId:       e.reporting_manager
        ? nameToId[(e.reporting_manager as string).toLowerCase()] || null
        : null,
      directReports:   [] as unknown[],
    }));

    // Attach children to parents
    const nodeMap: Record<string, typeof nodes[0]> = {};
    nodes.forEach(n => { nodeMap[n.id as string] = n; });

    const roots: typeof nodes = [];
    nodes.forEach(n => {
      if (n.managerId && nodeMap[n.managerId as string]) {
        nodeMap[n.managerId as string].directReports.push(n);
      } else {
        roots.push(n);
      }
    });

    return roots;
  }

  async createWithAccount(companyId: string, payload: Record<string, unknown>) {
    const email = payload.email as string;
    const name  = payload.name  as string;
    const role  = (payload.role as string) || 'Field Agent';

    await this.authService.inviteEmployee(companyId, email, name, role);
    const id = 'EMP' + Date.now().toString(36).toUpperCase();
    return this.create(companyId, { ...payload, id, is_active: true });
  }

  async deactivate(companyId: string, id: string) {
    return this.update(companyId, id, {
      is_active: false, status: 'inactive',
      last_working_day: new Date().toISOString().split('T')[0],
    });
  }

  async getByDepartment(companyId: string, department: string) {
    const { data, error } = await this.db.from('employees')
      .select('*').eq('company_id', companyId).eq('department', department).eq('is_active', true);
    if (error) throw new Error(error.message);
    return data || [];
  }

  async generateTempPassword(companyId: string, employeeId: string) {
    const { data: emp } = await this.db.from('employees')
      .select('id, name, email, role').eq('company_id', companyId)
      .eq('id', employeeId).maybeSingle();

    if (!emp) throw new Error('Employee not found');
    const email = (emp.email as string)?.toLowerCase().trim();
    if (!email) throw new Error('Employee has no email address');

    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    const tempPassword = Array.from(arr, b => b.toString(36)).join('').slice(0, 10) + '!A1';

    const sb = getAdminClient();

    // Find existing auth user by email
    const { data: listData } = await sb.auth.admin.listUsers({ perPage: 1000 });
    const existing = listData?.users?.find(
      (u: Record<string, unknown>) => (u.email as string)?.toLowerCase() === email
    );

    if (existing) {
      // User exists — update password directly
      await sb.auth.admin.updateUserById(existing.id as string, { password: tempPassword });
      await sb.from('users').upsert({
        id: existing.id, company_id: companyId,
        full_name: emp.name as string, email,
        role: (emp.role as string) || 'Field Agent', status: 'active',
      }, { onConflict: 'id' });
    } else {
      const { data: created, error } = await sb.auth.admin.createUser({
        email, password: tempPassword, email_confirm: true,
        user_metadata: { full_name: emp.name },
      });
      if (error) throw new Error(error.message);
      if (created?.user?.id) {
        await sb.from('users').upsert({
          id: created.user.id, company_id: companyId,
          full_name: emp.name as string, email,
          role: (emp.role as string) || 'Field Agent', status: 'active',
        }, { onConflict: 'id' });
      }
    }

    return {
      success: true, email, name: emp.name as string, tempPassword,
      message: `Password set for ${emp.name}. Share securely.`,
    };
  }

  async bulkGenerateTempPasswords(companyId: string) {
    const { data: employees } = await this.db.from('employees')
      .select('id, name, email, role')
      .eq('company_id', companyId).eq('is_active', true)
      .not('email', 'is', null).neq('email', '');

    const results: { name: string; email: string; tempPassword: string; success: boolean; error?: string }[] = [];
    const list = employees || [];

    for (let i = 0; i < list.length; i += 5) {
      const batch = list.slice(i, i + 5);
      const settled = await Promise.allSettled(
        batch.map(emp => this.generateTempPassword(companyId, emp.id as string))
      );
      settled.forEach((r, idx) => {
        const emp = batch[idx];
        if (r.status === 'fulfilled') {
          results.push({ name: r.value.name, email: r.value.email, tempPassword: r.value.tempPassword, success: true });
        } else {
          results.push({ name: emp.name as string, email: (emp.email as string) || '', tempPassword: '', success: false, error: (r.reason as Error)?.message });
        }
      });
      if (i + 5 < list.length) await new Promise(r => setTimeout(r, 500));
    }

    return {
      results,
      succeeded: results.filter(r => r.success).length,
      failed:    results.filter(r => !r.success).length,
    };
  }
}
