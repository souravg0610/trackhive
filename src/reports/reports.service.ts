import { Injectable } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

@Injectable()
export class ReportService extends BaseService {
  constructor() { super('reports'); }

  async getAttendanceReport(companyId: string, month: string) {
    const { data, error } = await this.db.from('attendance').select('*')
      .eq('company_id', companyId).gte('date', `${month}-01`).lte('date', `${month}-31`)
      .order('date', { ascending: false });
    if (error) throw new Error(error.message);
    return { type: 'attendance', month, rows: data || [], count: data?.length || 0 };
  }

  async getVisitReport(companyId: string, from?: string, to?: string) {
    let q = this.db.from('visits').select('*').eq('company_id', companyId);
    if (from) q = q.gte('created_at', from);
    if (to)   q = q.lte('created_at', to);
    const { data, error } = await q.order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return { type: 'visits', rows: data || [], count: data?.length || 0 };
  }

  async getLeaveReport(companyId: string, year: number) {
    const { data, error } = await this.db.from('leaves').select('*')
      .eq('company_id', companyId).gte('start_date', `${year}-01-01`).lte('end_date', `${year}-12-31`)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return { type: 'leaves', year, rows: data || [], count: data?.length || 0 };
  }

  async getPayrollReport(companyId: string, month: number, year: number) {
    const { data, error } = await this.db.from('payslips').select('*')
      .eq('company_id', companyId).eq('month', month).eq('year', year);
    if (error) throw new Error(error.message);
    const rows = data || [];
    const totalGross = rows.reduce((s: number, r: Record<string, unknown>) => s + (r.gross_earnings as number || 0), 0);
    const totalNet   = rows.reduce((s: number, r: Record<string, unknown>) => s + (r.net_pay as number || 0), 0);
    const totalDeduct = rows.reduce((s: number, r: Record<string, unknown>) => s + (r.total_deductions as number || 0), 0);
    return { type: 'payroll', month, year, rows, count: rows.length, summary: { totalGross, totalNet, totalDeduct } };
  }

  async getTaskReport(companyId: string) {
    const { data, error } = await this.db.from('tasks').select('*')
      .eq('company_id', companyId).order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    const rows = data || [];
    const byStatus = rows.reduce((acc: Record<string, number>, r: Record<string, unknown>) => {
      const s = (r.status as string) || 'unknown';
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});
    return { type: 'tasks', rows, count: rows.length, byStatus };
  }
}
