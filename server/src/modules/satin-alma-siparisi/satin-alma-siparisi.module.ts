import { Module } from '@nestjs/common';
import { SatinAlmaSiparisiService } from './satin-alma-siparisi.service';
import { SatinAlmaSiparisiController } from './satin-alma-siparisi.controller';
import { PrismaModule } from '../../common/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SatinAlmaSiparisiController],
  providers: [SatinAlmaSiparisiService],
  exports: [SatinAlmaSiparisiService],
})
export class SatinAlmaSiparisiModule {}


