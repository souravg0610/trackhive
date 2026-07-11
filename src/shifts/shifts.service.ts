import { Injectable } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

@Injectable()
export class ShiftService extends BaseService {
  constructor() { super('shifts'); }

  async getAllWithAssignments(companyId: string) {
    const { data: shifts, error } = await this.db.from('shifts').select('*')
      .eq('company_id', companyId).order('created_at', { ascending: false });
    if (error) throw new Error(error.message);

    const { data: assignments } = await this.db.from('shift_assignments').select('shift_id, employee_id, assigned_date')
      .eq('company_id', companyId);

    const assignMap: Record<string, string[]> = {};
    for (const a of (assignments || []) as Record<string, unknown>[]) {
      const sid = a.shift_id as string;
      if (!assignMap[sid]) assignMap[sid] = [];
      assignMap[sid].push(a.employee_id as string);
    }
    return (shifts || []).map((s: Record<string, unknown>) => ({ ...s, assignedEmployees: assignMap[s.id as string] || [] }));
  }

  async createShift(companyId: string, payload: Record<string, unknown>) {
    const { data, error } = await this.db.from('shifts').insert({
      company_id: companyId,
      shift_name:    payload.shiftName    || payload.shift_name    || payload.name || 'New Shift',
      start_time:    payload.startTime    || payload.start_time    || '09:00',
      end_time:      payload.endTime      || payload.end_time      || '18:00',
      location:      payload.location     || '',
      zone:          payload.zone         || '',
      shift_type:    payload.shiftType    || payload.shift_type    || 'general',
      status:        payload.status       || 'upcoming',
      grace_minutes: payload.graceMinutes ?? payload.grace_minutes ?? 15,
    }).select().single();
    if (error) throw new Error(error.message);

    // Assign employees if provided
    const empIds = (payload.employeeIds || payload.employee_ids || []) as string[];
    if (empIds.length && data) {
      const today = new Date().toISOString().split('T')[0];
      await this.db.from('shift_assignments').insert(
        empIds.map(eid => ({ company_id: companyId, shift_id: (data as Record<string, unknown>).id as string, employee_id: eid, assigned_date: today }))
      );
    }
    return data;
  }

  async assignEmployees(companyId: string, shiftId: string, employeeIds: string[], assignedDate?: string) {
    const date = assignedDate || new Date().toISOString().split('T')[0];
    const { error } = await this.db.from('shift_assignments').upsert(
      employeeIds.map(eid => ({ company_id: companyId, shift_id: shiftId, employee_id: eid, assigned_date: date }))
    );
    if (error) throw new Error(error.message);
    return { success: true, assigned: employeeIds.length };
  }

  async getForEmployee(companyId: string, employeeId: string) {
    const { data, error } = await this.db.from('shift_assignments')
      .select('shift_id, assigned_date, shifts(shift_name, start_time, end_time, status, zone, location)')
      .eq('company_id', companyId).eq('employee_id', employeeId)
      .order('assigned_date', { ascending: false }).limit(20);
    if (error) throw new Error(error.message);
    return data || [];
  }
}
