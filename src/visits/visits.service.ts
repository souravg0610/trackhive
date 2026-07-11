import { Injectable } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

@Injectable()
export class VisitsService extends BaseService {
  constructor() { super('visits'); }

  async checkIn(companyId: string, visitId: string, location: string) {
    return this.update(companyId, visitId, { status: 'checked_in', check_in_time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }), location });
  }

  async checkOut(companyId: string, visitId: string, notes: string) {
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    return this.update(companyId, visitId, { status: 'Completed', check_out_time: time, notes });
  }

  async getByEmployee(companyId: string, employeeId: string) {
    const { data, error } = await this.db.from('visits').select('*')
      .eq('company_id', companyId).eq('employee_id', employeeId).order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data || [];
  }
}
