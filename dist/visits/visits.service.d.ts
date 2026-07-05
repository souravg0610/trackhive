import { BaseService } from '../common/dto/base.service';
export declare class VisitsService extends BaseService {
    constructor();
    checkIn(companyId: string, visitId: string, location: string): Promise<any>;
    checkOut(companyId: string, visitId: string, notes: string): Promise<any>;
    getByEmployee(companyId: string, employeeId: string): Promise<any[]>;
}
