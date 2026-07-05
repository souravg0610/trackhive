import { Controller, Get, Put, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CompanyId, CurrentUser } from '../common/decorators/current-user.decorator';
import { RequestUser } from '../common/dto/request-user.dto';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('notifications')
export class NotificationsController {

  constructor(private svc: NotificationsService) {}

  @Get()
  getAll(
    @CompanyId() cid: string,
    @CurrentUser() u: RequestUser
  ) {
    return this.svc.getForUser(cid, u.userId);
  }


  @Put(':id/read')
  markRead(
    @CompanyId() cid: string,
    @Param('id') id: string
  ) {
    return this.svc.markRead(cid, id);
  }


  @Put('mark-all-read')
  markAllRead(
    @CompanyId() cid: string
  ) {
    return this.svc.markAllRead(cid);
  }


  @Post('push')
  push(
    @CompanyId() cid: string,
    @Body()
    body: {
      title: string;
      description: string;
      type: string;
      priority?: string;
      referenceId?: string;
      referenceType?: string;
      employeeName?: string;
      employeeRole?: string;
      location?: string;
    }
  ) {
    return this.svc.push(cid, body);
  }
}