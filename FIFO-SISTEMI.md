# 🔄 FIFO (First In First Out) Ödeme Sistemi

## 📋 Genel Bakış

Cari hesap işlemlerinde **FIFO (First In First Out)** yöntemi uygulanmaktadır. Bu sistem, tahsilat/ödeme yapıldığında **en eski açık faturalardan başlayarak** otomatik olarak kapatma yapar.

---

## 🎯 FIFO Nasıl Çalışır?

### Senaryo 1: Satış Faturaları (Tahsilat)

**Müşterinin Faturaları:**
- 1 Ocak: 1000 TL (Açık)
- 5 Ocak: 500 TL (Açık)
- 10 Ocak: 800 TL (Açık)

**Tahsilat: 1200 TL**

**FIFO Sonucu:**
1. 1 Ocak faturası → 1000 TL ödendi → **KAPALI**
2. 5 Ocak faturası → 200 TL ödendi → **KISMEN_ODENDI** (300 TL kaldı)
3. 10 Ocak faturası → 0 TL ödendi → **AÇIK** (800 TL kaldı)

### Senaryo 2: Alış Faturaları (Ödeme)

**Tedarikçinin Faturaları:**
- 1 Şubat: 2000 TL (Açık)
- 10 Şubat: 1500 TL (Açık)

**Ödeme: 2500 TL**

**FIFO Sonucu:**
1. 1 Şubat faturası → 2000 TL ödendi → **KAPALI**
2. 10 Şubat faturası → 500 TL ödendi → **KISMEN_ODENDI** (1000 TL kaldı)

---

## 🗄️ Veritabanı Yapısı

### Fatura Tablosu (Yeni Alanlar)
```sql
faturalar:
  - odenenTutar: DECIMAL(12,2) DEFAULT 0   -- Toplam ödenen tutar
  - odenecekTutar: DECIMAL(12,2)           -- Kalan ödenmemiş tutar
  - durum: ENUM (ACIK, KISMEN_ODENDI, KAPALI, ONAYLANDI, IPTAL)
```

### FaturaTahsilat Ara Tablosu (YENİ!)
```sql
fatura_tahsilatlar:
  - id: UUID
  - faturaId: UUID → faturalar.id
  - tahsilatId: UUID → tahsilatlar.id
  - tutar: DECIMAL(12,2)  -- Bu tahsilattan bu faturaya ne kadar ödendi
  - createdAt: TIMESTAMP
  
UNIQUE(faturaId, tahsilatId)
```

### İlişki Diyagramı
```
Fatura (1) ←→ (N) FaturaTahsilat (N) ←→ (1) Tahsilat

Örnek:
- Fatura #123 (1000 TL)
  └─ FaturaTahsilat: 500 TL → Tahsilat #A
  └─ FaturaTahsilat: 300 TL → Tahsilat #B
  └─ FaturaTahsilat: 200 TL → Tahsilat #C
  → Toplam Ödenen: 1000 TL
  → Durum: KAPALI
```

---

## ⚙️ Backend İmplementasyonu

### TahsilatService.applyFIFO()

```typescript
private async applyFIFO(
  tx: any,
  tahsilatId: string,
  cariId: string,
  tip: TahsilatTip,
  tutar: number,
) {
  // 1. Fatura tipini belirle
  const faturaTipi = tip === 'TAHSILAT' ? 'SATIS' : 'ALIS';

  // 2. En eski açık faturaları getir (FIFO!)
  const acikFaturalar = await tx.fatura.findMany({
    where: {
      cariId,
      faturaTipi: { in: [faturaTipi, `${faturaTipi}_IADE`] },
      durum: { in: ['ACIK', 'KISMEN_ODENDI'] },
      deletedAt: null,
    },
    orderBy: [
      { tarih: 'asc' },      // En eski önce!
      { createdAt: 'asc' },
    ],
  });

  // 3. Tahsilat tutarını faturalara dağıt
  let kalanTutar = tutar;

  for (const fatura of acikFaturalar) {
    if (kalanTutar <= 0) break;

    const faturaKalanTutar = fatura.genelToplam - fatura.odenenTutar;
    const odenecekTutar = Math.min(kalanTutar, faturaKalanTutar);

    // FaturaTahsilat kaydı oluştur
    await tx.faturaTahsilat.create({
      data: {
        faturaId: fatura.id,
        tahsilatId,
        tutar: odenecekTutar,
      },
    });

    // Fatura bilgilerini güncelle
    const yeniOdenenTutar = faturaOdenenTutar + odenecekTutar;
    const yeniKalanTutar = faturaGenelToplam - yeniOdenenTutar;

    await tx.fatura.update({
      where: { id: fatura.id },
      data: {
        odenenTutar: yeniOdenenTutar,
        odenecekTutar: yeniKalanTutar,
        durum: yeniKalanTutar <= 0.01 ? 'KAPALI' : 'KISMEN_ODENDI',
      },
    });

    kalanTutar -= odenecekTutar;
  }
}
```

### Fatura Create

```typescript
const fatura = await prisma.fatura.create({
  data: {
    // ...
    genelToplam,
    odenenTutar: 0,              // Başlangıçta ödenmemiş
    odenecekTutar: genelToplam,  // Tüm tutar ödenmeli
  },
});
```

---

## 🎨 Frontend Gösterimi

### Fatura Listesi

| Fatura No | Tarih | Cari | Vade | Toplam | Ödenen | Kalan | Durum |
|-----------|-------|------|------|--------|--------|-------|-------|
| SF-2025-001 | 1 Ocak | ABC Ltd | 31 Ocak | ₺1.000,00 | ₺1.000,00 | ₺0,00 | ✅ KAPALI |
| SF-2025-002 | 5 Ocak | ABC Ltd | 4 Şubat | ₺500,00 | ₺200,00 | ₺300,00 | ⚠️ KISMEN_ODENDI |
| SF-2025-003 | 10 Ocak | ABC Ltd | 9 Şubat | ₺800,00 | ₺0,00 | ₺800,00 | 🔴 AÇIK |

### Renk Kodları
- **Ödenen:** 🟢 Yeşil (`success.main`)
- **Kalan:** 🔴 Kırmızı (`error.main`) - Sıfırsa gri
- **Durum Chip:**
  - AÇIK: 🟡 Warning
  - KISMEN_ODENDI: 🔵 Info
  - KAPALI: 🟢 Success

---

## 🔄 İşlem Akışı

### Tahsilat Ekleme Akışı

```mermaid
graph TD
    A[Tahsilat Ekle] --> B{faturaId var mı?}
    B -->|Evet| C[Belirli faturaya öde]
    B -->|Hayır| D[FIFO uygula]
    D --> E[En eski açık faturaları getir]
    E --> F[Tahsilat tutarını dağıt]
    F --> G[FaturaTahsilat kayıtları oluştur]
    G --> H[Fatura durumlarını güncelle]
    H --> I[Cari bakiye güncelle]
    I --> J[Kasa hareketi kaydet]
    J --> K[Tamamlandı]
```

### Fatura Durum Geçişleri

```
AÇIK
  ↓ (İlk ödeme)
KISMEN_ODENDI
  ↓ (Tam ödeme)
KAPALI
```

**Tolerans:** 0.01 TL - Bu değerin altındaki kalanlar KAPALI sayılır

---

## 📊 Örnek Senaryolar

### Örnek 1: Tam Ödeme

```
Fatura: 1000 TL (AÇIK)
Tahsilat: 1000 TL
→ odenenTutar: 1000 TL
→ odenecekTutar: 0 TL
→ durum: KAPALI
```

### Örnek 2: Kısmi Ödeme

```
Fatura: 1000 TL (AÇIK)
Tahsilat: 400 TL
→ odenenTutar: 400 TL
→ odenecekTutar: 600 TL
→ durum: KISMEN_ODENDI
```

### Örnek 3: Çoklu Fatura Ödeme (FIFO)

```
Fatura A (1 Ocak): 800 TL (AÇIK)
Fatura B (5 Ocak): 500 TL (AÇIK)
Fatura C (10 Ocak): 600 TL (AÇIK)

Tahsilat: 1000 TL

FIFO Dağılımı:
  └─ Fatura A: 800 TL → KAPALI
  └─ Fatura B: 200 TL → KISMEN_ODENDI (300 TL kaldı)
  └─ Fatura C: 0 TL → AÇIK

FaturaTahsilat kayıtları:
  - FaturaA → Tahsilat: 800 TL
  - FaturaB → Tahsilat: 200 TL
```

### Örnek 4: Fazla Ödeme

```
Fatura A: 500 TL (AÇIK)
Fatura B: 300 TL (AÇIK)
Tahsilat: 1000 TL

FIFO Dağılımı:
  └─ Fatura A: 500 TL → KAPALI
  └─ Fatura B: 300 TL → KAPALI
  └─ Kalan: 200 TL → Genel tahsilat (faturasız)
```

---

## 🛠️ Teknik Detaylar

### Transaction Güvenliği
Tüm FIFO işlemleri **database transaction** içinde yapılır:
- Tahsilat kaydı
- FaturaTahsilat kayıtları
- Fatura güncellemeleri
- Cari bakiye güncelleme
- Kasa hareketi

**Hata durumunda:** Tüm işlem geri alınır (rollback)

### Performans Optimizasyonları
- ✅ Tek transaction ile tüm işlemler
- ✅ Sadece açık faturalar sorgulanır
- ✅ İndekslenmiş sütunlar (tarih, createdAt, durum)
- ✅ Limit kullanımı (gereksiz veri çekilmez)

### Tolerans Değeri
```typescript
const TOLERANCE = 0.01; // 1 kuruş tolerans
if (yeniKalanTutar <= TOLERANCE) {
  yeniDurum = 'KAPALI';
}
```

---

## 📱 Kullanıcı Deneyimi

### Fatura Listesinde Görünüm

**Satış Faturaları:**
```
Toplam    Ödenen     Kalan      Durum
₺1.000    ₺1.000     ₺0         KAPALI ✅
₺500      ₺200       ₺300       KISMEN_ODENDI ⚠️
₺800      ₺0         ₺800       AÇIK 🔴
```

### Tahsilat Formu

Kullanıcı tahsilat eklerken:
1. Cari seçer
2. Tutar girer
3. Kaydet'e basar

**Sistem otomatik olarak:**
- ✅ En eski açık faturaları bulur
- ✅ Tutarı FIFO ile dağıtır
- ✅ Fatura durumlarını günceller
- ✅ Detaylı kayıt tutar (FaturaTahsilat)

---

## 🔍 Sorgulama

### Bir Faturanın Tahsilat Geçmişi

```typescript
// Frontend
const response = await axios.get(`/fatura/${faturaId}`);
const fatura = response.data;

console.log('Toplam:', fatura.genelToplam);
console.log('Ödenen:', fatura.odenenTutar);
console.log('Kalan:', fatura.odenecekTutar);
console.log('Durum:', fatura.durum);
```

### Bir Tahsilatın Fatura Dağılımı

```sql
SELECT 
  f.faturaNo,
  ft.tutar as odenen_tutar,
  f.genelToplam,
  f.durum
FROM fatura_tahsilatlar ft
JOIN faturalar f ON f.id = ft.faturaId
WHERE ft.tahsilatId = 'xxx'
ORDER BY f.tarih ASC;
```

---

## ⚠️ Önemli Notlar

### 1. Fatura Silme
Fatura silinirse:
- ✅ FaturaTahsilat kayıtları otomatik silinir (`onDelete: Cascade`)
- ⚠️ Tahsilat kaydı kalır ama fatura ilişkisi kaybolur

### 2. Tahsilat Silme
Tahsilat silinirse:
- ✅ FaturaTahsilat kayıtları silinir
- ✅ Fatura durumları **geri alınır**
- ✅ odenenTutar ve odenecekTutar yeniden hesaplanır

### 3. Manuel Fatura Seçimi
Kullanıcı isterse belirli bir faturaya tahsilat yapabilir:
- `faturaId` parametresi gönderilir
- FIFO atlanır, sadece o fatura güncellenir

### 4. İade Faturaları
İade faturaları da FIFO'ya dahildir:
- SATIS_IADE faturaları tahsilat işlemlerinde
- ALIS_IADE faturaları ödeme işlemlerinde
- Negatif tutar olarak işlenir

---

## 🧪 Test Senaryoları

### Test 1: Basit FIFO
1. 3 açık fatura oluştur (1000, 500, 800 TL)
2. 1200 TL tahsilat yap
3. Kontrol: İlk fatura KAPALI, ikinci fatura KISMEN_ODENDI

### Test 2: Tam Kapama
1. 1 açık fatura oluştur (1000 TL)
2. 1000 TL tahsilat yap
3. Kontrol: Fatura KAPALI, kalan 0 TL

### Test 3: Fazla Ödeme
1. 2 açık fatura oluştur (500, 300 TL)
2. 1000 TL tahsilat yap
3. Kontrol: Her iki fatura KAPALI, 200 TL genel tahsilat

### Test 4: Tahsilat Silme
1. Tahsilat yap
2. Fatura durumu KAPALI olsun
3. Tahsilat sil
4. Kontrol: Fatura durumu AÇIK'a döndü mü?

---

## 📝 Kod Referansları

### Backend
- `/var/yedekparca/server/src/modules/tahsilat/tahsilat.service.ts` (Line 382-471)
  - `applyFIFO()` metodu
- `/var/yedekparca/server/src/modules/fatura/fatura.service.ts` (Line 192-213)
  - Fatura create - FIFO field'ları initialize
- `/var/yedekparca/server/prisma/schema.prisma`
  - FaturaTahsilat model (Line 523-535)
  - Fatura odenenTutar/odenecekTutar (Line 412-413)

### Frontend
- `/var/yedekparca/client/src/app/fatura/satis/page.tsx`
  - Ödenen/Kalan sütunları (Line 692-694, 740-749)
- `/var/yedekparca/client/src/app/fatura/alis/page.tsx`
  - Ödenen/Kalan sütunları (Line 692-694, 740-749)

---

## 🎯 Avantajları

1. **Otomatik:** Kullanıcı hangi faturanın ödeneceğini düşünmez
2. **Şeffaf:** Her tahsilatın hangi faturalara gittiği kayıtlı
3. **Raporlama:** Detaylı ödeme geçmişi
4. **Adil:** En eski borçlar önce ödenir (FIFO mantığı)
5. **Esnek:** İstenirse manuel fatura seçimi de yapılabilir

---

## 🚀 Gelecek İyileştirmeler

- [ ] LIFO (Last In First Out) seçeneği eklenebilir
- [ ] Vade tarihine göre önceliklendirme
- [ ] Toplu fatura ödeme ekranı
- [ ] Tahsilat planlama (gelecek ödemeler)
- [ ] Tahsilat hatırlatıcıları

---

**Son Güncelleme:** 5 Kasım 2025  
**Versiyon:** 1.0  
**Durum:** ✅ Aktif ve Çalışıyor

