import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { GeofenceService } from './geofences.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CompanyId } from '../common/decorators/current-user.decorator';

@ApiTags('Geofences')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('geofences')
export class GeofencesController {
  constructor(private svc: GeofenceService) {}
  @Get() @ApiOperation({ summary: 'List all active geofence zones' }) getAll(@CompanyId() cid: string) { return this.svc.getActive(cid); }
  @Get(':id') findOne(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.findOne(cid, id); }
  @Post() @UseGuards(RolesGuard) @Roles('Super Administrator','Manager') create(@CompanyId() cid: string, @Body() body: Record<string, unknown>) { return this.svc.createZone(cid, body); }
  @Put(':id') @UseGuards(RolesGuard) @Roles('Super Administrator','Manager') update(@CompanyId() cid: string, @Param('id') id: string, @Body() body: Record<string, unknown>) { return this.svc.updateZone(cid, id, body); }
  @Delete(':id') @UseGuards(RolesGuard) @Roles('Super Administrator') remove(@CompanyId() cid: string, @Param('id') id: string) { return this.svc.remove(cid, id); }
  @Post('check-point') @ApiOperation({ summary: 'Check if lat/lng is inside any geofence zone' })
  checkPoint(@CompanyId() cid: string, @Body() body: { lat: number; lng: number }) { return this.svc.checkPoint(cid, body.lat, body.lng); }
}
