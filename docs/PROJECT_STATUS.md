# Yoldaş – Proje Kararları ve Durum Notları

Son güncelleme: 22 Aralık 2026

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

## 6. Mevcut teknik durum
- GitHub: mahmutersan55/TIR-SOFORLERI-PLATFORMU
- Branch: main
- Mevcut ücretsiz yayın: https://tir-soforleri-platformu.vercel.app
- Supabase proje kimliği: dtgjxovgxdkurltjdshq
- Next.js + TypeScript + Tailwind; Supabase Auth/Postgres/Storage.
- Video yükleme henüz ayrıca doğrulanmadı.
- Yönetim yetkileri ve üye moderasyonu için SQL migration'lar kullanıcı tarafından Supabase'de çalıştırıldı.
- İşletme rehberi ilk doğrulanmış kaydı: Üç Yıldız Motorlu Taşıtlar, Samsun/Tekkeköy.
- Portakal Kardeşler (Kastamonu) henüz eklendiği doğrulanmış bir kayıt değildir.

## 7. Son kod değişiklikleri ve altyapı notları
- Next.js ve eslint-config-next sürümleri 15.5.31'e yükseltildi; lint komutu eslint . olarak ayarlandı.
- next.config.ts içinde standalone çıktı ve güvenlik başlıkları bulunuyor; Dockerfile ve .dockerignore mevcut.
- GitHub Actions kalite kontrolünde bağımlılık kurulumu npm ci kullanıyor.
- CI ve Vercel'in önceki doğrulanmış başarılı dağıtımları proje geçmişinde kayıtlıdır. Her yeni kod değişikliğinde son commit ve dağıtım ayrıca kontrol edilmelidir.
- Docker build'i ve VPS'ye taşıma henüz tamamlanmış kabul edilmemelidir.
- Docker yayınında NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY güvenli şekilde yapılandırılmalı; service role key istemciye veya image içine gömülmemelidir.

## 8. Tamamlanan özelliklerden bazıları
- Topluluk üyelik/giriş.
- Gönderi oluşturma ve fotoğraf yükleme (fotoğraf yükleme kullanıcı tarafından test edildi).
- İşletme rehberi filtreleme/arama.
- İşletme detay sayfası, harita bağlantısı ve değerlendirme alanları.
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
- Sürücü güvenliği kritik: araç hareket hâlindeyken sürücünün ekrana dokunmasını, yorum okumasını, hediye/sohbet yönetmesini veya canlı yayın ayarlarıyla uğraşmasını teşvik eden hiçbir akış tasarlanmamalı. Yayın başlatma ve kontrol işlemleri araç dururken yapılmalı; hareket hâlindeki sürücünün etkileşimini sınırlayan güvenli kullanım yaklaşımı, sesli/eller serbest seçenekler ve mevzuata uygunluk değerlendirilmelidir.
- Canlı yayın/hediye özelliği henüz uygulanmış değildir; ikinci faz başlamadan önce ayrı teknik tasarım, sağlayıcı/fiyat araştırması, güvenlik/mahremiyet değerlendirmesi, maliyet ve gelir modeli, mağaza kuralları ve moderasyon operasyon planı hazırlanmalı.

## 10. Sıradaki işler – öncelik sırası
1. Supabase RLS, Auth, Storage ve yönetici yetkileri için güvenlik denetimini tamamla.
2. Sunucu tarafı brute-force/rate limiting ve hesap güvenliği korumalarını değerlendirip geliştir.
3. Yönetici MFA tasarımını gerçek Supabase Auth entegrasyonuyla hazırla; varsayılan kapalı tut.
4. Next.js, React, Supabase SDK ve Node.js sürümlerinin güncel güvenlik durumunu resmi kaynaklardan doğrula.
5. Ücretsiz yayında mevcut kullanıcı akışlarını regresyon testi yap: kayıt, giriş, gönderi, fotoğraf, işletme rehberi, yakınımdaki işletmeler, admin paneli.
6. Docker/standalone build'i CI veya yerel ortamda test et; henüz VPS'ye taşıma.
7. CAPTCHA/MFA yönetim ayarlarını gerçek backend/Auth entegrasyonuyla tasarla ve uygula; varsayılan kapalı.
8. SEO, erişilebilirlik, mobil kullanılabilirlik, performans, hata izleme ve yedekleme planını geliştir.
9. Proje adı ve domain seçeneklerini araştır; isim kesinleşince tutarlı şekilde değiştir.
10. İkinci fazda canlı yayın, sohbet ve hediye ekonomisi için ayrı tasarım ve uygulama planı çıkar.
11. Kullanıcı/işletme dönüşleri ve trafik oluştuğunda VPS/Dedicated sağlayıcılarını ve maliyeti karşılaştır.

## 11. Temel çalışma ilkesi
Önce çalışan ücretsiz sürümü güvenli, güncel ve kullanılabilir hâle getir. Her değişikliği küçük parçalara ayır, kaydet, build/deploy sonucunu kontrol et ve kullanıcı testiyle doğrula. Ücretli altyapıya yalnızca gerçek ihtiyaç ortaya çıktığında geç. İkinci faz canlı yayın/hediye özelliklerini bugünden hesaba kat, ancak ilk fazı gereksiz yere büyütme.

## 12. Güvenlik çalışmaları – 21 Aralık 2026
- GitHub Actions kalite kontrolünde bağımlılık kurulumu npm ci yapıyor; ilgili CI iyileştirmesinin önceki commit ve başarılı kontrol bilgileri proje geçmişinde yer alıyor.
- Askıya alınmış üyelerin kendi gönderi ve yorumlarını silebilmesine açık kalan RLS politikası için supabase/migrations/20261221_active_member_deletions.sql hazırlandı.
- Profil tablosundaki özel alanları korumak ve toplulukta yalnızca id ile display_name sunmak için supabase/migrations/20261221_profile_privacy.sql hazırlandı. Bu migration public.public_profiles görünümünü oluşturur.
- Kullanıcı 21 Aralık 2026'da iki migration'ı da Supabase SQL Editor'da ayrı sorgular olarak çalıştırdı. Her ikisi de Success. No rows returned sonucu verdi.
- Ön koşul olan 20261221_active_member_interactions.sql migration'ı daha önce kullanıcı tarafından başarıyla çalıştırılmıştı.
- Kullanıcı, canlı topluluk sayfasında gönderileri, gönderi sahiplerinin görünen adlarını ve görselleri gördüğünü; mevcut yorumları ve beğeni sayısını görüntülediğini, yeni yorum eklediğini ve yorumun akışta göründüğünü ekran görüntüleriyle doğruladı.
- Bu testler topluluk sayfasının temel görüntüleme ve yorum akışının çalıştığını doğrular. RLS silme kuralının askıya alınmış/aktif test hesaplarıyla güvenlik testi henüz yapılmadı; profil gizliliği de ayrıcalıklı alanların dışarı sızmadığına dair bağımsız bir testle henüz doğrulanmadı.
- Kullanıcı adlarının gönderilerde görünmesi doğrulandı; kullanıcı adına tıklayarak profil açma özelliği mevcut arayüzde bulunmuyor ve bu iki migration'ın kapsamı değildir.
- Migration'lar veritabanına uygulandı; GitHub/Vercel kod dağıtımıyla aynı şey değildir. Migration'lar için yeni kod dağıtımı gerektiği varsayılmamalıdır.

## 13. İşletme rehberi – etkileşimli harita (22 Aralık 2026)
- Etkileşimli harita geliştirmesi PR #1 üzerinden main dalına birleştirildi.
- Merge commit: `0e81d2849a3df9ae04cfb1b76948d1e703311952` (21 Aralık 2026).
- Değişen dosyalar: `components/business-map.tsx`, `app/isletme-rehberi/page.tsx`, `app/globals.css`.
- Rehber sayfasına liste/harita görünümü geçişi ve filtrelenmiş işletmeleri haritada gösterme eklendi.
- Koordinatı olan işletmeler haritada işaretlenir; koordinatı olmayanlar listede kalır. Mevcut yakındaki işletme sıralaması ve harita bağlantıları korunmuştur.
- Harita görünümü seçildiğinde Leaflet yüklenir; OpenStreetMap katmanında kaynak atfı gösterilir.
- Merge sonrası GitHub Actions run #34 (ID `50845909301`) tamamlandı ve başarılı oldu. Bağımlılık kurulumu, npm audit (high), lint ve production build adımları başarılı.
- Kullanıcı 22 Aralık 2026'da canlı işletme rehberi sayfasını açıp harita görünümünü denedi ve haritanın açıldığını, belirgin bir sorun görmediğini doğruladı.
- Böylece harita geliştirmesinin canlı sitede temel açılış testi kullanıcı tarafından doğrulandı. Farklı ekran boyutları, filtreleme/marker etkileşimi ve koordinatsız işletmelerin davranışı için daha kapsamlı regresyon testi ayrıca yapılabilir.
- Vercel panelinden deployment metadata'sı doğrudan okunamadı; ancak kullanıcının canlı URL üzerinde yaptığı test, güncel harita arayüzünün yayında olduğuna dair pratik doğrulamadır.


## 14. Güvenlik denetimi – ilk kod incelemesi (22 Aralık 2026)
- GitHub main dalındaki Supabase şeması ve mevcut migration dosyaları incelendi: community foundation, community interactions, member moderation, community media, admin permissions, business admin, active member interactions/deletions ve profile privacy.
- İncelenen RLS kurallarında normal üyeye kendi profiles.role alanını yükseltme izni veren bir policy görülmedi. Profil güncelleme policy'si admin rolüyle sınırlandırılmış. Bu, statik kod incelemesinin bulgusudur; canlı veritabanında saldırı testi yapılmış değildir.
- Yönetici paneli (app/admin/page.tsx) istemci tarafında oturum ve profiles.role kontrolü yapıyor. Kök seviyede middleware.ts/proxy.ts bulunmadığı daha önceki dosya taramasında görülmüştü. Bu arayüz kontrolü tek başına güvenlik sınırı değildir; veritabanı RLS politikaları gerçek yetkilendirme katmanıdır. RLS doğrudan API istekleriyle ayrıca test edilmelidir.
- public.public_profiles görünümü yalnızca id ve display_name alanlarını yayımlıyor; profiles tablosunun tam kayıtları kullanıcıya açık değil. Görünümün güvenlik davranışı canlı Supabase/Postgres üzerinde ayrıca doğrulanmalı.
- Auth ekranında kayıt parolası için 12 karakter alt sınırı ve genel giriş hata mesajı var. Özel sunucu tarafı rate limiting/brute-force koruması kodda görünmüyor; Supabase Auth sağlayıcı limitleri ve CAPTCHA ayarları ayrıca kontrol edilmeli.
- community-media bucket herkese açık okuma için yapılandırılmış. Yükleme aktif üyeye ve kendi UUID klasörüne sınırlandırılmış; ancak yüklenen medya herkese açık URL ile görüntülenebilir. Kullanıcı içeriğinin herkese açık olması ürün kararı olarak teyit edilmeli; gizli içerik depolamak için uygun değil.
- Şikâyet oluşturma policy'si aktif üyeyi şart koşuyor; ancak tekrarlı/otomatik şikâyet spam'ine karşı uygulama katmanında hız sınırı veya tekrar kontrolü bu migration'larda görünmüyor.
- Bu aşamada canlı veritabanına veya uygulama koduna güvenlik değişikliği yapılmadı. Sonraki adım, politika birleşimlerini ve yönetici erişimini test edilebilir SQL kontrolleriyle doğrulamak; ardından gerekli düzeltmeleri ayrı migration olarak hazırlamak.
