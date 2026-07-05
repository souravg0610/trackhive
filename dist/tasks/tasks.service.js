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
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const base_service_1 = require("../common/dto/base.service");
let TasksService = class TasksService extends base_service_1.BaseService {
    constructor() { super('tasks'); }
    async getByStatus(companyId, status) {
        const { data, error } = await this.db.from('tasks').select('*')
            .eq('company_id', companyId).eq('status', status).order('created_at', { ascending: false });
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async getByEmployee(companyId, employeeId) {
        const { data, error } = await this.db.from('tasks').select('*')
            .eq('company_id', companyId).eq('employee_id', employeeId).order('due_date');
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async updateStatus(companyId, id, status) {
        const extra = status === 'Completed' ? { completed_at: new Date().toISOString(), progress: 100 } : {};
        return this.update(companyId, id, { status, ...extra });
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], TasksService);
//# sourceMappingURL=tasks.service.js.map