import { Module, forwardRef } from '@nestjs/common';
import { StokService } from './stok.service';
import { StokController } from './stok.controller';
import { PrismaService } from '../../common/prisma.service';
import { CodeTemplateModule } from '../code-template/code-template.module';

@Module({
  imports: [forwardRef(() => CodeTemplateModule)],
  controllers: [StokController],
  providers: [StokService, PrismaService],
  exports: [StokService],
})
export class StokModule {}

