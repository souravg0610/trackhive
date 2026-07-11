import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CompanyId } from '../common/decorators/current-user.decorator';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('tasks')
export class TasksController {
  constructor(private svc: TasksService) {}
  @Get() findAll(@CompanyId() cid: string, @Query('page') p = 1, @Query('limit') l = 50) { return this.svc.paginate(cid, +p, +l); }
  @Get('by-status/:status') byStatus(@CompanyId() cid: string, @Param('status') s: string) { return this.svc.getByStatus(cid, s); }
  @Get('by-employee/:id') byEmp(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.getByEmployee(cid, id); }
  @Get(':id') findOne(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.findOne(cid, id); }
  @Post() create(@CompanyId() cid: string, @Body() body: Record<string, unknown>) { return this.svc.create(cid, body); }
  @Put(':id') update(@CompanyId() cid: string, @Param('id') id: string, @Body() body: Record<string, unknown>) { return this.svc.update(cid, id, body); }
  @Put(':id/status') updateStatus(@CompanyId() cid: string, @Param('id') id: string, @Body() body: { status: string }) { return this.svc.updateStatus(cid, id, body.status); }
  @Delete(':id') remove(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.remove(cid, id); }
}
