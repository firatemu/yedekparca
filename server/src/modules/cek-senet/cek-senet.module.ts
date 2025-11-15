import { Module } from '@nestjs/common';
import { CekSenetController } from './cek-senet.controller';
import { CekSenetService } from './cek-senet.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [CekSenetController],
  providers: [CekSenetService, PrismaService],
  exports: [CekSenetService],
})
export class CekSenetModule {}

