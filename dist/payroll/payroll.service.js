"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PayrollService = void 0;
const common_1 = require("@nestjs/common");
const base_service_1 = require("../common/dto/base.service");
function normalizeSalaryConfig(raw) {
    return {
        ctcMonthly: Number(raw.ctcMonthly ?? raw.ctc_monthly ?? 30000),
        optInEPF: Boolean(raw.optInEPF ?? raw.opt_in_epf ?? true),
        metroHRA: Boolean(raw.metroHRA ?? raw.metro_hra ?? true),
        customTds: Number(raw.customTds ?? raw.custom_tds ?? 0),
        mediclaimDeduction: Number(raw.mediclaimDeduction ?? raw.mediclaim_deduction ?? 1250),
        customAllowance: Number(raw.customAllowance ?? raw.custom_allowance ?? 0),
    };
}
function computePayslip(ctc, cfg) {
    const basic = Math.round(ctc * 0.40);
    const hra = Math.round(basic * (cfg.metroHRA ? 0.50 : 0.40));
    const conv = 1600;
    const special = Math.max(0, ctc - basic - hra - conv);
    const esic = ctc <= 21000 ? Math.round(ctc * 0.0075) : 0;
    const pf = cfg.optInEPF ? Math.round(Math.min(basic, 15000) * 0.12) : 0;
    const pt = ctc > 15000 ? 200 : 0;
    const gross = basic + hra + conv + special + cfg.customAllowance;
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
let PayrollService = class PayrollService extends base_service_1.BaseService {
    constructor() { super('payslips'); }
    async getSalaryConfig(companyId, employeeId) {
        const { data } = await this.db.from('salary_configs').select('*')
            .eq('company_id', companyId).eq('employee_id', employeeId).maybeSingle();
        return data;
    }
    async saveSalaryConfig(companyId, employeeId, rawBody) {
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
        if (error)
            throw new Error(error.message);
        return data;
    }
    async generatePayslip(companyId, employeeId, month, year, presentDays = 26) {
        const { data: cfg } = await this.db.from('salary_configs').select('*')
            .eq('company_id', companyId).eq('employee_id', employeeId).maybeSingle();
        if (!cfg)
            throw new common_1.NotFoundException('No salary config for this employee. Set it first via PUT /payroll/salary/:id');
        const config = normalizeSalaryConfig(cfg);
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
        if (error)
            throw new Error(error.message);
        return { ...data, breakdown: { earnings: calc.earnings, deductions: calc.deductions, gross: calc.gross, net: calc.net } };
    }
    async getPayslips(companyId, employeeId) {
        let q = this.db.from('payslips').select('*').eq('company_id', companyId);
        if (employeeId)
            q = q.eq('employee_id', employeeId);
        const { data, error } = await q.order('year', { ascending: false }).order('month', { ascending: false });
        if (error)
            throw new Error(error.message);
        return data || [];
    }
};
exports.PayrollService = PayrollService;
exports.PayrollService = PayrollService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PayrollService);
//# sourceMappingURL=payroll.service.js.map