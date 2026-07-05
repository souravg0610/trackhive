"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceService = void 0;
const common_1 = require("@nestjs/common");
const base_service_1 = require("../common/dto/base.service");
let AttendanceService = class AttendanceService extends base_service_1.BaseService {
    constructor() { super('attendance'); }
    async resolveEmployeeId(companyId, authUserId, userEmail) {
        const { data: byAuthId } = await this.db
            .from('employees')
            .select('id, name, department')
            .eq('company_id', companyId)
            .eq('auth_user_id', authUserId)
            .maybeSingle();
        if (byAuthId)
            return { empId: byAuthId.id, empName: byAuthId.name, department: byAuthId.department || 'Operations' };
        const { data: byEmail } = await this.db
            .from('employees')
            .select('id, name, department')
            .eq('company_id', companyId)
            .ilike('email', userEmail)
            .maybeSingle();
        if (byEmail)
            return { empId: byEmail.id, empName: byEmail.name, department: byEmail.department || 'Operations' };
        return { empId: authUserId, empName: userEmail.split('@')[0], department: 'Operations' };
    }
    async punchIn(companyId, authUserId, userEmail, fallbackName, locationOverride, departmentOverride) {
        const { empId, empName, department } = await this.resolveEmployeeId(companyId, authUserId, userEmail);
        const today = new Date().toISOString().split('T')[0];
        const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        const id = `ATT-${companyId}-${empId}-${today}`;
        const { data: existing } = await this.db
            .from('attendance').select('check_in_time').eq('id', id).maybeSingle();
        if (existing?.check_in_time)
            throw new common_1.ConflictException('Already punched in today');
        const { data, error } = await this.db.from('attendance').upsert({
            id,
            company_id: companyId,
            employee_id: empId,
            employee_name: empName || fallbackName,
            department: departmentOverride || department,
            date: today,
            check_in_time: time,
            status: 'Present',
            location: locationOverride || '',
        }).select().single();
        if (error)
            throw new Error(error.message);
        return data;
    }
    async punchOut(companyId, authUserId, userEmail, location) {
        const { empId } = await this.resolveEmployeeId(companyId, authUserId, userEmail);
        const today = new Date().toISOString().split('T')[0];
        const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        const id = `ATT-${companyId}-${empId}-${today}`;
        const { data: record } = await this.db.from('attendance').select('check_in_time').eq('id', id).maybeSingle();
        let workingHours = '';
        if (record?.check_in_time) {
            const parseTime = (t) => {
                const [hm, ampm] = t.split(' ');
                let [h, m] = hm.split(':').map(Number);
                if (ampm === 'PM' && h !== 12)
                    h += 12;
                if (ampm === 'AM' && h === 12)
                    h = 0;
                return h * 60 + m;
            };
            const diff = parseTime(time) - parseTime(record.check_in_time);
            if (diff > 0)
                workingHours = `${Math.floor(diff / 60)}h ${diff % 60}m`;
        }
        const { data, error } = await this.db.from('attendance')
            .update({ check_out_time: time, location, working_hours: workingHours })
            .eq('id', id).select().single();
        if (error)
            throw new Error(error.message);
        return data;
    }
    async getToday(companyId) {
        const today = new Date().toISOString().split('T')[0];
        const { data, error } = await this.db.from('attendance').select('*')
            .eq('company_id', companyId).eq('date', today);
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async getEmployeeHistory(companyId, employeeId, from, to) {
        let q = this.db.from('attendance').select('*')
            .eq('company_id', companyId).eq('employee_id', employeeId);
        if (from)
            q = q.gte('date', from);
        if (to)
            q = q.lte('date', to);
        const { data, error } = await q.order('date', { ascending: false });
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async getMonthlyStats(companyId, month) {
        const { data, error } = await this.db.from('attendance')
            .select('employee_id, employee_name, status')
            .eq('company_id', companyId)
            .gte('date', `${month}-01`)
            .lte('date', `${month}-31`);
        if (error)
            throw new Error(error.message);
        const grouped = {};
        for (const row of (data || [])) {
            const id = row.employee_id;
            if (!grouped[id])
                grouped[id] = { name: row.employee_name, present: 0, absent: 0, late: 0, leave: 0 };
            const s = (row.status || '').toLowerCase();
            if (s === 'present')
                grouped[id].present++;
            else if (s === 'absent')
                grouped[id].absent++;
            else if (s === 'late')
                grouped[id].late++;
            else if (s === 'on leave')
                grouped[id].leave++;
        }
        return Object.entries(grouped).map(([id, stats]) => ({ employeeId: id, ...stats }));
    }
    async regularize(companyId, id, payload, adminId) {
        return this.update(companyId, id, { ...payload, is_regularized: true, regularized_by: adminId });
    }
};
exports.AttendanceService = AttendanceService;
exports.AttendanceService = AttendanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], AttendanceService);
//# sourceMappingURL=attendance.service.js.map