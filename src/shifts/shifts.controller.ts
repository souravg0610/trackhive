import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ShiftService } from './shifts.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CompanyId, CurrentUser } from '../common/decorators/current-user.decorator';
import { RequestUser } from '../common/dto/request-user.dto';

@ApiTags('Shifts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('shifts')
export class ShiftsController {
  constructor(private svc: ShiftService) {}
  @Get() @ApiOperation({ summary: 'List all shifts with employee assignments' }) getAll(@CompanyId() cid: string) { return this.svc.getAllWithAssignments(cid); }
  @Get('employee/:id') @ApiOperation({ summary: 'Shifts assigned to one employee' }) forEmployee(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.getForEmployee(cid, id); }
  @Get('me') @ApiOperation({ summary: 'Shifts for the logged-in employee' }) myShifts(@CompanyId() cid: string, @CurrentUser() u: RequestUser) { return this.svc.getForEmployee(cid, u.userId); }
  @Get(':id') findOne(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.findOne(cid, id); }
  @Post() @UseGuards(RolesGuard) @Roles('Super Administrator','Manager') create(@CompanyId() cid: string, @Body() body: Record<string, unknown>) { return this.svc.createShift(cid, body); }
  @Post(':id/assign') @UseGuards(RolesGuard) @Roles('Super Administrator','Manager') assign(@CompanyId() cid: string, @Param('id') id: string, @Body() body: { employeeIds: string[]; date?: string }) { return this.svc.assignEmployees(cid, id, body.employeeIds, body.date); }
  @Put(':id') @UseGuards(RolesGuard) @Roles('Super Administrator','Manager') update(@CompanyId() cid: string, @Param('id') id: string, @Body() body: Record<string, unknown>) { return this.svc.update(cid, id, body); }
  @Delete(':id') @UseGuards(RolesGuard) @Roles('Super Administrator') remove(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.remove(cid, id); }
}