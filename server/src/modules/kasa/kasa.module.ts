import { Module, forwardRef } from '@nestjs/common';
import { KasaService } from './kasa.service';
import { KasaController } from './kasa.controller';
import { PrismaService } from '../../common/prisma.service';
import { CodeTemplateModule } from '../code-template/code-template.module';

@Module({
  imports: [forwardRef(() => CodeTemplateModule)],
  controllers: [KasaController],
  providers: [KasaService, PrismaService],
  exports: [KasaService],
})
export class KasaModule {}
