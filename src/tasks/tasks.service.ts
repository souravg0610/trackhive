import { Injectable } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

@Injectable()
export class TasksService extends BaseService {
  constructor() { super('tasks'); }

  async getByStatus(companyId: string, status: string) {
    const { data, error } = await this.db.from('tasks').select('*')
      .eq('company_id', companyId).eq('status', status).order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data || [];
  }

  async getByEmployee(companyId: string, employeeId: string) {
    const { data, error } = await this.db.from('tasks').select('*')
      .eq('company_id', companyId).eq('employee_id', employeeId).order('due_date');
    if (error) throw new Error(error.message);
    return data || [];
  }

  async updateStatus(companyId: string, id: string, status: string) {
    const extra = status === 'Completed' ? { completed_at: new Date().toISOString(), progress: 100 } : {};
    return this.update(companyId, id, { status, ...extra });
  }
}
