import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CompanyId, CurrentUser } from '../common/decorators/current-user.decorator';
import { RequestUser } from '../common/dto/request-user.dto';

@ApiTags('Attendance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private svc: AttendanceService) {}

  @Get('today')
  @ApiOperation({ summary: "Today's attendance for all employees" })
  today(@CompanyId() cid: string) { return this.svc.getToday(cid); }

  @Get('stats/:month')
  @ApiOperation({ summary: 'Monthly attendance stats (YYYY-MM)' })
  monthlyStats(@CompanyId() cid: string, @Param('month') month: string) { return this.svc.getMonthlyStats(cid, month); }

  @Get('employee/:id')
  @ApiOperation({ summary: 'Attendance history for one employee' })
  employeeHistory(
    @CompanyId() cid: string, @Param('id') id: string,
    @Query('from') from?: string, @Query('to') to?: string,
  ) { return this.svc.getEmployeeHistory(cid, id, from, to); }

  @Post('punch-in')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Employee punch in — resolves EMP id from auth token' })
  punchIn(
    @CompanyId() cid: string,
    @CurrentUser() user: RequestUser,
    @Body() body: { location?: string; department?: string },
  ) {
    // BUG FIX: pass email so service can resolve EMP... id from employees table
    return this.svc.punchIn(cid, user.userId, user.email, user.name, body.location, body.department);
  }

  @Post('punch-out')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Employee punch out' })
  punchOut(
    @CompanyId() cid: string,
    @CurrentUser() user: RequestUser,
    @Body() body: { location?: string },
  ) {
    // BUG FIX: pass email for employee resolution
    return this.svc.punchOut(cid, user.userId, user.email, body.location || '');
  }

  @Put(':id/regularize')
  @ApiOperation({ summary: 'Admin regularize an attendance record' })
  regularize(@CompanyId() cid: string, @Param('id') id: string, @CurrentUser() user: RequestUser, @Body() body: Record<string, unknown>) {
    return this.svc.regularize(cid, id, body, user.userId);
  }
}
