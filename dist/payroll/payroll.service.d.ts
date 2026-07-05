import { BaseService } from '../common/dto/base.service';
export declare class PayrollService extends BaseService {
    constructor();
    getSalaryConfig(companyId: string, employeeId: string): Promise<any>;
    saveSalaryConfig(companyId: string, employeeId: string, rawBody: Record<string, unknown>): Promise<any>;
    generatePayslip(companyId: string, employeeId: string, month: number, year: number, presentDays?: number): Promise<any>;
    getPayslips(companyId: string, employeeId?: string): Promise<any[]>;
}
