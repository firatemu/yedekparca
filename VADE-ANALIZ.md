# 📅 Vade Analiz Sistemi

## 🎯 Genel Bakış

Vade Analiz sistemi, carilerinizin vadesi geçmiş, bugün vade sonu gelen ve yaklaşan vadeli faturalarını takip etmenizi sağlar. Risk yönetimi ve nakit akışı planlaması için kritik öneme sahiptir.

---

## ✨ Özellikler

### 1️⃣ Vade Durumu Kartları

Sistemde 4 farklı vade durumu vardır:

| Durum | Tanım | Renk | Öncelik |
|-------|-------|------|---------|
| **Vadesi Geçenler** | Vade tarihi geçmiş faturalar | 🔴 Kırmızı | En Yüksek |
| **Bugün Vadenler** | Bugün vade sonu gelen faturalar | 🟡 Sarı/Turuncu | Yüksek |
| **Yaklaşanlar** | 7 gün içinde vadesi dolacak faturalar | 🔵 Mavi | Orta |
| **Normal Faturalar** | 7 günden fazla vadesi olan faturalar | 🟢 Yeşil | Normal |

### 2️⃣ Cari Bazlı Analiz

- **En Riskli Cariler:** Vadesi geçmiş fatura tutarına göre sıralanmış
- **Toplam Borç:** Her carinin toplam kalan borç miktarı
- **Vadesi Geçen Fatura Sayısı:** Risk değerlendirmesi için
- **Vadesi Geçen Tutar:** Önceliklendirme için

### 3️⃣ Detaylı Fatura Listesi

- **Fatura No:** Takip için
- **Cari Bilgisi:** Müşteri/tedarikçi
- **Fatura Tipi:** Satış/Alış
- **Tarih:** Fatura tarihi
- **Vade:** Vade tarihi (vadesi geçenler kırmızı)
- **Toplam Tutar:** Fatura tutarı
- **Kalan Tutar:** Ödenmemiş kısım
- **Vade Durumu:** Kaç gün geçti/kaldı
- **Durum İkonu:** Görsel durum göstergesi

---

## 🚀 Kullanım

### Tüm Faturalar İçin Analiz

```typescript
// Backend
GET /api/fatura/vade-analiz

// Response
{
  ozet: {
    toplam: 10,
    toplamTutar: 150000,
    toplamKalanTutar: 75000,
    vadesiGecenler: { adet: 3, tutar: 25000 },
    bugunVadenler: { adet: 1, tutar: 10000 },
    yaklaşanlar: { adet: 2, tutar: 15000 },
    normalFaturalar: { adet: 4, tutar: 25000 }
  },
  cariOzet: [
    {
      cari: { ... },
      toplamFatura: 5,
      toplamKalan: 30000,
      vadesiGecen: 2,
      vadesiGecenTutar: 15000
    }
  ],
  faturalar: [ ... ]
}
```

### Belirli Bir Cari İçin

```typescript
// Backend
GET /api/fatura/vade-analiz?cariId=uuid

// Response
{
  ozet: { ... },
  cariOzet: null,  // Tek cari olduğu için null
  faturalar: [ ... ]  // Sadece seçili carinin faturaları
}
```

---

## 💡 Vade Hesaplama Mantığı

### Kalan Gün Hesabı

```typescript
const bugun = new Date();
bugun.setHours(0, 0, 0, 0);

const vade = new Date(fatura.vade);
vade.setHours(0, 0, 0, 0);

const kalanGun = Math.ceil(
  (vade.getTime() - bugun.getTime()) / (1000 * 60 * 60 * 24)
);
```

### Vade Durumu Belirleme

```typescript
let vadeDurumu: 'GECMIS' | 'BUGUN' | 'YAKLASAN' | 'NORMAL';

if (kalanGun < 0) {
  vadeDurumu = 'GECMIS';        // Vadesi geçmiş
  gecenGun = Math.abs(kalanGun); // Kaç gün geçti
} else if (kalanGun === 0) {
  vadeDurumu = 'BUGUN';          // Bugün vade sonu
} else if (kalanGun <= 7) {
  vadeDurumu = 'YAKLASAN';       // 7 gün içinde
} else {
  vadeDurumu = 'NORMAL';         // 7+ gün var
}
```

---

## 📊 Vade Durumu Örnekleri

### Örnek 1: Vadesi Geçmiş

```
Fatura: SF-2025-001
Vade: 01.11.2025
Bugün: 05.11.2025

Kalan Gün: -4 (negatif)
Geçen Gün: 4
Vade Durumu: GECMIS 🔴
Gösterim: "4 gün geçti"
```

### Örnek 2: Bugün Vade

```
Fatura: SF-2025-002
Vade: 05.11.2025
Bugün: 05.11.2025

Kalan Gün: 0
Vade Durumu: BUGUN 🟡
Gösterim: "Bugün"
```

### Örnek 3: Yaklaşan Vade

```
Fatura: SF-2025-003
Vade: 10.11.2025
Bugün: 05.11.2025

Kalan Gün: 5
Vade Durumu: YAKLASAN 🔵
Gösterim: "5 gün kaldı"
```

### Örnek 4: Normal

```
Fatura: SF-2025-004
Vade: 20.11.2025
Bugün: 05.11.2025

Kalan Gün: 15
Vade Durumu: NORMAL 🟢
Gösterim: "15 gün"
```

---

## 🎨 Frontend Gösterimi

### Özet Kartlar

```jsx
<Grid container spacing={2}>
  {/* Vadesi Geçenler - Kırmızı */}
  <Grid item xs={12} md={3}>
    <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
      <CardContent>
        <Typography>Vadesi Geçenler</Typography>
        <Typography variant="h4">{ozet.vadesiGecenler.adet}</Typography>
        <Typography>{formatCurrency(ozet.vadesiGecenler.tutar)}</Typography>
      </CardContent>
    </Card>
  </Grid>

  {/* Bugün Vadenler - Sarı/Turuncu */}
  <Grid item xs={12} md={3}>
    <Card sx={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
      ...
    </Card>
  </Grid>

  {/* Yaklaşanlar - Mavi */}
  <Grid item xs={12} md={3}>
    <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
      ...
    </Card>
  </Grid>

  {/* Normal - Yeşil */}
  <Grid item xs={12} md={3}>
    <Card sx={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
      ...
    </Card>
  </Grid>
</Grid>
```

### Fatura Tablosu

```jsx
<TableRow 
  sx={{
    bgcolor: 
      fatura.vadeDurumu === 'GECMIS' ? 'error.lighter' :
      fatura.vadeDurumu === 'BUGUN' ? 'warning.lighter' :
      'inherit'
  }}
>
  <TableCell>{fatura.faturaNo}</TableCell>
  <TableCell>
    <Chip 
      label={getVadeDurumuLabel(fatura)} 
      color={getVadeDurumuColor(fatura.vadeDurumu)}
    />
  </TableCell>
  <TableCell>
    {/* Durum ikonu */}
    {fatura.vadeDurumu === 'GECMIS' && <TrendingDown color="error" />}
    {fatura.vadeDurumu === 'BUGUN' && <Warning color="warning" />}
    {fatura.vadeDurumu === 'YAKLASAN' && <AccessTime color="info" />}
    {fatura.vadeDurumu === 'NORMAL' && <CheckCircle color="success" />}
  </TableCell>
</TableRow>
```

---

## 📝 Kullanım Senaryoları

### Senaryo 1: Günlük Kontrol

**Amaç:** Her sabah vadesi geçen ve bugün vadenler kontrolü

```
1. Vade Analizi sayfasını aç
2. Kırmızı kart (Vadesi Geçenler) kontrol et
   → Varsa: Müşteriyi ara, hatırlatma yap
3. Sarı kart (Bugün Vadenler) kontrol et
   → Bugün tahsilat beklenenleri takip et
4. Mavi kart (Yaklaşanlar) kontrol et
   → Gelecek hafta için plan yap
```

### Senaryo 2: Cari Bazlı Takip

**Amaç:** Belirli bir müşterinin vade durumunu görmek

```
1. Vade Analizi sayfasını aç
2. Cari filtresi ile müşteriyi seç
3. Müşterinin:
   - Kaç tane açık faturası var?
   - Vadesi geçen var mı?
   - Yaklaşan vadeleri ne zaman?
4. Tahsilat planı yap
```

### Senaryo 3: Risk Analizi

**Amaç:** En riskli carileri tespit etmek

```
1. Vade Analizi sayfasını aç (cari seçmeden)
2. "Cari Bazlı Vade Durumu" tablosuna bak
3. En üsttekiler = En riskli (vadesi geçmiş tutar yüksek)
4. Bu carilerle iletişime geç:
   - Ödeme planı oluştur
   - Gecikme faizi uygula
   - Yasal süreç başlat (gerekirse)
```

### Senaryo 4: Nakit Akışı Planlaması

**Amaç:** Gelecek hafta ne kadar tahsilat beklendiğini görmek

```
1. Vade Analizi sayfasını aç
2. Yaklaşanlar kartına bak:
   - 7 gün içinde ₺X tahsilat bekleniyoruz
3. Bugün Vadenler kartına bak:
   - Bugün ₺Y tahsilat bekleniyoruz
4. Toplam beklenen tahsilat = X + Y
5. Ödemelerinizi planlayın
```

---

## ⚠️ Önemli Notlar

### FIFO ile Entegrasyon

Vade analizi sadece **ONAYLANDI** ve **ödenmemiş/kısmen ödenmiş** faturaları gösterir:

```typescript
// Backend filtreleme
where: {
  deletedAt: null,
  durum: 'ONAYLANDI',  // ⭐ Sadece onaylanmış
  odenecekTutar: {
    gt: 0.01,           // ⭐ Kalan borcu olanlar
  },
}
```

**Neden ACIK faturalar yok?**
- ACIK faturalar henüz işleme alınmamış
- Stok ve cari hareketi yapılmamış
- Tahsilat yapılamaz, vade takibi gereksiz

**Neden KAPALI faturalar yok?**
- KAPALI faturalar tamamen ödendi
- Kalan tutar 0
- Vade takibi gereksiz

### Vade Null Olursa?

```typescript
const vade = fatura.vade 
  ? new Date(fatura.vade) 
  : new Date(fatura.tarih);
```

Eğer vade tanımlanmamışsa, fatura tarihi vade olarak kullanılır.

---

## 🔧 API Referansı

### GET /api/fatura/vade-analiz

**Query Parameters:**
- `cariId` (optional): Belirli bir cari için filtreleme

**Response:**
```typescript
{
  ozet: {
    toplam: number;
    toplamTutar: number;
    toplamKalanTutar: number;
    vadesiGecenler: { adet: number; tutar: number };
    bugunVadenler: { adet: number; tutar: number };
    yaklaşanlar: { adet: number; tutar: number };
    normalFaturalar: { adet: number; tutar: number };
  };
  cariOzet: Array<{
    cari: Cari;
    toplamFatura: number;
    toplamKalan: number;
    vadesiGecen: number;
    vadesiGecenTutar: number;
  }> | null;
  faturalar: Array<{
    id: string;
    faturaNo: string;
    faturaTipi: string;
    cari: Cari;
    tarih: Date;
    vade: Date;
    genelToplam: number;
    odenenTutar: number;
    odenecekTutar: number;
    kalanGun: number;
    vadeDurumu: 'GECMIS' | 'BUGUN' | 'YAKLASAN' | 'NORMAL';
    gecenGun: number;
  }>;
}
```

---

## 📊 Dashboard Göstergeler

### Renk Kodları

| Vade Durumu | Chip Renk | Card Gradient | Icon |
|-------------|-----------|---------------|------|
| GECMIS | error (kırmızı) | #f093fb → #f5576c | TrendingDown |
| BUGUN | warning (turuncu) | #fa709a → #fee140 | Warning |
| YAKLASAN | info (mavi) | #4facfe → #00f2fe | AccessTime |
| NORMAL | success (yeşil) | #43e97b → #38f9d7 | CheckCircle |

### İkonlar

```jsx
import {
  Warning,          // Bugün vade
  TrendingDown,     // Vadesi geçmiş
  AccessTime,       // Yaklaşan
  CheckCircle,      // Normal
  CalendarToday,    // Genel vade ikonu
} from '@mui/icons-material';
```

---

## 🧪 Test Senaryoları

### Test 1: Vadesi Geçmiş Fatura

```
1. Vade = 01.11.2025 olan bir fatura oluştur
2. Bugün = 05.11.2025
3. Vade Analizi sayfasını aç
4. Kontrol:
   ✓ Vadesi Geçenler kartı: 1 fatura
   ✓ Fatura kırmızı arka planda
   ✓ Chip: "4 gün geçti"
   ✓ Icon: TrendingDown (kırmızı)
```

### Test 2: Bugün Vade

```
1. Vade = bugünün tarihi olan fatura oluştur
2. Vade Analizi sayfasını aç
3. Kontrol:
   ✓ Bugün Vadenler kartı: 1 fatura
   ✓ Fatura sarı arka planda
   ✓ Chip: "Bugün"
   ✓ Icon: Warning (turuncu)
```

### Test 3: Yaklaşan Vade

```
1. Vade = bugün + 5 gün olan fatura oluştur
2. Vade Analizi sayfasını aç
3. Kontrol:
   ✓ Yaklaşanlar kartı: 1 fatura
   ✓ Chip: "5 gün kaldı"
   ✓ Icon: AccessTime (mavi)
```

### Test 4: Cari Filtresi

```
1. 2 farklı cariye fatura oluştur
2. Vade Analizi sayfasını aç
3. Bir cari seç
4. Kontrol:
   ✓ Sadece seçili carinin faturaları görünüyor
   ✓ Cari Bazlı Özet tablosu gizli (null)
   ✓ Kartlar doğru hesaplanmış
```

---

## 🎯 Best Practices

### ✅ Öneriler

1. **Günlük Kontrol:** Her sabah ilk iş vade analizi sayfasını kontrol edin
2. **Erken Uyarı:** 7 günden fazla geciken müşterilere acil aksiyonlar alın
3. **Proaktif İletişim:** Vade yaklaşanlar için önceden hatırlatma yapın
4. **Risk Sınıflandırması:** Sürekli vadesi geçen carileri işaretleyin
5. **Nakit Planlama:** Yaklaşan vadelere göre ödeme planınızı yapın

### ❌ Dikkat Edilmesi Gerekenler

1. **ACIK Faturalar:** Vade analizinde görünmezler, önce onaylayın
2. **Null Vade:** Vade girilmeyen faturalar fatura tarihi kullanır
3. **Hafta Sonu:** Cumartesi/Pazar vadeler Pazartesi olarak değerlendirilebilir
4. **Saat Farkı:** Vade hesaplaması gün bazlı, saat önemsiz

---

## 📁 Dosya Yapısı

```
yedekparca/
├── server/
│   └── src/modules/fatura/
│       ├── fatura.controller.ts    # GET /vade-analiz endpoint
│       └── fatura.service.ts       # getVadeAnaliz(), getCariBazliVadeOzet()
├── client/
│   └── src/
│       ├── app/vade-analiz/
│       │   └── page.tsx            # Vade Analizi sayfası
│       └── components/Layout/
│           └── Sidebar.tsx          # Menu: Cari Yönetimi > Vade Analizi
└── scripts/
    └── test-vade-analiz.ts          # Test script
```

---

## 🚀 Özet

**Vade Analiz Sistemi:**
- ✅ Vadesi geçen faturaları tespit eder
- ✅ Bugün vade sonu gelenleri gösterir
- ✅ Yaklaşan vadeleri (7 gün) uyarır
- ✅ Cari bazlı risk analizi yapar
- ✅ Görsel dashboard ile kolay takip
- ✅ FIFO ile entegre çalışır

**Tarih:** 5 Kasım 2025  
**Versiyon:** 1.0  
**Durum:** ✅ Aktif ve Çalışıyor

