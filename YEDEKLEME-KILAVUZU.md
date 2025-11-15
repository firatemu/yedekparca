# 🗄️ Yedekleme Kılavuzu

## Otomatik Yedekleme Scriptleri

### 1. Tam Sistem Yedeği
**Script**: `/var/yedekparca/scripts/full-backup.sh`

Yedeğe alınanlar:
- ✅ PostgreSQL veritabanı (sıkıştırılmış)
- ✅ Backend kaynak kodları (node_modules hariç)
- ✅ Frontend kaynak kodları (node_modules hariç)
- ✅ Tüm yapılandırma dosyaları (.env, nginx, vb.)
- ✅ SSL sertifikaları (Let's Encrypt)
- ✅ PM2 yapılandırması
- ✅ Crontab
- ✅ Tüm scriptler
- ✅ Sistem bilgileri ve servis durumları

**Kullanım**:
```bash
/var/yedekparca/scripts/full-backup.sh
```

Yedekler şuraya kaydedilir: `/var/yedekparca/BACKUPS/FULL_BACKUP_[TARIH]/`

### 2. Sadece Veritabanı Yedeği
**Script**: `/var/yedekparca/scripts/backup-database.sh`

- Günlük otomatik yedekleme (Crontab: her gece 02:00)
- 30 günden eski yedekleri otomatik siler
- Yedekler: `/var/backups/yedekparca/`

**Kullanım**:
```bash
/var/yedekparca/scripts/backup-database.sh
```

## Yedekleme Stratejisi

### Otomatik Yedeklemeler (Crontab)
```
0 2 * * * /var/yedekparca/scripts/backup-database.sh
```
- Her gece saat 02:00'da veritabanı yedeği alınır
- Log: `/var/log/yedekparca-backup.log`

### Manuel Yedeklemeler
Önemli değişiklikler öncesi tam yedek alın:
```bash
/var/yedekparca/scripts/full-backup.sh
```

## Mevcut Yedekler

### Son Tam Yedek
- **Tarih**: 2025-11-05 08:26:55
- **Konum**: `/var/yedekparca/BACKUPS/FULL_BACKUP_20251105_082655/`
- **Boyut**: 672K

### İçerik
```
154K  backend-source.tar.gz       # Backend kaynak kodları
273K  frontend-source.tar.gz      # Frontend kaynak kodları
20K   database.sql.gz             # Veritabanı yedeği
9.8K  letsencrypt-backup.tar.gz   # SSL sertifikaları
3.1K  BACKUP_INFO.txt             # Yedek bilgileri
      config/                     # Yapılandırma dosyaları
      system-info/                # Sistem bilgileri
```

## Geri Yükleme

### Tam Sistem Geri Yükleme

#### 1. Veritabanını Geri Yükle
```bash
cd /var/yedekparca/BACKUPS/FULL_BACKUP_[TARIH]/
gunzip -c database.sql.gz | psql -U yedekparca_user -d yedekparca
```

#### 2. Backend'i Geri Yükle
```bash
# Mevcut dosyaları yedekle
mv /var/yedekparca/server /var/yedekparca/server.old

# Yedeği aç
mkdir -p /var/yedekparca/server
tar -xzf backend-source.tar.gz -C /var/yedekparca/server/

# Bağımlılıkları yükle ve build et
cd /var/yedekparca/server
npm install
npx prisma generate
npm run build

# .env dosyasını geri yükle
cp config/server.env /var/yedekparca/server/.env
```

#### 3. Frontend'i Geri Yükle
```bash
# Mevcut dosyaları yedekle
mv /var/yedekparca/client /var/yedekparca/client.old

# Yedeği aç
mkdir -p /var/yedekparca/client
tar -xzf frontend-source.tar.gz -C /var/yedekparca/client/

# Bağımlılıkları yükle ve build et
cd /var/yedekparca/client
npm install
npm run build

# .env dosyasını geri yükle
cp config/client.env.local /var/yedekparca/client/.env.local
```

#### 4. Nginx Yapılandırmasını Geri Yükle
```bash
sudo cp config/nginx-stnoto /etc/nginx/sites-available/stnoto
sudo nginx -t
sudo systemctl reload nginx
```

#### 5. SSL Sertifikalarını Geri Yükle
```bash
sudo tar -xzf letsencrypt-backup.tar.gz -C /etc/
sudo systemctl reload nginx
```

#### 6. Scriptleri Geri Yükle
```bash
cp config/*.sh /var/yedekparca/
cp -r config/scripts /var/yedekparca/
chmod +x /var/yedekparca/*.sh
chmod +x /var/yedekparca/scripts/*.sh
```

#### 7. Servisleri Başlat
```bash
pm2 stop all
pm2 delete all
pm2 start /var/yedekparca/config/ecosystem.config.js
pm2 save
```

### Sadece Veritabanı Geri Yükleme
```bash
# En son veritabanı yedeğini bul
ls -lt /var/backups/yedekparca/ | head -2

# Geri yükle
gunzip -c /var/backups/yedekparca/db_backup_[TARIH].sql.gz | \
  psql -U yedekparca_user -d yedekparca
```

## Yedekleri İndirme

### Yedekleri Bilgisayarınıza İndirin
```bash
# Tek bir yedek
scp -r root@sunucu_ip:/var/yedekparca/BACKUPS/FULL_BACKUP_[TARIH]/ ./

# Tüm yedekler
scp -r root@sunucu_ip:/var/yedekparca/BACKUPS/ ./
```

### Yedekleri Sıkıştırıp İndirin
```bash
# Sunucuda sıkıştır
tar -czf /tmp/yedekparca-backup-all.tar.gz -C /var/yedekparca BACKUPS

# İndir
scp root@sunucu_ip:/tmp/yedekparca-backup-all.tar.gz ./
```

## Önemli Notlar

⚠️ **Güvenlik**:
- Yedekler şifreli değildir
- .env dosyaları hassas bilgiler içerir
- Yedekleri güvenli bir yerde saklayın

💾 **Disk Alanı**:
- Yedek almadan önce disk alanını kontrol edin: `df -h`
- Eski yedekleri düzenli olarak temizleyin

🔄 **Test**:
- Yedeklerin düzenli olarak test edilmesi önerilir
- Test ortamında geri yükleme yapın

📅 **Yedekleme Sıklığı**:
- Veritabanı: Her gece otomatik (30 gün saklanır)
- Tam sistem: Önemli değişiklikler öncesi manuel

## Log Dosyaları

- Tam yedek logları: `/var/yedekparca/BACKUPS/backup_[TARIH].log`
- Veritabanı yedek logları: `/var/log/yedekparca-backup.log`
- Sistem sağlık logları: `/var/log/yedekparca-health.log`

## Sorun Giderme

### "Disk dolu" hatası
```bash
# Disk kullanımını kontrol et
df -h

# Eski yedekleri sil
rm -rf /var/yedekparca/BACKUPS/FULL_BACKUP_[ESKİ_TARIH]/
rm -f /var/backups/yedekparca/db_backup_*.sql.gz
```

### "Veritabanı geri yükleme hatası"
```bash
# Veritabanını sıfırla
sudo -u postgres psql -c "DROP DATABASE yedekparca;"
sudo -u postgres psql -c "CREATE DATABASE yedekparca;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE yedekparca TO yedekparca_user;"

# Tekrar dene
gunzip -c database.sql.gz | psql -U yedekparca_user -d yedekparca
```

### "İzin hatası"
```bash
# Script izinlerini düzelt
chmod +x /var/yedekparca/scripts/*.sh
```

## Hızlı Referans

| Komut | Açıklama |
|-------|----------|
| `/var/yedekparca/scripts/full-backup.sh` | Tam sistem yedeği al |
| `/var/yedekparca/scripts/backup-database.sh` | Sadece veritabanı yedeği al |
| `ls -lh /var/yedekparca/BACKUPS/` | Tüm yedekleri listele |
| `du -sh /var/yedekparca/BACKUPS/` | Toplam yedek boyutu |
| `tail -f /var/log/yedekparca-backup.log` | Yedekleme loglarını izle |

---

📝 Son güncelleme: 2025-11-05
🔗 Daha fazla bilgi için: `/var/yedekparca/BACKUPS/FULL_BACKUP_[TARIH]/BACKUP_INFO.txt`

