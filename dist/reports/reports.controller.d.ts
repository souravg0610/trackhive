import { ReportService } from './reports.service';
export declare class ReportsController {
    private svc;
    constructor(svc: ReportService);
    attendance(cid: string, month: string): Promise<{
        type: string;
        month: string;
        rows: any[];
        count: number;
    }>;
    visits(cid: string, from?: string, to?: string): Promise<{
        type: string;
        rows: any[];
        count: number;
    }>;
    leaves(cid: string, year?: number): Promise<{
        type: string;
        year: number;
        rows: any[];
        count: number;
    }>;
    payroll(cid: string, month?: number, year?: number): Promise<{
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
    tasks(cid: string): Promise<{
        type: string;
        rows: any[];
        count: number;
        byStatus: any;
    }>;
}
