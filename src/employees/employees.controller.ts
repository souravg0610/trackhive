import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { EmployeesService } from './employees.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CompanyId } from '../common/decorators/current-user.decorator';

@ApiTags('Employees')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('employees')
export class EmployeesController {
  constructor(private svc: EmployeesService) {}

  // ── Static routes FIRST (before any :id routes) ──────────────

  @Get()
  @ApiOperation({ summary: 'List all active employees' })
  findAll(@CompanyId() cid: string) { return this.svc.findAllWithStats(cid); }

  @Get('by-department/:dept')
  byDept(@CompanyId() cid: string, @Param('dept') dept: string) {
    return this.svc.getByDepartment(cid, dept);
  }

  @Post()
  @Roles('Super Administrator', 'Manager')
  @ApiOperation({ summary: 'Onboard new employee + create login account' })
  create(@CompanyId() cid: string, @Body() body: Record<string, unknown>) {
    return this.svc.createWithAccount(cid, body);
  }

  @Post('bulk-import')
  @Roles('Super Administrator', 'Manager')
  @ApiOperation({ summary: 'Bulk import employees from CSV upload' })
  async bulkImport(@CompanyId() cid: string, @Body() body: { employees: Record<string, unknown>[] }) {
    const results = await Promise.allSettled(
      (body.employees || []).map((emp: Record<string, unknown>) =>
        this.svc.create(cid, {
          id:                emp.id || 'EMP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase(),
          name:              emp.name,
          role:              emp.role || 'Field Agent',
          job_title:         emp.jobTitle || emp.job_title || '',
          department:        emp.department || 'Operations',
          status:            emp.status || 'active',
          is_active:         true,
          phone:             emp.phone || '',
          email:             emp.email || '',
          joining_date:      emp.joiningDate || emp.joining_date || '',
          reporting_manager: emp.reportingManager || emp.reporting_manager || '',
          work_location:     emp.workLocation || emp.work_location || '',
          address:           emp.address || '',
          avatar:            emp.avatar || '',
          marital_status:    emp.maritalStatus || emp.marital_status || 'Single',
          created_by:        'Bulk Upload',
        })
      )
    );
    const succeeded = results.filter(r => r.status === 'fulfilled').length;
    const failed    = results.filter(r => r.status === 'rejected').length;
    return { succeeded, failed, total: results.length };
  }

  @Post('bulk-generate-passwords')
  @Roles('Super Administrator')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate temp passwords for all employees' })
  bulkGeneratePasswords(@CompanyId() cid: string) {
    return this.svc.bulkGenerateTempPasswords(cid);
  }

  // ── Hierarchy routes ─────────────────────────────────────────

  @Get('org-tree')
  @ApiOperation({ summary: 'Get full org hierarchy tree for the company' })
  getOrgTree(@CompanyId() cid: string) {
    return this.svc.getOrgTree(cid);
  }

  @Get(':id/direct-reports')
  @ApiOperation({ summary: 'Get direct reports for a manager' })
  getDirectReports(@CompanyId() cid: string, @Param('id') id: string) {
    return this.svc.getDirectReports(cid, id);
  }

  @Get(':id/manager')
  @ApiOperation({ summary: 'Get reporting manager details for an employee' })
  getReportingManager(@CompanyId() cid: string, @Param('id') id: string) {
    return this.svc.getReportingManager(cid, id);
  }

  // ── Dynamic :id routes LAST ───────────────────────────────────

  @Get(':id')
  findOne(@CompanyId() cid: string, @Param('id') id: string) {
    return this.svc.findOne(cid, id);
  }

  @Put(':id')
  @Roles('Super Administrator', 'Manager')
  update(@CompanyId() cid: string, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.svc.update(cid, id, body);
  }

  @Put(':id/deactivate')
  @Roles('Super Administrator')
  @HttpCode(HttpStatus.OK)
  deactivate(@CompanyId() cid: string, @Param('id') id: string) {
    return this.svc.deactivate(cid, id);
  }

  @Post(':id/temp-password')
  @Roles('Super Administrator', 'Manager')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate temp password for one employee' })
  generateTempPassword(@CompanyId() cid: string, @Param('id') id: string) {
    return this.svc.generateTempPassword(cid, id);
  }

  @Delete(':id')
  @Roles('Super Administrator')
  remove(@CompanyId() cid: string, @Param('id') id: string) {
    return this.svc.remove(cid, id);
  }
}