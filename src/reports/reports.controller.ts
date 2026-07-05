import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReportService } from './reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CompanyId } from '../common/decorators/current-user.decorator';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('reports')
export class ReportsController {
  constructor(private svc: ReportService) {}
  @Get('attendance') @ApiOperation({ summary: 'Attendance report for a month (YYYY-MM)' }) attendance(@CompanyId() cid: string, @Query('month') month: string) { return this.svc.getAttendanceReport(cid, month || new Date().toISOString().slice(0,7)); }
  @Get('visits') @ApiOperation({ summary: 'Visit report with optional date range' }) visits(@CompanyId() cid: string, @Query('from') from?: string, @Query('to') to?: string) { return this.svc.getVisitReport(cid, from, to); }
  @Get('leaves') @ApiOperation({ summary: 'Leave report for a year' }) leaves(@CompanyId() cid: string, @Query('year') year?: number) { return this.svc.getLeaveReport(cid, year || new Date().getFullYear()); }
  @Get('payroll') @ApiOperation({ summary: 'Payroll summary for month + year' }) payroll(@CompanyId() cid: string, @Query('month') month?: number, @Query('year') year?: number) { return this.svc.getPayrollReport(cid, month || new Date().getMonth()+1, year || new Date().getFullYear()); }
  @Get('tasks') @ApiOperation({ summary: 'Task completion report' }) tasks(@CompanyId() cid: string) { return this.svc.getTaskReport(cid); }
}
