import { BaseService } from '../common/dto/base.service';
export declare class TasksService extends BaseService {
    constructor();
    getByStatus(companyId: string, status: string): Promise<any[]>;
    getByEmployee(companyId: string, employeeId: string): Promise<any[]>;
    updateStatus(companyId: string, id: string, status: string): Promise<any>;
}
