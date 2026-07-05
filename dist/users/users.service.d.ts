import { BaseService } from '../common/dto/base.service';
export declare class UsersService extends BaseService {
    constructor();
    private countSuperAdmins;
    getSuperAdmins(companyId: string): Promise<{
        id: any;
        full_name: any;
        email: any;
        role: any;
        status: any;
        created_at: any;
    }[]>;
    transferSuperAdmin(companyId: string, fromUserId: string, toUserId: string, newRoleForOld?: string): Promise<{
        success: boolean;
        message: string;
        newSuperAdmin: {
            id: string;
            name: string;
            email: string;
        };
    }>;
    changeRole(companyId: string, targetUserId: string, newRole: string, requestingUserId: string): Promise<{
        success: boolean;
        message: string;
        user: any;
    }>;
    findAllWithRoles(companyId: string): Promise<{
        id: any;
        full_name: any;
        email: any;
        role: any;
        status: any;
        last_login_at: any;
        created_at: any;
    }[]>;
}
