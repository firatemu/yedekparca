import { Module, forwardRef } from '@nestjs/common';
import { CariService } from './cari.service';
import { CariController } from './cari.controller';
import { PrismaService } from '../../common/prisma.service';
import { CodeTemplateModule } from '../code-template/code-template.module';

@Module({
  imports: [forwardRef(() => CodeTemplateModule)],
  controllers: [CariController],
  providers: [CariService, PrismaService],
  exports: [CariService],
})
export class CariModule {}

