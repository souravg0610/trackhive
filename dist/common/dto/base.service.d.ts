import { SupabaseClient } from '@supabase/supabase-js';
export declare class BaseService {
    protected readonly db: SupabaseClient;
    protected readonly table: string;
    constructor(table: string);
    protected query(companyId: string): import("@supabase/postgrest-js").PostgrestFilterBuilder<any, any, any, any[], string, unknown, "GET", false>;
    findAll(companyId: string, options?: {
        orderBy?: string;
        ascending?: boolean;
        limit?: number;
    }): Promise<any[]>;
    findOne(companyId: string, id: string): Promise<any>;
    create(companyId: string, payload: Record<string, unknown>): Promise<any>;
    update(companyId: string, id: string, payload: Record<string, unknown>): Promise<any>;
    remove(companyId: string, id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
    paginate(companyId: string, page?: number, limit?: number, orderBy?: string): Promise<{
        data: any[];
        meta: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
}
