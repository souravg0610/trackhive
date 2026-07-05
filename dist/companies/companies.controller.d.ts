import { CompanyService } from './companies.service';
export declare class CompaniesController {
    private svc;
    constructor(svc: CompanyService);
    getMe(cid: string): Promise<any>;
    update(cid: string, body: Record<string, unknown>): Promise<any>;
    getSettings(cid: string): Promise<Record<string, unknown>>;
    updateSetting(cid: string, body: {
        key: string;
        value: unknown;
    }): Promise<{
        success: boolean;
        key: string;
        value: unknown;
    }>;
    getOrgSettings(cid: string): Promise<{
        rolePermissions: Record<string, string[]>;
        customRoles: string[];
        customDepartments: string[];
        customBranches: string[];
    }>;
    updateOrgSettings(cid: string, body: Record<string, unknown>): Promise<{
        success: boolean;
    }>;
}
