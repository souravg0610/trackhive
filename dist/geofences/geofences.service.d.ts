import { BaseService } from '../common/dto/base.service';
export declare class GeofenceService extends BaseService {
    constructor();
    getActive(companyId: string): Promise<any[]>;
    createZone(companyId: string, payload: Record<string, unknown>): Promise<any>;
    updateZone(companyId: string, id: string, payload: Record<string, unknown>): Promise<any>;
    checkPoint(companyId: string, lat: number, lng: number): Promise<{
        inside: string[];
        violations: string[];
    }>;
}
