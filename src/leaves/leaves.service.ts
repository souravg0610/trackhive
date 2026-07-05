import { Injectable, BadRequestException } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

@Injectable()
export class LeavesService extends BaseService {
  constructor() { super('leaves'); }

  async apply(companyId: string, payload: Record<string, unknown>) {
    const id = 'LVA-' + crypto.randomUUID();
    const start = new Date(payload.startDate as string);
    const end   = new Date(payload.endDate as string);
    const totalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1);
    return this.create(companyId, {
      ...payload, id, total_days: totalDays,
      status: 'pending', applied_on: new Date().toISOString().split('T')[0],
    });
  }

  async approve(companyId: string, id: string, approvedBy: string) {
    return this.update(companyId, id, {
      status: 'approved',
      approved_by: approvedBy,
      approved_at: new Date().toISOString(),
    });
  }

  async reject(companyId: string, id: string, reason: string) {
    return this.update(companyId, id, { status: 'rejected', rejection_reason: reason });
  }

  async getPending(companyId: string) {
    const { data, error } = await this.db.from('leaves').select('*')
      .eq('company_id', companyId).eq('status', 'pending').order('created_at');
    if (error) throw new Error(error.message);
    return data || [];
  }

  async getBalances(companyId: string, employeeId: string) {
    const { data, error } = await this.db.from('leave_balances')
      .select('*, leave_types(type_name, code)')
      .eq('company_id', companyId).eq('employee_id', employeeId);
    if (error) throw new Error(error.message);
    return data || [];
  }
}
