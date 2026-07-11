import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PayrollService } from './payroll.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CompanyId } from '../common/decorators/current-user.decorator';
import { RequestUser } from '../common/dto/request-user.dto';

@ApiTags('Payroll')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('payroll')
export class PayrollController {
  constructor(private svc: PayrollService) {}
  @Get('payslips') @Roles('Super Administrator','Manager') getPayslips(@CompanyId() cid: string, @Query('employeeId') eid?: string) { return this.svc.getPayslips(cid, eid); }
  @Get('salary/:employeeId') @Roles('Super Administrator','Manager') getSalary(@CompanyId() cid: string, @Param('employeeId') eid: string) { return this.svc.getSalaryConfig(cid, eid); }
  @Put('salary/:employeeId') @Roles('Super Administrator') saveSalary(@CompanyId() cid: string, @Param('employeeId') eid: string, @Body() body: Record<string, unknown>) { return this.svc.saveSalaryConfig(cid, eid, body); }
  @Post('generate') @Roles('Super Administrator') generate(@CompanyId() cid: string, @Body() body: { employeeId: string; month: number; year: number; presentDays?: number }) { return this.svc.generatePayslip(cid, body.employeeId, body.month, body.year, body.presentDays); }
}