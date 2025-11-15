# 📋 Fatura Durum Yönetim Sistemi

## 🎯 Fatura Yaşam Döngüsü

```
┌─────────────────────────────────────────────────────────────┐
│                  FATURA YAŞAM DÖNGÜSÜ                        │
└─────────────────────────────────────────────────────────────┘

    ┌──────────┐
    │  YARAT   │  Yeni fatura oluştur
    └────┬─────┘
         │
         ├─────────────────────┬──────────────────────┐
         │                     │                      │
         v                     v                      v
   ┌──────────┐         ┌──────────┐          ┌──────────┐
   │   ACIK   │         │ONAYLANDI │          │  IPTAL   │
   │(Beklemede)│         │(İşlemde) │          │(İptal)   │
   └─────┬────┘         └────┬─────┘          └──────────┘
         │                   │
         │ Manuel            │ Tahsilat/Ödeme
         │ Onay              │ (FIFO)
         │                   │
         └──────────┬────────┘
                    │
                    v
              ┌──────────┐
              │  KAPALI  │  Tam ödendi
              └──────────┘
```

---

## 📊 Durum Detayları

### 1️⃣ ACIK (Beklemede)

**Ne Zaman?**
- Yeni fatura oluşturulduğunda (manuel onay akışında)
- Taslak olarak kaydedilen faturalar

**Özellikler:**
```
┌────────────────────────────────┐
│  ❌ Stok hareket ETMEZ         │
│  ❌ Cari bakiye ETKILENMEZ     │
│  ❌ FIFO sistemine DAHIL DEĞİL │
│  ❌ Tahsilat/Ödeme YAPILAMAZ   │
│  ❌ İptal EDİLEMEZ (gerek yok) │
│  ✅ Düzenlenebilir             │
│  ✅ Silinebilir                │
└────────────────────────────────┘
```

**Ne Yapılabilir?**
- ✏️ Fatura bilgilerini değiştir
- ➕ Kalem ekle/çıkar
- 💰 Tutarları güncelle
- 🗑️ Sil
- ✅ ONAYLANDI durumuna geçir

**Mantık:**
> ACIK faturalar henüz "işleme alınmamış" faturalardır. Ne stok ne de cari hesap etkilenmiştir. Bu yüzden FIFO sisteminde görünmezler ve tahsilat/ödeme yapılamaz.

---

### 2️⃣ ONAYLANDI (İşlemde)

**Ne Zaman?**
- Fatura manuel olarak onaylandığında
- Sistem otomatik onay verdiğinde
- ACIK → ONAYLANDI geçişi yapıldığında

**Özellikler:**
```
┌────────────────────────────────┐
│  ✅ Stok hareket ETTİ          │
│  ✅ Cari bakiye ETKİLENDİ      │
│  ✅ FIFO sistemine DAHİL       │
│  ✅ Tahsilat/Ödeme YAPILABİLİR │
│  ✅ İptal EDİLEBİLİR*          │
│  ⚠️  Sınırlı düzenlenebilir    │
└────────────────────────────────┘

* Ödeme yapılmamışsa
```

**ACIK → ONAYLANDI Geçişinde Olanlar:**
```typescript
1. 📦 Stok Hareketi Oluştur
   ├─ Satış: Stok azalt (-miktar)
   └─ Alış: Stok artır (+miktar)

2. 💼 Cari Hesap Hareketi Oluştur
   ├─ Satış: Alacak (+tutar) → Cari borçlanır
   └─ Alış: Borç (-tutar) → Cari alacaklanır

3. 🎯 FIFO Sistemine Dahil Et
   └─ Ödemeye açık fatura listesine ekle

4. 🔒 Kısmi Kilitle
   └─ Temel bilgiler değiştirilemez (ödeme varsa)
```

**İptal Koşulları:**
- ✅ Durum: ONAYLANDI olmalı
- ✅ Ödenen tutar: ₺0,00 olmalı

**Mantık:**
> ONAYLANDI faturalar "işleme alınmış" faturalardır. Stok ve cari hareketleri yapılmıştır. FIFO sisteminde görünürler ve tahsilat/ödeme yapılabilir. Eğer hiç ödeme yapılmamışsa iptal edilebilirler.

---

### 3️⃣ KAPALI (Tam Ödendi)

**Ne Zaman?**
- FIFO sistemi faturayı tam kapattığında
- Manuel olarak tam ödeme yapıldığında

**Özellikler:**
```
┌────────────────────────────────┐
│  ✅ Tam ödendi                 │
│  ✅ Kalan: ₺0,00               │
│  ❌ FIFO'dan ÇIKTI             │
│  ❌ İptal EDİLEMEZ             │
│  ❌ Düzenlenemez               │
│  📊 Raporlarda görünür         │
└────────────────────────────────┘
```

**ONAYLANDI → KAPALI Geçişi:**
```typescript
// FIFO otomatik çalışır
if (fatura.odenecekTutar <= 0.01) {
  fatura.durum = 'KAPALI';
}
```

**Mantık:**
> KAPALI faturalar tamamen ödenmiş ve kapatılmış faturalardır. Artık FIFO sisteminde görünmezler. İptal edilemezler çünkü tahsilat/ödeme hareketleri var.

---

### 4️⃣ IPTAL (İptal Edildi)

**Ne Zaman?**
- Manuel olarak iptal edildiğinde
- Sadece ONAYLANDI ve ödenmemiş faturalar

**Özellikler:**
```
┌────────────────────────────────┐
│  ⏪ Stok hareketleri TERSİNE   │
│  ⏪ Cari hareketler TERSİNE    │
│  ❌ Geri alınamaz              │
│  ❌ Düzenlenemez               │
│  📝 İptal kaydı oluşturulur    │
└────────────────────────────────┘
```

**İptal İşlemi Adımları:**

```typescript
// 1. Güvenlik Kontrolleri
if (fatura.durum !== 'ONAYLANDI') {
  throw new Error('Sadece ONAYLANDI faturalar iptal edilebilir');
}
if (fatura.odenenTutar > 0) {
  throw new Error('Ödemeli faturalar iptal edilemez');
}

// 2. Stok Hareketlerini Tersine Çevir
if (faturaTipi === 'SATIS') {
  stokHareket.create({ tip: 'IADE', miktar: +kalem.miktar });
  // Satılan malzeme stoğa geri
} else {
  stokHareket.create({ tip: 'CIKIS', miktar: +kalem.miktar });
  // Alınan malzeme stoktan çıkar
}

// 3. Cari Hareketleri Tersine Çevir
if (faturaTipi === 'SATIS') {
  cari.bakiye -= genelToplam; // Alacağı azalt
} else {
  cari.bakiye += genelToplam; // Borcu azalt
}

// 4. İptal Kaydı Oluştur
cariHareket.create({
  tip: faturaTipi === 'SATIS' ? 'ALACAK' : 'BORC',
  belgeNo: '${faturaNo}-IPTAL',
  aciklama: 'Fatura İptali',
});

// 5. Fatura Durumunu Güncelle
fatura.durum = 'IPTAL';
```

**Mantık:**
> IPTAL işlemi, ONAYLANDI faturanın tüm etkilerini geri alır. Stok ve cari hareketleri tersine çevrilir. Sadece ödeme yapılmamış ONAYLANDI faturalar iptal edilebilir.

---

## 🔒 Güvenlik Kuralları

### İptal Edilebilir Faturalar

| Durum | Ödenen | İptal? | Sebep |
|-------|--------|--------|-------|
| ACIK | ₺0 | ❌ | Henüz işleme alınmamış, iptal gereksiz |
| ONAYLANDI | ₺0 | ✅ | İptal edilebilir |
| ONAYLANDI | >₺0 | ❌ | Ödeme yapılmış, iptal tehlikeli |
| KAPALI | Tam | ❌ | Tam ödenmiş, iptal edilemez |
| IPTAL | - | ❌ | Zaten iptal edilmiş |

### Güvenlik Mesajları

**1. ACIK Fatura İptal Denemesi:**
```
❌ Sadece ONAYLANDI durumundaki faturalar iptal edilebilir.
   ACIK (Beklemede) faturalar henüz işleme alınmadığı için iptal edilemez.
```

**2. Ödemeli Fatura İptal Denemesi:**
```
❌ Bu faturaya ₺3.500,00 ödeme yapılmış.
   Ödemeli faturalar iptal edilemez. Önce ödemeleri iptal edin.
```

**3. Zaten İptal Edilmiş:**
```
❌ Bu fatura zaten iptal edilmiş.
```

---

## 🔄 Durum Geçişleri ve Etkiler

### Geçiş 1: ACIK → ONAYLANDI

**Tetikleyici:** Manuel onay / Otomatik onay

**Etkiler:**
```
BEFORE:
  Fatura: ACIK
  Stok: Etkilenmedi
  Cari: Etkilenmedi
  FIFO: Dahil değil

AFTER:
  Fatura: ONAYLANDI
  Stok: ✅ Hareket etti
    → Satış: Stok azaldı
    → Alış: Stok arttı
  Cari: ✅ Borç/alacak kaydedildi
    → Satış: Cari borçlandı
    → Alış: Cari alacaklandı
  FIFO: ✅ Dahil oldu
```

**Kod:**
```typescript
if (fatura.durum === 'ACIK') {
  // Manuel onay
  await faturaService.changeDurum(id, 'ONAYLANDI');
}
```

---

### Geçiş 2: ONAYLANDI → KAPALI (FIFO)

**Tetikleyici:** Tam ödeme

**Etkiler:**
```
BEFORE:
  Fatura: ONAYLANDI
  Toplam: ₺10.000
  Ödenen: ₺7.000
  Kalan: ₺3.000
  FIFO: Dahil

TAHSILAT: ₺3.000

AFTER:
  Fatura: KAPALI
  Toplam: ₺10.000
  Ödenen: ₺10.000
  Kalan: ₺0
  FIFO: Çıktı
```

**Kod:**
```typescript
// FIFO otomatik çalışır
await tahsilatService.create({
  cariId,
  tutar: 3000,
  tip: 'TAHSILAT',
});

// FIFO içinde:
if (fatura.odenecekTutar - tutar <= 0.01) {
  fatura.durum = 'KAPALI';
}
```

---

### Geçiş 3: ONAYLANDI → IPTAL

**Tetikleyici:** Manuel iptal (sadece ödeme yoksa)

**Etkiler:**
```
BEFORE:
  Fatura: ONAYLANDI
  Stok: Etkilenmiş
  Cari: Borç/alacak var
  Ödenen: ₺0

İPTAL İŞLEMİ

AFTER:
  Fatura: IPTAL
  Stok: ⏪ Tersine çevrildi
    → Satış: Stok geri eklendi (İADE)
    → Alış: Stok çıkarıldı (ÇIKIŞ)
  Cari: ⏪ Borç/alacak iptal edildi
    → İptal hareketi oluşturuldu
  FIFO: Çıktı
```

**Kod:**
```typescript
await faturaService.iptalEt(id);
```

---

## 🧪 Test Senaryoları

### Senaryo 1: Hızlı Satış (Onaysız)

```
1. Fatura oluştur → ONAYLANDI (direkt)
   ✅ Stok düştü
   ✅ Cari borçlandı

2. Tahsilat → ₺5.000
   ✅ FIFO kapatır → KAPALI
```

### Senaryo 2: Manuel Onaylı Satış

```
1. Fatura oluştur → ACIK
   ❌ Stok düşmedi
   ❌ Cari etkilenmedi

2. Kontrol & Düzenle
   ✏️ Kalem ekle/çıkar
   ✏️ Tutar değiştir

3. Onayla → ONAYLANDI
   ✅ Stok düştü
   ✅ Cari borçlandı

4. Tahsilat → ₺5.000
   ✅ FIFO kapatır → KAPALI
```

### Senaryo 3: Hatalı Fatura İptali

```
1. Fatura oluştur → ONAYLANDI (₺10.000)
   ✅ Stok düştü
   ✅ Cari borçlandı

2. Faturayı kontrol et → HATA!
   ❌ Yanlış tutar girilmiş

3. İptal et → IPTAL
   ✅ Stok geri eklendi
   ✅ Cari düzeltildi
   ✅ İptal kaydı oluşturuldu

4. Yeni fatura oluştur → Doğru tutar
```

### Senaryo 4: Ödemeli Fatura İptal Denemesi

```
1. Fatura oluştur → ONAYLANDI (₺10.000)

2. Tahsilat → ₺3.000
   ✅ Ödenen: ₺3.000
   ✅ Kalan: ₺7.000
   ✅ Durum: ONAYLANDI (korundu)

3. İptal et → ❌ BAŞARISIZ!
   Error: "Bu faturaya ₺3.000 ödeme yapılmış.
           Ödemeli faturalar iptal edilemez."

ÇÖZÜM:
   a) Ödemeyi iptal et
   b) Faturayı iptal et
   c) Yeni fatura oluştur
```

### Senaryo 5: ACIK Fatura İptal Denemesi

```
1. Fatura oluştur → ACIK (₺10.000)
   ❌ Stok düşmedi
   ❌ Cari etkilenmedi

2. İptal et → ❌ BAŞARISIZ!
   Error: "Sadece ONAYLANDI durumundaki faturalar iptal edilebilir.
           ACIK (Beklemede) faturalar henüz işleme alınmadığı için iptal edilemez."

ÇÖZÜM:
   Sadece sil, iptal gereksiz (zaten işlem yapılmamış)
```

---

## 📊 Frontend İptal Butonu

### Görünüm Kuralları

```typescript
// İptal butonu görünürlüğü
const iptalGosterilsinMi = (fatura: Fatura) => {
  return (
    fatura.durum === 'ONAYLANDI' &&
    Number(fatura.odenenTutar || 0) === 0
  );
};

// Buton devre dışı mı?
const iptalDevreDisi = (fatura: Fatura) => {
  return (
    fatura.durum !== 'ONAYLANDI' ||
    Number(fatura.odenenTutar || 0) > 0
  );
};
```

### UI Örneği

```jsx
{fatura.durum === 'ONAYLANDI' && (
  <Tooltip 
    title={
      Number(fatura.odenenTutar) > 0
        ? `₺${Number(fatura.odenenTutar).toFixed(2)} ödeme yapılmış, iptal edilemez`
        : 'Faturayı iptal et'
    }
  >
    <span>
      <IconButton
        onClick={() => handleIptal(fatura.id)}
        disabled={Number(fatura.odenenTutar) > 0}
        color="error"
      >
        <CancelIcon />
      </IconButton>
    </span>
  </Tooltip>
)}

{fatura.durum === 'ACIK' && (
  <Tooltip title="ACIK faturalar iptal edilemez, silin">
    <span>
      <IconButton disabled>
        <CancelIcon />
      </IconButton>
    </span>
  </Tooltip>
)}

{fatura.durum === 'IPTAL' && (
  <Chip label="İPTAL EDİLDİ" color="error" size="small" />
)}
```

---

## 📝 API Kullanımı

### İptal Endpoint

```bash
PUT /api/fatura/:id/iptal
```

**Başarılı Response:**
```json
{
  "id": "uuid",
  "faturaNo": "SF-2025-001",
  "durum": "IPTAL",
  "genelToplam": 10000,
  "iptalTarihi": "2025-11-05T10:30:00Z"
}
```

**Hata Responses:**

**1. ACIK Fatura:**
```json
{
  "statusCode": 400,
  "message": "Sadece ONAYLANDI durumundaki faturalar iptal edilebilir. ACIK (Beklemede) faturalar henüz işleme alınmadığı için iptal edilemez."
}
```

**2. Ödemeli Fatura:**
```json
{
  "statusCode": 400,
  "message": "Bu faturaya ₺3.500,00 ödeme yapılmış. Ödemeli faturalar iptal edilemez. Önce ödemeleri iptal edin."
}
```

**3. Zaten İptal:**
```json
{
  "statusCode": 400,
  "message": "Bu fatura zaten iptal edilmiş."
}
```

---

## 🎯 Best Practices

### ✅ Doğru Kullanım

1. **Taslak İçin ACIK Kullan:**
   ```
   Fatura oluştur → ACIK → Kontrol et → ONAYLANDI
   ```

2. **Hızlı İşlem İçin ONAYLANDI:**
   ```
   Fatura oluştur → ONAYLANDI (direkt)
   ```

3. **Hata Düzeltme:**
   ```
   ONAYLANDI fatura → İptal → Yeni fatura oluştur
   ```

4. **Ödeme Takibi:**
   ```
   FIFO otomatik çalışır, manuel müdahale gereksiz
   ```

### ❌ Yanlış Kullanım

1. **ACIK Faturaya Tahsilat:**
   ```
   ❌ Önce ONAYLANDI yap, sonra tahsilat
   ```

2. **Ödemeli Faturayı İptal:**
   ```
   ❌ Önce ödemeleri iptal et veya iade faturası kes
   ```

3. **IPTAL'i ONAYLANDI Yapma:**
   ```
   ❌ İptal geri alınamaz, yeni fatura oluştur
   ```

---

## 🔍 Sorun Giderme

### Problem: "ACIK fatura iptal edilemiyor"

**Cevap:** Normal, ACIK faturalar iptal edilemez çünkü henüz işleme alınmamışlar. Sadece silin.

### Problem: "Ödemeli fatura iptal edilemiyor"

**Çözüm:** 
1. Ödemeleri/Tahsilatları iptal edin
2. Sonra faturayı iptal edin
VEYA
3. İade faturası kesin

### Problem: "İptal edilen fatura geri alınamıyor"

**Cevap:** Normal, iptal geri alınamaz. Yeni fatura oluşturun.

---

**Tarih:** 5 Kasım 2025  
**Versiyon:** 1.0  
**Durum:** ✅ İptal Sistemi Aktif ve Güvenli

