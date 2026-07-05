import { BaseService } from '../common/dto/base.service';
export declare class ShiftService extends BaseService {
    constructor();
    getAllWithAssignments(companyId: string): Promise<{
        assignedEmployees: string[];
    }[]>;
    createShift(companyId: string, payload: Record<string, unknown>): Promise<any>;
    assignEmployees(companyId: string, shiftId: string, employeeIds: string[], assignedDate?: string): Promise<{
        success: boolean;
        assigned: number;
    }>;
    getForEmployee(companyId: string, employeeId: string): Promise<{
        shift_id: any;
        assigned_date: any;
        shifts: {
            shift_name: any;
            start_time: any;
            end_time: any;
            status: any;
            zone: any;
            location: any;
        }[];
    }[]>;
}
