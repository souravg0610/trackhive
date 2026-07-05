import { GeofenceService } from './geofences.service';
export declare class GeofencesController {
    private svc;
    constructor(svc: GeofenceService);
    getAll(cid: string): Promise<any[]>;
    findOne(cid: string, id: string): Promise<any>;
    create(cid: string, body: Record<string, unknown>): Promise<any>;
    update(cid: string, id: string, body: Record<string, unknown>): Promise<any>;
    remove(cid: string, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
    checkPoint(cid: string, body: {
        lat: number;
        lng: number;
    }): Promise<{
        inside: string[];
        violations: string[];
    }>;
}
