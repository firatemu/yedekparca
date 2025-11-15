import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto';
import { CodeTemplateService } from '../code-template/code-template.service';

@Injectable()
export class WarehouseService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => CodeTemplateService))
    private codeTemplateService: CodeTemplateService,
  ) {}

  async findAll(active?: boolean) {
    const where: any = {};
    if (active !== undefined) {
      where.active = active;
    }

    return this.prisma.warehouse.findMany({
      where,
      include: {
        _count: {
          select: {
            locations: true,
            stockMoves: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id },
      include: {
        locations: {
          where: { active: true },
          orderBy: { code: 'asc' },
        },
        _count: {
          select: {
            locations: true,
            productLocationStocks: true,
          },
        },
      },
    });

    if (!warehouse) {
      throw new NotFoundException('Depo bulunamadı');
    }

    return warehouse;
  }

  async findByCode(code: string) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { code },
      include: {
        locations: {
          where: { active: true },
          orderBy: { code: 'asc' },
        },
      },
    });

    if (!warehouse) {
      throw new NotFoundException('Depo bulunamadı');
    }

    return warehouse;
  }

  async create(createDto: CreateWarehouseDto) {
    let code = createDto.code;

    // Eğer kod girilmemişse, otomatik kod üret
    if (!code || code.trim() === '') {
      try {
        code = await this.codeTemplateService.getNextCode('WAREHOUSE');
      } catch (error) {
        throw new BadRequestException(
          'Otomatik kod oluşturulamadı. Lütfen manuel kod girin veya "Numara Şablonları" ayarlarını kontrol edin.',
        );
      }
    }

    // Kod benzersizliği kontrolü
    const existing = await this.prisma.warehouse.findUnique({
      where: { code },
    });

    if (existing) {
      throw new BadRequestException('Bu depo kodu zaten kullanılıyor');
    }

    return this.prisma.warehouse.create({
      data: {
        code,
        name: createDto.name,
        active: createDto.active ?? true,
        address: createDto.address,
        phone: createDto.phone,
        manager: createDto.manager,
      },
    });
  }

  async update(id: string, updateDto: UpdateWarehouseDto) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id },
    });

    if (!warehouse) {
      throw new NotFoundException('Depo bulunamadı');
    }

    // Kod değiştiriliyorsa benzersizlik kontrolü
    if (updateDto.code && updateDto.code !== warehouse.code) {
      const existing = await this.prisma.warehouse.findUnique({
        where: { code: updateDto.code },
      });

      if (existing) {
        throw new BadRequestException('Bu depo kodu zaten kullanılıyor');
      }
    }

    return this.prisma.warehouse.update({
      where: { id },
      data: updateDto,
    });
  }

  async remove(id: string) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            locations: true,
            productLocationStocks: true,
            stockMoves: true,
          },
        },
      },
    });

    if (!warehouse) {
      throw new NotFoundException('Depo bulunamadı');
    }

    if (warehouse._count.locations > 0) {
      throw new BadRequestException('Bu depoda raflar bulunuyor. Önce rafları silin.');
    }

    if (warehouse._count.productLocationStocks > 0) {
      throw new BadRequestException('Bu depoda stok kayıtları bulunuyor. Önce stok kayıtlarını temizleyin.');
    }

    return this.prisma.warehouse.delete({
      where: { id },
    });
  }
}


