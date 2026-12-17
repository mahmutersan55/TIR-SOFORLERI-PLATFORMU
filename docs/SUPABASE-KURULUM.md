# Supabase topluluk kurulumu

Bu adım, Yoldaş sitesinde gönderilerin gerçekten kaydedilebilmesi için gereklidir.

## Yapılacak işlem

1. Supabase hesabına gir ve Yoldaş projesini aç.
2. Sol menüden **SQL Editor** bölümünü aç.
3. **New query** düğmesine bas.
4. GitHub'daki [topluluk kurulum SQL dosyasını](https://github.com/mahmutersan55/TIR-SOFORLERI-PLATFORMU/blob/main/supabase/migrations/20261217_community_foundation.sql) aç.
5. Dosyanın içeriğini kopyalayıp Supabase SQL Editor alanına yapıştır.
6. **Run** düğmesine bir kez bas ve tamamlanmasını bekle.

Bu SQL dosyası:
- Üyelik açıldığında profil kaydını otomatik oluşturur.
- Yol bilgisi, soru-cevap, tavsiye, dayanışma ve diğer paylaşım kategorilerini ekler.
- Gönderi ve yorum tablolarını hazırlar.
- Üyelerin yalnızca kendi hesaplarıyla paylaşım yapmasına izin veren güvenlik kurallarını açar.
- İşletme rehberi için kategori tablolarını ve temel erişim kurallarını hazırlar.

## Önemli

- SQL'i yalnızca Yoldaş için açtığın Supabase projesinde çalıştır.
- Şifre, gizli anahtar veya servis rolü anahtarını GitHub'a ya da sohbet mesajına koyma.
- Çalıştırma sonucunda kırmızı hata görünürse, tekrar tekrar Run'a basma; hata mesajının ekran görüntüsünü paylaş.
- SQL tamamlandıktan sonra siteye dönüp /topluluk sayfasını yenile. Gerçek gönderi formu görünmelidir.
