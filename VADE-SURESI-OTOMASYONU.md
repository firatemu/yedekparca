# Vade Süresi Otomasyonu

## 📋 Genel Bakış

Cari bazlı otomatik vade hesaplama sistemi. Her cariye varsayılan bir vade süresi (gün cinsinden) tanımlanabilir ve satış faturası oluştururken seçilen carinin vade süresine göre otomatik vade tarihi hesaplanır.

## 🎯 Amaç

- ✅ Her cari için standart vade süresi tanımlama
- ✅ Fatura oluştururken otomatik vade hesaplama
- ✅ Manuel müdahale imkanı (vade tarihi değiştirilebilir)
- ✅ İş süreçlerini hızlandırma ve hata oranını azaltma

## 🚀 Kullanım

### 1. Cariye Vade Süresi Tanımlama

**Cari Yönetimi** sayfasında (`/cari`):

1. Yeni cari eklerken veya mevcut cariyi düzenlerken
2. **"Vade Süresi (gün)"** alanını doldurun
3. Örnek değerler:
   - `15` - 15 günlük vade
   - `30` - 1 aylık vade
   - `60` - 2 aylık vade
   - `90` - 3 aylık vade
4. Kaydedin

### 2. Otomatik Vade Hesaplama

**Yeni Satış Faturası** oluştururken (`/fatura/satis/yeni`):

1. Cari seçimi yapın (Autocomplete)
2. Eğer seçilen carinin `vadeSuresi` tanımlıysa:
   - Vade tarihi **otomatik hesaplanır**
   - Hesaplama: `Fatura Tarihi + Vade Süresi (gün)`
3. Vade tarihi isterse **manuel değiştirilebilir**

### Örnek Senaryo

```
Cari: ABC Otomotiv Ltd.
Vade Süresi: 15 gün

Fatura Oluşturma:
├─ Fatura Tarihi: 05.11.2025
├─ Cari Seçimi: ABC Otomotiv Ltd.
└─ Otomatik Hesaplanan Vade: 20.11.2025 (05.11 + 15 gün)
```

## 🔧 Teknik Detaylar

### Database Schema

```prisma
model Cari {
  // ... diğer alanlar ...
  vadeSuresi   Int?        // Varsayılan vade süresi (gün cinsinden)
  // ... diğer alanlar ...
}
```

### Backend DTO

```typescript
export class CreateCariDto {
  // ... diğer alanlar ...
  
  @IsOptional()
  @IsInt()
  @Min(0)
  vadeSuresi?: number; // 0-365 gün arası
  
  // ... diğer alanlar ...
}
```

### Frontend Implementation

**Cari Form** (`/components/CariForm.tsx`):
```tsx
<TextField
  fullWidth
  label="Vade Süresi (gün)"
  type="number"
  value={data.vadeSuresi}
  onChange={(e) => onChange('vadeSuresi', e.target.value)}
  placeholder="Örn: 15, 30, 60"
  helperText="Faturalarda otomatik vade hesaplaması için"
  inputProps={{ min: 0, max: 365 }}
/>
```

**Satış Faturası Oluşturma** (`/fatura/satis/yeni/page.tsx`):
```tsx
<Autocomplete
  onChange={(_, newValue) => {
    setFormData(prev => {
      const updated = { ...prev, cariId: newValue?.id || '' };
      
      // Carinin vadeSuresi varsa otomatik vade hesapla
      if (newValue?.vadeSuresi && newValue.vadeSuresi > 0) {
        const faturaDate = new Date(prev.tarih);
        const vadeDate = new Date(faturaDate);
        vadeDate.setDate(vadeDate.getDate() + newValue.vadeSuresi);
        updated.vade = vadeDate.toISOString().split('T')[0];
      }
      
      return updated;
    });
  }}
  // ...
/>
```

## 📊 Veri Akışı

```
1. Kullanıcı Cari Yönetimi'nden cariye vade süresi tanımlar (örn: 15 gün)
   ↓
2. Database'de Cari.vadeSuresi = 15 olarak kaydedilir
   ↓
3. Kullanıcı Yeni Satış Faturası oluşturur
   ↓
4. Cari seçildiğinde (Autocomplete onChange):
   - Fatura tarihi alınır (örn: 05.11.2025)
   - Vade süresi eklenir (05.11.2025 + 15 gün)
   - Vade tarihi otomatik set edilir (20.11.2025)
   ↓
5. Kullanıcı vade tarihini isterse manuel değiştirebilir
   ↓
6. Fatura kaydedilir
```

## 🎨 Kullanıcı Deneyimi

### Cari Yönetimi Sayfası

**Yetkili ve Vade Süresi Alanları:**
```
┌─────────────────────────────────────────────────────┐
│ [Yetkili: Ahmet Yılmaz]  [Vade Süresi: 15    gün]  │
│                          Faturalarda otomatik vade  │
│                          hesaplaması için           │
└─────────────────────────────────────────────────────┘
```

### Satış Faturası Oluşturma

**Cari Seçilmeden Önce:**
```
Fatura Tarihi: 05.11.2025
Vade Tarihi: 05.12.2025 (varsayılan 30 gün)
```

**Cari Seçildikten Sonra (vadeSuresi: 15 gün):**
```
Fatura Tarihi: 05.11.2025
Vade Tarihi: 20.11.2025 (otomatik hesaplandı) ✨
```

## 📈 Avantajları

1. **Zaman Tasarrufu**: Her fatura için manuel vade hesaplama yapmaya gerek kalmaz
2. **Hata Azaltma**: İnsan kaynaklı hesaplama hataları önlenir
3. **Standartlaşma**: Her cari için tutarlı vade politikası uygulanır
4. **Esneklik**: Otomatik hesaplanan vade manuel değiştirilebilir
5. **Kolay Yönetim**: Cari bazında vade politikası tek yerden yönetilir

## 🔄 Güncelleme Senaryoları

### Senaryo 1: Mevcut Carilere Vade Süresi Ekleme
```sql
-- Tüm müşterilere 30 gün vade
UPDATE cariler 
SET vade_suresi = 30 
WHERE tip = 'MUSTERI';

-- Tüm tedarikçilere 60 gün vade
UPDATE cariler 
SET vade_suresi = 60 
WHERE tip = 'TEDARIKCI';
```

### Senaryo 2: Toplu Güncelleme (Script)
```typescript
// Belirli carilere grup vade tanımlama
const vipCariler = ['C001', 'C002', 'C003'];
await prisma.cari.updateMany({
  where: {
    cariKodu: { in: vipCariler },
  },
  data: {
    vadeSuresi: 45, // VIP müşteriler için 45 gün
  },
});
```

## 📝 Notlar

- **Opsiyonel Alan**: `vadeSuresi` zorunlu değildir. Tanımlı değilse otomatik hesaplama yapılmaz.
- **Manuel Değiştirme**: Otomatik hesaplanan vade tarihi kullanıcı tarafından değiştirilebilir.
- **Sınırlar**: 0-365 gün arası değer girilebilir.
- **Geriye Dönük Uyumluluk**: Mevcut carilerde `vadeSuresi` NULL olacak, bu normal bir durumdur.

## 🧪 Test

Test script'i:
```bash
cd /var/yedekparca/server
npx ts-node scripts/test-vade-suresi.ts
```

Test sonucu:
```
✅ C001 - ABC Otomotiv Ltd. için 15 gün vade süresi tanımlandı
✅ Otomatik hesaplama: 05.11.2025 + 15 gün = 20.11.2025
```

## 🐛 Sorun Giderme

### Vade Otomatik Hesaplanmıyor
**Kontrol edin:**
1. Carinin `vadeSuresi` alanı dolu mu?
2. `vadeSuresi` değeri 0'dan büyük mü?
3. Fatura tarihi geçerli mi?

### Backend Hatası
**Çözüm:**
1. Backend'i yeniden başlatın: `npm run start:prod`
2. Prisma client'ı yeniden generate edin: `npx prisma generate`

---

**Son Güncelleme**: 05 Kasım 2025  
**Versiyon**: 1.0.0  
**İlgili Özellikler**: Fatura Yönetimi, Cari Yönetimi, FIFO Sistemi

