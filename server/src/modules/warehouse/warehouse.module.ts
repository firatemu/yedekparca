import { Module, forwardRef } from '@nestjs/common';
import { WarehouseService } from './warehouse.service';
import { WarehouseController } from './warehouse.controller';
import { PrismaService } from '../../common/prisma.service';
import { CodeTemplateModule } from '../code-template/code-template.module';

@Module({
  imports: [forwardRef(() => CodeTemplateModule)],
  controllers: [WarehouseController],
  providers: [WarehouseService, PrismaService],
  exports: [WarehouseService],
})
export class WarehouseModule {}


