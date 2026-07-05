import { DocumentService } from './documents.service';
export declare class DocumentController {
    private readonly svc;
    constructor(svc: DocumentService);
    findAll(cid: string, page?: number, limit?: number): Promise<{
        data: any[];
        meta: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    findOne(cid: string, id: string): Promise<any>;
    create(cid: string, body: Record<string, unknown>): Promise<any>;
    update(cid: string, id: string, body: Record<string, unknown>): Promise<any>;
    remove(cid: string, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
}
