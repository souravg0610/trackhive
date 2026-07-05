import { NotificationsService } from './notifications.service';
import { RequestUser } from '../common/dto/request-user.dto';
export declare class NotificationsController {
    private svc;
    constructor(svc: NotificationsService);
    getAll(cid: string, u: RequestUser): Promise<any[]>;
    markRead(cid: string, id: string): Promise<any>;
    markAllRead(cid: string): Promise<{
        success: boolean;
    }>;
    push(cid: string, body: {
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
