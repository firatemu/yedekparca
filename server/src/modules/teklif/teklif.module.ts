import { Module } from '@nestjs/common';
import { TeklifController } from './teklif.controller';
import { TeklifService } from './teklif.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [TeklifController],
  providers: [TeklifService, PrismaService],
  exports: [TeklifService],
})
export class TeklifModule {}

