import { BaseService } from '../common/dto/base.service';
export declare class LeavesService extends BaseService {
    constructor();
    apply(companyId: string, payload: Record<string, unknown>): Promise<any>;
    approve(companyId: string, id: string, approvedBy: string): Promise<any>;
    reject(companyId: string, id: string, reason: string): Promise<any>;
    getPending(companyId: string): Promise<any[]>;
    getBalances(companyId: string, employeeId: string): Promise<any[]>;
}
