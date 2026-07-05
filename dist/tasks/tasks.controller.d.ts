import { TasksService } from './tasks.service';
export declare class TasksController {
    private svc;
    constructor(svc: TasksService);
    findAll(cid: string, p?: number, l?: number): Promise<{
        data: any[];
        meta: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    byStatus(cid: string, s: string): Promise<any[]>;
    byEmp(cid: string, id: string): Promise<any[]>;
    findOne(cid: string, id: string): Promise<any>;
    create(cid: string, body: Record<string, unknown>): Promise<any>;
    update(cid: string, id: string, body: Record<string, unknown>): Promise<any>;
    updateStatus(cid: string, id: string, body: {
        status: string;
    }): Promise<any>;
    remove(cid: string, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
}
