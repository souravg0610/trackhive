import { Module } from '@nestjs/common';
import { ReportService } from './reports.service';
import { ReportsController } from './reports.controller';
@Module({
  controllers: [ReportsController],
  providers: [ReportService],
  exports: [ReportService],
})
export class ReportModule {}
