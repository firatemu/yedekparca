import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './common/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { StokModule } from './modules/stok/stok.module';
import { StokHareketModule } from './modules/stok-hareket/stok-hareket.module';
import { CariModule } from './modules/cari/cari.module';
import { CariHareketModule } from './modules/cari-hareket/cari-hareket.module';
import { FaturaModule } from './modules/fatura/fatura.module';
import { SiparisModule } from './modules/siparis/siparis.module';
import { TeklifModule } from './modules/teklif/teklif.module';
import { SayimModule } from './modules/sayim/sayim.module';
import { TahsilatModule } from './modules/tahsilat/tahsilat.module';
import { KasaModule } from './modules/kasa/kasa.module';
import { BankaHesapModule } from './modules/banka-hesap/banka-hesap.module';
import { FirmaKrediKartiModule } from './modules/firma-kredi-karti/firma-kredi-karti.module';
import { DepoModule } from './modules/depo/depo.module';
import { MasrafModule } from './modules/masraf/masraf.module';
import { BankaHavaleModule } from './modules/banka-havale/banka-havale.module';
import { CekSenetModule } from './modules/cek-senet/cek-senet.module';
import { PersonelModule } from './modules/personel/personel.module';
import { WarehouseModule } from './modules/warehouse/warehouse.module';
import { LocationModule } from './modules/location/location.module';
import { ProductBarcodeModule } from './modules/product-barcode/product-barcode.module';
import { StockMoveModule } from './modules/stock-move/stock-move.module';
import { CodeTemplateModule } from './modules/code-template/code-template.module';
import { PriceCardModule } from './modules/price-card/price-card.module';
import { CostingModule } from './modules/costing/costing.module';
import { RaporlamaModule } from './modules/raporlama/raporlama.module';
import { MarkaModule } from './modules/marka/marka.module';
import { KategoriModule } from './modules/kategori/kategori.module';
import { AracModule } from './modules/arac/arac.module';
import { PurchaseOrdersModule } from './modules/purchase-orders/purchase-orders.module';
import { BasitSiparisModule } from './modules/basit-siparis/basit-siparis.module';
import { SatinAlmaSiparisiModule } from './modules/satin-alma-siparisi/satin-alma-siparisi.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    StokModule,
    StokHareketModule,
    CariModule,
    CariHareketModule,
    FaturaModule,
    SiparisModule,
    TeklifModule,
    SayimModule,
    TahsilatModule,
    KasaModule,
    BankaHesapModule,
    FirmaKrediKartiModule,
    DepoModule,
    MasrafModule,
    BankaHavaleModule,
    CekSenetModule,
    PersonelModule,
    WarehouseModule,
    LocationModule,
    ProductBarcodeModule,
    StockMoveModule,
    CodeTemplateModule,
    PriceCardModule,
    CostingModule,
    RaporlamaModule,
    MarkaModule,
    KategoriModule,
    AracModule,
    PurchaseOrdersModule,
    BasitSiparisModule,
    SatinAlmaSiparisiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
