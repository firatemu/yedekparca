# 🔄 ACIK vs ONAYLANDI Fatura Durumları

## 🎯 Durum Ayrımı Neden Önemli?

Fatura sistemi **iki farklı süreci** yönetir:
1. **Onay Süreci:** ACIK → ONAYLANDI
2. **Ödeme Süreci:** ONAYLANDI → KAPALI

---

## 📊 Durum Karşılaştırması

| Özellik | ACIK | ONAYLANDI |
|---------|------|-----------|
| **Onay Durumu** | ❌ Onaylanmamış | ✅ Onaylanmış |
| **Stok Hareketi** | ❌ Yapılmamış | ✅ Yapılmış |
| **Cari Hareket** | ❌ Kaydedilmemiş | ✅ Kaydedilmiş |
| **FIFO Dahil** | ❌ Hayır | ✅ Evet |
| **Tahsilat/Ödeme** | ❌ Yapılamaz | ✅ Yapılabilir |
| **Düzenlenebilir** | ✅ Evet | ⚠️ Sınırlı |
| **Silinebilir** | ✅ Kolayca | ⚠️ Dikkatli |

---

## 🔄 ACIK Durum Detayları

### Ne Zaman ACIK?
- Yeni fatura oluşturulduğunda (manuel onay akışında)
- Taslak olarak kaydedilen faturalar
- Onay bekleyen faturalar

### ACIK Faturanın Özellikleri
```
┌─────────────────────────────────┐
│  ACIK FATURA (Onay Bekliyor)    │
├─────────────────────────────────┤
│  ❌ Stok hareket etmez          │
│  ❌ Cari hesap etkilenmez       │
│  ❌ FIFO görmez                 │
│  ❌ Tahsilat yapılamaz          │
│  ✅ Düzenlenebilir              │
│  ✅ İptal edilebilir            │
└─────────────────────────────────┘
```

### ACIK Fatura ile Yapılabilecekler
- ✏️ Fatura bilgilerini değiştir
- 📝 Kalem ekle/çıkar
- 💰 Tutarları güncelle
- 🗑️ Sil/İptal et
- ✅ ONAYLANDI durumuna geçir

### ACIK Fatura ile Yapılamayanlar
- ❌ Tahsilat/Ödeme ekle
- ❌ FIFO sistemine dahil ol
- ❌ Cari ekstrede görünme
- ❌ Stok seviyelerini etkileme

---

## ✅ ONAYLANDI Durum Detayları

### Ne Zaman ONAYLANDI?
- Fatura manuel olarak onaylandığında
- Sistem otomatik onay verdiğinde
- ACIK → ONAYLANDI geçişi yapıldığında

### ONAYLANDI Geçişinde Olanlar
```
ACIK → ONAYLANDI
├─ 📦 Stok Hareketi Oluştur
│  ├─ Satış: Stok azalt (-1)
│  └─ Alış: Stok artır (+1)
│
├─ 💼 Cari Hesap Hareketi Oluştur
│  ├─ Satış: Alacak (+)
│  └─ Alış: Borç (-)
│
├─ 🎯 FIFO Sistemine Dahil Et
│  └─ Ödemeye açık fatura listesine ekle
│
└─ 🔒 Kısmi Kilitle
   └─ Temel bilgiler değiştirilemez
```

### ONAYLANDI Faturanın Özellikleri
```
┌─────────────────────────────────┐
│  ONAYLANDI FATURA (İşlemde)     │
├─────────────────────────────────┤
│  ✅ Stok hareketi yapıldı       │
│  ✅ Cari hesap etkilendi        │
│  ✅ FIFO görür                  │
│  ✅ Tahsilat yapılabilir        │
│  ⚠️  Sınırlı düzenlenebilir     │
│  ⚠️  Dikkatli iptal edilebilir  │
└─────────────────────────────────┘
```

### ONAYLANDI Fatura ile Yapılabilecekler
- 💰 Tahsilat/Ödeme ekle
- 🎯 FIFO otomatik kapatma
- 📊 Cari ekstrede görünme
- 📝 Açıklama/Not ekle
- 🔄 KAPALI durumuna geçiş (ödeme ile)

### ONAYLANDI Fatura ile Yapılamayanlar
- ❌ Cari değiştirme
- ❌ Tutar değiştirme (ödenmiş kısım varsa)
- ❌ Stok kalemlerini değiştirme
- ❌ ACIK durumuna geri dönme

---

## 🔄 Durum Geçişleri

### 1️⃣ ACIK → ONAYLANDI (Manuel Onay)

```typescript
// Fatura onaylandığında otomatik çalışır
async onaylaFatura(faturaId: string) {
  await tx.fatura.update({
    where: { id: faturaId },
    data: { durum: 'ONAYLANDI' },
  });
  
  // ✅ Stok hareketi oluştur
  await stokHareketOlustur(faturaId);
  
  // ✅ Cari hesap hareketi oluştur
  await cariHareketOlustur(faturaId);
  
  // ✅ FIFO sistemine dahil oldu (otomatik)
}
```

### 2️⃣ ONAYLANDI → KAPALI (FIFO ile)

```typescript
// Tahsilat yapıldığında otomatik çalışır
async applyFIFO(tahsilatId, cariId, tutar) {
  const acikFaturalar = await tx.fatura.findMany({
    where: {
      cariId,
      durum: 'ONAYLANDI', // ⭐ Sadece ONAYLANDI
      odenecekTutar: { gt: 0.01 },
    },
    orderBy: [{ tarih: 'asc' }], // FIFO
  });
  
  // Her faturaya ödeme dağıt
  for (const fatura of acikFaturalar) {
    if (kalanTutar <= 0) break;
    
    const odeme = Math.min(kalanTutar, fatura.odenecekTutar);
    
    await tx.fatura.update({
      where: { id: fatura.id },
      data: {
        odenenTutar: fatura.odenenTutar + odeme,
        odenecekTutar: fatura.odenecekTutar - odeme,
        durum: fatura.odenecekTutar - odeme <= 0.01 
          ? 'KAPALI'        // ✅ Tam ödendi
          : 'ONAYLANDI',    // ✅ Durum korundu
      },
    });
    
    kalanTutar -= odeme;
  }
}
```

---

## 🎯 Kullanım Senaryoları

### Senaryo 1: Hızlı Satış (Onaysız)
```
1. Fatura oluştur → ONAYLANDI (direkt)
   ✅ Stok düştü
   ✅ Cari borçlandı
   ✅ FIFO dahil

2. Tahsilat yap → ₺5.000
   ✅ FIFO otomatik kapatır
```

### Senaryo 2: Onaylı Satış (Manuel Kontrol)
```
1. Fatura oluştur → ACIK
   ❌ Stok düşmez
   ❌ Cari etkilenmez

2. Kontrol et, düzenle
   ✏️ Kalem ekle/çıkar
   ✏️ Fiyat düzenle

3. Onayla → ONAYLANDI
   ✅ Stok düştü
   ✅ Cari borçlandı
   ✅ FIFO dahil

4. Tahsilat yap → ₺5.000
   ✅ FIFO otomatik kapatır
```

### Senaryo 3: ACIK Fatura + Tahsilat Denemesi
```
1. Fatura oluştur → ACIK (₺10.000)
   ❌ FIFO görmez

2. Tahsilat yap → ₺5.000
   ❓ Bu para nereye gider?
   
   ✅ Başka ONAYLANDI faturalara gider!
   ❌ ACIK fatura etkilenmez!

3. ACIK faturayı onayla → ONAYLANDI
   ✅ Şimdi FIFO görebilir
   
4. Yeni tahsilat → ₺5.000
   ✅ Bu faturaya uygulanır
```

---

## 🛡️ Güvenlik ve Kontroller

### ACIK Faturalar İçin
```typescript
// ACIK fatura güvenle düzenlenebilir
if (fatura.durum === 'ACIK') {
  // ✅ İzin ver
  await updateFatura(data);
}
```

### ONAYLANDI Faturalar İçin
```typescript
// ONAYLANDI fatura dikkatli düzenlenmeli
if (fatura.durum === 'ONAYLANDI') {
  if (fatura.odenenTutar > 0) {
    // ❌ Kısmi ödeme yapılmış, değiştirme!
    throw new Error('Ödemesi olan fatura değiştirilemez');
  }
  
  // ⚠️ Stok ve cari hareketlerini geri al
  await reverseStokHareket(faturaId);
  await reverseCariHareket(faturaId);
  
  // ✅ Değişiklik yap
  await updateFatura(data);
  
  // ✅ Yeniden işle
  await createStokHareket(faturaId);
  await createCariHareket(faturaId);
}
```

---

## 📝 Best Practices

### ✅ Doğru Kullanım

1. **Manuel Kontrol Gerekliyse:**
   ```
   ACIK oluştur → Kontrol et → ONAYLANDI yap → Tahsilat
   ```

2. **Hızlı İşlem İçin:**
   ```
   ONAYLANDI oluştur → Tahsilat
   ```

3. **Tahsilat Yaparken:**
   ```
   Sadece ONAYLANDI faturalar etkilenir
   ACIK faturalar görmezden gelinir
   ```

### ❌ Yanlış Kullanım

1. **ACIK Faturaya Tahsilat:**
   ```
   ❌ ACIK fatura + Tahsilat = Hata!
   ✅ Önce ONAYLANDI yap, sonra tahsilat
   ```

2. **ONAYLANDI'yı ACIK'a Çevirme:**
   ```
   ❌ ONAYLANDI → ACIK = Karmaşa!
   ✅ İptal et, yeni ACIK oluştur
   ```

3. **FIFO'yu ACIK İçin Beklemek:**
   ```
   ❌ ACIK fatura için FIFO çalışmaz
   ✅ ONAYLANDI olunca FIFO devreye girer
   ```

---

## 🧪 Test Kontrol Listesi

- [ ] ACIK fatura oluştur
- [ ] ACIK faturayı düzenle
- [ ] ACIK faturaya tahsilat dene (başarısız olmalı veya başka faturaya gitm eli)
- [ ] ACIK → ONAYLANDI geçişi yap
- [ ] Stok hareketini kontrol et
- [ ] Cari hareket kaydını kontrol et
- [ ] ONAYLANDI faturaya tahsilat yap
- [ ] FIFO'nun doğru çalıştığını doğrula
- [ ] ONAYLANDI durumunun korunduğunu kontrol et
- [ ] Tam ödeme ile KAPALI olduğunu doğrula

---

**Tarih:** 5 Kasım 2025  
**Versiyon:** 1.0  
**Durum:** ✅ ACIK Faturalar FIFO'dan Ayrıldı

