import { Injectable, ConflictException } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

@Injectable()
export class AttendanceService extends BaseService {
  constructor() { super('attendance'); }

  /**
   * BUG FIX: punchIn was called with user.userId (auth UUID) as employeeId.
   * Attendance records must use employees.id (EMP...) for filtering.
   * We resolve the EMP... id from the employees table by email match.
   */
  async resolveEmployeeId(companyId: string, authUserId: string, userEmail: string): Promise<{ empId: string; empName: string; department: string }> {
    // First try by auth_user_id (fastest — set during invite)
    const { data: byAuthId } = await this.db
      .from('employees')
      .select('id, name, department')
      .eq('company_id', companyId)
      .eq('auth_user_id', authUserId)
      .maybeSingle();
    if (byAuthId) return { empId: byAuthId.id as string, empName: byAuthId.name as string, department: (byAuthId.department as string) || 'Operations' };

    // Fallback: match by email
    const { data: byEmail } = await this.db
      .from('employees')
      .select('id, name, department')
      .eq('company_id', companyId)
      .ilike('email', userEmail)
      .maybeSingle();
    if (byEmail) return { empId: byEmail.id as string, empName: byEmail.name as string, department: (byEmail.department as string) || 'Operations' };

    // Last resort: use authUserId (will work if record was written with UUID)
    return { empId: authUserId, empName: userEmail.split('@')[0], department: 'Operations' };
  }

  async punchIn(
    companyId: string,
    authUserId: string,
    userEmail: string,
    fallbackName: string,
    locationOverride?: string,
    departmentOverride?: string,
  ) {
    const { empId, empName, department } = await this.resolveEmployeeId(companyId, authUserId, userEmail);
    const today = new Date().toISOString().split('T')[0];
    const time  = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const id = `ATT-${companyId}-${empId}-${today}`;

    const { data: existing } = await this.db
      .from('attendance').select('check_in_time').eq('id', id).maybeSingle();
    if (existing?.check_in_time) throw new ConflictException('Already punched in today');

    const { data, error } = await this.db.from('attendance').upsert({
      id,
      company_id:    companyId,
      employee_id:   empId,
      employee_name: empName || fallbackName,
      department:    departmentOverride || department,
      date:          today,
      check_in_time: time,
      status:        'Present',
      location:      locationOverride || '',
    }).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async punchOut(companyId: string, authUserId: string, userEmail: string, location: string) {
    const { empId } = await this.resolveEmployeeId(companyId, authUserId, userEmail);
    const today = new Date().toISOString().split('T')[0];
    const time  = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const id = `ATT-${companyId}-${empId}-${today}`;

    // Compute working hours
    const { data: record } = await this.db.from('attendance').select('check_in_time').eq('id', id).maybeSingle();
    let workingHours = '';
    if (record?.check_in_time) {
      const parseTime = (t: string) => {
        const [hm, ampm] = t.split(' ');
        let [h, m] = hm.split(':').map(Number);
        if (ampm === 'PM' && h !== 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        return h * 60 + m;
      };
      const diff = parseTime(time) - parseTime(record.check_in_time as string);
      if (diff > 0) workingHours = `${Math.floor(diff / 60)}h ${diff % 60}m`;
    }

    const { data, error } = await this.db.from('attendance')
      .update({ check_out_time: time, location, working_hours: workingHours })
      .eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async getToday(companyId: string) {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await this.db.from('attendance').select('*')
      .eq('company_id', companyId).eq('date', today);
    if (error) throw new Error(error.message);
    return data || [];
  }

  async getEmployeeHistory(companyId: string, employeeId: string, from?: string, to?: string) {
    let q = this.db.from('attendance').select('*')
      .eq('company_id', companyId).eq('employee_id', employeeId);
    if (from) q = q.gte('date', from);
    if (to)   q = q.lte('date', to);
    const { data, error } = await q.order('date', { ascending: false });
    if (error) throw new Error(error.message);
    return data || [];
  }

  async getMonthlyStats(companyId: string, month: string) {
    const { data, error } = await this.db.from('attendance')
      .select('employee_id, employee_name, status')
      .eq('company_id', companyId)
      .gte('date', `${month}-01`)
      .lte('date', `${month}-31`);
    if (error) throw new Error(error.message);
    const grouped: Record<string, { name: string; present: number; absent: number; late: number; leave: number }> = {};
    for (const row of (data || [])) {
      const id = row.employee_id as string;
      if (!grouped[id]) grouped[id] = { name: row.employee_name as string, present: 0, absent: 0, late: 0, leave: 0 };
      const s = ((row.status as string) || '').toLowerCase();
      if (s === 'present')   grouped[id].present++;
      else if (s === 'absent')    grouped[id].absent++;
      else if (s === 'late')      grouped[id].late++;
      else if (s === 'on leave')  grouped[id].leave++;
    }
    return Object.entries(grouped).map(([id, stats]) => ({ employeeId: id, ...stats }));
  }

  async regularize(companyId: string, id: string, payload: Record<string, unknown>, adminId: string) {
    return this.update(companyId, id, { ...payload, is_regularized: true, regularized_by: adminId });
  }
}
