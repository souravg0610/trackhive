import { Injectable } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

@Injectable()
export class GeofenceService extends BaseService {
  constructor() { super('geofences'); }

  async getActive(companyId: string) {
    const { data, error } = await this.db.from('geofences').select('*')
      .eq('company_id', companyId).eq('status', 'Active').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data || [];
  }

  async createZone(companyId: string, payload: Record<string, unknown>) {
    const id = 'GEO-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    return this.create(companyId, {
      ...payload, id,
      status: payload.status || 'Active',
      created_on: new Date().toISOString().split('T')[0],
      last_updated: new Date().toISOString().split('T')[0],
      employees_count: payload.employeesCount || payload.employees_count || 0,
      alert_on_enter: payload.alertOnEnter ?? payload.alert_on_enter ?? true,
      alert_on_exit:  payload.alertOnExit  ?? payload.alert_on_exit  ?? true,
    });
  }

  async updateZone(companyId: string, id: string, payload: Record<string, unknown>) {
    return this.update(companyId, id, { ...payload, last_updated: new Date().toISOString().split('T')[0] });
  }

  async checkPoint(companyId: string, lat: number, lng: number): Promise<{ inside: string[]; violations: string[] }> {
    const { data } = await this.db.from('geofences').select('id, name, lat, lng, radius, status')
      .eq('company_id', companyId).eq('status', 'Active');
    const inside: string[] = [];
    const violations: string[] = [];
    for (const zone of (data || []) as Record<string, unknown>[]) {
      const dLat = (lat - (zone.lat as number)) * (Math.PI / 180);
      const dLng = (lng - (zone.lng as number)) * (Math.PI / 180);
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat * Math.PI / 180) * Math.cos((zone.lat as number) * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
      const dist = 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      if (dist <= (zone.radius as number)) inside.push(zone.name as string);
      else violations.push(zone.name as string);
    }
    return { inside, violations };
  }
}
