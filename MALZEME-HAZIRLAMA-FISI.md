# Malzeme Hazırlama Fişi

## 📋 Genel Bakış

Malzeme Hazırlama Fişi, depo görevlilerinin satış faturalarındaki ürünleri toplamak için kullandığı yazdırılabilir bir dokümandır. Bu fiş, her ürünün hangi rafta, ne kadar stokta olduğunu detaylı şekilde gösterir.

## 🎯 Amaç

- ✅ Depo görevlilerine sipariş hazırlama kolaylığı sağlamak
- ✅ Ürünlerin tam raf lokasyonlarını göstermek (Kat, Koridor, Taraf, Bölüm, Seviye)
- ✅ Stok durumunu anlık kontrol etmek (Yeterli/Yetersiz)
- ✅ Hazırlama sürecini takip etmek (checkbox'lar ile)
- ✅ Yazdırılabilir profesyonel fiş formatı

## 🚀 Kullanım

### 1. Satış Faturası Listesinden Erişim

**Satış Faturaları** sayfasında (`/fatura/satis`), her faturanın yanında **Malzeme Hazırlama Fişi** butonu (mor, Assignment ikonu) bulunur.

```
[Görüntüle] [Düzenle] [Yazdır] [Malzeme Hazırlama] [İade] [Durum] [Sil]
                                     ↑
                              Bu butona tıklayın
```

### 2. Fiş Sayfası

Butona tıklandığında `/fatura/satis/malzeme-hazirlama/{faturaId}` sayfasına yönlendirilirsiniz.

## 📄 Fiş İçeriği

### Üst Bilgiler
- **Fatura Bilgileri**: Fatura No, Tarih, Vade, Durum
- **Müşteri Bilgileri**: Cari Kodu, Ünvan, Telefon, Adres

### Hazırlama Özeti (Renk Kodlu)
- **Toplam Kalem**: Faturadaki toplam ürün çeşidi sayısı
- **Toplam Adet**: Toplanması gereken toplam adet
- **Hazır Ürün** (Yeşil): Stokta yeterli miktarda olan ürünler
- **Eksik Ürün** (Turuncu/Kırmızı): Stokta yetersiz olan ürünler

### Ürün Tablosu

Her ürün için şu bilgiler gösterilir:

| Alan | Açıklama |
|------|----------|
| **Sıra** | Ürün sıra numarası |
| **Stok Kodu** | Ürünün stok kodu ve barkodu |
| **Ürün Adı** | Ürün adı, marka ve model |
| **İstenen** | Faturada istenen miktar (kalın yazı) |
| **Mevcut** | Toplam stok miktarı (yeşil/kırmızı renk) |
| **Raf Lokasyonu** | Detaylı raf bilgileri (aşağıda açıklanmıştır) |
| **Durum** | Hazır/Eksik durumu (sadece ekranda) |
| **☐ Hazır** | Elle işaretleme için checkbox |

#### Raf Lokasyonu Formatı

Her ürün için birden fazla raf gösterilebilir (stok olan tüm raflar):

```
📍 K1-A1-3-5
Anadepo - Stok: 10 Adet
Kat:1 | Koridor:A | Taraf:1 | Bölüm:3 | Seviye:5
```

- **K1-A1-3-5**: Raf kodu
  - K1: Kat 1
  - A1: A koridoru, 1. taraf (sol)
  - 3: Bölüm 3
  - 5: Seviye 5
- **Anadepo**: Depo adı
- **Stok: 10 Adet**: Bu rafta mevcut miktar
- **Detaylı konum**: Rafı bulmak için gerekli tüm bilgiler

### Alt Bilgi

3 imza alanı:
1. **Hazırlayan**: Ürünleri toplayan depo görevlisi
2. **Kontrol Eden**: Hazırlamayı kontrol eden sorumlu
3. **Teslim Alan**: Ürünleri teslim alan kişi (kurye, müşteri vb.)

Her alan için **İsim / İmza / Tarih** yazılabilir.

## 🎨 Renk Kodları

### Ekran Görünümü
- **Yeşil satır**: Stok yeterli (mevcut >= istenen)
- **Kırmızı satır**: Stok yetersiz (mevcut < istenen)
- **Yeşil turuncu özet**: Tüm ürünler hazır
- **Turuncu özet**: En az 1 ürün eksik

### Yazdırma
Tüm renkler ve şekiller yazdırıldığında korunur (`print-color-adjust: exact`).

## 🖨️ Yazdırma

### Yazdırma Butonu
Sayfanın üst kısmında **Yazdır** butonu bulunur. Tıklandığında tarayıcının yazdırma penceresi açılır.

### Yazdırma Özellikleri
- **Sayfa Boyutu**: A4
- **Kenar Boşlukları**: 1 cm
- **Yazdırma Sırasında Gizlenenler**:
  - Yazdır butonu
  - Geri Dön butonu
  - Durum kolonundaki Chip'ler (Hazır/Eksik)

### Yazdırma İpuçları
- **Porttre** (dikey) modda yazdırın
- Çok sayfalı faturalar için her sayfa düzgün bölünür
- Renkli yazdırma önerilir (raf lokasyonları ve durum göstergeleri için)

## 🔧 Teknik Detaylar

### Backend Endpoint

```
GET /api/fatura/:id/malzeme-hazirlama
```

**Response Yapısı:**
```typescript
{
  fatura: {
    id: string,
    faturaNo: string,
    faturaTipi: string,
    tarih: Date,
    vade: Date | null,
    durum: string,
    toplamTutar: number,
    kdvTutar: number,
    genelToplam: number,
    aciklama: string | null
  },
  cari: {
    id: string,
    cariKodu: string,
    unvan: string,
    telefon: string | null,
    adres: string | null
  },
  kalemler: [
    {
      stokId: string,
      stokKodu: string,
      stokAdi: string,
      birim: string,
      barkod: string | null,
      marka: string | null,
      model: string | null,
      istenenMiktar: number,
      eskiRaf: string | null,  // Eski raf sistemi
      raflar: [
        {
          depoKodu: string,
          depoAdi: string,
          rafKodu: string,        // K1-A1-3-5
          rafBarkod: string,
          kat: number,
          koridor: string,
          taraf: number,
          bolum: number,
          seviye: number,
          mevcutMiktar: number
        }
      ],
      toplamMevcutMiktar: number,
      toplamRafSayisi: number
    }
  ],
  hazirlamaBilgisi: {
    toplamKalemSayisi: number,
    toplamUrunAdedi: number,
    eksikUrunler: Kalem[],
    tamUrunler: Kalem[]
  },
  olusturmaTarihi: Date
}
```

### Frontend Route

```
/fatura/satis/malzeme-hazirlama/[id]
```

### Database İlişkileri

Malzeme hazırlama fişi şu tabloları kullanır:

1. **Fatura**: Fatura bilgileri
2. **FaturaKalemi**: Faturadaki ürünler
3. **Stok**: Ürün bilgileri
4. **ProductLocationStock**: Hangi üründen hangi rafta kaç adet var
5. **Location**: Raf detayları (kod, kat, koridor vb.)
6. **Warehouse**: Depo bilgileri

## 📊 Veri Akışı

```
1. Kullanıcı "Malzeme Hazırlama" butonuna tıklar
   ↓
2. Frontend /fatura/satis/malzeme-hazirlama/{id} sayfasını açar
   ↓
3. Backend'den GET /api/fatura/{id}/malzeme-hazirlama çağrılır
   ↓
4. Backend:
   - Faturayı ve kalemlerini getirir
   - Her ürün için ProductLocationStock'tan raf bilgilerini getirir
   - Stok durumunu kontrol eder (yeterli/yetersiz)
   - Rafları stok miktarına göre sıralar (en çok stok olan önce)
   ↓
5. Frontend:
   - Verileri render eder
   - Yetersiz ürünleri kırmızı, yeterli olanları yeşil gösterir
   - Yazdırma özelliğini sağlar
```

## 🎯 Kullanım Senaryoları

### Senaryo 1: Tüm Ürünler Stokta Var
1. Depo görevlisi malzeme hazırlama fişini yazdırır
2. Fişte belirtilen raf lokasyonlarına gider
3. Her ürünü belirtilen miktarda toplar
4. Topladığı her ürünün yanındaki checkbox'u işaretler
5. Kontrol görevlisi kontrol eder ve imzalar
6. Müşteri/kurye teslim alır ve imzalar

### Senaryo 2: Bazı Ürünler Eksik
1. Fiş yazdırıldığında kırmızı satırlar olarak eksik ürünler görülür
2. Depo görevlisi:
   - Mevcut ürünleri toplar
   - Eksik ürünleri satış departmanına bildirir
3. Satış departmanı:
   - Müşteriyle iletişime geçer
   - Eksik ürünler için alternatif sunar veya tedarik süresi bildirir
4. Gerekirse fatura güncellenir ve yeni fiş yazdırılır

### Senaryo 3: Ürün Birden Fazla Rafta
1. Fiş, aynı ürün için birden fazla raf lokasyonu gösterir
2. Her raf için mevcut miktar belirtilir
3. Depo görevlisi:
   - İlk raftan gerekli miktarı alır
   - Yetersizse bir sonraki rafa geçer
   - Toplam istenen miktara ulaşana kadar devam eder

## 🔐 Güvenlik ve Yetki

- Malzeme hazırlama fişine erişim için **JWT Authentication** gereklidir
- Sadece giriş yapmış kullanıcılar fiş oluşturabilir
- Fatura silinmişse (soft delete) fiş görüntülenemez

## 🐛 Hata Durumları

### 404 - Fatura Bulunamadı
- Geçersiz fatura ID'si
- Fatura silinmiş

**Çözüm**: Kullanıcı satış faturaları listesine geri yönlendirilir.

### Raf Bilgisi Yok
- Ürün hiçbir rafa atanmamış

**Gösterim**: "⚠️ Raf bilgisi yok" mesajı gösterilir.

### Stok Sıfır
- Ürün hiçbir rafta stokta yok

**Gösterim**: "Mevcut: 0" kırmızı renkte gösterilir.

## 📈 Gelecek Geliştirmeler

- [ ] QR kod ile hızlı raf bulma
- [ ] Mobil uygulama desteği (barkod okutma)
- [ ] Toplama süre takibi
- [ ] Toplamayı tamamlayınca otomatik durum güncelleme
- [ ] Eksik ürünler için alternatif ürün önerisi
- [ ] Toplamayı görevliye atama sistemi

## 📞 Destek

Sorularınız için:
- Backend: `fatura.service.ts` - `getMalzemeHazirlamaFisi()` method'u
- Frontend: `/fatura/satis/malzeme-hazirlama/[id]/page.tsx`
- Test: `scripts/test-malzeme-hazirlama.ts`

---

**Son Güncelleme**: 05 Kasım 2025
**Versiyon**: 1.0.0

