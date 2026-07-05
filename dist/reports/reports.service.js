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
exports.ReportService = void 0;
const common_1 = require("@nestjs/common");
const base_service_1 = require("../common/dto/base.service");
let ReportService = class ReportService extends base_service_1.BaseService {
    constructor() { super('reports'); }
    async getAttendanceReport(companyId, month) {
        const { data, error } = await this.db.from('attendance').select('*')
            .eq('company_id', companyId).gte('date', `${month}-01`).lte('date', `${month}-31`)
            .order('date', { ascending: false });
        if (error)
            throw new Error(error.message);
        return { type: 'attendance', month, rows: data || [], count: data?.length || 0 };
    }
    async getVisitReport(companyId, from, to) {
        let q = this.db.from('visits').select('*').eq('company_id', companyId);
        if (from)
            q = q.gte('created_at', from);
        if (to)
            q = q.lte('created_at', to);
        const { data, error } = await q.order('created_at', { ascending: false });
        if (error)
            throw new Error(error.message);
        return { type: 'visits', rows: data || [], count: data?.length || 0 };
    }
    async getLeaveReport(companyId, year) {
        const { data, error } = await this.db.from('leaves').select('*')
            .eq('company_id', companyId).gte('start_date', `${year}-01-01`).lte('end_date', `${year}-12-31`)
            .order('created_at', { ascending: false });
        if (error)
            throw new Error(error.message);
        return { type: 'leaves', year, rows: data || [], count: data?.length || 0 };
    }
    async getPayrollReport(companyId, month, year) {
        const { data, error } = await this.db.from('payslips').select('*')
            .eq('company_id', companyId).eq('month', month).eq('year', year);
        if (error)
            throw new Error(error.message);
        const rows = data || [];
        const totalGross = rows.reduce((s, r) => s + (r.gross_earnings || 0), 0);
        const totalNet = rows.reduce((s, r) => s + (r.net_pay || 0), 0);
        const totalDeduct = rows.reduce((s, r) => s + (r.total_deductions || 0), 0);
        return { type: 'payroll', month, year, rows, count: rows.length, summary: { totalGross, totalNet, totalDeduct } };
    }
    async getTaskReport(companyId) {
        const { data, error } = await this.db.from('tasks').select('*')
            .eq('company_id', companyId).order('created_at', { ascending: false });
        if (error)
            throw new Error(error.message);
        const rows = data || [];
        const byStatus = rows.reduce((acc, r) => {
            const s = r.status || 'unknown';
            acc[s] = (acc[s] || 0) + 1;
            return acc;
        }, {});
        return { type: 'tasks', rows, count: rows.length, byStatus };
    }
};
exports.ReportService = ReportService;
exports.ReportService = ReportService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], ReportService);
//# sourceMappingURL=reports.service.js.map