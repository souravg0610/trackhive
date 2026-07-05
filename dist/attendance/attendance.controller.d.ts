import { AttendanceService } from './attendance.service';
import { RequestUser } from '../common/dto/request-user.dto';
export declare class AttendanceController {
    private svc;
    constructor(svc: AttendanceService);
    today(cid: string): Promise<any[]>;
    monthlyStats(cid: string, month: string): Promise<{
        name: string;
        present: number;
        absent: number;
        late: number;
        leave: number;
        employeeId: string;
    }[]>;
    employeeHistory(cid: string, id: string, from?: string, to?: string): Promise<any[]>;
    punchIn(cid: string, user: RequestUser, body: {
        location?: string;
        department?: string;
    }): Promise<any>;
    punchOut(cid: string, user: RequestUser, body: {
        location?: string;
    }): Promise<any>;
    regularize(cid: string, id: string, user: RequestUser, body: Record<string, unknown>): Promise<any>;
}
