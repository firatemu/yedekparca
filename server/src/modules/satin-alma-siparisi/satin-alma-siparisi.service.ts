import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateSatinAlmaSiparisDto } from './dto/create-satin-alma-siparis.dto';
import { UpdateSatinAlmaSiparisDto } from './dto/update-satin-alma-siparis.dto';
import { SatınAlmaSiparisDurum, Prisma } from '@prisma/client';

@Injectable()
export class SatinAlmaSiparisiService {
  constructor(
    private prisma: PrismaService,
  ) {}

  private async createLog(
    siparisId: string,
    actionType: string,
    userId?: string,
    changes?: any,
    ipAddress?: string,
    userAgent?: string,
    tx?: Prisma.TransactionClient,
  ) {
    const prisma = tx || this.prisma;
    await prisma.satınAlmaSiparisLog.create({
      data: {
        satınAlmaSiparisId: siparisId,
        userId,
        actionType: actionType as any,
        changes: changes ? JSON.stringify(changes) : null,
        ipAddress,
        userAgent,
      },
    });
  }

  async findAll(page = 1, limit = 50, durum?: SatınAlmaSiparisDurum, search?: string, cariId?: string) {
    const skip = (page - 1) * limit;
    
    const where: Prisma.SatınAlmaSiparisiWhereInput = {
      deletedAt: null, // Sadece silinmemiş kayıtlar
    };
    
    if (durum) {
      where.durum = durum;
    }

    if (cariId) {
      where.cariId = cariId;
    }
    
    if (search) {
      where.OR = [
        { siparisNo: { contains: search, mode: 'insensitive' } },
        { cari: { unvan: { contains: search, mode: 'insensitive' } } },
        { cari: { cariKodu: { contains: search, mode: 'insensitive' } } },
      ];
    }
    
    const [data, total] = await Promise.all([
      this.prisma.satınAlmaSiparisi.findMany({
        where,
        skip,
        take: limit,
        include: { 
          cari: {
            select: {
              id: true,
              cariKodu: true,
              unvan: true,
              tip: true,
            }
          },
          createdByUser: {
            select: {
              id: true,
              fullName: true,
              username: true,
            }
          },
          updatedByUser: {
            select: {
              id: true,
              fullName: true,
              username: true,
            }
          },
          _count: {
            select: {
              kalemler: true,
            }
          }
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.satınAlmaSiparisi.count({ where }),
    ]);
    
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const siparis = await this.prisma.satınAlmaSiparisi.findUnique({
      where: { id, deletedAt: null },
      include: { 
        cari: true, 
        kalemler: { 
          include: { 
            stok: true,
          } 
        },
        createdByUser: {
          select: {
            id: true,
            fullName: true,
            username: true,
          }
        },
        updatedByUser: {
          select: {
            id: true,
            fullName: true,
            username: true,
          }
        },
        logs: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                username: true,
              }
            }
          },
          orderBy: {
            createdAt: 'desc',
          },
        }
      },
    });
    
    if (!siparis) {
      throw new NotFoundException(`Sipariş bulunamadı: ${id}`);
    }
    
    return siparis;
  }

  async create(createSiparisDto: CreateSatinAlmaSiparisDto, userId?: string, ipAddress?: string, userAgent?: string) {
    const { kalemler, ...siparisData } = createSiparisDto;
    
    // Sipariş numarası kontrolü
    const existingSiparis = await this.prisma.satınAlmaSiparisi.findUnique({
      where: { siparisNo: siparisData.siparisNo },
    });
    
    if (existingSiparis) {
      throw new BadRequestException(`Bu sipariş numarası zaten mevcut: ${siparisData.siparisNo}`);
    }
    
    // Cari kontrolü
    const cari = await this.prisma.cari.findUnique({
      where: { id: siparisData.cariId },
    });
    
    if (!cari) {
      throw new NotFoundException(`Cari bulunamadı: ${siparisData.cariId}`);
    }
    
    // Kalem tutarlarını hesapla
    let araToplam = 0;
    let toplamKalemIskontosu = 0;
    let kdvTutar = 0;
    
    const kalemlerWithCalculations = kalemler.map(kalem => {
      const birimFiyat = kalem.birimFiyat;
      const kalemAraToplam = kalem.miktar * birimFiyat;
      const kalemIskontoTutar = kalem.iskontoTutar || 0;
      const netTutar = kalemAraToplam - kalemIskontoTutar;
      const kalemKdv = (netTutar * kalem.kdvOrani) / 100;
      
      araToplam += kalemAraToplam;
      toplamKalemIskontosu += kalemIskontoTutar;
      kdvTutar += kalemKdv;
      
      return {
        stokId: kalem.stokId,
        miktar: kalem.miktar,
        birimFiyat,
        kdvOrani: kalem.kdvOrani,
        tutar: netTutar,
        kdvTutar: kalemKdv,
      };
    });
    
    const genelIskonto = siparisData.iskonto || 0;
    const toplamIskonto = toplamKalemIskontosu + genelIskonto;
    const toplamTutar = araToplam - toplamIskonto;
    const genelToplam = toplamTutar + kdvTutar;
    
    // Transaction ile sipariş ve kalemleri oluştur
    // Durum otomatik olarak BEKLEMEDE olarak ayarlanır
    return this.prisma.$transaction(async (prisma) => {
      const siparis = await prisma.satınAlmaSiparisi.create({
        data: {
          ...siparisData,
          durum: siparisData.durum || SatınAlmaSiparisDurum.BEKLEMEDE,
          toplamTutar,
          kdvTutar,
          genelToplam,
          createdBy: userId,
          kalemler: {
            create: kalemlerWithCalculations,
          },
        },
        include: {
          cari: true,
          kalemler: {
            include: {
              stok: true,
            },
          },
        },
      });
      
      // Audit log oluştur
      await this.createLog(siparis.id, 'CREATE', userId, { siparis: siparisData, kalemler }, ipAddress, userAgent, prisma);
      
      return siparis;
    });
  }

  async update(id: string, updateSiparisDto: UpdateSatinAlmaSiparisDto, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.findOne(id);
    
    if (siparis.durum === SatınAlmaSiparisDurum.FATURALANDI) {
      throw new BadRequestException('Faturalandırılmış sipariş düzenlenemez');
    }

    if (siparis.durum === SatınAlmaSiparisDurum.IPTAL) {
      throw new BadRequestException('İptal edilmiş sipariş düzenlenemez');
    }
    
    const { kalemler, ...siparisData } = updateSiparisDto;
    
    // Kalem tutarlarını hesapla (eğer kalemler güncelleniyorsa)
    let araToplam = 0;
    let toplamKalemIskontosu = 0;
    let kdvTutar = 0;
    let kalemlerWithCalculations: any[] | undefined;
    
    if (kalemler && kalemler.length > 0) {
      kalemlerWithCalculations = kalemler.map(kalem => {
        const birimFiyat = kalem.birimFiyat;
        const kalemAraToplam = kalem.miktar * birimFiyat;
        const kalemIskontoTutar = kalem.iskontoTutar || 0;
        const netTutar = kalemAraToplam - kalemIskontoTutar;
        const kalemKdv = (netTutar * kalem.kdvOrani) / 100;
        
        araToplam += kalemAraToplam;
        toplamKalemIskontosu += kalemIskontoTutar;
        kdvTutar += kalemKdv;
        
        return {
          stokId: kalem.stokId,
          miktar: kalem.miktar,
          birimFiyat,
          kdvOrani: kalem.kdvOrani,
          tutar: netTutar,
          kdvTutar: kalemKdv,
        };
      });
      
      const genelIskonto = siparisData.iskonto ?? Number(siparis.iskonto);
      const toplamIskonto = toplamKalemIskontosu + genelIskonto;
      const toplamTutar = araToplam - toplamIskonto;
      const genelToplam = toplamTutar + kdvTutar;
      
      // Hesaplanan değerleri update data'sına ekle
      Object.assign(siparisData, {
        toplamTutar,
        kdvTutar,
        genelToplam,
      });
    }
    
    return this.prisma.$transaction(async (prisma) => {
      // Önce mevcut kalemleri sil
      if (kalemlerWithCalculations) {
        await prisma.satınAlmaSiparisKalemi.deleteMany({
          where: { satınAlmaSiparisId: id },
        });
      }
      
      const updatedSiparis = await prisma.satınAlmaSiparisi.update({
        where: { id },
        data: {
          ...siparisData,
          updatedBy: userId,
          ...(kalemlerWithCalculations && {
            kalemler: {
              create: kalemlerWithCalculations,
            },
          }),
        },
        include: {
          cari: true,
          kalemler: {
            include: {
              stok: true,
            },
          },
        },
      });
      
      // Audit log oluştur
      await this.createLog(id, 'UPDATE', userId, { old: siparis, new: siparisData }, ipAddress, userAgent, prisma);
      
      return updatedSiparis;
    });
  }

  async remove(id: string, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.findOne(id);
    
    if (siparis.durum === SatınAlmaSiparisDurum.FATURALANDI) {
      throw new BadRequestException('Faturalandırılmış sipariş silinemez');
    }
    
    return this.prisma.$transaction(async (prisma) => {
      const deletedSiparis = await prisma.satınAlmaSiparisi.update({
        where: { id },
        data: {
          deletedAt: new Date(),
          deletedBy: userId,
        },
      });
      
      // Audit log oluştur
      await this.createLog(id, 'DELETE', userId, { siparis: deletedSiparis }, ipAddress, userAgent, prisma);
      
      return deletedSiparis;
    });
  }

  async iptalEt(id: string, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.findOne(id);
    
    if (siparis.durum === SatınAlmaSiparisDurum.FATURALANDI) {
      throw new BadRequestException('Faturalandırılmış sipariş iptal edilemez');
    }
    
    if (siparis.durum === SatınAlmaSiparisDurum.IPTAL) {
      throw new BadRequestException('Sipariş zaten iptal edilmiş');
    }
    
    return this.prisma.$transaction(async (prisma) => {
      const updatedSiparis = await prisma.satınAlmaSiparisi.update({
        where: { id },
        data: {
          durum: SatınAlmaSiparisDurum.IPTAL,
          updatedBy: userId,
        },
      });
      
      // Audit log oluştur
      await this.createLog(id, 'IPTAL', userId, { durum: 'IPTAL' }, ipAddress, userAgent, prisma);
      
      return updatedSiparis;
    });
  }

  async changeDurum(id: string, durum: SatınAlmaSiparisDurum, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.findOne(id);
    
    if (siparis.durum === SatınAlmaSiparisDurum.FATURALANDI && durum !== SatınAlmaSiparisDurum.FATURALANDI) {
      throw new BadRequestException('Faturalandırılmış siparişin durumu değiştirilemez');
    }
    
    return this.prisma.$transaction(async (prisma) => {
      const updatedSiparis = await prisma.satınAlmaSiparisi.update({
        where: { id },
        data: {
          durum,
          updatedBy: userId,
        },
      });
      
      // Audit log oluştur
      await this.createLog(id, 'DURUM_DEGISIKLIK', userId, { oldDurum: siparis.durum, newDurum: durum }, ipAddress, userAgent, prisma);
      
      return updatedSiparis;
    });
  }

  async restore(id: string, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.prisma.satınAlmaSiparisi.findUnique({
      where: { id },
    });
    
    if (!siparis) {
      throw new NotFoundException(`Sipariş bulunamadı: ${id}`);
    }
    
    if (!siparis.deletedAt) {
      throw new BadRequestException('Sipariş zaten aktif');
    }
    
    return this.prisma.$transaction(async (prisma) => {
      const restoredSiparis = await prisma.satınAlmaSiparisi.update({
        where: { id },
        data: {
          deletedAt: null,
          deletedBy: null,
          updatedBy: userId,
        },
      });
      
      // Audit log oluştur
      await this.createLog(id, 'RESTORE', userId, {}, ipAddress, userAgent, prisma);
      
      return restoredSiparis;
    });
  }

  async faturalandi(id: string, faturaNo: string, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.findOne(id);
    
    if (siparis.durum === SatınAlmaSiparisDurum.FATURALANDI) {
      throw new BadRequestException('Sipariş zaten faturalandırılmış');
    }
    
    return this.prisma.$transaction(async (prisma) => {
      const updatedSiparis = await prisma.satınAlmaSiparisi.update({
        where: { id },
        data: {
          durum: SatınAlmaSiparisDurum.FATURALANDI,
          faturaNo,
          updatedBy: userId,
        },
      });
      
      // Audit log oluştur
      await this.createLog(id, 'DURUM_DEGISIKLIK', userId, { oldDurum: siparis.durum, newDurum: 'FATURALANDI', faturaNo }, ipAddress, userAgent, prisma);
      
      return updatedSiparis;
    });
  }

  async findDeleted(page = 1, limit = 50, search?: string) {
    const skip = (page - 1) * limit;
    
    const where: Prisma.SatınAlmaSiparisiWhereInput = {
      deletedAt: { not: null }, // Sadece silinmiş kayıtlar
    };
    
    if (search) {
      where.OR = [
        { siparisNo: { contains: search, mode: 'insensitive' } },
        { cari: { unvan: { contains: search, mode: 'insensitive' } } },
        { cari: { cariKodu: { contains: search, mode: 'insensitive' } } },
      ];
    }
    
    const [data, total] = await Promise.all([
      this.prisma.satınAlmaSiparisi.findMany({
        where,
        skip,
        take: limit,
        include: { 
          cari: {
            select: {
              id: true,
              cariKodu: true,
              unvan: true,
              tip: true,
            }
          },
          deletedByUser: {
            select: {
              id: true,
              fullName: true,
              username: true,
            }
          },
          _count: {
            select: {
              kalemler: true,
            }
          }
        },
        orderBy: { deletedAt: 'desc' },
      }),
      this.prisma.satınAlmaSiparisi.count({ where }),
    ]);
    
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
}

