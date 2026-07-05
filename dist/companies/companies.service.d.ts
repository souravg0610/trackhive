export declare class CompanyService {
    private get db();
    getMyCompany(companyId: string): Promise<any>;
    updateCompany(companyId: string, payload: Record<string, unknown>): Promise<any>;
    getSettings(companyId: string): Promise<Record<string, unknown>>;
    updateSetting(companyId: string, key: string, value: unknown): Promise<{
        success: boolean;
        key: string;
        value: unknown;
    }>;
    getOrgSettings(companyId: string): Promise<{
        rolePermissions: Record<string, string[]>;
        customRoles: string[];
        customDepartments: string[];
        customBranches: string[];
    }>;
    updateOrgSettings(companyId: string, payload: {
        rolePermissions?: Record<string, string[]>;
        customRoles?: string[];
        customDepartments?: string[];
        customBranches?: string[];
    }): Promise<{
        success: boolean;
    }>;
}
