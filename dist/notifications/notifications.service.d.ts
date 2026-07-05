import { BaseService } from '../common/dto/base.service';
export declare class NotificationsService extends BaseService {
    constructor();
    getForUser(companyId: string, _userId?: string): Promise<any[]>;
    markRead(companyId: string, id: string): Promise<any>;
    markAllRead(companyId: string): Promise<{
        success: boolean;
    }>;
    push(companyId: string, payload: {
        title: string;
        description: string;
        type: string;
        priority?: string;
        referenceId?: string;
        referenceType?: string;
        employeeName?: string;
        employeeRole?: string;
        location?: string;
    }): Promise<any>;
}
