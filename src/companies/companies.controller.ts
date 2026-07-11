import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CompanyService } from './companies.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CompanyId } from '../common/decorators/current-user.decorator';

@ApiTags('Company')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('companies')
export class CompaniesController {
  constructor(private svc: CompanyService) {}
  @Get('me') @ApiOperation({ summary: 'Get your company profile' }) getMe(@CompanyId() cid: string) { return this.svc.getMyCompany(cid); }
  @Put('me') @UseGuards(RolesGuard) @Roles('Super Administrator') update(@CompanyId() cid: string, @Body() body: Record<string, unknown>) { return this.svc.updateCompany(cid, body); }
  @Get('settings') getSettings(@CompanyId() cid: string) { return this.svc.getSettings(cid); }
  @Put('settings') @UseGuards(RolesGuard) @Roles('Super Administrator') updateSetting(@CompanyId() cid: string, @Body() body: { key: string; value: unknown }) { return this.svc.updateSetting(cid, body.key, body.value); }
  @Get('org-settings') getOrgSettings(@CompanyId() cid: string) { return this.svc.getOrgSettings(cid); }
  @Put('org-settings') @UseGuards(RolesGuard) @Roles('Super Administrator') updateOrgSettings(@CompanyId() cid: string, @Body() body: Record<string, unknown>) { return this.svc.updateOrgSettings(cid, body); }
}
