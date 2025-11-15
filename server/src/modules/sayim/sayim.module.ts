import { Module } from '@nestjs/common';
import { SayimController } from './sayim.controller';
import { SayimService } from './sayim.service';
import { SayimExportService } from './sayim-export.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [SayimController],
  providers: [SayimService, SayimExportService, PrismaService],
  exports: [SayimService],
})
export class SayimModule {}

