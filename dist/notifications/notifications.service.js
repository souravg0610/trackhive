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
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const base_service_1 = require("../common/dto/base.service");
let NotificationsService = class NotificationsService extends base_service_1.BaseService {
    constructor() { super('notifications'); }
    async getForUser(companyId, _userId) {
        const { data, error } = await this.db
            .from('notifications')
            .select('*')
            .eq('company_id', companyId)
            .order('created_at', { ascending: false })
            .limit(50);
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async markRead(companyId, id) {
        const { data, error } = await this.db
            .from('notifications')
            .update({ read: true })
            .eq('company_id', companyId)
            .eq('id', id)
            .select()
            .single();
        if (error)
            throw new Error(error.message);
        return data;
    }
    async markAllRead(companyId) {
        const { error } = await this.db
            .from('notifications')
            .update({ read: true })
            .eq('company_id', companyId)
            .eq('read', false);
        if (error)
            throw new Error(error.message);
        return { success: true };
    }
    async push(companyId, payload) {
        const id = 'NTF-' + crypto.randomUUID();
        return this.create(companyId, {
            id,
            title: payload.title,
            description: payload.description,
            type: payload.type,
            priority: payload.priority || 'Low',
            reference_id: payload.referenceId || null,
            reference_type: payload.referenceType || null,
            employee_name: payload.employeeName || '',
            employee_role: payload.employeeRole || '',
            location: payload.location || '',
            read: false,
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map