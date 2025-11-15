import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateSiparisDto } from './dto/create-siparis.dto';
import { UpdateSiparisDto } from './dto/update-siparis.dto';
import { SiparisTipi, SiparisDurum, Prisma } from '@prisma/client';

@Injectable()
export class SiparisService {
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
    await prisma.siparisLog.create({
      data: {
        siparisId,
        userId,
        actionType: actionType as any,
        changes: changes ? JSON.stringify(changes) : null,
        ipAddress,
        userAgent,
      },
    });
  }

  async findAll(page = 1, limit = 50, siparisTipi?: SiparisTipi, search?: string, cariId?: string) {
    const skip = (page - 1) * limit;
    
    const where: Prisma.SiparisWhereInput = {
      deletedAt: null, // Sadece silinmemiş kayıtlar
    };
    
    if (siparisTipi) {
      where.siparisTipi = siparisTipi;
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
      this.prisma.siparis.findMany({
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
      this.prisma.siparis.count({ where }),
    ]);
    
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const siparis = await this.prisma.siparis.findUnique({
      where: { id },
      include: { 
        cari: true, 
        kalemler: { 
          include: { 
            stok: true,
            hazirlananlar: {
              include: {
                location: true,
              }
            }
          } 
        },
        hazirlananlar: {
          include: {
            location: true,
            hazirlayici: {
              select: {
                id: true,
                fullName: true,
                username: true,
              }
            }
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
        deletedByUser: {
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

  async create(createSiparisDto: CreateSiparisDto, userId?: string, ipAddress?: string, userAgent?: string) {
    const { kalemler, ...siparisData } = createSiparisDto;
    
    // Sipariş numarası kontrolü
    const existingSiparis = await this.prisma.siparis.findUnique({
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
    // ÖNEMLİ: Cari ve stok hareketi yapılmıyor!
    return this.prisma.$transaction(async (prisma) => {
      const siparis = await prisma.siparis.create({
        data: {
          ...siparisData,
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

  async update(id: string, updateSiparisDto: UpdateSiparisDto, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.findOne(id);
    
    if (siparis.durum === 'FATURALANDI') {
      throw new BadRequestException('Faturalanmış sipariş güncellenemez');
    }
    
    if (siparis.deletedAt) {
      throw new BadRequestException('Silinmiş sipariş güncellenemez');
    }
    
    const { kalemler, ...siparisData } = updateSiparisDto;
    
    // Eğer kalemler güncellenmiyorsa sadece sipariş bilgilerini güncelle
    if (!kalemler) {
      const updated = await this.prisma.siparis.update({
        where: { id },
        data: {
          ...siparisData,
          updatedBy: userId,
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
      
      await this.createLog(id, 'UPDATE', userId, { changes: updateSiparisDto }, ipAddress, userAgent);
      
      return updated;
    }
    
    // Kalemler güncelleniyorsa transaction içinde işle
    return this.prisma.$transaction(async (prisma) => {
      // Mevcut kalemleri sil
      await prisma.siparisKalemi.deleteMany({
        where: { siparisId: id },
      });
      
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
      
      const genelIskonto = siparisData.iskonto ?? siparis.iskonto.toNumber();
      const toplamIskonto = toplamKalemIskontosu + genelIskonto;
      const toplamTutar = araToplam - toplamIskonto;
      const genelToplam = toplamTutar + kdvTutar;
      
      // Sipariş ve yeni kalemleri oluştur
      const updated = await prisma.siparis.update({
        where: { id },
        data: {
          ...siparisData,
          toplamTutar,
          kdvTutar,
          genelToplam,
          updatedBy: userId,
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
      
      await this.createLog(id, 'UPDATE', userId, { changes: updateSiparisDto }, ipAddress, userAgent, prisma);
      
      return updated;
    });
  }

  async remove(id: string, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.findOne(id);
    
    if (siparis.durum === 'FATURALANDI') {
      throw new BadRequestException('Faturalanmış sipariş silinemez');
    }
    
    await this.prisma.siparis.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedBy: userId,
      },
    });
    
    await this.createLog(id, 'DELETE', userId, null, ipAddress, userAgent);
    
    return { message: 'Sipariş silindi' };
  }

  async restore(id: string, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.prisma.siparis.findUnique({
      where: { id },
    });
    
    if (!siparis) {
      throw new NotFoundException(`Sipariş bulunamadı: ${id}`);
    }
    
    if (!siparis.deletedAt) {
      throw new BadRequestException('Sipariş zaten aktif');
    }
    
    const restored = await this.prisma.siparis.update({
      where: { id },
      data: {
        deletedAt: null,
        deletedBy: null,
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
    
    await this.createLog(id, 'RESTORE', userId, null, ipAddress, userAgent);
    
    return restored;
  }

  async changeDurum(id: string, durum: SiparisDurum, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.findOne(id);
    
    if (siparis.durum === 'FATURALANDI') {
      throw new BadRequestException('Faturalanmış siparişin durumu değiştirilemez');
    }
    
    const updated = await this.prisma.siparis.update({
      where: { id },
      data: { 
        durum,
        updatedBy: userId,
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
    
    await this.createLog(id, 'DURUM_DEGISIKLIK', userId, { oldDurum: siparis.durum, newDurum: durum }, ipAddress, userAgent);
    
    return updated;
  }

  async iptalEt(id: string, userId?: string, ipAddress?: string, userAgent?: string) {
    return this.changeDurum(id, 'IPTAL', userId, ipAddress, userAgent);
  }

  async findDeleted(page = 1, limit = 50, siparisTipi?: SiparisTipi, search?: string) {
    const skip = (page - 1) * limit;
    
    const where: Prisma.SiparisWhereInput = {
      deletedAt: { not: null },
    };
    
    if (siparisTipi) {
      where.siparisTipi = siparisTipi;
    }
    
    if (search) {
      where.OR = [
        { siparisNo: { contains: search, mode: 'insensitive' } },
        { cari: { unvan: { contains: search, mode: 'insensitive' } } },
        { cari: { cariKodu: { contains: search, mode: 'insensitive' } } },
      ];
    }
    
    const [data, total] = await Promise.all([
      this.prisma.siparis.findMany({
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
      this.prisma.siparis.count({ where }),
    ]);
    
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  // Sipariş faturalandırma
  async faturalandi(id: string, faturaNo: string, userId?: string, ipAddress?: string, userAgent?: string) {
    const siparis = await this.findOne(id);
    
    if (siparis.durum === 'FATURALANDI') {
      throw new BadRequestException('Sipariş zaten faturalandırılmış');
    }
    
    if (siparis.durum === 'IPTAL') {
      throw new BadRequestException('İptal edilmiş sipariş faturalandırılamaz');
    }
    
    const updated = await this.prisma.siparis.update({
      where: { id },
      data: { 
        durum: 'FATURALANDI',
        faturaNo,
        updatedBy: userId,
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
    
    await this.createLog(id, 'DURUM_DEGISIKLIK', userId, { oldDurum: siparis.durum, newDurum: 'FATURALANDI', faturaNo }, ipAddress, userAgent);
    
    return updated;
  }

  // Sipariş hazırlama detayları
  async getHazirlamaDetaylari(id: string) {
    const siparis = await this.findOne(id);
    
    // Her kalem için ürünün lokasyonlarını ve stok miktarlarını getir
    const kalemlerWithLocations = await Promise.all(
      siparis.kalemler.map(async (kalem) => {
        const locations = await this.prisma.productLocationStock.findMany({
          where: {
            productId: kalem.stokId,
            qtyOnHand: { gt: 0 },
          },
          include: {
            location: {
              include: {
                warehouse: true,
              },
            },
          },
          orderBy: {
            location: {
              code: 'asc',
            },
          },
        });

        return {
          ...kalem,
          locations,
        };
      })
    );

    return {
      ...siparis,
      kalemler: kalemlerWithLocations,
    };
  }

  // Sipariş hazırlama işlemi
  async hazirla(id: string, hazirlananlar: any[], userId?: string) {
    const siparis = await this.findOne(id);
    
    if (siparis.durum !== 'HAZIRLANIYOR') {
      throw new BadRequestException('Sipariş hazırlama durumunda değil');
    }

    return this.prisma.$transaction(async (prisma) => {
      // Mevcut hazırlama kayıtlarını sil
      await prisma.siparisHazirlik.deleteMany({
        where: { siparisId: id },
      });

      // Yeni hazırlama kayıtlarını ekle
      for (const hazirlik of hazirlananlar) {
        await prisma.siparisHazirlik.create({
          data: {
            siparisId: id,
            siparisKalemiId: hazirlik.siparisKalemiId,
            locationId: hazirlik.locationId,
            miktar: hazirlik.miktar,
            hazirlayan: userId,
          },
        });
      }

      // Her kalem için toplam hazırlanan miktarı kontrol et
      const kalemler = await prisma.siparisKalemi.findMany({
        where: { siparisId: id },
      });

      let tumKalemlerHazir = true;
      for (const kalem of kalemler) {
        const toplamHazirlanan = await prisma.siparisHazirlik.aggregate({
          where: { siparisKalemiId: kalem.id },
          _sum: { miktar: true },
        });

        if (!toplamHazirlanan._sum.miktar || toplamHazirlanan._sum.miktar < kalem.miktar) {
          tumKalemlerHazir = false;
          break;
        }
      }

      // Eğer tüm kalemler hazırsa durumu güncelle
      if (tumKalemlerHazir) {
        await prisma.siparis.update({
          where: { id },
          data: { 
            durum: 'HAZIRLANDI',
            updatedBy: userId,
          },
        });
      }

      return this.findOne(id);
    });
  }
}

