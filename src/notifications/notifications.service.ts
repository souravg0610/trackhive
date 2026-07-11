import { Injectable } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

@Injectable()
export class NotificationsService extends BaseService {
  constructor() { super('notifications'); }

  // BUG FIX: schema has no user_id column on notifications — filter by company_id only
  // reference_id and reference_type exist but user_id does not
  async getForUser(companyId: string, _userId?: string) {
    const { data, error } = await this.db
      .from('notifications')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return data || [];
  }

  async markRead(companyId: string, id: string) {
    const { data, error } = await this.db
      .from('notifications')
      .update({ read: true })
      .eq('company_id', companyId)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async markAllRead(companyId: string) {
    const { error } = await this.db
      .from('notifications')
      .update({ read: true })
      .eq('company_id', companyId)
      .eq('read', false);
    if (error) throw new Error(error.message);
    return { success: true };
  }

  async push(companyId: string, payload: {
    title: string; description: string; type: string;
    priority?: string; referenceId?: string; referenceType?: string;
    employeeName?: string; employeeRole?: string; location?: string;
  }) {
    const id = 'NTF-' + crypto.randomUUID();
    return this.create(companyId, {
      id,
      title: payload.title,
      description: payload.description,
      type: payload.type,
      priority: payload.priority || 'Low',
      reference_id: payload.referenceId || null,
      reference_type: payload.referenceType || null,
      employee_name: payload.employeeName || '',
      employee_role: payload.employeeRole || '',
      location: payload.location || '',
      read: false,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
    });
  }
}
