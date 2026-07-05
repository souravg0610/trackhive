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
exports.GeofenceService = void 0;
const common_1 = require("@nestjs/common");
const base_service_1 = require("../common/dto/base.service");
let GeofenceService = class GeofenceService extends base_service_1.BaseService {
    constructor() { super('geofences'); }
    async getActive(companyId) {
        const { data, error } = await this.db.from('geofences').select('*')
            .eq('company_id', companyId).eq('status', 'Active').order('created_at', { ascending: false });
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async createZone(companyId, payload) {
        const id = 'GEO-' + crypto.randomUUID().slice(0, 8).toUpperCase();
        return this.create(companyId, {
            ...payload, id,
            status: payload.status || 'Active',
            created_on: new Date().toISOString().split('T')[0],
            last_updated: new Date().toISOString().split('T')[0],
            employees_count: payload.employeesCount || payload.employees_count || 0,
            alert_on_enter: payload.alertOnEnter ?? payload.alert_on_enter ?? true,
            alert_on_exit: payload.alertOnExit ?? payload.alert_on_exit ?? true,
        });
    }
    async updateZone(companyId, id, payload) {
        return this.update(companyId, id, { ...payload, last_updated: new Date().toISOString().split('T')[0] });
    }
    async checkPoint(companyId, lat, lng) {
        const { data } = await this.db.from('geofences').select('id, name, lat, lng, radius, status')
            .eq('company_id', companyId).eq('status', 'Active');
        const inside = [];
        const violations = [];
        for (const zone of (data || [])) {
            const dLat = (lat - zone.lat) * (Math.PI / 180);
            const dLng = (lng - zone.lng) * (Math.PI / 180);
            const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat * Math.PI / 180) * Math.cos(zone.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
            const dist = 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            if (dist <= zone.radius)
                inside.push(zone.name);
            else
                violations.push(zone.name);
        }
        return { inside, violations };
    }
};
exports.GeofenceService = GeofenceService;
exports.GeofenceService = GeofenceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], GeofenceService);
//# sourceMappingURL=geofences.service.js.map