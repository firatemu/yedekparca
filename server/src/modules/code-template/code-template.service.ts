import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateCodeTemplateDto } from './dto/create-code-template.dto';
import { UpdateCodeTemplateDto } from './dto/update-code-template.dto';
import { ModuleType } from '@prisma/client';

@Injectable()
export class CodeTemplateService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateCodeTemplateDto) {
    // Check if template already exists for this module
    const existing = await this.prisma.codeTemplate.findFirst({
      where: { module: createDto.module },
    });

    if (existing) {
      throw new ConflictException(`Bu modül için zaten bir şablon mevcut: ${createDto.module}`);
    }

    return this.prisma.codeTemplate.create({
      data: {
        module: createDto.module,
        name: createDto.name,
        prefix: createDto.prefix,
        digitCount: createDto.digitCount,
        currentValue: createDto.currentValue || 0,
        isActive: createDto.isActive !== undefined ? createDto.isActive : true,
      },
    });
  }

  async findAll() {
    return this.prisma.codeTemplate.findMany({
      orderBy: { module: 'asc' },
    });
  }

  async findOne(id: string) {
    const template = await this.prisma.codeTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException(`Şablon bulunamadı: ${id}`);
    }

    return template;
  }

  async findByModule(module: ModuleType) {
    const template = await this.prisma.codeTemplate.findUnique({
      where: { module },
    });

    if (!template) {
      throw new NotFoundException(`Bu modül için şablon bulunamadı: ${module}`);
    }

    return template;
  }

  async update(id: string, updateDto: UpdateCodeTemplateDto) {
    await this.findOne(id); // Check if exists

    return this.prisma.codeTemplate.update({
      where: { id },
      data: updateDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Check if exists

    return this.prisma.codeTemplate.delete({
      where: { id },
    });
  }

  /**
   * Verilen modül için bir sonraki kodu üretir ve sayacı artırır
   * Örnek: module=WAREHOUSE, prefix="D", digitCount=3, currentValue=5 → "D006"
   */
  async getNextCode(module: ModuleType): Promise<string> {
    const template = await this.prisma.codeTemplate.findUnique({
      where: { module },
    });

    if (!template) {
      throw new NotFoundException(`Bu modül için şablon tanımlanmamış: ${module}`);
    }

    if (!template.isActive) {
      throw new BadRequestException(`Bu modül için şablon aktif değil: ${module}`);
    }

    // Sayacı artır (transaction ile)
    const updated = await this.prisma.codeTemplate.update({
      where: { id: template.id },
      data: { currentValue: template.currentValue + 1 },
    });

    // Kodu oluştur (prefix + padded number)
    const nextNumber = updated.currentValue;
    const paddedNumber = String(nextNumber).padStart(template.digitCount, '0');
    const nextCode = `${template.prefix}${paddedNumber}`;

    return nextCode;
  }

  /**
   * Verilen modül için sayacı sıfırlar (veya belirtilen değere ayarlar)
   */
  async resetCounter(module: ModuleType, newValue: number = 0) {
    const template = await this.findByModule(module);

    return this.prisma.codeTemplate.update({
      where: { id: template.id },
      data: { currentValue: newValue },
    });
  }

  /**
   * Kod var mı kontrol eder (herhangi bir modül için)
   * Örneğin warehouse create'te kullanıcı kod girerse, önce bu metotla kontrol edilir
   */
  async isCodeUnique(module: ModuleType, code: string): Promise<boolean> {
    // Module'e göre ilgili tabloyu kontrol et
    switch (module) {
      case 'WAREHOUSE':
        const warehouse = await this.prisma.warehouse.findUnique({ where: { code } });
        return !warehouse;

      case 'CASHBOX':
        const cashbox = await this.prisma.kasa.findFirst({ where: { kasaKodu: code } });
        return !cashbox;

      case 'PERSONNEL':
        const personnel = await this.prisma.personel.findFirst({ where: { personelKodu: code } });
        return !personnel;

      case 'PRODUCT':
        const product = await this.prisma.stok.findUnique({ where: { stokKodu: code } });
        return !product;

      case 'CUSTOMER':
        const customer = await this.prisma.cari.findUnique({ where: { cariKodu: code } });
        return !customer;

      case 'INVOICE_SALES':
      case 'INVOICE_PURCHASE':
        const invoice = await this.prisma.fatura.findUnique({ where: { faturaNo: code } });
        return !invoice;

      case 'ORDER_SALES':
      case 'ORDER_PURCHASE':
        const order = await this.prisma.siparis.findUnique({ where: { siparisNo: code } });
        return !order;

      case 'INVENTORY_COUNT':
        const sayim = await this.prisma.sayim.findUnique({ where: { sayimNo: code } });
        return !sayim;

      case 'TEKLIF':
        const teklif = await this.prisma.teklif.findUnique({ where: { teklifNo: code } });
        return !teklif;

      default:
        return true; // Diğer modüller için şimdilik true döndür
    }
  }
}

