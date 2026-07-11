import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { VisitsService } from './visits.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CompanyId } from '../common/decorators/current-user.decorator';

@ApiTags('Visits')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('visits')
export class VisitsController {
  constructor(private svc: VisitsService) {}
  @Get() findAll(@CompanyId() cid: string, @Query('page') p = 1, @Query('limit') l = 50) { return this.svc.paginate(cid, +p, +l); }
  @Get('by-employee/:id') byEmp(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.getByEmployee(cid, id); }
  @Get(':id') findOne(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.findOne(cid, id); }
  @Post() create(@CompanyId() cid: string, @Body() body: Record<string, unknown>) { return this.svc.create(cid, body); }
  @Put(':id') update(@CompanyId() cid: string, @Param('id') id: string, @Body() body: Record<string, unknown>) { return this.svc.update(cid, id, body); }
  @Put(':id/check-in') checkIn(@CompanyId() cid: string, @Param('id') id: string, @Body() body: { location?: string }) { return this.svc.checkIn(cid, id, body.location || ''); }
  @Put(':id/check-out') checkOut(@CompanyId() cid: string, @Param('id') id: string, @Body() body: { notes?: string }) { return this.svc.checkOut(cid, id, body.notes || ''); }
  @Delete(':id') remove(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.remove(cid, id); }
}
