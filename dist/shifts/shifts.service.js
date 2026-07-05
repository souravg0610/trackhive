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
exports.ShiftService = void 0;
const common_1 = require("@nestjs/common");
const base_service_1 = require("../common/dto/base.service");
let ShiftService = class ShiftService extends base_service_1.BaseService {
    constructor() { super('shifts'); }
    async getAllWithAssignments(companyId) {
        const { data: shifts, error } = await this.db.from('shifts').select('*')
            .eq('company_id', companyId).order('created_at', { ascending: false });
        if (error)
            throw new Error(error.message);
        const { data: assignments } = await this.db.from('shift_assignments').select('shift_id, employee_id, assigned_date')
            .eq('company_id', companyId);
        const assignMap = {};
        for (const a of (assignments || [])) {
            const sid = a.shift_id;
            if (!assignMap[sid])
                assignMap[sid] = [];
            assignMap[sid].push(a.employee_id);
        }
        return (shifts || []).map((s) => ({ ...s, assignedEmployees: assignMap[s.id] || [] }));
    }
    async createShift(companyId, payload) {
        const { data, error } = await this.db.from('shifts').insert({
            company_id: companyId,
            shift_name: payload.shiftName || payload.shift_name || payload.name || 'New Shift',
            start_time: payload.startTime || payload.start_time || '09:00',
            end_time: payload.endTime || payload.end_time || '18:00',
            location: payload.location || '',
            zone: payload.zone || '',
            shift_type: payload.shiftType || payload.shift_type || 'general',
            status: payload.status || 'upcoming',
            grace_minutes: payload.graceMinutes ?? payload.grace_minutes ?? 15,
        }).select().single();
        if (error)
            throw new Error(error.message);
        const empIds = (payload.employeeIds || payload.employee_ids || []);
        if (empIds.length && data) {
            const today = new Date().toISOString().split('T')[0];
            await this.db.from('shift_assignments').insert(empIds.map(eid => ({ company_id: companyId, shift_id: data.id, employee_id: eid, assigned_date: today })));
        }
        return data;
    }
    async assignEmployees(companyId, shiftId, employeeIds, assignedDate) {
        const date = assignedDate || new Date().toISOString().split('T')[0];
        const { error } = await this.db.from('shift_assignments').upsert(employeeIds.map(eid => ({ company_id: companyId, shift_id: shiftId, employee_id: eid, assigned_date: date })));
        if (error)
            throw new Error(error.message);
        return { success: true, assigned: employeeIds.length };
    }
    async getForEmployee(companyId, employeeId) {
        const { data, error } = await this.db.from('shift_assignments')
            .select('shift_id, assigned_date, shifts(shift_name, start_time, end_time, status, zone, location)')
            .eq('company_id', companyId).eq('employee_id', employeeId)
            .order('assigned_date', { ascending: false }).limit(20);
        if (error)
            throw new Error(error.message);
        return data || [];
    }
};
exports.ShiftService = ShiftService;
exports.ShiftService = ShiftService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], ShiftService);
//# sourceMappingURL=shifts.service.js.map