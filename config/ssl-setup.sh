#!/bin/bash
# SSL Sertifikası Kurulum Scripti

echo "🔐 SSL Sertifikası Kurulumu"
echo "============================"
echo ""
echo "Domain adınız stnoto.com'a DNS kaydı eklendiğinde bu komutu çalıştırın:"
echo ""
echo "sudo certbot --nginx -d stnoto.com -d www.stnoto.com --non-interactive --agree-tos --email admin@stnoto.com"
echo ""
echo "Sertifika alındıktan sonra otomatik yenileme testi:"
echo "sudo certbot renew --dry-run"
echo ""
echo "Not: Domain DNS ayarları yapılmadan certbot çalışmayacaktır."

