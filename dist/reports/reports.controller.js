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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const reports_service_1 = require("./reports.service");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const tenant_guard_1 = require("../common/guards/tenant.guard");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let ReportsController = class ReportsController {
    constructor(svc) {
        this.svc = svc;
    }
    attendance(cid, month) { return this.svc.getAttendanceReport(cid, month || new Date().toISOString().slice(0, 7)); }
    visits(cid, from, to) { return this.svc.getVisitReport(cid, from, to); }
    leaves(cid, year) { return this.svc.getLeaveReport(cid, year || new Date().getFullYear()); }
    payroll(cid, month, year) { return this.svc.getPayrollReport(cid, month || new Date().getMonth() + 1, year || new Date().getFullYear()); }
    tasks(cid) { return this.svc.getTaskReport(cid); }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)('attendance'),
    (0, swagger_1.ApiOperation)({ summary: 'Attendance report for a month (YYYY-MM)' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Query)('month')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "attendance", null);
__decorate([
    (0, common_1.Get)('visits'),
    (0, swagger_1.ApiOperation)({ summary: 'Visit report with optional date range' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "visits", null);
__decorate([
    (0, common_1.Get)('leaves'),
    (0, swagger_1.ApiOperation)({ summary: 'Leave report for a year' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "leaves", null);
__decorate([
    (0, common_1.Get)('payroll'),
    (0, swagger_1.ApiOperation)({ summary: 'Payroll summary for month + year' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "payroll", null);
__decorate([
    (0, common_1.Get)('tasks'),
    (0, swagger_1.ApiOperation)({ summary: 'Task completion report' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "tasks", null);
exports.ReportsController = ReportsController = __decorate([
    (0, swagger_1.ApiTags)('Reports'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard),
    (0, common_1.Controller)('reports'),
    __metadata("design:paramtypes", [reports_service_1.ReportService])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map