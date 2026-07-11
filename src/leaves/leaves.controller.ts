import { Controller, Get, Post, Put, Param, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { LeavesService } from './leaves.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CompanyId, CurrentUser } from '../common/decorators/current-user.decorator';
import { RequestUser } from '../common/dto/request-user.dto';

@ApiTags('Leaves')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('leaves')
export class LeavesController {
  constructor(private svc: LeavesService) {}

  @Get('pending') getPending(@CompanyId() cid: string) { return this.svc.getPending(cid); }
  @Get('balance/:employeeId') balance(@CompanyId() cid: string, @Param('employeeId') empId: string) { return this.svc.getBalances(cid, empId); }

  @Post('apply')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit a leave application' })
  apply(@CompanyId() cid: string, @Body() body: Record<string, unknown>) { return this.svc.apply(cid, body); }

  @Put(':id/approve')
  @ApiOperation({ summary: 'Approve a leave request' })
  approve(@CompanyId() cid: string, @Param('id') id: string, @CurrentUser() user: RequestUser) { return this.svc.approve(cid, id, user.userId); }

  @Put(':id/reject')
  @ApiOperation({ summary: 'Reject a leave request' })
  reject(@CompanyId() cid: string, @Param('id') id: string, @Body() body: { reason: string }) { return this.svc.reject(cid, id, body.reason); }
}
