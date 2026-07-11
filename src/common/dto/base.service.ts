/**
 * BaseService — shared CRUD helpers for every module.
 * All queries are automatically scoped to companyId (tenant isolation).
 */
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { getAdminClient } from '../../config/supabase.config';
import { SupabaseClient } from '@supabase/supabase-js';

export class BaseService {
  protected readonly db: SupabaseClient = getAdminClient();
  protected readonly table: string;

  constructor(table: string) {
    this.table = table;
  }

  protected query(companyId: string) {
    return this.db.from(this.table).select('*').eq('company_id', companyId);
  }

  async findAll(companyId: string, options?: { orderBy?: string; ascending?: boolean; limit?: number }) {
    let q = this.db.from(this.table).select('*').eq('company_id', companyId);
    if (options?.orderBy) q = q.order(options.orderBy, { ascending: options.ascending ?? false });
    if (options?.limit)   q = q.limit(options.limit);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return data || [];
  }

  async findOne(companyId: string, id: string) {
    const { data, error } = await this.db.from(this.table).select('*')
      .eq('company_id', companyId).eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw new NotFoundException(`${this.table} record not found`);
    return data;
  }

  async create(companyId: string, payload: Record<string, unknown>) {
    const { data, error } = await this.db.from(this.table)
      .insert({ ...payload, company_id: companyId })
      .select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async update(companyId: string, id: string, payload: Record<string, unknown>) {
    const { data, error } = await this.db.from(this.table)
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('company_id', companyId).eq('id', id)
      .select().single();
    if (error) throw new Error(error.message);
    if (!data) throw new NotFoundException(`${this.table} record not found`);
    return data;
  }

  async remove(companyId: string, id: string) {
    const { error } = await this.db.from(this.table)
      .delete().eq('company_id', companyId).eq('id', id);
    if (error) throw new Error(error.message);
    return { deleted: true, id };
  }

  async paginate(companyId: string, page = 1, limit = 20, orderBy = 'created_at') {
    const from = (page - 1) * limit;
    const to   = from + limit - 1;
    const { data, error, count } = await this.db.from(this.table)
      .select('*', { count: 'exact' })
      .eq('company_id', companyId)
      .order(orderBy, { ascending: false })
      .range(from, to);
    if (error) throw new Error(error.message);
    return {
      data: data || [],
      meta: { page, limit, total: count ?? 0, pages: Math.ceil((count ?? 0) / limit) },
    };
  }
}
