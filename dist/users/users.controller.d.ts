import { UsersService } from './users.service';
import { RequestUser } from '../common/dto/request-user.dto';
export declare class UsersController {
    private svc;
    constructor(svc: UsersService);
    findAll(cid: string): Promise<{
        id: any;
        full_name: any;
        email: any;
        role: any;
        status: any;
        last_login_at: any;
        created_at: any;
    }[]>;
    getSuperAdmins(cid: string): Promise<{
        id: any;
        full_name: any;
        email: any;
        role: any;
        status: any;
        created_at: any;
    }[]>;
    transferSuperAdmin(cid: string, me: RequestUser, body: {
        toUserId: string;
        myNewRole?: string;
    }): Promise<{
        success: boolean;
        message: string;
        newSuperAdmin: {
            id: string;
            name: string;
            email: string;
        };
    }>;
    changeRole(cid: string, me: RequestUser, targetId: string, body: {
        role: string;
    }): Promise<{
        success: boolean;
        message: string;
        user: any;
    }>;
}
