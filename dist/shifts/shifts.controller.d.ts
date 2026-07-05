import { ShiftService } from './shifts.service';
import { RequestUser } from '../common/dto/request-user.dto';
export declare class ShiftsController {
    private svc;
    constructor(svc: ShiftService);
    getAll(cid: string): Promise<{
        assignedEmployees: string[];
    }[]>;
    forEmployee(cid: string, id: string): Promise<{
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
    myShifts(cid: string, u: RequestUser): Promise<{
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
    findOne(cid: string, id: string): Promise<any>;
    create(cid: string, body: Record<string, unknown>): Promise<any>;
    assign(cid: string, id: string, body: {
        employeeIds: string[];
        date?: string;
    }): Promise<{
        success: boolean;
        assigned: number;
    }>;
    update(cid: string, id: string, body: Record<string, unknown>): Promise<any>;
    remove(cid: string, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
}
