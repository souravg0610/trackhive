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
exports.LeavesService = void 0;
const common_1 = require("@nestjs/common");
const base_service_1 = require("../common/dto/base.service");
let LeavesService = class LeavesService extends base_service_1.BaseService {
    constructor() { super('leaves'); }
    async apply(companyId, payload) {
        const id = 'LVA-' + crypto.randomUUID();
        const start = new Date(payload.startDate);
        const end = new Date(payload.endDate);
        const totalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1);
        return this.create(companyId, {
            ...payload, id, total_days: totalDays,
            status: 'pending', applied_on: new Date().toISOString().split('T')[0],
        });
    }
    async approve(companyId, id, approvedBy) {
        return this.update(companyId, id, {
            status: 'approved',
            approved_by: approvedBy,
            approved_at: new Date().toISOString(),
        });
    }
    async reject(companyId, id, reason) {
        return this.update(companyId, id, { status: 'rejected', rejection_reason: reason });
    }
    async getPending(companyId) {
        const { data, error } = await this.db.from('leaves').select('*')
            .eq('company_id', companyId).eq('status', 'pending').order('created_at');
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async getBalances(companyId, employeeId) {
        const { data, error } = await this.db.from('leave_balances')
            .select('*, leave_types(type_name, code)')
            .eq('company_id', companyId).eq('employee_id', employeeId);
        if (error)
            throw new Error(error.message);
        return data || [];
    }
};
exports.LeavesService = LeavesService;
exports.LeavesService = LeavesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], LeavesService);
//# sourceMappingURL=leaves.service.js.map