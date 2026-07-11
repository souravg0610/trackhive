import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DocumentService } from './documents.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CompanyId } from '../common/decorators/current-user.decorator';

@ApiTags('Documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('documents')
export class DocumentController {
  constructor(private readonly svc: DocumentService) {}
  @Get() findAll(@CompanyId() cid: string, @Query('page') page = 1, @Query('limit') limit = 50) { return this.svc.paginate(cid, +page, +limit); }
  @Get(':id') findOne(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.findOne(cid, id); }
  @Post() create(@CompanyId() cid: string, @Body() body: Record<string, unknown>) { return this.svc.create(cid, body); }
  @Put(':id') update(@CompanyId() cid: string, @Param('id') id: string, @Body() body: Record<string, unknown>) { return this.svc.update(cid, id, body); }
  @Delete(':id') remove(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.remove(cid, id); }
}
