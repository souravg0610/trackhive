import { BaseService } from '../common/dto/base.service';
export declare class ReportService extends BaseService {
    constructor();
    getAttendanceReport(companyId: string, month: string): Promise<{
        type: string;
        month: string;
        rows: any[];
        count: number;
    }>;
    getVisitReport(companyId: string, from?: string, to?: string): Promise<{
        type: string;
        rows: any[];
        count: number;
    }>;
    getLeaveReport(companyId: string, year: number): Promise<{
        type: string;
        year: number;
        rows: any[];
        count: number;
    }>;
    getPayrollReport(companyId: string, month: number, year: number): Promise<{
        type: string;
        month: number;
        year: number;
        rows: any[];
        count: number;
        summary: {
            totalGross: any;
            totalNet: any;
            totalDeduct: any;
        };
    }>;
    getTaskReport(companyId: string): Promise<{
        type: string;
        rows: any[];
        count: number;
        byStatus: any;
    }>;
}
