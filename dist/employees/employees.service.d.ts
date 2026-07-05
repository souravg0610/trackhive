import { BaseService } from '../common/dto/base.service';
import { AuthService } from '../auth/auth.service';
export declare class EmployeesService extends BaseService {
    private authService;
    constructor(authService: AuthService);
    findAllWithStats(companyId: string): Promise<any[]>;
    getDirectReports(companyId: string, employeeId: string): Promise<any[]>;
    getReportingManager(companyId: string, employeeId: string): Promise<{
        id: any;
        name: any;
        role: any;
        department: any;
        email: any;
        phone: any;
        avatar: any;
        work_location: any;
    }>;
    getOrgTree(companyId: string): Promise<{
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
    createWithAccount(companyId: string, payload: Record<string, unknown>): Promise<any>;
    deactivate(companyId: string, id: string): Promise<any>;
    getByDepartment(companyId: string, department: string): Promise<any[]>;
    generateTempPassword(companyId: string, employeeId: string): Promise<{
        success: boolean;
        email: string;
        name: string;
        tempPassword: string;
        message: string;
    }>;
    bulkGenerateTempPasswords(companyId: string): Promise<{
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
}
