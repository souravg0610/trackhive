import { LeavesService } from './leaves.service';
import { RequestUser } from '../common/dto/request-user.dto';
export declare class LeavesController {
    private svc;
    constructor(svc: LeavesService);
    getPending(cid: string): Promise<any[]>;
    balance(cid: string, empId: string): Promise<any[]>;
    apply(cid: string, body: Record<string, unknown>): Promise<any>;
    approve(cid: string, id: string, user: RequestUser): Promise<any>;
    reject(cid: string, id: string, body: {
        reason: string;
    }): Promise<any>;
}
