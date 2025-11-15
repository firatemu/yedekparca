import { Module } from '@nestjs/common';
import { SiparisController } from './siparis.controller';
import { SiparisService } from './siparis.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [SiparisController],
  providers: [SiparisService, PrismaService],
  exports: [SiparisService],
})
export class SiparisModule {}

