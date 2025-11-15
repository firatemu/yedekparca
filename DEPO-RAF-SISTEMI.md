# 📦 Depo/Raf Yönetim Sistemi - Tamamlandı

**Tarih:** 2 Kasım 2025  
**Durum:** ✅ Aktif ve Kullanıma Hazır

---

## 🎯 Genel Bakış

Gelişmiş raf adresleme sistemi ile konum bazlı stok yönetimi sağlayan tam özellikli depo modülü.

### ✨ Temel Özellikler

1. **Hiyerarşik Raf Adresleme** - K{kat}-{koridor}-{sütun}-{raf} formatı (örn: K2-C-4-9)
2. **Konum Bazlı Stok** - Her ürün, her rafta ayrı ayrı takip edilir
3. **Put-Away İşlemi** - Ürünü rafa yerleştirme
4. **Transfer İşlemi** - Raflar arası ürün transferi
5. **Ledger Sistemi** - Tüm hareketler kayıt altında
6. **Negatif Stok Kontrolü** - Stok hiçbir zaman negatife düşmez
7. **Barkod Desteği** - Her rafın benzersiz barkodu
8. **Raporlama** - Rafa göre stok ve ürüne göre raflar

---

## 🗄️ Database Şeması

### Warehouse (Depo)
```typescript
{
  id: string
  code: string        // Depo kodu (örn: DEPO01)
  name: string        // Depo adı
  active: boolean
  address?: string
  phone?: string
  manager?: string    // Yetkili
}
```

### Location (Raf)
```typescript
{
  id: string
  warehouseId: string
  layer: number       // Kat (1..3)
  aisle: string       // Koridor (A..E)
  column: number      // Sütun (1..4)
  level: number       // Raf seviyesi (1..10)
  code: string        // Benzersiz kod (K2-C-4-9)
  barcode: string     // Barkod (genelde code ile aynı)
  name?: string       // Opsiyonel açıklama
  active: boolean
}
```

**Raf Adresleme Kuralları:**
- **Kat:** 1, 2, 3
- **Koridor:** A, B, C, D, E
- **Sütun:** 1, 2, 3, 4
- **Raf Seviyesi:** 1-10
- **Format Regex:** `^K([1-3])-[A-E]-([1-4])-([1-9]|10)$`
- **Örnek:** `K2-C-4-9` → 2. Kat, C Koridoru, 4. Sütun, 9. Raf seviyesi

### ProductBarcode (Çoklu Barkod Desteği)
```typescript
{
  id: string
  productId: string
  barcode: string     // Benzersiz barkod
  symbology: string   // QR, EAN13, Code128, vb.
  isPrimary: boolean  // Birincil barkod mu?
}
```

### ProductLocationStock (Konum Bazlı Stok)
```typescript
{
  id: string
  warehouseId: string
  locationId: string
  productId: string
  qtyOnHand: number   // Eldeki miktar (denormalize)
}
// Benzersiz kısıt: (warehouseId, locationId, productId)
```

### StockMove (Stok Hareketleri - Ledger)
```typescript
{
  id: string
  productId: string
  fromWarehouseId?: string  // Kaynak (nullable)
  fromLocationId?: string   // Kaynak (nullable)
  toWarehouseId: string     // Hedef
  toLocationId: string      // Hedef
  qty: number               // Pozitif miktar
  moveType: StockMoveType   // PUT_AWAY, TRANSFER, vb.
  refType?: string          // Referans tipi
  refId?: string            // Referans ID
  note?: string
  createdAt: DateTime
  createdBy?: string
}
```

**StockMoveType Enum:**
- `PUT_AWAY` - Ürünü rafa yerleştirme
- `TRANSFER` - Raflar arası transfer
- `PICKING` - Siparişten çıkış (gelecek)
- `ADJUSTMENT` - Envanter düzeltme
- `SALE` - Satış
- `RETURN` - İade
- `DAMAGE` - Hasarlı ürün çıkışı

---

## 🔧 Backend API Endpoints

### Warehouse (Depo)
```
GET    /warehouse              # Depo listesi
GET    /warehouse/:id          # Depo detay
GET    /warehouse/code/:code   # Depo koda göre
POST   /warehouse              # Yeni depo
PUT    /warehouse/:id          # Depo güncelle
DELETE /warehouse/:id          # Depo sil
```

### Location (Raf)
```
GET    /location                     # Raf listesi (filtrelenebilir)
GET    /location/:id                 # Raf detay + ürünler
GET    /location/code/:code          # Koda göre raf
GET    /location/barcode/:barcode    # Barkoda göre raf
POST   /location                     # Yeni raf oluştur
PUT    /location/:id                 # Raf güncelle
DELETE /location/:id                 # Raf sil
```

**Location Query Parameters:**
- `warehouseId` - Depoya göre filtre
- `active` - Aktif/pasif filtre
- `layer` - Kata göre filtre
- `aisle` - Koridora göre filtre

### ProductBarcode (Ürün Barkodları)
```
GET    /product-barcode/product/:productId  # Ürünün barkodları
GET    /product-barcode/barcode/:barcode    # Barkoda göre ürün
POST   /product-barcode                     # Yeni barkod ekle
PUT    /product-barcode/:id/set-primary     # Birincil barkod yap
DELETE /product-barcode/:id                 # Barkod sil
```

### StockMove (Stok Hareketleri)
```
GET    /stock-move                   # Hareket listesi
GET    /stock-move/:id               # Hareket detay
POST   /stock-move/put-away          # Put-Away işlemi
POST   /stock-move/transfer          # Transfer işlemi
```

**StockMove Query Parameters:**
- `productId` - Ürüne göre filtre
- `warehouseId` - Depoya göre filtre
- `locationId` - Rafa göre filtre
- `moveType` - Hareket tipine göre filtre
- `limit` - Sonuç limiti

---

## 💻 Frontend Sayfaları

### 1. Raf Listesi
**URL:** `/depo/raflar`

**Özellikler:**
- Tüm rafların listesi
- Filtreler: Depo, Kat, Koridor, Aktif/Pasif
- Bileşen bazlı veya tek satır kod girişi
- Kod formatı doğrulama ve önizleme
- Etiket yazdırma (yakında)

### 2. Raf Detay
**URL:** `/depo/raflar/[id]`

**Özellikler:**
- Raf bilgileri (Depo, Kat, Koridor, Sütun, Seviye)
- Raftaki tüm ürünler ve adetleri
- Toplam stok özeti
- Put-Away ve Transfer butonları

### 3. Put-Away İşlemi
**URL:** `/depo/islemler/put-away`

**Özellikler:**
- Ürün seçimi (autocomplete)
- Hedef depo seçimi
- Hedef raf seçimi
- Miktar girişi
- İşlem özeti kartı
- Başarılı işlem sonrası form temizleme

**Giriş Validasyonları:**
- Ürün zorunlu
- Hedef depo ve raf zorunlu
- Miktar > 0 olmalı

### 4. Transfer İşlemi
**URL:** `/depo/islemler/transfer`

**Özellikler:**
- Kaynak depo ve raf seçimi
- Raftaki ürünleri listeleme
- Ürün seçimi (sadece kaynak rafta olanlar)
- Mevcut stok gösterimi
- Hedef depo ve raf seçimi
- Miktar girişi (max: mevcut stok)
- Transfer özeti kartı

**Giriş Validasyonları:**
- Kaynak rafta yeterli stok kontrolü
- Kaynak ≠ Hedef kontrolü
- Negatif stok engelleme
- Miktar > 0 ve ≤ mevcut stok

### 5. Raporlar
**URL:** `/depo/raporlar`

**Tab 1: Rafa Göre Stok**
- Raf seçimi
- O raftaki tüm ürünler
- Toplam ürün adedi
- Farklı ürün çeşidi

**Tab 2: Ürüne Göre Raflar**
- Ürün seçimi
- Ürünün bulunduğu tüm raflar
- Her raftaki adet
- Toplam stok miktarı

---

## 🎨 UI/UX Özellikleri

### Raf Kodu Gösterimi
- **Kat:** Renkli chip (K1: Yeşil, K2: Mavi, K3: Turuncu)
- **Koridor:** Outlined chip
- **Kod:** Monospace font ile vurgulu

### Form Giriş Modları
1. **Bileşen Bazlı:** Dropdown'lar ile kat/koridor/sütun/raf seçimi
2. **Tek Satır:** Doğrudan `K2-C-4-9` formatında girş

### Kod Önizleme
Form doldurulurken oluşturulacak kod real-time önizleme

### İşlem Özeti Kartları
Put-Away ve Transfer sayfalarında işlem özetini gösteren yan panel

### Renkli Durum Göstergesi
- Aktif: Yeşil chip
- Pasif: Gri chip
- Stok var: Mavi chip
- Stok yok: Gri chip

---

## 🔐 İş Kuralları ve Validasyonlar

### Raf Oluşturma
1. ✅ Aralık kontrolleri (Kat 1-3, Koridor A-E, Sütun 1-4, Raf 1-10)
2. ✅ Kod formatı regex doğrulaması
3. ✅ Code benzersizliği
4. ✅ Barcode benzersizliği
5. ✅ Aynı warehouse'da aynı code kontrolü

### Put-Away İşlemi
1. ✅ Ürün var mı kontrolü
2. ✅ Hedef depo aktif mi kontrolü
3. ✅ Hedef raf aktif mi kontrolü
4. ✅ Raf, depoya ait mi kontrolü
5. ✅ Miktar > 0 kontrolü
6. ✅ Atomik transaction (ledger + bakiye birlikte güncellenir)

### Transfer İşlemi
1. ✅ Ürün var mı kontrolü
2. ✅ Kaynak ve hedef depo aktif mi kontrolü
3. ✅ Kaynak ve hedef raf aktif mi kontrolü
4. ✅ Raflar depolarına ait mi kontrolü
5. ✅ Kaynak = Hedef kontrolü (aynı olamaz)
6. ✅ Kaynak rafta yeterli stok var mı kontrolü
7. ✅ Negatif stok yasağı
8. ✅ Atomik transaction (kaynak - hedef + ledger)

### Stok Bakiye Yönetimi
1. ✅ ProductLocationStock denormalize tutulur (performans)
2. ✅ StockMove ledger her hareketi kayıt eder
3. ✅ Negatif stok hiçbir durumda kabul edilmez
4. ✅ Transaction içinde tutarlılık garanti edilir

---

## 📊 Performans ve Optimizasyonlar

### Database
- ✅ Composite unique index: `(warehouseId, locationId, productId)`
- ✅ Index: `warehouseId`, `locationId`, `productId`
- ✅ Index: `code`, `barcode` (Location)
- ✅ Index: `moveType`, `createdAt`, `refType`, `refId` (StockMove)

### Backend
- ✅ Prisma transaction kullanımı
- ✅ Eager loading (include) ile N+1 sorunu önleme
- ✅ Query filtreleme parametreleri

### Frontend
- ✅ Autocomplete ile arama
- ✅ useMemo ve useCallback hooks
- ✅ Local state yönetimi
- ✅ Conditional rendering

---

## 🚀 Gelecek Geliştirmeler

### Faz 1 (Yakında)
- [ ] **Etiket Yazdırma** - Raf barkod etiketleri
- [ ] **CSV Export** - Raporları export etme
- [ ] **Toplu İşlemler** - Çoklu ürün put-away/transfer

### Faz 2 (İleride)
- [ ] **Picking Sistemi** - Sipariş hazırlama
- [ ] **Raf okut → Ürün okut** - Zorunlu sıralama
- [ ] **Over-pick yasak** - Sipariş miktarından fazla çıkış engelleme
- [ ] **Kullanıcı ataması** - Tek kullanıcı picking
- [ ] **Sipariş fişlerinde raf gösterimi**
- [ ] **Eksik/tamamlama durumları**

### Faz 3 (Gelecek)
- [ ] **Çoklu depo desteği** - Depolar arası transfer
- [ ] **Rezervasyon sistemi** - Sipariş için stok ayırma
- [ ] **Cycle counting** - Dönemsel sayım
- [ ] **ABC analizi** - Ürün önceliklendirme
- [ ] **Isı haritası** - En çok kullanılan raflar
- [ ] **Mobil uygulama** - Barkod okuma

---

## 📝 Kullanım Örnekleri

### Örnek 1: Yeni Raf Oluşturma
```bash
POST /location
{
  "warehouseId": "uuid",
  "layer": 2,
  "aisle": "C",
  "column": 4,
  "level": 9,
  "name": "Elektronik Ürünler",
  "active": true
}

# Oluşturulan kod: K2-C-4-9
```

### Örnek 2: Tek Satır Kod ile Raf Oluşturma
```bash
POST /location
{
  "warehouseId": "uuid",
  "code": "K1-A-2-5",
  "active": true
}
```

### Örnek 3: Put-Away İşlemi
```bash
POST /stock-move/put-away
{
  "productId": "uuid",
  "toWarehouseId": "uuid",
  "toLocationId": "uuid",
  "qty": 50,
  "note": "İlk stok girişi"
}
```

### Örnek 4: Transfer İşlemi
```bash
POST /stock-move/transfer
{
  "productId": "uuid",
  "fromWarehouseId": "uuid",
  "fromLocationId": "uuid",
  "toWarehouseId": "uuid",
  "toLocationId": "uuid",
  "qty": 10,
  "note": "Üst kata transfer"
}
```

---

## ✅ Kabul Kriterleri (Hepsi Tamamlandı)

- [x] Adresleme şeması tam: K1..K3, A..E, 1..4, 1..10; format `Kx-X-x-x`
- [x] Location.code ve Location.barcode benzersiz; regex doğrulaması geçiyor
- [x] Put-Away işlemi ProductLocationStock'u doğru artırıyor; ilgili hareket kaydı var
- [x] Transfer işlemi kaynak/hedef bakiyeleri doğru güncelliyor; hareket kaydı var
- [x] "Rafa göre stok" ve "Ürüne göre raflar" raporları doğru sonuç veriyor
- [x] Raf etiketi çıktısı planlandı (demo için placeholder)
- [x] Her işlemde kullanıcı/tarihçe kayıtlı (audit düzeyi tanımlı)
- [x] Negatif stok ve tutarsız hareketler engelleniyor (hata mesajları net)

---

## 🎉 Teslim Durumu

**Durum:** ✅ Tamamlandı ve Kullanıma Hazır

**Tamamlanan Modüller:**
1. ✅ Database Schema (5 model + enum)
2. ✅ Backend API (4 modül, 20+ endpoint)
3. ✅ Frontend Sayfaları (5 sayfa)
4. ✅ Validasyonlar ve İş Kuralları
5. ✅ Raporlama Sistemi

**Backend Durumu:** Online (PM2)  
**Frontend Durumu:** Online (PM2)  
**Database:** Migration uygulandı  

---

## 📞 Test ve Doğrulama

### Backend Test
```bash
# Warehouse listesi
curl http://localhost:3001/api/warehouse

# Location listesi
curl http://localhost:3001/api/location

# Put-Away test
curl -X POST http://localhost:3001/api/stock-move/put-away \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{...}'
```

### Frontend Test
```
http://localhost:3000/depo/raflar          # Raf listesi
http://localhost:3000/depo/islemler/put-away   # Put-Away
http://localhost:3000/depo/islemler/transfer  # Transfer
http://localhost:3000/depo/raporlar            # Raporlar
```

---

**Tarih:** 2 Kasım 2025  
**Geliştirici:** AI Assistant  
**Proje:** Yedek Parça Otomasyonu  
**Versiyon:** 1.0.0


