import { EmployeesService } from './employees.service';
export declare class EmployeesController {
    private svc;
    constructor(svc: EmployeesService);
    findAll(cid: string): Promise<any[]>;
    byDept(cid: string, dept: string): Promise<any[]>;
    create(cid: string, body: Record<string, unknown>): Promise<any>;
    bulkImport(cid: string, body: {
        employees: Record<string, unknown>[];
    }): Promise<{
        succeeded: number;
        failed: number;
        total: number;
    }>;
    bulkGeneratePasswords(cid: string): Promise<{
        results: {
            name: string;
            email: string;
            tempPassword: string;
            success: boolean;
            error?: string;
        }[];
        succeeded: number;
        failed: number;
    }>;
    getOrgTree(cid: string): Promise<{
        id: unknown;
        name: unknown;
        role: unknown;
        department: unknown;
        email: unknown;
        avatar: unknown;
        workLocation: unknown;
        status: unknown;
        reportingManager: unknown;
        managerId: string;
        directReports: unknown[];
    }[]>;
    getDirectReports(cid: string, id: string): Promise<any[]>;
    getReportingManager(cid: string, id: string): Promise<{
        id: any;
        name: any;
        role: any;
        department: any;
        email: any;
        phone: any;
        avatar: any;
        work_location: any;
    }>;
    findOne(cid: string, id: string): Promise<any>;
    update(cid: string, id: string, body: Record<string, unknown>): Promise<any>;
    deactivate(cid: string, id: string): Promise<any>;
    generateTempPassword(cid: string, id: string): Promise<{
        success: boolean;
        email: string;
        name: string;
        tempPassword: string;
        message: string;
    }>;
    remove(cid: string, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
}
