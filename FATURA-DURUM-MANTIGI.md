# 📋 Fatura Durum Mantığı

## 🎯 Fatura Durumları ve Anlamları

### Durum Listesi

| Durum | Açıklama | Stok/Cari | Ödeme |
|-------|----------|-----------|-------|
| **ACIK** | Beklemede, henüz onaylanmamış | ❌ İşlenmedi | ❌ Ödenmedi |
| **ONAYLANDI** | Onaylandı, işleme alındı | ✅ İşlendi | ⚠️ Kısmen veya hiç ödenmemiş |
| **KAPALI** | Tamamen ödendi ve kapandı | ✅ İşlendi | ✅ Tam ödendi |
| **KISMEN_ODENDI** | **(Kullanılmıyor)** | - | - |
| **IPTAL** | İptal edildi | 🔄 Geri alındı | ❌ Geçersiz |

---

## ⚙️ Durum Geçişleri

### Fatura Oluşturma
```
Yeni Fatura → ACIK veya ONAYLANDI
```

**ACIK:** Manuel onay bekliyor
**ONAYLANDI:** Direkt işleme alındı (stok ve cari hareketi yapıldı)

### Tahsilat/Ödeme Sonrası (FIFO)

#### Senaryo 1: ONAYLANDI Fatura
```
ONAYLANDI (Ödenmemiş)
  ↓ (Kısmi tahsilat)
ONAYLANDI (Kısmen ödendi - DURUM DEĞİŞMEZ!)
  ↓ (Tam ödeme)
KAPALI (Tamamen ödendi)
```

**ÖNEMLİ:** ONAYLANDI durumu korunur, sadece TAM ÖDENDİĞİNDE KAPALI'ya geçer.

#### Senaryo 2: ACIK Fatura
```
ACIK (Hiç ödenmemiş)
  ↓ (İlk ödeme)
KISMEN_ODENDI
  ↓ (Tam ödeme)
KAPALI
```

**Not:** ACIK faturalara kısmen ödeme yapılırsa KISMEN_ODENDI olur.

---

## 🔄 FIFO Durum Güncelleme Mantığı

### Backend Kodu

```typescript
// FIFO içinde sadece ONAYLANDI faturalar işlenir
const acikFaturalar = await tx.fatura.findMany({
  where: {
    cariId,
    faturaTipi: { in: [faturaTipi, `${faturaTipi}_IADE`] },
    durum: 'ONAYLANDI', // ⭐ Sadece ONAYLANDI! ACIK faturalar dahil değil!
    odenecekTutar: { gt: 0.01 },
    deletedAt: null,
  },
  orderBy: [
    { tarih: 'asc' },      // FIFO: En eski fatura önce
    { createdAt: 'asc' },
  ],
});

// Durum güncelleme
let yeniDurum = fatura.durum;

if (yeniKalanTutar <= 0.01) {
  // Tam kapandı - Her durumdan KAPALI'ya geç
  yeniDurum = 'KAPALI';
} else if (fatura.durum === 'ONAYLANDI') {
  // ✅ ONAYLANDI durumunu koru (kısmen ödense de)
  yeniDurum = 'ONAYLANDI';
}
```

### Durum Koruma Kuralları

| Mevcut Durum | Ödeme Yapılabilir mi? | Ödeme Sonrası | Yeni Durum |
|--------------|----------------------|---------------|------------|
| ACIK | ❌ Hayır | - | - |
| ONAYLANDI | ✅ Evet | Kısmi ödeme | **ONAYLANDI** ⭐ |
| ONAYLANDI | ✅ Evet | Tam ödeme | KAPALI |

**ÖNEMLİ:** 
- ❌ **ACIK faturalara tahsilat/ödeme yapılamaz!**
- ✅ **Sadece ONAYLANDI faturalar FIFO'ya dahildir**
- 🔄 **ACIK → ONAYLANDI geçişi stok ve cari hareketi tetikler**

---

## 💡 Neden Sadece ONAYLANDI Faturalar FIFO'da?

### Mantık:
1. **ACIK Faturalar:**
   - ❌ Henüz onaylanmamış
   - ❌ Stok hareketi yapılmamış (malzeme depoda hala duruyor)
   - ❌ Cari hesaba borç/alacak kaydedilmemiş
   - ❌ Tahsilat/ödeme yapılamaz!

2. **ONAYLANDI Faturalar:**
   - ✅ Onaylandı
   - ✅ Stok hareketi yapıldı (malzeme stoktan düştü/çıktı)
   - ✅ Cari hesaba borç/alacak kaydedildi
   - ✅ Tahsilat/ödeme yapılabilir!
   - ✅ FIFO sistemine dahil!

3. **Ödeme durumu** = odenenTutar ve odenecekTutar alanlarında zaten var

### Örnek - ACIK Fatura:
```
Fatura: SF-2025-010
Tutar: ₺20.000
Durum: ACIK (Onay bekliyor)

❌ Tahsilat yapılamaz!
   → FIFO bu faturayı görmez
   → Stok henüz hareket etmemiş
   → Cari hesapta kayıt yok

✅ ACIK → ONAYLANDI değişimi:
   → Stok hareketi oluşturulur
   → Cari hesap hareketi eklenir
   → FIFO sistemine dahil olur
```

### Örnek - ONAYLANDI Fatura:
```
Fatura: SF-2025-004
Tutar: ₺56.000
Durum: ONAYLANDI (İşleme alındı)

✅ Tahsilat yapılabilir!

Tahsilat 1: ₺10.000
  → odenenTutar: ₺10.000
  → odenecekTutar: ₺46.000
  → durum: ONAYLANDI ✅ (Değişmedi!)

Tahsilat 2: ₺46.000
  → odenenTutar: ₺56.000
  → odenecekTutar: ₺0
  → durum: KAPALI ✅ (Tamamen ödendi)
```

---

## 📊 Frontend Gösterimi

### Fatura Listesinde

**ONAYLANDI + Kısmen Ödenmişse:**
```
Durum: 🟡 ONAYLANDI
Ödenen: ₺10.000 (yeşil)
Kalan: ₺46.000 (kırmızı)
Progress: [████░░░░░░] 18%
```

Kullanıcı hem durumu (ONAYLANDI) hem de ödeme bilgisini (kısmen ödendi) görür.

### Fatura Kapatma Sayfasında

```
┌─────────────┬────────┬─────────┬─────────┬──────────────┐
│ Fatura No   │ Toplam │ Ödenen  │ Kalan   │ Durum        │
├─────────────┼────────┼─────────┼─────────┼──────────────┤
│ SF-2025-004 │ ₺56.000│ ₺10.000 │ ₺46.000 │ ONAYLANDI ✅ │
└─────────────┴────────┴─────────┴─────────┴──────────────┘
```

---

## 🔍 Durum Kontrolü

### Fatura Onay Durumu vs Ödeme Durumu

**İki Farklı Bilgi:**

1. **Onay Durumu** (durum field):
   - ACIK: Henüz onaylanmamış
   - ONAYLANDI: Onaylanmış, işleme alınmış
   - KAPALI: Tamamen ödendi ve kapandı
   - IPTAL: İptal edildi

2. **Ödeme Durumu** (hesaplanır):
   - odenenTutar = 0 → Ödenmemiş
   - 0 < odenenTutar < genelToplam → Kısmen ödendi
   - odenenTutar >= genelToplam → Tam ödendi

### Durum Chip Renkleri

```typescript
// Frontend
const getDurumColor = (durum: string) => {
  switch (durum) {
    case 'KAPALI': return 'success';      // 🟢 Yeşil
    case 'ONAYLANDI': return 'warning';   // 🟡 Sarı/Turuncu
    case 'KISMEN_ODENDI': return 'info';  // 🔵 Mavi
    case 'ACIK': return 'warning';        // 🟡 Sarı
    case 'IPTAL': return 'error';         // 🔴 Kırmızı
  }
};
```

---

## 🛠️ Sorun Giderme

### Problem: Fatura ONAYLANDI'dan KISMEN_ODENDI'ye geçti

**Sebep:** Eski FIFO mantığı tüm durumları değiştiriyordu

**Çözüm:** Yeni mantık ONAYLANDI'yı korur

**Script:**
```bash
cd /var/yedekparca/server
npx ts-node scripts/fix-onaylandi-durum.ts
```

Bu script KISMEN_ODENDI olan ama ONAYLANDI olması gereken faturaları düzeltir.

---

## 📝 Manuel Durum Değişiklikleri

### Kullanıcı Fatura Durumunu Değiştirebilir

**Fatura listesinde dropdown:**
```
Durum: [Onaylandı ▼]
  ├─ Beklemede (ACIK)
  ├─ Onaylandı (ONAYLANDI)
  └─ İptal (IPTAL)
```

**Kısıtlamalar:**
- KAPALI durumuna manuel geçilemez (sadece FIFO ile)
- IPTAL → ONAYLANDI geçişi dikkatli yapılmalı
- ACIK → ONAYLANDI: Stok ve cari hareketleri oluşturulur

---

## 🎯 Best Practices

### ✅ Yapılması Gerekenler

1. **Fatura Oluştururken:**
   - Direkt işleme alınacaksa → ONAYLANDI seç
   - Manuel onay bekleyecekse → ACIK seç

2. **Tahsilat/Ödeme Yaparken:**
   - Sistem FIFO ile otomatik kapatır
   - ONAYLANDI durumu korunur
   - Sadece tam ödendiklerinde KAPALI olur

3. **Raporlamada:**
   - ONAYLANDI = İşleme alınmış faturalar
   - odenenTutar/odenecekTutar = Ödeme bilgisi
   - İkisini birlikte değerlendirin

### ❌ Yapılmaması Gerekenler

1. ONAYLANDI faturayı manuel ACIK yapma
2. Tahsilat sonrası durum manuel değiştirme
3. KAPALI faturayı yeniden açma

---

## 🧪 Test Senaryoları

### Test 1: ONAYLANDI Fatura + Kısmi Tahsilat
```
1. ONAYLANDI fatura oluştur (₺10.000)
2. ₺3.000 tahsilat yap
3. Kontrol: 
   ✓ durum = ONAYLANDI (değişmedi)
   ✓ odenenTutar = ₺3.000
   ✓ odenecekTutar = ₺7.000
```

### Test 2: ONAYLANDI Fatura + Tam Tahsilat
```
1. ONAYLANDI fatura oluştur (₺10.000)
2. ₺10.000 tahsilat yap
3. Kontrol:
   ✓ durum = KAPALI (değişti)
   ✓ odenenTutar = ₺10.000
   ✓ odenecekTutar = ₺0
```

### Test 3: ACIK Fatura + Tahsilat Denemesi
```
1. ACIK fatura oluştur (₺10.000)
2. ₺3.000 tahsilat yap
3. Sonuç:
   ❌ FIFO bu faturayı görmez!
   ✅ Tahsilat başka ONAYLANDI faturalara gider
   ✅ ACIK fatura etkilenmez
```

### Test 4: ACIK → ONAYLANDI Geçişi
```
1. ACIK fatura oluştur (₺10.000)
2. Faturayı ONAYLANDI yap (manuel/otomatik)
3. Kontrol:
   ✓ Stok hareketi oluşturuldu
   ✓ Cari hesap hareketi eklendi
   ✓ FIFO sistemine dahil oldu
4. Tahsilat yap (₺3.000)
5. Kontrol:
   ✓ durum = ONAYLANDI (korundu)
   ✓ odenenTutar = ₺3.000
   ✓ odenecekTutar = ₺7.000
```

---

**Tarih:** 5 Kasım 2025  
**Versiyon:** 2.0  
**Durum:** ✅ ONAYLANDI Koruması Aktif

