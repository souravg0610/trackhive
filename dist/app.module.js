"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
require("dotenv/config");
require("reflect-metadata");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const auth_module_1 = require("./auth/auth.module");
const companies_module_1 = require("./companies/companies.module");
const users_module_1 = require("./users/users.module");
const employees_module_1 = require("./employees/employees.module");
const attendance_module_1 = require("./attendance/attendance.module");
const tasks_module_1 = require("./tasks/tasks.module");
const visits_module_1 = require("./visits/visits.module");
const leaves_module_1 = require("./leaves/leaves.module");
const payroll_module_1 = require("./payroll/payroll.module");
const notifications_module_1 = require("./notifications/notifications.module");
const geofences_module_1 = require("./geofences/geofences.module");
const shifts_module_1 = require("./shifts/shifts.module");
const reports_module_1 = require("./reports/reports.module");
const documents_module_1 = require("./documents/documents.module");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const response_interceptor_1 = require("./common/interceptors/response.interceptor");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            throttler_1.ThrottlerModule.forRoot([{
                    ttl: parseInt(process.env.THROTTLE_TTL || '60000'),
                    limit: parseInt(process.env.THROTTLE_LIMIT || '100'),
                }]),
            auth_module_1.AuthModule, companies_module_1.CompanyModule, users_module_1.UserModule, employees_module_1.EmployeesModule,
            attendance_module_1.AttendanceModule, tasks_module_1.TasksModule, visits_module_1.VisitsModule, leaves_module_1.LeavesModule,
            payroll_module_1.PayrollModule, notifications_module_1.NotificationsModule, geofences_module_1.GeofenceModule,
            shifts_module_1.ShiftModule, reports_module_1.ReportModule, documents_module_1.DocumentModule,
        ],
        providers: [
            { provide: core_1.APP_GUARD, useClass: throttler_1.ThrottlerGuard },
            { provide: core_1.APP_FILTER, useClass: http_exception_filter_1.AllExceptionsFilter },
            { provide: core_1.APP_INTERCEPTOR, useClass: response_interceptor_1.ResponseInterceptor },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map