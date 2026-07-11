import {
  Controller, Get, Put, Param, Body,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CompanyId, CurrentUser } from '../common/decorators/current-user.decorator';
import { RequestUser } from '../common/dto/request-user.dto';

@ApiTags('Users & Roles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private svc: UsersService) {}

  // ── List all users ──────────────────────────────────────────
  @Get()
  @Roles('Super Administrator', 'Manager')
  @ApiOperation({ summary: 'List all users in your company with their roles' })
  findAll(@CompanyId() cid: string) {
    return this.svc.findAllWithRoles(cid);
  }

  // ── Who are the Super Admins? ───────────────────────────────
  @Get('super-admins')
  @Roles('Super Administrator', 'Manager')
  @ApiOperation({ summary: 'Get all active Super Administrators in the company' })
  getSuperAdmins(@CompanyId() cid: string) {
    return this.svc.getSuperAdmins(cid);
  }

  // ── Transfer Super Admin role ───────────────────────────────
  @Put('transfer-super-admin')
  @Roles('Super Administrator')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Transfer Super Administrator role to another user',
    description:
      'The current Super Admin is downgraded (to Manager by default). ' +
      'The target user is upgraded to Super Administrator. ' +
      'There will always be at least 1 Super Admin.',
  })
  transferSuperAdmin(
    @CompanyId() cid: string,
    @CurrentUser() me: RequestUser,
    @Body() body: { toUserId: string; myNewRole?: string },
  ) {
    return this.svc.transferSuperAdmin(
      cid,
      me.userId,
      body.toUserId,
      body.myNewRole || 'Manager',
    );
  }

  // ── Change any user's role ──────────────────────────────────
  @Put(':id/role')
  @Roles('Super Administrator')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Change a user\'s role',
    description:
      'Cannot remove the last Super Administrator. ' +
      'To make someone Super Admin, use /transfer-super-admin instead.',
  })
  changeRole(
    @CompanyId() cid: string,
    @CurrentUser() me: RequestUser,
    @Param('id') targetId: string,
    @Body() body: { role: string },
  ) {
    return this.svc.changeRole(cid, targetId, body.role, me.userId);
  }
}
