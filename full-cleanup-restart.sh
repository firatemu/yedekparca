#!/bin/bash

# Root kontrolü - root değilse sudo kullan (NOPASSWD ile çalışır)
if [ "$EUID" -ne 0 ]; then
    SUDO="sudo"
else
    SUDO=""
fi

echo "════════════════════════════════════════════════════════"
echo "🧹 TAM TEMİZLİK VE YENİDEN BAŞLATMA"
echo "════════════════════════════════════════════════════════"
echo ""

# 1. Backend'i durdur
echo "1/6 - 🛑 Backend durduruluyor..."
pm2 stop yedekparca-backend 2>/dev/null || true
sleep 2

# 2. Veritabanını temizle
echo "2/6 - 🧹 Veritabanı temizleniyor..."
cd /var/yedekparca/server
node cleanup-all-kasa.js

# 3. Prisma generate
echo ""
echo "3/6 - 🔧 Prisma generate yapılıyor..."
npx prisma generate

# 4. Backend'i build et
echo ""
echo "4/6 - 🔨 Backend build yapılıyor..."
npm run build

# 5. Build kontrolü
if [ $? -eq 0 ]; then
    echo ""
    echo "5/6 - ✅ Build başarılı!"
    
    # 6. Backend'i başlat
    echo ""
    echo "6/6 - 🚀 Backend başlatılıyor..."
    pm2 restart yedekparca-backend 2>/dev/null || pm2 start npm --name "yedekparca-backend" -- run start:prod
    
    echo ""
    echo "⏳ Backend başlaması bekleniyor (5 saniye)..."
    sleep 5
    
    echo ""
    echo "════════════════════════════════════════════════════════"
    echo "✅ TAMAMLANDI!"
    echo "════════════════════════════════════════════════════════"
    echo ""
    echo "📋 PM2 Durum:"
    pm2 list
    
    echo ""
    echo "📋 Backend son loglar:"
    pm2 logs yedekparca-backend --lines 20 --nostream
    
    echo ""
    echo "💡 Şimdi yapılacaklar:"
    echo "   1. Browser'ı yenileyin (F5)"
    echo "   2. Yeniden giriş yapın (oturum süresi dolmuş olabilir)"
    echo "   3. /kasa sayfasına gidin"
    echo "   4. Yeni kasa oluşturun"
    echo ""
    echo "🐛 Hala hata alırsanız:"
    echo "   pm2 logs yedekparca-backend"
    echo ""
else
    echo ""
    echo "❌ Build başarısız!"
    echo "Lütfen hata mesajlarını kontrol edin."
    exit 1
fi

