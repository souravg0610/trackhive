import { PayrollService } from './payroll.service';
export declare class PayrollController {
    private svc;
    constructor(svc: PayrollService);
    getPayslips(cid: string, eid?: string): Promise<any[]>;
    getSalary(cid: string, eid: string): Promise<any>;
    saveSalary(cid: string, eid: string, body: Record<string, unknown>): Promise<any>;
    generate(cid: string, body: {
        employeeId: string;
        month: number;
        year: number;
        presentDays?: number;
    }): Promise<any>;
}
