import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateFaturaDto } from './dto/create-fatura.dto';
import { UpdateFaturaDto } from './dto/update-fatura.dto';
import { FaturaTipi, FaturaDurum, Prisma } from '@prisma/client';

@Injectable()
export class FaturaService {
  constructor(
    private prisma: PrismaService,
  ) {}

  private async createLog(
    faturaId: string,
    actionType: string,
    userId?: string,
    changes?: any,
    ipAddress?: string,
    userAgent?: string,
    tx?: Prisma.TransactionClient,
  ) {
    const prisma = tx || this.prisma;
    await prisma.faturaLog.create({
      data: {
        faturaId,
        userId,
        actionType: actionType as any,
        changes: changes ? JSON.stringify(changes) : null,
        ipAddress,
        userAgent,
      },
    });
  }

  async findAll(page = 1, limit = 50, faturaTipi?: FaturaTipi, search?: string, cariId?: string) {
    try {
      const skip = (page - 1) * limit;
      
      const where: Prisma.FaturaWhereInput = {
        deletedAt: null, // Sadece silinmemiş kayıtlar
      };
      
      if (faturaTipi) {
        where.faturaTipi = faturaTipi;
      }

      if (cariId) {
        where.cariId = cariId;
      }
      
      if (search) {
        where.OR = [
          { faturaNo: { contains: search, mode: 'insensitive' } },
          { cari: { unvan: { contains: search, mode: 'insensitive' } } },
          { cari: { cariKodu: { contains: search, mode: 'insensitive' } } },
        ];
      }
      
      const [data, total] = await Promise.all([
        this.prisma.fatura.findMany({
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
            faturaTahsilatlar: {
              include: {
                tahsilat: {
                  select: {
                    id: true,
                    tarih: true,
                    tip: true,
                    odemeTipi: true,
                  }
                }
              },
              orderBy: { createdAt: 'desc' },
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
        this.prisma.fatura.count({ where }),
      ]);
      
      return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
    } catch (error) {
      console.error('Fatura findAll error:', error);
      throw new BadRequestException(`Faturalar yüklenirken hata oluştu: ${error.message}`);
    }
  }

  async findOne(id: string) {
    const fatura = await this.prisma.fatura.findUnique({
      where: { id },
      include: { 
        cari: true, 
        kalemler: { 
          include: { stok: true } 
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
    
    if (!fatura) {
      throw new NotFoundException(`Fatura bulunamadı: ${id}`);
    }
    
    return fatura;
  }

  async create(createFaturaDto: CreateFaturaDto, userId?: string, ipAddress?: string, userAgent?: string) {
    const { kalemler, ...faturaData } = createFaturaDto;
    
    // Fatura numarası kontrolü
    const existingFatura = await this.prisma.fatura.findUnique({
      where: { faturaNo: faturaData.faturaNo },
    });
    
    if (existingFatura) {
      throw new BadRequestException(`Bu fatura numarası zaten mevcut: ${faturaData.faturaNo}`);
    }
    
    // Cari kontrolü
    const cari = await this.prisma.cari.findUnique({
      where: { id: faturaData.cariId },
    });
    
    if (!cari) {
      throw new NotFoundException(`Cari bulunamadı: ${faturaData.cariId}`);
    }
    
    // Kalem tutarlarını hesapla
    let toplamTutar = 0;
    let kdvTutar = 0;
    
    const kalemlerWithCalculations = kalemler.map(kalem => {
      const birimFiyat = kalem.birimFiyat;
      const tutar = kalem.miktar * birimFiyat;
      const kalemKdv = (tutar * kalem.kdvOrani) / 100;
      
      toplamTutar += tutar;
      kdvTutar += kalemKdv;
      
      return {
        ...kalem,
        birimFiyat,
        tutar,
        kdvTutar: kalemKdv,
      };
    });
    
    const iskonto = faturaData.iskonto || 0;
    toplamTutar -= iskonto;
    const genelToplam = toplamTutar + kdvTutar;
    
    // Sipariş kontrolü
    let siparis: any = null;
    let siparisHazirliklar: any[] = [];
    if (faturaData.siparisId) {
      siparis = await this.prisma.siparis.findUnique({
        where: { id: faturaData.siparisId },
        include: {
          hazirlananlar: {
            include: {
              siparisKalemi: true,
              location: true,
            },
          },
        },
      });
      
      if (!siparis) {
        throw new NotFoundException(`Sipariş bulunamadı: ${faturaData.siparisId}`);
      }
      
      if (siparis.durum === 'FATURALANDI') {
        throw new BadRequestException('Sipariş zaten faturalandırılmış');
      }
      
      siparisHazirliklar = siparis.hazirlananlar;
    }

    // Transaction ile fatura ve kalemleri oluştur
    return this.prisma.$transaction(async (prisma) => {
      const fatura = await prisma.fatura.create({
        data: {
          ...faturaData,
          siparisNo: siparis?.siparisNo || null,
          toplamTutar,
          kdvTutar,
          genelToplam,
          odenenTutar: 0,              // FIFO: Başlangıçta ödenmemiş
          odenecekTutar: genelToplam,  // FIFO: Tüm tutar ödenmeli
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
      
      // Eğer sipariş varsa, siparişi faturalandı olarak işaretle
      if (siparis) {
        await prisma.siparis.update({
          where: { id: siparis.id },
          data: {
            durum: 'FATURALANDI',
            faturaNo: faturaData.faturaNo,
          },
        });
      }
      
      // Sadece ONAYLANDI durumunda cari ve stok güncellemesi yap
      if (faturaData.durum === 'ONAYLANDI') {
        // Cari hareket kaydı oluştur
        await prisma.cariHareket.create({
          data: {
            cariId: faturaData.cariId,
            tip: faturaData.faturaTipi === 'SATIS' ? 'BORC' : 'ALACAK',
            tutar: genelToplam,
            bakiye: faturaData.faturaTipi === 'SATIS' 
              ? cari.bakiye.toNumber() + genelToplam
              : cari.bakiye.toNumber() - genelToplam,
            belgeTipi: 'FATURA',
            belgeNo: faturaData.faturaNo,
            tarih: new Date(faturaData.tarih),
            aciklama: `${faturaData.faturaTipi === 'SATIS' ? 'Satış' : 'Alış'} Faturası: ${faturaData.faturaNo}`,
          },
        });
        
        // Cari bakiyeyi güncelle
        await prisma.cari.update({
          where: { id: faturaData.cariId },
          data: {
            bakiye: faturaData.faturaTipi === 'SATIS'
              ? { increment: genelToplam }
              : { decrement: genelToplam },
          },
        });
        
        // Stok hareketi oluştur
        if (faturaData.faturaTipi === 'SATIS') {
          // Satış faturası: Stoktan düş
          
          // Eğer sipariş hazırlık kayıtları varsa, raf bazlı stok düş
          if (siparisHazirliklar.length > 0) {
            for (const hazirlik of siparisHazirliklar) {
              // ProductLocationStock'tan stok düş
              const locationStock = await prisma.productLocationStock.findFirst({
                where: {
                  productId: hazirlik.siparisKalemi.stokId,
                  locationId: hazirlik.locationId,
                },
              });

              if (locationStock) {
                await prisma.productLocationStock.update({
                  where: { id: locationStock.id },
                  data: {
                    qtyOnHand: { decrement: hazirlik.miktar },
                  },
                });
              }

              // StockMove kaydı oluştur
              await prisma.stockMove.create({
                data: {
                  productId: hazirlik.siparisKalemi.stokId,
                  fromWarehouseId: locationStock?.warehouseId,
                  fromLocationId: hazirlik.locationId,
                  toWarehouseId: locationStock!.warehouseId,
                  toLocationId: hazirlik.locationId,
                  qty: hazirlik.miktar,
                  moveType: 'SALE',
                  refType: 'Fatura',
                  refId: fatura.id,
                  note: `Satış Faturası: ${faturaData.faturaNo}`,
                  createdBy: userId,
                },
              });
            }
          }

          // Stok hareket kaydı (genel)
          for (const kalem of kalemlerWithCalculations) {
            await prisma.stokHareket.create({
              data: {
                stokId: kalem.stokId,
                hareketTipi: 'SATIS',
                miktar: kalem.miktar,
                birimFiyat: kalem.birimFiyat,
                aciklama: `Satış Faturası: ${faturaData.faturaNo}`,
              },
            });
          }
        } else if (faturaData.faturaTipi === 'ALIS') {
          // Alış faturası: Stoğa ekle
          for (const kalem of kalemlerWithCalculations) {
            await prisma.stokHareket.create({
              data: {
                stokId: kalem.stokId,
                hareketTipi: 'GIRIS',
                miktar: kalem.miktar,
                birimFiyat: kalem.birimFiyat,
                aciklama: `Alış Faturası: ${faturaData.faturaNo}`,
              },
            });
          }
        }
      }
      
      // Audit log oluştur (transaction içinde)
      await this.createLog(
        fatura.id,
        'CREATE',
        userId,
        { fatura: faturaData, kalemler: kalemlerWithCalculations },
        ipAddress,
        userAgent,
        prisma,
      );
      
      return fatura;
    });
  }

  async update(id: string, updateFaturaDto: UpdateFaturaDto, userId?: string, ipAddress?: string, userAgent?: string) {
    const fatura = await this.findOne(id);
    
    // Eğer kalemler güncellenmiyorsa sadece fatura bilgilerini güncelle
    if (!updateFaturaDto.kalemler) {
      const { cariId, faturaNo, faturaTipi, kalemler, ...updateData } = updateFaturaDto;
      
      const updated = await this.prisma.fatura.update({
        where: { id },
        data: {
          ...updateData,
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
      
      // Audit log
      await this.createLog(id, 'UPDATE', userId, updateData, ipAddress, userAgent);
      
      return updated;
    }
    
    // Kalemler güncelleniyorsa yeniden hesaplama yap
    const { kalemler, ...faturaData } = updateFaturaDto;

    let toplamTutar = 0;
    let kdvTutar = 0;

    const kalemlerWithCalculations = kalemler!.map(kalem => {
      const birimFiyat = kalem.birimFiyat;
      const tutar = kalem.miktar * birimFiyat;
      const kalemKdv = (tutar * kalem.kdvOrani) / 100;
      
      toplamTutar += tutar;
      kdvTutar += kalemKdv;
      
      return {
        ...kalem,
        birimFiyat,
        tutar,
        kdvTutar: kalemKdv,
      };
    });
    
    const iskonto = faturaData.iskonto || fatura.iskonto.toNumber();
    toplamTutar -= iskonto;
    const genelToplam = toplamTutar + kdvTutar;
    
    return this.prisma.$transaction(async (prisma) => {
      // Eski kalemleri sil
      await prisma.faturaKalemi.deleteMany({
        where: { faturaId: id },
      });
      
      // Faturayı güncelle ve yeni kalemleri ekle
      const updated = await prisma.fatura.update({
        where: { id },
        data: {
          ...faturaData,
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
      
      // Audit log (transaction içinde)
      await this.createLog(
        id,
        'UPDATE',
        userId,
        { ...faturaData, kalemler: kalemlerWithCalculations },
        ipAddress,
        userAgent,
        prisma,
      );
      
      return updated;
    });
  }

  async remove(id: string, userId?: string, ipAddress?: string, userAgent?: string) {
    const fatura = await this.findOne(id);
    
    // Tahsilatı var mı kontrol et
    const tahsilatSayisi = await this.prisma.tahsilat.count({
      where: { faturaId: id },
    });
    
    if (tahsilatSayisi > 0) {
      throw new BadRequestException(
        'Bu faturaya ait tahsilat kayıtları var, silinemez.'
      );
    }
    
    // Soft delete: Fiziksel silme yerine işaretle
    return this.prisma.$transaction(async (prisma) => {
      // Cari hareket kaydını sil (eğer onaylanmışsa)
      if (fatura.durum === 'ONAYLANDI') {
        await prisma.cariHareket.deleteMany({
          where: {
            cariId: fatura.cariId,
            belgeTipi: 'FATURA',
            belgeNo: fatura.faturaNo,
          },
        });
        
        // Cari bakiyeyi geri al
        await prisma.cari.update({
          where: { id: fatura.cariId },
          data: {
            bakiye: fatura.faturaTipi === 'SATIS'
              ? { decrement: fatura.genelToplam }
              : { increment: fatura.genelToplam },
          },
        });
        
        // Stok hareketlerini geri al
        if (fatura.faturaTipi === 'SATIS') {
          for (const kalem of fatura.kalemler) {
            await prisma.stokHareket.create({
              data: {
                stokId: kalem.stokId,
                hareketTipi: 'IADE',
                miktar: kalem.miktar,
                birimFiyat: kalem.birimFiyat,
                aciklama: `Fatura Silme: ${fatura.faturaNo}`,
              },
            });
          }
        } else if (fatura.faturaTipi === 'ALIS') {
          for (const kalem of fatura.kalemler) {
            await prisma.stokHareket.create({
              data: {
                stokId: kalem.stokId,
                hareketTipi: 'CIKIS',
                miktar: kalem.miktar,
                birimFiyat: kalem.birimFiyat,
                aciklama: `Fatura Silme: ${fatura.faturaNo}`,
              },
            });
          }
        }
      }
      
      // Soft delete: deletedAt ve deletedBy ayarla
      const deleted = await prisma.fatura.update({
        where: { id },
        data: {
          deletedAt: new Date(),
          deletedBy: userId,
        },
      });
      
      // Audit log (transaction içinde)
      await this.createLog(id, 'DELETE', userId, { fatura }, ipAddress, userAgent, prisma);
      
      return deleted;
    });
  }

  async findDeleted(page = 1, limit = 50, faturaTipi?: FaturaTipi, search?: string) {
    const skip = (page - 1) * limit;
    
    const where: Prisma.FaturaWhereInput = {
      deletedAt: { not: null }, // Sadece silinmiş kayıtlar
    };
    
    if (faturaTipi) {
      where.faturaTipi = faturaTipi;
    }
    
    if (search) {
      where.OR = [
        { faturaNo: { contains: search, mode: 'insensitive' } },
        { cari: { unvan: { contains: search, mode: 'insensitive' } } },
        { cari: { cariKodu: { contains: search, mode: 'insensitive' } } },
      ];
    }
    
    const [data, total] = await Promise.all([
      this.prisma.fatura.findMany({
        where,
        skip,
        take: limit,
        include: { 
          cari: true,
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
      this.prisma.fatura.count({ where }),
    ]);
    
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async restore(id: string, userId?: string, ipAddress?: string, userAgent?: string) {
    const fatura = await this.prisma.fatura.findUnique({
      where: { id },
      include: {
        cari: true,
        kalemler: true,
      },
    });
    
    if (!fatura) {
      throw new NotFoundException(`Fatura bulunamadı: ${id}`);
    }
    
    if (!fatura.deletedAt) {
      throw new BadRequestException('Bu fatura silinmemiş, geri yükleme yapılamaz.');
    }
    
    return this.prisma.$transaction(async (prisma) => {
      // Faturayı geri yükle
      const restored = await prisma.fatura.update({
        where: { id },
        data: {
          deletedAt: null,
          deletedBy: null,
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
      
      // Eğer durum ONAYLANDI ise, stok ve cari işlemlerini tekrar yap
      if (fatura.durum === 'ONAYLANDI') {
        // Cari hareket kaydı oluştur
        await prisma.cariHareket.create({
          data: {
            cariId: fatura.cariId,
            tip: fatura.faturaTipi === 'SATIS' ? 'BORC' : 'ALACAK',
            tutar: fatura.genelToplam,
            bakiye: fatura.faturaTipi === 'SATIS'
              ? fatura.cari.bakiye.toNumber() + fatura.genelToplam.toNumber()
              : fatura.cari.bakiye.toNumber() - fatura.genelToplam.toNumber(),
            belgeTipi: 'FATURA',
            belgeNo: fatura.faturaNo,
            tarih: fatura.tarih,
            aciklama: `${fatura.faturaTipi === 'SATIS' ? 'Satış' : 'Alış'} Faturası: ${fatura.faturaNo} (Geri Yüklendi)`,
          },
        });
        
        // Cari bakiyeyi güncelle
        await prisma.cari.update({
          where: { id: fatura.cariId },
          data: {
            bakiye: fatura.faturaTipi === 'SATIS'
              ? { increment: fatura.genelToplam }
              : { decrement: fatura.genelToplam },
          },
        });
        
        // Stok hareketlerini yeniden oluştur
        if (fatura.faturaTipi === 'SATIS') {
          for (const kalem of fatura.kalemler) {
            await prisma.stokHareket.create({
              data: {
                stokId: kalem.stokId,
                hareketTipi: 'SATIS',
                miktar: kalem.miktar,
                birimFiyat: kalem.birimFiyat,
                aciklama: `Satış Faturası: ${fatura.faturaNo} (Geri Yüklendi)`,
              },
            });
          }
        } else if (fatura.faturaTipi === 'ALIS') {
          for (const kalem of fatura.kalemler) {
            await prisma.stokHareket.create({
              data: {
                stokId: kalem.stokId,
                hareketTipi: 'GIRIS',
                miktar: kalem.miktar,
                birimFiyat: kalem.birimFiyat,
                aciklama: `Alış Faturası: ${fatura.faturaNo} (Geri Yüklendi)`,
              },
            });
          }
        }
      }
      
      // Audit log (transaction içinde)
      await this.createLog(id, 'RESTORE', userId, { fatura }, ipAddress, userAgent, prisma);
      
      return restored;
    });
  }

  async iptalEt(id: string, userId?: string, ipAddress?: string, userAgent?: string) {
    const fatura = await this.findOne(id);
    
    // ⚠️ GÜVENLIK KONTROLLERI
    
    // 1. Zaten iptal edilmiş mi?
    if (fatura.durum === 'IPTAL') {
      throw new BadRequestException('Bu fatura zaten iptal edilmiş.');
    }
    
    // 2. Sadece ONAYLANDI faturalar iptal edilebilir!
    if (fatura.durum !== 'ONAYLANDI') {
      throw new BadRequestException(
        'Sadece ONAYLANDI durumundaki faturalar iptal edilebilir. ' +
        'ACIK (Beklemede) faturalar henüz işleme alınmadığı için iptal edilemez.'
      );
    }
    
    // 3. Ödeme yapılmış faturalar iptal edilemez!
    const odenenTutar = Number(fatura.odenenTutar || 0);
    if (odenenTutar > 0.01) {
      throw new BadRequestException(
        `Bu faturaya ₺${odenenTutar.toFixed(2)} ödeme yapılmış. ` +
        'Ödemeli faturalar iptal edilemez. Önce ödemeleri iptal edin.'
      );
    }
    
    return this.prisma.$transaction(async (prisma) => {
      // 1. Fatura durumunu IPTAL yap
      const iptaldiFatura = await prisma.fatura.update({
        where: { id },
        data: { durum: 'IPTAL' },
        include: {
          cari: true,
          kalemler: {
            include: {
              stok: true,
            },
          },
        },
      });
      
      // 2. Stokları geri al (ters işlem)
      if (fatura.faturaTipi === 'SATIS') {
        // Satış faturası iptal: Stoğa geri ekle
        for (const kalem of fatura.kalemler) {
          await prisma.stokHareket.create({
            data: {
              stokId: kalem.stokId,
              hareketTipi: 'IADE',
              miktar: kalem.miktar,
              birimFiyat: kalem.birimFiyat,
              aciklama: `Fatura İptali: ${fatura.faturaNo} - ${kalem.stok?.stokAdi || 'Stok'}`,
            },
          });
        }
      } else if (fatura.faturaTipi === 'ALIS') {
        // Alış faturası iptal: Stoktan düş
        for (const kalem of fatura.kalemler) {
          await prisma.stokHareket.create({
            data: {
              stokId: kalem.stokId,
              hareketTipi: 'CIKIS',
              miktar: kalem.miktar,
              birimFiyat: kalem.birimFiyat,
              aciklama: `Fatura İptali: ${fatura.faturaNo} - ${kalem.stok?.stokAdi || 'Stok'}`,
            },
          });
        }
      }
      
      // 3. Cari hareket kaydını sil veya ters işlem yap
      await prisma.cariHareket.deleteMany({
        where: {
          cariId: fatura.cariId,
          belgeTipi: 'FATURA',
          belgeNo: fatura.faturaNo,
        },
      });
      
      // 4. Cari bakiyeyi düzelt (ters işlem)
      await prisma.cari.update({
        where: { id: fatura.cariId },
        data: {
          bakiye: fatura.faturaTipi === 'SATIS'
            ? { decrement: fatura.genelToplam }  // Satış faturasında borcu azalt
            : { increment: fatura.genelToplam }, // Alış faturasında alacağı arttır
        },
      });
      
      // 5. İptal hareket kaydı oluştur
      const yeniBakiye = fatura.faturaTipi === 'SATIS'
        ? fatura.cari.bakiye.toNumber() - fatura.genelToplam.toNumber()
        : fatura.cari.bakiye.toNumber() + fatura.genelToplam.toNumber();
      
      await prisma.cariHareket.create({
        data: {
          cariId: fatura.cariId,
          tip: fatura.faturaTipi === 'SATIS' ? 'ALACAK' : 'BORC',  // Ters işlem
          tutar: fatura.genelToplam,
          bakiye: yeniBakiye,
          belgeTipi: 'DUZELTME',
          belgeNo: `${fatura.faturaNo}-IPTAL`,
          tarih: new Date(),
          aciklama: `Fatura İptali: ${fatura.faturaNo}`,
        },
      });
      
      // Audit log (transaction içinde)
      await this.createLog(id, 'IPTAL', userId, { eskiDurum: fatura.durum, yeniDurum: 'IPTAL' }, ipAddress, userAgent, prisma);
      
      return iptaldiFatura;
    });
  }

  async changeDurum(id: string, yeniDurum: FaturaDurum, userId?: string, ipAddress?: string, userAgent?: string) {
    const fatura = await this.findOne(id);
    const eskiDurum = fatura.durum;
    
    if (eskiDurum === yeniDurum) {
      throw new BadRequestException('Fatura zaten bu durumda.');
    }
    
    return this.prisma.$transaction(async (prisma) => {
      // Durum değişikliğine göre işlemler
      
      // Eski durum ONAYLANDI ise, işlemleri geri al
      if (eskiDurum === 'ONAYLANDI') {
        // Cari hareket kaydını sil
        await prisma.cariHareket.deleteMany({
          where: {
            cariId: fatura.cariId,
            belgeTipi: 'FATURA',
            belgeNo: fatura.faturaNo,
          },
        });
        
        // Cari bakiyeyi geri al
        await prisma.cari.update({
          where: { id: fatura.cariId },
          data: {
            bakiye: fatura.faturaTipi === 'SATIS'
              ? { decrement: fatura.genelToplam }
              : { increment: fatura.genelToplam },
          },
        });
        
        // Stokları geri al (ters işlem)
        if (fatura.faturaTipi === 'SATIS') {
          // Satış faturası iptal: Stoğa geri ekle
          for (const kalem of fatura.kalemler) {
            await prisma.stokHareket.create({
              data: {
                stokId: kalem.stokId,
                hareketTipi: 'IADE',
                miktar: kalem.miktar,
                birimFiyat: kalem.birimFiyat,
                aciklama: `Fatura Durum Değişikliği: ${fatura.faturaNo} (ONAYLANDI → ${yeniDurum})`,
              },
            });
          }
        } else if (fatura.faturaTipi === 'ALIS') {
          // Alış faturası iptal: Stoktan düş
          for (const kalem of fatura.kalemler) {
            await prisma.stokHareket.create({
              data: {
                stokId: kalem.stokId,
                hareketTipi: 'CIKIS',
                miktar: kalem.miktar,
                birimFiyat: kalem.birimFiyat,
                aciklama: `Fatura Durum Değişikliği: ${fatura.faturaNo} (ONAYLANDI → ${yeniDurum})`,
              },
            });
          }
        }
      }
      
      // Yeni durum ONAYLANDI ise, işlemleri uygula
      if (yeniDurum === 'ONAYLANDI') {
        // Cari hareket kaydı oluştur
        const cari = await prisma.cari.findUnique({
          where: { id: fatura.cariId },
        });
        
        if (cari) {
          await prisma.cariHareket.create({
            data: {
              cariId: fatura.cariId,
              tip: fatura.faturaTipi === 'SATIS' ? 'BORC' : 'ALACAK',
              tutar: fatura.genelToplam,
              bakiye: fatura.faturaTipi === 'SATIS'
                ? cari.bakiye.toNumber() + fatura.genelToplam.toNumber()
                : cari.bakiye.toNumber() - fatura.genelToplam.toNumber(),
              belgeTipi: 'FATURA',
              belgeNo: fatura.faturaNo,
              tarih: fatura.tarih,
              aciklama: `${fatura.faturaTipi === 'SATIS' ? 'Satış' : 'Alış'} Faturası: ${fatura.faturaNo}`,
            },
          });
          
          // Cari bakiyeyi güncelle
          await prisma.cari.update({
            where: { id: fatura.cariId },
            data: {
              bakiye: fatura.faturaTipi === 'SATIS'
                ? { increment: fatura.genelToplam }
                : { decrement: fatura.genelToplam },
            },
          });
          
          // Stok hareketi oluştur
          if (fatura.faturaTipi === 'SATIS') {
            // Satış faturası: Stoktan düş
            for (const kalem of fatura.kalemler) {
              await prisma.stokHareket.create({
                data: {
                  stokId: kalem.stokId,
                  hareketTipi: 'SATIS',
                  miktar: kalem.miktar,
                  birimFiyat: kalem.birimFiyat,
                  aciklama: `Satış Faturası: ${fatura.faturaNo}`,
                },
              });
            }
          } else if (fatura.faturaTipi === 'ALIS') {
            // Alış faturası: Stoğa ekle
            for (const kalem of fatura.kalemler) {
              await prisma.stokHareket.create({
                data: {
                  stokId: kalem.stokId,
                  hareketTipi: 'GIRIS',
                  miktar: kalem.miktar,
                  birimFiyat: kalem.birimFiyat,
                  aciklama: `Alış Faturası: ${fatura.faturaNo}`,
                },
              });
            }
          }
        }
      }
      
      // Yeni durum IPTAL ise, iptal işlemlerini yap
      if (yeniDurum === 'IPTAL') {
        // Eğer eski durum ONAYLANDI değilse, sadece durumu değiştir
        // ONAYLANDI ise yukarıda zaten geri alındı
        
        // İptal hareket kaydı oluştur (sadece ONAYLANDI'dan geliyorsa)
        if (eskiDurum === 'ONAYLANDI') {
          const cari = await prisma.cari.findUnique({
            where: { id: fatura.cariId },
          });
          
          if (cari) {
            await prisma.cariHareket.create({
              data: {
                cariId: fatura.cariId,
                tip: fatura.faturaTipi === 'SATIS' ? 'ALACAK' : 'BORC',
                tutar: fatura.genelToplam,
                bakiye: cari.bakiye.toNumber(),
                belgeTipi: 'DUZELTME',
                belgeNo: `${fatura.faturaNo}-IPTAL`,
                tarih: new Date(),
                aciklama: `Fatura İptali: ${fatura.faturaNo}`,
              },
            });
          }
        }
      }
      
      // Fatura durumunu güncelle
      const updated = await prisma.fatura.update({
        where: { id },
        data: { 
          durum: yeniDurum,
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
      
      // Audit log (transaction içinde)
      await this.createLog(id, 'DURUM_DEGISIKLIK', userId, { eskiDurum, yeniDurum }, ipAddress, userAgent, prisma);
      
      return updated;
    });
  }

  async getVadeAnaliz(cariId?: string) {
    // Sadece ONAYLANDI ve KAPALI olmayan (ödenmemiş/kısmen ödenmiş) faturaları al
    const where: Prisma.FaturaWhereInput = {
      deletedAt: null,
      durum: 'ONAYLANDI', // Sadece onaylanmış faturalar
      odenecekTutar: {
        gt: 0.01, // Kalan borcu olanlar
      },
    };

    if (cariId) {
      where.cariId = cariId;
    }

    const faturalar = await this.prisma.fatura.findMany({
      where,
      include: {
        cari: {
          select: {
            id: true,
            cariKodu: true,
            unvan: true,
            tip: true,
          },
        },
      },
      orderBy: [
        { vade: 'asc' }, // En eski vade önce
        { tarih: 'asc' },
      ],
    });

    // Bugünün tarihini al (saat bilgisi olmadan)
    const bugun = new Date();
    bugun.setHours(0, 0, 0, 0);

    // Faturalar için vade analizi
    const analiz = faturalar.map((fatura) => {
      const vade = fatura.vade ? new Date(fatura.vade) : new Date(fatura.tarih);
      vade.setHours(0, 0, 0, 0);

      const kalanGun = Math.ceil((vade.getTime() - bugun.getTime()) / (1000 * 60 * 60 * 24));
      
      let vadeDurumu: 'GECMIS' | 'BUGUN' | 'YAKLASAN' | 'NORMAL';
      if (kalanGun < 0) {
        vadeDurumu = 'GECMIS'; // Vadesi geçmiş
      } else if (kalanGun === 0) {
        vadeDurumu = 'BUGUN'; // Bugün vade
      } else if (kalanGun <= 7) {
        vadeDurumu = 'YAKLASAN'; // 7 gün içinde
      } else {
        vadeDurumu = 'NORMAL'; // Normal
      }

      return {
        id: fatura.id,
        faturaNo: fatura.faturaNo,
        faturaTipi: fatura.faturaTipi,
        cari: fatura.cari,
        tarih: fatura.tarih,
        vade: fatura.vade,
        genelToplam: fatura.genelToplam,
        odenenTutar: fatura.odenenTutar,
        odenecekTutar: fatura.odenecekTutar,
        kalanGun,
        vadeDurumu,
        gecenGun: kalanGun < 0 ? Math.abs(kalanGun) : 0, // Kaç gün geçti
      };
    });

    // Özet istatistikler
    const ozet = {
      toplam: analiz.length,
      toplamTutar: analiz.reduce((sum, f) => sum + Number(f.genelToplam), 0),
      toplamKalanTutar: analiz.reduce((sum, f) => sum + Number(f.odenecekTutar), 0),
      
      vadesiGecenler: {
        adet: analiz.filter(f => f.vadeDurumu === 'GECMIS').length,
        tutar: analiz.filter(f => f.vadeDurumu === 'GECMIS').reduce((sum, f) => sum + Number(f.odenecekTutar), 0),
      },
      
      bugunVadenler: {
        adet: analiz.filter(f => f.vadeDurumu === 'BUGUN').length,
        tutar: analiz.filter(f => f.vadeDurumu === 'BUGUN').reduce((sum, f) => sum + Number(f.odenecekTutar), 0),
      },
      
      yaklaşanlar: {
        adet: analiz.filter(f => f.vadeDurumu === 'YAKLASAN').length,
        tutar: analiz.filter(f => f.vadeDurumu === 'YAKLASAN').reduce((sum, f) => sum + Number(f.odenecekTutar), 0),
      },
      
      normalFaturalar: {
        adet: analiz.filter(f => f.vadeDurumu === 'NORMAL').length,
        tutar: analiz.filter(f => f.vadeDurumu === 'NORMAL').reduce((sum, f) => sum + Number(f.odenecekTutar), 0),
      },
    };

    // Cari bazlı özet (cariId yoksa)
    const cariOzet = cariId ? null : await this.getCariBazliVadeOzet(analiz);

    return {
      ozet,
      cariOzet,
      faturalar: analiz,
    };
  }

  private async getCariBazliVadeOzet(analiz: any[]) {
    // Cari bazında grupla
    const cariMap = new Map<string, any>();

    analiz.forEach((fatura) => {
      const cariId = fatura.cari.id;
      if (!cariMap.has(cariId)) {
        cariMap.set(cariId, {
          cari: fatura.cari,
          toplamFatura: 0,
          toplamKalan: 0,
          vadesiGecen: 0,
          vadesiGecenTutar: 0,
        });
      }

      const cariData = cariMap.get(cariId);
      cariData.toplamFatura += 1;
      cariData.toplamKalan += Number(fatura.odenecekTutar);

      if (fatura.vadeDurumu === 'GECMIS') {
        cariData.vadesiGecen += 1;
        cariData.vadesiGecenTutar += Number(fatura.odenecekTutar);
      }
    });

    // Map'i array'e çevir ve vadesi geçenleri başa al
    return Array.from(cariMap.values())
      .sort((a, b) => b.vadesiGecenTutar - a.vadesiGecenTutar);
  }

  /**
   * Malzeme Hazırlama Fişi - Depo görevlileri için
   * Fatura kalemlerindeki ürünlerin hangi rafta olduğunu gösterir
   */
  async getMalzemeHazirlamaFisi(faturaId: string) {
    // Faturayı ve kalemlerini getir
    const fatura = await this.prisma.fatura.findUnique({
      where: { id: faturaId },
      include: {
        cari: {
          select: {
            id: true,
            cariKodu: true,
            unvan: true,
            telefon: true,
            adres: true,
          },
        },
        kalemler: {
          include: {
            stok: {
              select: {
                id: true,
                stokKodu: true,
                stokAdi: true,
                birim: true,
                raf: true, // Eski raf sistemi
                barkod: true,
                marka: true,
                model: true,
              },
            },
          },
          orderBy: {
            stok: {
              stokKodu: 'asc',
            },
          },
        },
      },
    });

    if (!fatura) {
      throw new NotFoundException('Fatura bulunamadı');
    }

    // Her ürün için raf lokasyonlarını getir (yeni sistem)
    const kalemlerWithRaf = await Promise.all(
      fatura.kalemler.map(async (kalem) => {
        // ProductLocationStock'tan raf bilgilerini al
        const rafBilgileri = await this.prisma.productLocationStock.findMany({
          where: {
            productId: kalem.stokId,
            qtyOnHand: {
              gt: 0, // Sadece stokta olan raflar
            },
          },
          include: {
            location: {
              select: {
                id: true,
                code: true,
                barcode: true,
                name: true,
                layer: true,
                corridor: true,
                side: true,
                section: true,
                level: true,
              },
            },
            warehouse: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
          orderBy: [
            { qtyOnHand: 'desc' }, // En çok stok olan rafları önce göster
            { location: { code: 'asc' } },
          ],
        });

        return {
          stokId: kalem.stokId,
          stokKodu: kalem.stok.stokKodu,
          stokAdi: kalem.stok.stokAdi,
          birim: kalem.stok.birim,
          barkod: kalem.stok.barkod,
          marka: kalem.stok.marka,
          model: kalem.stok.model,
          istenenMiktar: kalem.miktar,
          birimFiyat: kalem.birimFiyat,
          kdvOrani: kalem.kdvOrani,
          // Raf bilgileri
          eskiRaf: kalem.stok.raf, // Eski sistemdeki raf
          raflar: rafBilgileri.map((raf) => ({
            depoKodu: raf.warehouse.code,
            depoAdi: raf.warehouse.name,
            rafKodu: raf.location.code,
            rafBarkod: raf.location.barcode,
            rafAciklama: raf.location.name,
            kat: raf.location.layer,
            koridor: raf.location.corridor,
            taraf: raf.location.side,
            bolum: raf.location.section,
            seviye: raf.location.level,
            mevcutMiktar: raf.qtyOnHand,
          })),
          toplamMevcutMiktar: rafBilgileri.reduce((sum, raf) => sum + raf.qtyOnHand, 0),
          toplamRafSayisi: rafBilgileri.length,
        };
      }),
    );

    return {
      fatura: {
        id: fatura.id,
        faturaNo: fatura.faturaNo,
        faturaTipi: fatura.faturaTipi,
        tarih: fatura.tarih,
        vade: fatura.vade,
        durum: fatura.durum,
        toplamTutar: fatura.toplamTutar,
        kdvTutar: fatura.kdvTutar,
        genelToplam: fatura.genelToplam,
        aciklama: fatura.aciklama,
      },
      cari: fatura.cari,
      kalemler: kalemlerWithRaf,
      hazirlamaBilgisi: {
        toplamKalemSayisi: kalemlerWithRaf.length,
        toplamUrunAdedi: kalemlerWithRaf.reduce((sum, k) => sum + k.istenenMiktar, 0),
        eksikUrunler: kalemlerWithRaf.filter((k) => k.toplamMevcutMiktar < k.istenenMiktar),
        tamUrunler: kalemlerWithRaf.filter((k) => k.toplamMevcutMiktar >= k.istenenMiktar),
      },
      olusturmaTarihi: new Date(),
    };
  }
}

