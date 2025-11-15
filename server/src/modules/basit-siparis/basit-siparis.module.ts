import { Module } from '@nestjs/common';
import { BasitSiparisService } from './basit-siparis.service';
import { BasitSiparisController } from './basit-siparis.controller';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [BasitSiparisController],
  providers: [BasitSiparisService, PrismaService],
  exports: [BasitSiparisService],
})
export class BasitSiparisModule {}

