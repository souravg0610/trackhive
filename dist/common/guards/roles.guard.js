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
exports.RolesGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const roles_decorator_1 = require("../decorators/roles.decorator");
const SYSTEM_ADMIN_ROLES = ['Super Administrator', 'Manager'];
const SYSTEM_SUPER_ONLY = ['Super Administrator'];
let RolesGuard = class RolesGuard {
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const requiredRoles = this.reflector.getAllAndOverride(roles_decorator_1.ROLES_KEY, [
            context.getHandler(), context.getClass(),
        ]);
        if (!requiredRoles?.length)
            return true;
        const request = context.switchToHttp().getRequest();
        const { user, method } = request;
        if (!user)
            throw new common_1.ForbiddenException('No user in request');
        if (user.role === 'Super Administrator')
            return true;
        const isAdminOnlyRoute = requiredRoles.every(r => SYSTEM_ADMIN_ROLES.includes(r));
        const isSuperOnlyRoute = requiredRoles.every(r => SYSTEM_SUPER_ONLY.includes(r));
        if (isSuperOnlyRoute) {
            throw new common_1.ForbiddenException('Only Super Administrator can perform this action');
        }
        if (isAdminOnlyRoute) {
            if (method === 'GET')
                return true;
            if (user.role === 'Manager')
                return true;
            throw new common_1.ForbiddenException('This action requires Manager or Super Administrator role');
        }
        const hasRole = requiredRoles.some(r => user.role === r);
        if (hasRole)
            return true;
        if (method === 'GET')
            return true;
        throw new common_1.ForbiddenException(`Insufficient permissions for this action`);
    }
};
exports.RolesGuard = RolesGuard;
exports.RolesGuard = RolesGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], RolesGuard);
//# sourceMappingURL=roles.guard.js.map