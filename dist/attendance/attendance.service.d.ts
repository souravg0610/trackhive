import { BaseService } from '../common/dto/base.service';
export declare class AttendanceService extends BaseService {
    constructor();
    resolveEmployeeId(companyId: string, authUserId: string, userEmail: string): Promise<{
        empId: string;
        empName: string;
        department: string;
    }>;
    punchIn(companyId: string, authUserId: string, userEmail: string, fallbackName: string, locationOverride?: string, departmentOverride?: string): Promise<any>;
    punchOut(companyId: string, authUserId: string, userEmail: string, location: string): Promise<any>;
    getToday(companyId: string): Promise<any[]>;
    getEmployeeHistory(companyId: string, employeeId: string, from?: string, to?: string): Promise<any[]>;
    getMonthlyStats(companyId: string, month: string): Promise<{
        name: string;
        present: number;
        absent: number;
        late: number;
        leave: number;
        employeeId: string;
    }[]>;
    regularize(companyId: string, id: string, payload: Record<string, unknown>, adminId: string): Promise<any>;
}
