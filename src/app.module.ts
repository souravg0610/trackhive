import 'dotenv/config';
import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AuthModule }          from './auth/auth.module';
import { CompanyModule }       from './companies/companies.module';
import { UserModule }          from './users/users.module';
import { EmployeesModule }     from './employees/employees.module';
import { AttendanceModule }    from './attendance/attendance.module';
import { TasksModule }         from './tasks/tasks.module';
import { VisitsModule }        from './visits/visits.module';
import { LeavesModule }        from './leaves/leaves.module';
import { PayrollModule }       from './payroll/payroll.module';
import { NotificationsModule } from './notifications/notifications.module';
import { GeofenceModule }      from './geofences/geofences.module';
import { ShiftModule }         from './shifts/shifts.module';
import { ReportModule }        from './reports/reports.module';
import { DocumentModule }      from './documents/documents.module';
import { JwtAuthGuard }        from './common/guards/jwt-auth.guard';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';

@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl:   parseInt(process.env.THROTTLE_TTL   || '60000'),
      limit: parseInt(process.env.THROTTLE_LIMIT || '100'),
    }]),
    AuthModule, CompanyModule, UserModule, EmployeesModule,
    AttendanceModule, TasksModule, VisitsModule, LeavesModule,
    PayrollModule, NotificationsModule, GeofenceModule,
    ShiftModule, ReportModule, DocumentModule,
  ],
  providers: [
    { provide: APP_GUARD,       useClass: ThrottlerGuard       },
    { provide: APP_FILTER,      useClass: AllExceptionsFilter  },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor  },
  ],
})
export class AppModule {}
