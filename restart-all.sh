#!/bin/bash

# Root kontrolü - root değilse sudo kullan (NOPASSWD ile çalışır)
if [ "$EUID" -ne 0 ]; then
    SUDO="sudo"
else
    SUDO=""
fi

echo "🛑 Tüm sunucular durduruluyor..."
pm2 stop all

echo "🧹 PM2 process'leri temizleniyor..."
pm2 delete all

echo ""
echo "🔨 Backend build yapılıyor..."
cd /var/yedekparca/server
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Backend build başarılı!"
    
    echo ""
    echo "🚀 Backend başlatılıyor..."
    pm2 start npm --name "yedekparca-backend" -- run start:prod
    
    echo ""
    echo "🚀 Frontend başlatılıyor..."
    cd /var/yedekparca/client
    pm2 start npm --name "yedekparca-frontend" -- start
    
    echo ""
    echo "✅ Tüm sunucular başlatıldı!"
    echo ""
    echo "📋 Durum:"
    pm2 list
    
    echo ""
    echo "📋 Backend loglarını görmek için: pm2 logs yedekparca-backend"
    echo "📋 Frontend loglarını görmek için: pm2 logs yedekparca-frontend"
else
    echo "❌ Backend build başarısız! Lütfen hataları kontrol edin."
    exit 1
fi

