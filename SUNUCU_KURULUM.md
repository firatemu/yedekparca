# Ubuntu 24.04 Sunucu Kurulum Rehberi
# Yedek Parça Otomasyonu - Production Sunucu Kurulumu

## Ön Gereksinimler
- Ubuntu 24.04 LTS yüklü sunucu
- Root veya sudo yetkisine sahip kullanıcı
- Domain adı (SSL için)
- Sunucu IP adresi

---

## 1. SİSTEM GÜNCELLEMELERİ VE TEMEL ARAÇLAR

```bash
# Sistem güncellemeleri
sudo apt update && sudo apt upgrade -y

# Temel araçların kurulumu
sudo apt install -y \
    curl \
    wget \
    git \
    build-essential \
    software-properties-common \
    apt-transport-https \
    ca-certificates \
    gnupg \
    lsb-release \
    unzip \
    vim \
    nano \
    ufw

# Sistem temizliği
sudo apt autoremove -y
sudo apt autoclean
```

---

## 2. NODE.JS KURULUMU (LTS - v20.x veya v22.x)

```bash
# NodeSource repository ekleme (LTS versiyonu için)
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -

# Node.js kurulumu
sudo apt install -y nodejs

# Kurulum kontrolü
node --version
npm --version

# Alternatif: NVM ile kurulum (önerilen)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# Node.js LTS kurulumu
nvm install --lts
nvm use --lts
nvm alias default lts/*

# Kontrol
node --version
npm --version
```

---

## 3. PNPM KURULUMU

```bash
# pnpm kurulumu (npm ile)
sudo npm install -g pnpm

# veya standalone installer ile
curl -fsSL https://get.pnpm.io/install.sh | sh -
source ~/.bashrc

# Kontrol
pnpm --version
```

---

## 4. POSTGRESQL KURULUMU VE YAPILANDIRMA

```bash
# PostgreSQL repository ekleme
sudo sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -
sudo apt update

# PostgreSQL kurulumu (en son LTS versiyonu)
sudo apt install -y postgresql postgresql-contrib

# PostgreSQL servis durumu kontrolü
sudo systemctl status postgresql
sudo systemctl enable postgresql

# PostgreSQL kullanıcı ve veritabanı oluşturma
sudo -u postgres psql

# PostgreSQL içinde çalıştırılacak komutlar:
# CREATE DATABASE yedekparca;
# CREATE USER yedekparca_user WITH PASSWORD 'GÜVENLİ_PAROLA_BURAYA';
# GRANT ALL PRIVILEGES ON DATABASE yedekparca TO yedekparca_user;
# \q

# Veya tek satırda:
sudo -u postgres psql -c "CREATE DATABASE yedekparca;"
sudo -u postgres psql -c "CREATE USER yedekparca_user WITH PASSWORD 'GÜVENLİ_PAROLA_BURAYA';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE yedekparca TO yedekparca_user;"
sudo -u postgres psql -c "ALTER USER yedekparca_user CREATEDB;"

# PostgreSQL konfigürasyon (bağlantı izinleri için)
sudo nano /etc/postgresql/*/main/postgresql.conf
# "listen_addresses = 'localhost'" satırını bul ve yorum satırından çıkar

# pg_hba.conf düzenleme (gerekirse)
sudo nano /etc/postgresql/*/main/pg_hba.conf
# Aşağıdaki satırı ekle:
# host    yedekparca    yedekparca_user    127.0.0.1/32    md5

# PostgreSQL yeniden başlatma
sudo systemctl restart postgresql
```

---

## 5. PM2 KURULUMU VE YAPILANDIRMA

```bash
# PM2 global kurulumu
sudo npm install -g pm2

# PM2'nin otomatik başlaması için startup script
pm2 startup systemd
# Çıktıdaki komutu sudo ile çalıştırın (örn: sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u kullaniciadi --hp /home/kullaniciadi)

# PM2 versiyon kontrolü
pm2 --version
```

---

## 6. NGINX KURULUMU VE YAPILANDIRMA

```bash
# Nginx kurulumu
sudo apt install -y nginx

# Nginx servis durumu
sudo systemctl status nginx
sudo systemctl enable nginx

# Nginx konfigürasyon dosyası oluşturma
sudo nano /etc/nginx/sites-available/yedekparca

# Aşağıdaki konfigürasyonu ekleyin (SSL olmadan önce):
```

### Nginx Konfigürasyonu (SSL öncesi):

```nginx
# HTTP - Backend API
upstream backend {
    server localhost:3001;
    keepalive 64;
}

# HTTP - Frontend
upstream frontend {
    server localhost:3000;
    keepalive 64;
}

# HTTP Server - Frontend
server {
    listen 80;
    server_name stnoto.com www.stnoto.com;  # Domain adınızı buraya yazın

    client_max_body_size 50M;

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 300s;
    }

    # Static files caching
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

```bash
# Nginx konfigürasyonunu aktif etme
sudo ln -s /etc/nginx/sites-available/yedekparca /etc/nginx/sites-enabled/

# Varsayılan Nginx site'ını kaldırma (opsiyonel)
sudo rm /etc/nginx/sites-enabled/default

# Nginx konfigürasyon testi
sudo nginx -t

# Nginx yeniden başlatma
sudo systemctl restart nginx
```

---

## 7. SSL SERTİFİKASI (LET'S ENCRYPT) KURULUMU

```bash
# Certbot kurulumu
sudo apt install -y certbot python3-certbot-nginx

# SSL sertifikası oluşturma (Nginx için)
sudo certbot --nginx -d stnoto.com -d www.stnoto.com

# Otomatik yenileme testi
sudo certbot renew --dry-run

# Certbot otomatik yenileme (cron job olarak eklenir)
sudo systemctl status certbot.timer
```

**Not:** SSL kurulumundan sonra Nginx konfigürasyonu otomatik güncellenecek. HTTPS üzerinden çalışacaktır.

---

## 8. FIREWALL (UFW) YAPILANDIRMASI

```bash
# UFW durumunu kontrol et
sudo ufw status

# Temel kurallar
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Gerekli portları aç
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS

# UFW'yi aktif et
sudo ufw enable

# Durum kontrolü
sudo ufw status verbose
```

---

## 9. PROJE KULLANICISI VE DİZİN YAPISI OLUŞTURMA

```bash
# Uygulama kullanıcısı oluşturma
sudo adduser --disabled-password --gecos "" yedekparca
sudo usermod -aG sudo yedekparca  # Gerekirse sudo yetkisi

# Proje dizini oluşturma
sudo mkdir -p /var/yedekparca
sudo chown -R yedekparca:yedekparca /var/yedekparca

# Kullanıcıya geçiş
sudo su - yedekparca
cd /var/yedekparca
```

---

## 10. GIT KURULUMU VE PROJE ÇEKME

```bash
# Git konfigürasyonu (henüz yapılmadıysa)
git config --global user.name "Sunucu Kullanıcısı"
git config --global user.email "email@example.com"

# Proje repository'sinden çekme (GitHub, GitLab vb.)
git clone <REPOSITORY_URL> /var/yedekparca

# veya mevcut projeyi yedekleyip sunucuya taşıma
# (local'den sunucuya rsync veya scp ile)
```

---

## 11. ENVIRONMENT VARIABLES YAPILANDIRMASI

```bash
cd /var/yedekparca

# Backend .env dosyası oluşturma
nano server/.env
```

### Backend `.env` Örneği:

```env
# Database
DATABASE_URL="postgresql://yedekparca_user:GÜVENLİ_PAROLA_BURAYA@localhost:5432/yedekparca?schema=public"

# JWT
JWT_SECRET="ÇOK_GÜVENLİ_JWT_SECRET_KEY_BURAYA_32_KARAKTER_MIN"
JWT_REFRESH_SECRET="ÇOK_GÜVENLİ_JWT_REFRESH_SECRET_KEY_BURAYA_32_KARAKTER_MIN"
JWT_EXPIRATION="1h"
JWT_REFRESH_EXPIRATION="7d"

# Server
PORT=3001
NODE_ENV=production

# Frontend URL (CORS için)
FRONTEND_URL="https://stnoto.com"
```

```bash
# Frontend .env dosyası oluşturma
nano client/.env.local
```

### Frontend `.env.local` Örneği:

```env
NEXT_PUBLIC_API_URL=https://stnoto.com/api
NEXT_PUBLIC_APP_URL=https://stnoto.com
```

---

## 12. DEPENDENCIES KURULUMU VE BUILD

```bash
cd /var/yedekparca

# Backend dependencies ve build
cd server
npm install
# veya yarn install / pnpm install

# Prisma Client generate
npx prisma generate

# Database migrations (ilk kurulumda)
npx prisma migrate deploy
# veya
npx prisma migrate dev

# Backend build
npm run build

# Frontend dependencies ve build
cd ../client
pnpm install  # veya npm install

# Frontend build (production)
pnpm build  # veya npm run build

# Dizin izinleri
cd /var/yedekparca
sudo chown -R yedekparca:yedekparca .
```

---

## 13. PM2 İLE SERVİS BAŞLATMA

```bash
# Backend için PM2 ecosystem dosyası oluşturma
cd /var/yedekparca
nano ecosystem.config.js
```

### PM2 Ecosystem Dosyası (`ecosystem.config.js`):

```javascript
module.exports = {
  apps: [
    {
      name: 'yedekparca-backend',
      script: './server/dist/src/main.js',
      cwd: '/var/yedekparca',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      error_file: './logs/backend-error.log',
      out_file: './logs/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      max_memory_restart: '1G',
      watch: false,
    },
    {
      name: 'yedekparca-frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000',
      cwd: '/var/yedekparca/client',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: '../logs/frontend-error.log',
      out_file: '../logs/frontend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      max_memory_restart: '1G',
      watch: false,
    },
  ],
};
```

```bash
# Log dizini oluşturma
mkdir -p /var/yedekparca/logs

# PM2 ile uygulamaları başlatma
pm2 start ecosystem.config.js

# PM2 durumunu kontrol etme
pm2 status

# PM2 loglarını görüntüleme
pm2 logs

# PM2'yi kaydetme (restart sonrası otomatik başlasın)
pm2 save

# PM2 monit (opsiyonel - izleme için)
pm2 monit
```

---

## 14. OTOMATIK BACKUP AYARLARI

```bash
# Backup dizini oluşturma
sudo mkdir -p /var/backups/yedekparca
sudo chown -R yedekparca:yedekparca /var/backups/yedekparca

# Backup script oluşturma
nano /var/yedekparca/backup.sh
```

### Backup Script Örneği (`backup.sh`):

```bash
#!/bin/bash

# Backup dizini
BACKUP_DIR="/var/backups/yedekparca"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="yedekparca"
DB_USER="yedekparca_user"
DB_PASSWORD="GÜVENLİ_PAROLA_BURAYA"

# Dizin oluşturma
mkdir -p $BACKUP_DIR

# Database backup
PGPASSWORD=$DB_PASSWORD pg_dump -U $DB_USER -h localhost $DB_NAME | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Dosya yedekleme (opsiyonel)
tar -czf $BACKUP_DIR/files_$DATE.tar.gz -C /var/yedekparca server/uploads client/public

# Eski yedekleri silme (7 günden eski)
find $BACKUP_DIR -type f -mtime +7 -delete

echo "Backup completed: $DATE"
```

```bash
# Script'e çalıştırma izni verme
chmod +x /var/yedekparca/backup.sh

# Cron job ekleme (günlük backup için)
crontab -e
# Aşağıdaki satırı ekleyin (her gece 02:00'de):
# 0 2 * * * /var/yedekparca/backup.sh >> /var/log/yedekparca-backup.log 2>&1
```

---

## 15. GÜNCELLEMELER VE BAKIM

### PM2 Komutları:

```bash
# Servisleri yeniden başlatma
pm2 restart all

# Belirli bir servisi yeniden başlatma
pm2 restart yedekparca-backend

# Servisleri durdurma
pm2 stop all

# Servisleri silme
pm2 delete all

# PM2 loglarını temizleme
pm2 flush

# PM2 bilgilerini görüntüleme
pm2 info yedekparca-backend
```

### Database Migration:

```bash
cd /var/yedekparca/server
npx prisma migrate deploy
```

### Kod Güncelleme:

```bash
cd /var/yedekparca
git pull origin main  # veya master

# Backend
cd server
npm install
npm run build
pm2 restart yedekparca-backend

# Frontend
cd ../client
pnpm install  # veya npm install
pnpm build  # veya npm run build
pm2 restart yedekparca-frontend
```

---

## 16. SORUN GİDERME VE LOGLAR

### Log Konumları:

```bash
# PM2 logları
pm2 logs
pm2 logs yedekparca-backend
pm2 logs yedekparca-frontend

# Nginx logları
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# PostgreSQL logları
sudo tail -f /var/log/postgresql/postgresql-*-main.log

# Sistem logları
sudo journalctl -u nginx
sudo journalctl -u postgresql
```

### Port Kontrolü:

```bash
# Port kullanımını kontrol etme
sudo netstat -tulpn | grep LISTEN
sudo ss -tulpn | grep LISTEN

# Belirli portu kontrol etme
sudo lsof -i :3000
sudo lsof -i :3001
sudo lsof -i :80
sudo lsof -i :443
```

---

## 17. GÜVENLİK ÖNERİLERİ

```bash
# SSH key-based authentication (şifre yerine)
# Local makinede:
ssh-keygen -t rsa -b 4096
ssh-copy-id yedekparca@SUNUCU_IP

# SSH konfigürasyonu
sudo nano /etc/ssh/sshd_config
# Şunları ayarlayın:
# PermitRootLogin no
# PasswordAuthentication no  # (SSH key kurulumundan sonra)
# Port 2222  # Varsayılan portu değiştir (opsiyonel)

# SSH servisini yeniden başlatma
sudo systemctl restart sshd

# Fail2ban kurulumu (brute force koruması)
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Otomatik güvenlik güncellemeleri
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

---

## 18. PERFORMANS İZLEME (OPSİYONEL)

```bash
# Htop kurulumu (sistem izleme)
sudo apt install -y htop

# Node.js process izleme
pm2 monit

# Database performans
sudo -u postgres psql -c "SELECT * FROM pg_stat_activity;"
```

---

## KURULUM SONRASI KONTROL LİSTESİ

- [ ] Sistem güncellemeleri yapıldı
- [ ] Node.js ve pnpm kuruldu
- [ ] PostgreSQL kuruldu ve veritabanı oluşturuldu
- [ ] PM2 kuruldu ve yapılandırıldı
- [ ] Nginx kuruldu ve reverse proxy yapılandırıldı
- [ ] SSL sertifikası kuruldu (Let's Encrypt)
- [ ] Firewall yapılandırıldı (UFW)
- [ ] Proje çekildi ve build edildi
- [ ] Environment variables ayarlandı
- [ ] Database migration yapıldı
- [ ] PM2 ile servisler başlatıldı
- [ ] Backup script hazırlandı
- [ ] Loglar kontrol edildi
- [ ] Domain DNS ayarları yapıldı (A kaydı)
- [ ] HTTPS çalışıyor ve HTTP'den yönlendirme yapılıyor

---

## ÖNEMLİ NOTLAR

1. **Güvenlik:** Tüm şifreleri güçlü yapın ve `.env` dosyalarını asla repository'ye commit etmeyin.
2. **Backup:** Düzenli backup almayı unutmayın.
3. **Monitoring:** PM2 logs ve Nginx logs'ları düzenli kontrol edin.
4. **Updates:** Sistem ve paket güncellemelerini düzenli yapın.
5. **SSL Renewal:** Let's Encrypt sertifikaları otomatik yenilenir, ancak kontrol edin.

---

## DESTEK VE KAYNAKLAR

- [Node.js Documentation](https://nodejs.org/docs/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [PM2 Documentation](https://pm2.keymetrics.io/docs/)
- [Let's Encrypt Documentation](https://letsencrypt.org/docs/)

---

**Son Güncelleme:** 2025-01-XX
**Proje:** Yedek Parça Otomasyonu
**Sunucu:** Ubuntu 24.04 LTS

