import { VisitsService } from './visits.service';
export declare class VisitsController {
    private svc;
    constructor(svc: VisitsService);
    findAll(cid: string, p?: number, l?: number): Promise<{
        data: any[];
        meta: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    byEmp(cid: string, id: string): Promise<any[]>;
    findOne(cid: string, id: string): Promise<any>;
    create(cid: string, body: Record<string, unknown>): Promise<any>;
    update(cid: string, id: string, body: Record<string, unknown>): Promise<any>;
    checkIn(cid: string, id: string, body: {
        location?: string;
    }): Promise<any>;
    checkOut(cid: string, id: string, body: {
        notes?: string;
    }): Promise<any>;
    remove(cid: string, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
}
