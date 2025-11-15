#!/bin/bash

# Root kontrolü - root değilse sudo kullan (NOPASSWD ile çalışır)
if [ "$EUID" -ne 0 ]; then
    SUDO="sudo"
else
    SUDO=""
fi

echo "🛑 Port 3001'deki process'leri öldürüyor..."
$SUDO lsof -ti:3001 | xargs $SUDO kill -9 2>/dev/null || true
$SUDO fuser -k 3001/tcp 2>/dev/null || true

echo "🛑 Tüm PM2 process'leri durduruluyor..."
pm2 delete all 2>/dev/null || true

sleep 2

echo "🚀 Backend başlatılıyor..."
cd /var/yedekparca/server
pm2 start npm --name "yedekparca-backend" -- run start:prod

sleep 3

echo "🚀 Frontend başlatılıyor..."
cd /var/yedekparca/client
pm2 start npm --name "yedekparca-frontend" -- start

sleep 2

echo ""
echo "✅ Tamamlandı!"
pm2 list

echo ""
echo "📋 Backend logları: pm2 logs yedekparca-backend"
echo "📋 Frontend logları: pm2 logs yedekparca-frontend"


