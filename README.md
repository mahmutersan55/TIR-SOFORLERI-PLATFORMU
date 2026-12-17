# TIR ŞOFÖRLERİ PLATFORMU

Türkiye genelindeki tır ve ağır vasıta sürücülerinin bilgi paylaşması ve yoldaki ihtiyaçlarına yönelik işletmeleri keşfetmesi için geliştirilen topluluk platformu.

> Proje adı geçicidir. Marka adı daha sonra belirlenecektir.

## İlk sürüm hedefleri

- Herkese açık, giriş gerektirmeyen içerik ve işletme rehberi
- Üyelerin gönderi oluşturması, yorum yapması ve değerlendirme bırakması
- İşletme kategorileri ve şehir bazlı arama
- Yönetici onayı ve içerik moderasyonu
- Mobil uyumlu arayüz

## İlk sürüm kapsamı

1. Topluluk akışı
2. Gönderi ve yorumlar
3. İşletme rehberi
4. Kategori ve şehir filtreleri
5. Yönetim/moderasyon temeli

Canlı konum takibi, özel mesajlaşma, ödeme ve e-ticaret ilk sürümün dışında tutulacaktır.

## Önerilen teknoloji

- Next.js + TypeScript
- Tailwind CSS
- Supabase (PostgreSQL, Auth, Storage)
- OpenStreetMap tabanlı harita çözümü
- Dağıtım hizmeti: ücretsiz kullanım koşulları ve ticari kullanım uygunluğu kontrol edilerek seçilecek

Teknoloji seçimi uygulama iskeleti oluşturulurken doğrulanacaktır.

## Proje çalışma tercihleri

- **Dil:** İlk sürüm tamamen Türkçe olacaktır. Menü, buton, form, hata mesajı ve kullanıcıya görünen tüm metinler Türkçe hazırlanacaktır.
- **Cihaz:** Masaüstü bilgisayar ve telefon ekranlarında rahat kullanılacak, mobil uyumlu tasarım yapılacaktır.
- **Bütçe:** İlk geliştirme ve deneme aşamasında ücretsiz planlar tercih edilecektir. Ücret gerektiren hiçbir hizmet, kullanıcıya maliyeti ve gerekçesi açıklanıp onay alınmadan etkinleştirilmeyecektir.
- **Çalışma biçimi:** Proje sahibi yazılım bilgisi olmayan kullanıcıdır. Teknik işlemler küçük adımlara bölünecek; her adım sade Türkçe ile açıklanacak ve kullanıcıdan yalnızca gerekli işlem istenecektir.
- **Güvenlik:** Parola, doğrulama kodu, API anahtarı ve gizli erişim bilgileri sohbet içinde istenmeyecek veya herkese açık depoya eklenmeyecektir.

## İlkeler

- Türkiye geneline göre tasarım; ilk pilot bölge Samsun olabilir.
- Ziyaretçiler okuyabilir; paylaşım ve etkileşim için üyelik gerekir.
- İşletme kayıtları doğrulanmadan doğrulanmış gibi gösterilmez.
- Kullanıcıların sürüş sırasında telefonla etkileşime girmesini teşvik etmeyen tasarım.
- Gizli anahtarlar ve erişim belirteçleri depoya konulmaz.

## Geliştirme

Önce ürün gereksinimleri ve veri modeli, ardından çalışan arayüz prototipi ve Supabase entegrasyonu geliştirilecektir.
