# Veritabanı Yedekleri

## Temiz Veritabanı Yedeği

**Dosya:** `temizveritabani.sql`  
**Tarih:** 12 Kasım 2024  
**Boyut:** 124 KB  
**MD5 Hash:** `0a35ea7732e8a5f9d40ce5f7dd2b3d05`

### İçerik
- **49 tablo** (schema ve veriler)
- **20+ enum tipi** (ModuleType, FaturaTipi, vb.)
- Tüm şablonlar (code_templates)
- Tüm migration'lar
- Temiz veritabanı (boş tablolar)

### Yedekten Geri Yükleme

#### 1. Mevcut Veritabanını Sil (Opsiyonel)
```bash
psql -U postgres -d postgres -c "DROP DATABASE IF EXISTS yedekparca;"
```

#### 2. Yedeği Geri Yükle
```bash
cd /var/yedekparca
PGPASSWORD=yedekparca123 psql -h localhost -U yedekparca_user -d postgres < backups/temizveritabani.sql
```

#### 3. Prisma Client'ı Yeniden Generate Et
```bash
cd server
npx prisma generate
```

### Yedek Alma (Yeni Yedek)

```bash
cd /var/yedekparca
PGPASSWORD=yedekparca123 pg_dump -h localhost -U yedekparca_user -d yedekparca \
  --clean --if-exists --create --format=plain \
  --file=backups/temizveritabani_$(date +%Y%m%d_%H%M%S).sql
```

### Notlar
- Yedek dosyası `--clean` ve `--if-exists` flag'leri ile oluşturulmuştur
- Yedek, veritabanı oluşturma komutlarını içerir (`--create`)
- Tüm tablolar, enum'lar ve veriler dahildir
- Şifreler ve hassas veriler yedekte bulunmaktadır

### Güvenlik
- Yedek dosyalarını güvenli bir yerde saklayın
- Yedekleri düzenli olarak arşivleyin
- Production ortamında yedekleri şifreleyin

