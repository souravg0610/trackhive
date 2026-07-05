import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

interface SalaryConfig {
  ctcMonthly: number; optInEPF: boolean; metroHRA: boolean;
  customTds: number; mediclaimDeduction: number; customAllowance: number;
}

// Camelcase ↔ snake_case mapping for body coming from frontend
function normalizeSalaryConfig(raw: Record<string, unknown>): SalaryConfig {
  return {
    ctcMonthly:          Number(raw.ctcMonthly          ?? raw.ctc_monthly          ?? 30000),
    optInEPF:            Boolean(raw.optInEPF            ?? raw.opt_in_epf           ?? true),
    metroHRA:            Boolean(raw.metroHRA            ?? raw.metro_hra            ?? true),
    customTds:           Number(raw.customTds            ?? raw.custom_tds           ?? 0),
    mediclaimDeduction:  Number(raw.mediclaimDeduction   ?? raw.mediclaim_deduction  ?? 1250),
    customAllowance:     Number(raw.customAllowance      ?? raw.custom_allowance     ?? 0),
  };
}

function computePayslip(ctc: number, cfg: SalaryConfig) {
  const basic   = Math.round(ctc * 0.40);
  const hra     = Math.round(basic * (cfg.metroHRA ? 0.50 : 0.40));
  const conv    = 1600;
  const special = Math.max(0, ctc - basic - hra - conv);
  const esic    = ctc <= 21000 ? Math.round(ctc * 0.0075) : 0; // ESIC 0.75% if gross ≤ 21k
  const pf      = cfg.optInEPF ? Math.round(Math.min(basic, 15000) * 0.12) : 0; // PF capped at ₹15k basic
  const pt      = ctc > 15000 ? 200 : 0;
  const gross   = basic + hra + conv + special + cfg.customAllowance;
  const deductions = { pf, pt, tds: cfg.customTds, mediclaim: cfg.mediclaimDeduction, esic };
  const totalDeduct = pf + pt + cfg.customTds + cfg.mediclaimDeduction + esic;
  return {
    earnings: { basic, hra, conveyance: conv, special, other: cfg.customAllowance },
    deductions,
    gross,
    net: gross - totalDeduct,
    totalDeduct,
  };
}

@Injectable()
export class PayrollService extends BaseService {
  constructor() { super('payslips'); }

  async getSalaryConfig(companyId: string, employeeId: string) {
    const { data } = await this.db.from('salary_configs').select('*')
      .eq('company_id', companyId).eq('employee_id', employeeId).maybeSingle();
    return data;
  }

  // BUG FIX: normalize camelCase / snake_case body before saving
  async saveSalaryConfig(companyId: string, employeeId: string, rawBody: Record<string, unknown>) {
    const config = normalizeSalaryConfig(rawBody);
    const id = `SC-${employeeId}`;
    const { data, error } = await this.db.from('salary_configs').upsert({
      id, company_id: companyId, employee_id: employeeId,
      ctc_monthly: config.ctcMonthly,
      opt_in_epf: config.optInEPF,
      metro_hra: config.metroHRA,
      custom_tds: config.customTds,
      mediclaim_deduction: config.mediclaimDeduction,
      custom_allowance: config.customAllowance,
      updated_at: new Date().toISOString(),
    }).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async generatePayslip(companyId: string, employeeId: string, month: number, year: number, presentDays = 26) {
    const { data: cfg } = await this.db.from('salary_configs').select('*')
      .eq('company_id', companyId).eq('employee_id', employeeId).maybeSingle();
    if (!cfg) throw new NotFoundException('No salary config for this employee. Set it first via PUT /payroll/salary/:id');

    const config = normalizeSalaryConfig(cfg as Record<string, unknown>);
    const calc = computePayslip(config.ctcMonthly, config);
    const id = crypto.randomUUID();

    const { data, error } = await this.db.from('payslips').upsert({
      id, company_id: companyId, employee_id: employeeId,
      month, year,
      present_days: presentDays,
      working_days: 26,
      gross_earnings: calc.gross,
      net_pay: calc.net,
      total_deductions: calc.totalDeduct,
      earnings_json: calc.earnings,
      deductions_json: calc.deductions,
      status: 'processed',
      generated_at: new Date().toISOString(),
      pay_date: new Date().toISOString().split('T')[0],
    }).select().single();
    if (error) throw new Error(error.message);
    return { ...data, breakdown: { earnings: calc.earnings, deductions: calc.deductions, gross: calc.gross, net: calc.net } };
  }

  async getPayslips(companyId: string, employeeId?: string) {
    let q = this.db.from('payslips').select('*').eq('company_id', companyId);
    if (employeeId) q = q.eq('employee_id', employeeId);
    const { data, error } = await q.order('year', { ascending: false }).order('month', { ascending: false });
    if (error) throw new Error(error.message);
    return data || [];
  }
}
