import { Module } from '@nestjs/common';
import { FaturaService } from './fatura.service';
import { FaturaController } from './fatura.controller';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [FaturaController],
  providers: [FaturaService, PrismaService],
})
export class FaturaModule {}
