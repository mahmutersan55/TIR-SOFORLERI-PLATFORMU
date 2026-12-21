# Yoldaş – Proje Kararları ve Durum Notları

Son güncelleme: 18 Aralık 2026

## 1. Projenin amacı
Türkiye genelindeki tır ve ağır vasıta sürücülerine yönelik topluluk ve yol üzerindeki hizmet/işletme rehberi. Sıradan iş ilanı sitesi değildir. Forum/topluluk, işletme keşfi, sürücü deneyimleri, değerlendirmeler, fotoğraf/video içerikleri ve ileride işletme sahipleri için araçlar hedeflenir.

## 2. Ürün adı ve domain
- "Yoldaş" şimdilik çalışma/proje adıdır.
- yoldas.com ve yoldas.com.tr başkaları tarafından alınmış görünmektedir.
- Proje adı değişebilir; isim ve domain araştırması yapılmadan marka kesinleştirilmemeli.
- Yeni isim kesinleşene kadar mevcut GitHub deposu ve çalışan site korunmalı; yeniden adlandırma aceleyle yapılmamalı.

## 3. Yayın ve altyapı kararı
- Şimdilik ücretsiz yayın platformunda (mevcut Vercel yayını) devam et.
- VPS veya Dedicated sunucu satın alma/kiralama konusunda acele etme. Kullanıcı ve trafik dönüşlerine göre daha sonra maliyet-performans değerlendirmesi yap.
- Vercel'e kalıcı bağımlılık oluşturma; uygulamayı ileride VPS/Dedicated sunucuya taşınabilir tasarla.
- Next.js web uygulaması + Flutter Android/iOS uygulamaları + ortak Supabase backend yönü korunmalı.
- İlk aşamada mevcut yönetilen Supabase veritabanı ve Storage kullanılmaya devam edebilir.
- Docker/standalone hazırlığı taşınabilirlik içindir; bu, hemen VPS'ye geçileceği anlamına gelmez.

## 4. Güvenlik ve kullanılabilirlik – en yüksek öncelik
Kullanıcı Samet (bilgisayar uzmanı arkadaş) ile güvenlik konusunu gündeme getirdikten sonra güvenlik ve kullanılabilirlik proje boyunca sürekli öncelik olmalı.
- Güncel Next.js, React, Supabase SDK, Node.js tabanı ve diğer bağımlılıklar takip edilmeli; güvenlik yamaları geciktirilmemeli.
- Bağımlılık sürümleri ve güvenlik duyuruları düzenli kontrol edilmeli. Kilit dosyası (package-lock) ve tekrarlanabilir kurulum/build süreci oluşturulmalı.
- OWASP riskleri, kimlik doğrulama, yetkilendirme, RLS, Storage erişimi, API güvenliği, XSS, CSRF, SQL injection, SSRF, dosya yükleme güvenliği, oturum yönetimi ve gizli anahtarlar gözden geçirilmeli.
- Brute-force ve rate limiting koruması sunucu tarafında uygulanmalı.
- Admin işlemleri en az ayrıcalık ilkesiyle sınırlandırılmalı ve önemli işlemler loglanmalı.
- Yedekleme, geri yükleme testi, hata izleme ve çalışma süresi izleme planlanmalı.
- Güvenlik başlıkları ve TLS doğru yapılandırılmalı; CSP gibi ek kontroller dikkatle test edilerek eklenmeli.
- CAPTCHA ve MFA ilk kurulumda kapalı tutulacak; daha sonra yönetim panelinden açılıp kapatılabilecek şekilde tasarlanacak. Yönetim panelindeki bu seçeneklerin gerçek Auth/server davranışını kontrol etmesi gerekir; yalnızca görsel düğme olmamalı.
- Genel kullanıcı MFA'sı kapalı olabilir; yönetici hesapları için MFA açma seçeneği özellikle düşünülmeli.
- CAPTCHA kayıt, giriş ve şüpheli işlem senaryoları için ayrı kontrol edilebilmeli.
- Güvenlik için gerekli temel önlemler CAPTCHA/MFA kapalı olsa da aktif kalmalı.

## 5. Kullanıcıya yardım biçimi
- Mahmut yazılım geliştirici değil; tüm teknik işlemleri sade Türkçe, adım adım, tek seferde bir görev olarak anlat.
- Kullanıcıdan aynı anda çok sayıda işlem isteme. Her adımda nerede tıklayacağını ve ne görmesi gerektiğini açıkça söyle.
- Şifre, API anahtarı, doğrulama kodu isteme.
- Kod değişikliklerini mümkünse GitHub üzerinden yap; mevcut dosyayı okumadan üzerine yazma.
- Bir özelliği tamamlandı diye sunmadan önce build/deploy ve mümkünse kullanıcı testiyle doğrula.
- GitHub'a kaydedildi, Vercel'e dağıtıldı ve kullanıcı tarafından test edildi durumlarını birbirinden ayır.
- Kullanıcı "neler kaldı?" dediğinde bu nottaki kararları ve güncel GitHub/deploy durumunu kontrol edip tamamlananlar, devam edenler ve sıradakileri listele.
- Projede eksik, riskli veya daha iyi yapılabilecek bir şey fark edilirse mutlaka öner; ancak her öneriyi hemen uygulama. Önce önemini açıkla ve birer birer ilerle.
- Mahmut projeyi sürekli takip edemeyebilir. Kritik güvenlik/güncellik/işletilebilirlik konularını proaktif şekilde hatırlat ve işleri sürdürülebilir, dokümante edilmiş hâle getir.

## 6. Mevcut teknik durum (18 Aralık 2026 itibarıyla)
- GitHub: mahmutersan55/TIR-SOFORLERI-PLATFORMU
- Branch: main
- Mevcut ücretsiz yayın: https://tir-soforleri-platformu.vercel.app
- Supabase proje kimliği: dtgjxovgxdkurltjdshq
- Next.js + TypeScript + Tailwind; Supabase Auth/Postgres/Storage.
- Kullanıcı daha önce topluluk üyeliği, gönderi/fotoğraf, işletme rehberi, yakın işletme sıralaması ve /yonetim yönetim panelini test etti.
- Video yükleme henüz doğrulanmadı.
- Yönetim yetkileri ve üye moderasyonu için SQL migration'lar kullanıcı tarafından Supabase'de çalıştırıldı.
- İşletme rehberi ilk doğrulanmış kaydı: Üç Yıldız Motorlu Taşıtlar, Samsun/Tekkeköy.
- Portakal Kardeşler (Kastamonu) henüz eklendiği doğrulanmış bir kayıt değildir.

## 7. Son kod değişiklikleri – doğrulama bekliyor
18 Aralık 2026'da GitHub main üzerinde şu değişiklikler yapıldı:
- package.json: Next.js ve eslint-config-next 15.5.7'den 15.5.31'e yükseltildi.
- package.json lint script'i eslint . olarak değiştirildi.
- next.config.ts: output: "standalone" eklendi; HSTS başlığı includeSubDomains/preload olmadan sadeleştirildi.
- Dockerfile eklendi.
- .dockerignore eklendi.
- İlgili commitler:
  - package.json: acc488c5e4fc280067f101ee054d15529c43d63c
  - next.config.ts: 3a3f9a244dee1e7f2e8bca83f2bff58a3b04692d
  - Dockerfile: 6bab0dcb7bebae80f14aab3488f1c2bb66fcf442
  - .dockerignore: 503822e023a7078772a7abb782c90155a4f80eab
- Son commit için Vercel durumu kontrol edildiğinde pending idi. Build/deploy sonucu henüz doğrulanmadı.
- package-lock.json görülmedi; tekrarlanabilir bağımlılık kurulumu için lockfile oluşturulmalı ve repoya eklenmeli.
- Dockerfile build argümanları NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY bekliyor; Docker yayınında bunlar güvenli şekilde yapılandırılmalı. Service role key kesinlikle istemciye veya image içine gömülmemeli.
- Bu değişikliklerin gerçek bir Docker build/test sonucu henüz yoktur.

## 8. Tamamlanan özelliklerden bazıları
- Topluluk üyelik/giriş.
- Gönderi oluşturma ve fotoğraf yükleme (fotoğraf yükleme kullanıcı tarafından test edildi).
- İşletme rehberi filtreleme/arama.
- İşletme detay sayfası, harita ve değerlendirme alanları.
- Yakınımdaki işletmeleri konuma göre sıralama (kullanıcı tarafından test edildi).
- /yonetim yönetim paneli açılıyor (kullanıcı tarafından test edildi).
- İşletme onayı, gönderi/üye moderasyonu için yönetim araçları.

## 9. İkinci faz: canlı yayın, sohbet ve hediye ekonomisi
Kullanıcı, mobil uygulama aşamasında üyelerin canlı yayın açabilmesini; diğer üyelerin yayınlara katılıp izleyebilmesini, yorum/sohbet gönderebilmesini ve yayıncıya sanal hediye gönderebilmesini istiyor. Bu özellik TikTok benzeri bir topluluk ve gelir kanalı olarak düşünülüyor.
- Bu özellik İKİNCİ FAZ kapsamındadır; ilk sürümün teslimini geciktirecek şekilde şimdi geliştirilmemeli.
- Ancak ilk fazın mimarisi bu özelliğin sonradan eklenmesini kolaylaştırmalı. Şimdiden canlı yayın sağlayıcısına kilitlenme; yayın sağlayıcısı/stream altyapısı değiştirilebilir bir adaptör/servis katmanı tasarla.
- Kullanıcı, yayın, katılımcı, sohbet mesajı, moderasyon olayı, sanal hediye, cüzdan/işlem defteri ve yayıncı kazançları kavramları ileride birbirinden ayrılmış veri modelleri olarak ele alınmalı. İleride para/hediye bakiyeleri yalnızca istemci tarafından değiştirilemez; tüm bakiye ve hediye hareketleri sunucu tarafında doğrulanmalı ve değiştirilemez işlem kaydıyla tutulmalı.
- Gerçek para, satın alınan sanal para, hediye, yayıncı geliri, komisyon, iade/chargeback ve ödeme mutabakatı ayrı kavramlar olmalı. App Store / Google Play dijital ürün ve uygulama içi satın alma kuralları, vergi ve ödeme mevzuatı yayına alınmadan önce güncel kaynaklardan incelenmeli.
- Canlı yayın altyapısı; düşük gecikmeli video dağıtımı, eşzamanlı izleyici, chat/realtime mesajlaşma, ölçek, bant genişliği ve maliyet kontrolü açısından ayrı değerlendirilmelidir. Canlı video, normal Supabase Storage'a video dosyası yüklemek gibi tasarlanmamalı; uygun canlı yayın/streaming hizmeti seçilmeli.
- Güvenlik ve moderasyon ilk günden tasarlanmalı: yayın açma yetkisi/hesap uygunluğu, şikâyet etme, engelleme, susturma, yayın sonlandırma, sohbet yavaşlatma, spam ve kötüye kullanım tespiti, yönetici moderasyon kayıtları, yaş/uygunluk ve kullanıcı güvenliği.
- Sürücü güvenliği kritik: araç hareket hâlindeyken sürücünün ekrana dokunmasını, yorum okumasını, hediye/sohbet yönetmesini veya canlı yayın ayarlarıyla uğraşmasını teşvik eden hiçbir akış tasarlanmamalı. Yayın başlatma ve kontrol işlemleri araç dururken yapılmalı; hareket hâlindeki sürücünün etkileşimini sınırlayan güvenli kullanım yaklaşımı, sesli/eller serbest seçenekler ve mevzuata uygunluk değerlendirilmelidir. Sürücü dikkatini dağıtmama ilkesi ürün tasarımının zorunlu koşuludur.
- İlk fazda yapılacak hazırlıklar: kullanıcı kimliği ve rol modeli, içerik/moderasyon yetkileri, raporlama ve engelleme altyapısı, API sınırları, realtime ihtiyaçlarını dikkate alan veri tasarımı, ölçeklenebilir medya depolama yaklaşımı ve olay kayıtları. Canlı yayın/hediye özelliği henüz uygulanmış değildir.
- İkinci faz başlamadan önce ayrı teknik tasarım, sağlayıcı/fiyat araştırması, güvenlik/mahremiyet değerlendirmesi, maliyet ve gelir modeli, mağaza kuralları ve moderasyon operasyon planı hazırlanmalı.

## 10. Sıradaki işler – öncelik sırası
1. Son GitHub commitlerinin Vercel build/deploy durumunu kontrol et; başarısızsa sebebini düzelt.
2. Next.js 15.5.31 sürümünün mevcut güvenlik durumunu resmi kaynaklardan doğrula; güvenlik yamalarını ve React/Node uyumluluğunu kontrol et.
3. package-lock.json oluştur, bağımlılık kurulumunu tekrarlanabilir hâle getir; npm audit ve uygun güvenlik kontrollerini çalıştır.
4. Ücretsiz yayında mevcut kullanıcı akışlarını regresyon testi yap: kayıt, giriş, gönderi, fotoğraf, işletme rehberi, yakınımdaki işletmeler, admin paneli.
5. Docker/standalone build'i yerel veya CI ortamında test et; henüz VPS'ye taşıma.
6. Supabase RLS, Auth, Storage ve admin yetkileri için güvenlik denetimi yap.
7. Sunucu tarafı brute-force/rate limiting ve hesap güvenliği korumalarını geliştir.
8. CAPTCHA/MFA yönetim ayarlarını gerçek backend/Auth entegrasyonuyla tasarla ve uygula; varsayılan kapalı.
9. İlk faz mimarisinde ikinci faz canlı yayın/sohbet/hediye sistemine zemin olacak yetki, moderasyon, raporlama, API ve veri ayrımlarını gereğinden fazla karmaşıklaştırmadan hazırla.
10. SEO, erişilebilirlik, mobil kullanılabilirlik, performans, hata izleme ve yedekleme planını geliştir.
11. Proje adı ve domain seçeneklerini araştır; isim kesinleşince tutarlı şekilde değiştir.
12. İkinci fazda canlı yayın, sohbet ve hediye ekonomisi için ayrı tasarım ve uygulama planı çıkar.
13. Kullanıcı/işletme dönüşleri ve trafik oluştuğunda VPS/Dedicated sağlayıcılarını ve maliyeti karşılaştır.

## 11. Temel çalışma ilkesi
Önce çalışan ücretsiz sürümü güvenli, güncel ve kullanılabilir hâle getir. Her değişikliği küçük parçalara ayır, kaydet, build/deploy sonucunu kontrol et ve kullanıcı testiyle doğrula. Ücretli altyapıya yalnızca gerçek ihtiyaç ortaya çıktığında geç. İkinci faz canlı yayın/hediye özelliklerini bugünden hesaba kat, ancak ilk fazı gereksiz yere büyütme.

## 12. Güvenlik çalışmaları – 21 Aralık 2026 devamı
- GitHub Actions kalite kontrolünde bağımlılık kurulumu `npm install` yerine `npm ci` yapıldı. Böylece `package-lock.json` ile tekrarlanabilir kurulum hedefleniyor.
- Değişiklik commit'i: `2186dc91dce000e36f942ce4a95a655968c08202`. Vercel dağıtımı ve GitHub kalite kontrolü başarılı olarak doğrulandı.
- Askıya alınmış üyelerin kendi gönderi ve yorumlarını silebilmesine açık kalan RLS politikası tespit edildi.
- Düzeltme migration'ı eklendi: `supabase/migrations/20261221_active_member_deletions.sql`.
- Bu migration, aktif olmayan üyelerin kendi gönderi/yorumlarını silmesini engeller; yönetici/moderatörün içerik moderasyonu yetkisini korur.
- Migration GitHub'a kaydedildi. Supabase SQL Editor'da henüz çalıştırıldığı doğrulanmadı; mevcut veritabanında bu düzeltme etkin kabul edilmemelidir.
- Sonraki adım: migration'ı Supabase'de uygulayıp RLS davranışını aktif ve askıya alınmış test hesaplarıyla doğrulamak. Gerçek hesaplar üzerinde test yapılırken içerik silinmemeli; kontrollü test kayıtları kullanılmalı.

