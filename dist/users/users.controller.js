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
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const users_service_1 = require("./users.service");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const tenant_guard_1 = require("../common/guards/tenant.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let UsersController = class UsersController {
    constructor(svc) {
        this.svc = svc;
    }
    findAll(cid) {
        return this.svc.findAllWithRoles(cid);
    }
    getSuperAdmins(cid) {
        return this.svc.getSuperAdmins(cid);
    }
    transferSuperAdmin(cid, me, body) {
        return this.svc.transferSuperAdmin(cid, me.userId, body.toUserId, body.myNewRole || 'Manager');
    }
    changeRole(cid, me, targetId, body) {
        return this.svc.changeRole(cid, targetId, body.role, me.userId);
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('Super Administrator', 'Manager'),
    (0, swagger_1.ApiOperation)({ summary: 'List all users in your company with their roles' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('super-admins'),
    (0, roles_decorator_1.Roles)('Super Administrator', 'Manager'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all active Super Administrators in the company' }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "getSuperAdmins", null);
__decorate([
    (0, common_1.Put)('transfer-super-admin'),
    (0, roles_decorator_1.Roles)('Super Administrator'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Transfer Super Administrator role to another user',
        description: 'The current Super Admin is downgraded (to Manager by default). ' +
            'The target user is upgraded to Super Administrator. ' +
            'There will always be at least 1 Super Admin.',
    }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "transferSuperAdmin", null);
__decorate([
    (0, common_1.Put)(':id/role'),
    (0, roles_decorator_1.Roles)('Super Administrator'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Change a user\'s role',
        description: 'Cannot remove the last Super Administrator. ' +
            'To make someone Super Admin, use /transfer-super-admin instead.',
    }),
    __param(0, (0, current_user_decorator_1.CompanyId)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Param)('id')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, Object]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "changeRole", null);
exports.UsersController = UsersController = __decorate([
    (0, swagger_1.ApiTags)('Users & Roles'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('users'),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], UsersController);
//# sourceMappingURL=users.controller.js.map