"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseService = void 0;
const common_1 = require("@nestjs/common");
const supabase_config_1 = require("../../config/supabase.config");
class BaseService {
    constructor(table) {
        this.db = (0, supabase_config_1.getAdminClient)();
        this.table = table;
    }
    query(companyId) {
        return this.db.from(this.table).select('*').eq('company_id', companyId);
    }
    async findAll(companyId, options) {
        let q = this.db.from(this.table).select('*').eq('company_id', companyId);
        if (options?.orderBy)
            q = q.order(options.orderBy, { ascending: options.ascending ?? false });
        if (options?.limit)
            q = q.limit(options.limit);
        const { data, error } = await q;
        if (error)
            throw new Error(error.message);
        return data || [];
    }
    async findOne(companyId, id) {
        const { data, error } = await this.db.from(this.table).select('*')
            .eq('company_id', companyId).eq('id', id).maybeSingle();
        if (error)
            throw new Error(error.message);
        if (!data)
            throw new common_1.NotFoundException(`${this.table} record not found`);
        return data;
    }
    async create(companyId, payload) {
        const { data, error } = await this.db.from(this.table)
            .insert({ ...payload, company_id: companyId })
            .select().single();
        if (error)
            throw new Error(error.message);
        return data;
    }
    async update(companyId, id, payload) {
        const { data, error } = await this.db.from(this.table)
            .update({ ...payload, updated_at: new Date().toISOString() })
            .eq('company_id', companyId).eq('id', id)
            .select().single();
        if (error)
            throw new Error(error.message);
        if (!data)
            throw new common_1.NotFoundException(`${this.table} record not found`);
        return data;
    }
    async remove(companyId, id) {
        const { error } = await this.db.from(this.table)
            .delete().eq('company_id', companyId).eq('id', id);
        if (error)
            throw new Error(error.message);
        return { deleted: true, id };
    }
    async paginate(companyId, page = 1, limit = 20, orderBy = 'created_at') {
        const from = (page - 1) * limit;
        const to = from + limit - 1;
        const { data, error, count } = await this.db.from(this.table)
            .select('*', { count: 'exact' })
            .eq('company_id', companyId)
            .order(orderBy, { ascending: false })
            .range(from, to);
        if (error)
            throw new Error(error.message);
        return {
            data: data || [],
            meta: { page, limit, total: count ?? 0, pages: Math.ceil((count ?? 0) / limit) },
        };
    }
}
exports.BaseService = BaseService;
//# sourceMappingURL=base.service.js.map