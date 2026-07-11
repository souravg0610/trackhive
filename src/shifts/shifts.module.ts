import { Module } from '@nestjs/common';
import { ShiftService } from './shifts.service';
import { ShiftsController } from './shifts.controller';

@Module({
  controllers: [ShiftsController],
  providers: [ShiftService],
  exports: [ShiftService],
})
export class ShiftModule {}
