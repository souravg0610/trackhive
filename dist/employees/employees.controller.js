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
exports.EmployeesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const employees_service_1 = require("./employees.service");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const tenant_guard_1 = require("../common/guards/tenant.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let EmployeesController = class EmployeesController {
    constructor(svc) {
        this.svc = svc;
    }
    findAll(cid) { return this.svc.findAllWithStats(cid); }
    byDept(cid, dept) {
        return this.svc.getByDepartment(cid, dept);
    }
    create(cid, body) {
        return this.svc.createWithAccount(cid, body);
    }
    async bulkImport(cid, body) {
        const results = await Promise.allSettled((body.employees || []).map((emp) => this.svc.create(cid, {
            id: emp.id || 'EMP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(),
            name: emp.name,
            role: emp.role || 'Field Agent',
            job_title: emp.jobTitle || emp.job_title || '',
            department: emp.department || 'Operations',
            status: emp.status || 'active',
            is_active: true,
            phone: emp.phone || '',
            email: emp.email || '',
            joining_date: emp.joiningDate || emp.joining_date || '',
            reporting_manager: emp.reportingManager || emp.reporting_manager || '',
            work_location: emp.workLocation || emp.work_location || '',
            address: emp.address || '',
            avatar: emp.avatar || '',
            marital_status: emp.maritalStatus || emp.marital_status || 'Single',
            created_by: 'Bulk Upload',
        })));
        const succeeded = results.filter(r => r.status === 'fulfilled').length;
        const failed = results.filter(r => r.status === 'rejected').length;
        return { succeeded, failed, total: results.length };
    }
    bulkGeneratePasswords(cid) {
        return this.svc.bulkGenerateTempPasswords(cid);
    }
    getOrgTree(cid) {
        return this.svc.getOrgTree(cid);
    }
    getDirectReports(cid, id) {
        return this.svc.getDirectReports(cid, id);
    }
    getReportingManager(cid, id) {
        return this.svc.getReportingManager(cid, id);
    }
    findOne(cid, id) {
        return this.svc.findOne(cid, id);
    }
    update(cid, id, body) {
        return this.svc.update(cid, id, body);
    }
    deactivate(cid, id) {
        return this.svc.deactivate(cid, id);
    }
    generateTempPassword(cid, id) {
        return this.svc.generateTempPassword(cid, id);
    }
    remove(cid, id) {
        return this.svc.remove(cid, id);
    }
};
exports.EmployeesController = EmployeesController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List all active employees' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('by-department/:dept'),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('dept')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "byDept", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('Super Administrator', 'Manager'),
    (0, swagger_1.ApiOperation)({ summary: 'Onboard new employee + create login account' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('bulk-import'),
    (0, roles_decorator_1.Roles)('Super Administrator', 'Manager'),
    (0, swagger_1.ApiOperation)({ summary: 'Bulk import employees from CSV upload' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EmployeesController.prototype, "bulkImport", null);
__decorate([
    (0, common_1.Post)('bulk-generate-passwords'),
    (0, roles_decorator_1.Roles)('Super Administrator'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Generate temp passwords for all employees' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "bulkGeneratePasswords", null);
__decorate([
    (0, common_1.Get)('org-tree'),
    (0, swagger_1.ApiOperation)({ summary: 'Get full org hierarchy tree for the company' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "getOrgTree", null);
__decorate([
    (0, common_1.Get)(':id/direct-reports'),
    (0, swagger_1.ApiOperation)({ summary: 'Get direct reports for a manager' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "getDirectReports", null);
__decorate([
    (0, common_1.Get)(':id/manager'),
    (0, swagger_1.ApiOperation)({ summary: 'Get reporting manager details for an employee' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "getReportingManager", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, roles_decorator_1.Roles)('Super Administrator', 'Manager'),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "update", null);
__decorate([
    (0, common_1.Put)(':id/deactivate'),
    (0, roles_decorator_1.Roles)('Super Administrator'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "deactivate", null);
__decorate([
    (0, common_1.Post)(':id/temp-password'),
    (0, roles_decorator_1.Roles)('Super Administrator', 'Manager'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Generate temp password for one employee' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "generateTempPassword", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('Super Administrator'),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "remove", null);
exports.EmployeesController = EmployeesController = __decorate([
    (0, swagger_1.ApiTags)('Employees'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('employees'),
    __metadata("design:paramtypes", [employees_service_1.EmployeesService])
], EmployeesController);
//# sourceMappingURL=employees.controller.js.map