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
exports.AttendanceController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const attendance_service_1 = require("./attendance.service");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const tenant_guard_1 = require("../common/guards/tenant.guard");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let AttendanceController = class AttendanceController {
    constructor(svc) {
        this.svc = svc;
    }
    today(cid) { return this.svc.getToday(cid); }
    monthlyStats(cid, month) { return this.svc.getMonthlyStats(cid, month); }
    employeeHistory(cid, id, from, to) { return this.svc.getEmployeeHistory(cid, id, from, to); }
    punchIn(cid, user, body) {
        return this.svc.punchIn(cid, user.userId, user.email, user.name, body.location, body.department);
    }
    punchOut(cid, user, body) {
        return this.svc.punchOut(cid, user.userId, user.email, body.location || '');
    }
    regularize(cid, id, user, body) {
        return this.svc.regularize(cid, id, body, user.userId);
    }
};
exports.AttendanceController = AttendanceController;
__decorate([
    (0, common_1.Get)('today'),
    (0, swagger_1.ApiOperation)({ summary: "Today's attendance for all employees" }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "today", null);
__decorate([
    (0, common_1.Get)('stats/:month'),
    (0, swagger_1.ApiOperation)({ summary: 'Monthly attendance stats (YYYY-MM)' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('month')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "monthlyStats", null);
__decorate([
    (0, common_1.Get)('employee/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Attendance history for one employee' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "employeeHistory", null);
__decorate([
    (0, common_1.Post)('punch-in'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Employee punch in — resolves EMP id from auth token' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "punchIn", null);
__decorate([
    (0, common_1.Post)('punch-out'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Employee punch out' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "punchOut", null);
__decorate([
    (0, common_1.Put)(':id/regularize'),
    (0, swagger_1.ApiOperation)({ summary: 'Admin regularize an attendance record' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "regularize", null);
exports.AttendanceController = AttendanceController = __decorate([
    (0, swagger_1.ApiTags)('Attendance'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard),
    (0, common_1.Controller)('attendance'),
    __metadata("design:paramtypes", [attendance_service_1.AttendanceService])
], AttendanceController);
//# sourceMappingURL=attendance.controller.js.map