import Link from "next/link";
import SiteHeader from "@/components/site-header";
import CommunityJoinButton from "@/components/community-join-button";
import GlobalSearchBox from "@/components/global-search-box";

const categories = [
  { icon: "🅿️", title: "Tır parkı", detail: "Park ve dinlenme alanları" },
  { icon: "🔧", title: "Tamir & bakım", detail: "Servis ve ustalar" },
  { icon: "🛞", title: "Lastikçi", detail: "Lastik ve yol desteği" },
  { icon: "⚡", title: "Oto elektrik", detail: "Elektrik ve arıza" },
  { icon: "🍽️", title: "Yemek", detail: "Şoföre uygun lokantalar" },
  { icon: "🚿", title: "Duş & tuvalet", detail: "Temizlik ve ihtiyaç noktaları" }
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <SiteHeader />

      <section className="relative overflow-hidden bg-forest text-white">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-16 h-64 w-64 rounded-full border border-white/10" />
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8 lg:py-28">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold tracking-wide text-lime">
              <span className="h-2 w-2 rounded-full bg-lime" /> TÜRKİYE&apos;NİN HER YERİNDE
            </span>
            <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Yolda yalnız değilsin.
              <span className="mt-2 block text-lime">Yol arkadaşın burada.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
              Tecrübelerini paylaş, ihtiyacın olan işletmeleri keşfet, yoldaki diğer şoförlerle dayanış.
            </p>
            <div className="mt-7 max-w-xl">
              <GlobalSearchBox variant="hero" />
              <p className="mt-3 text-xs leading-5 text-white/60">Örnek: “Yakınımda tır parkı”, “Samsun lastikçi”, “yolda arıza yardımı”</p>
            </div>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#topluluk" className="inline-flex items-center justify-center rounded-full bg-lime px-6 py-3.5 font-extrabold text-ink transition hover:bg-white">Topluluğu keşfet <span className="ml-2">→</span></a>
              <a href="#rehber" className="inline-flex items-center justify-center rounded-full border border-white/25 px-6 py-3.5 font-bold text-white transition hover:bg-white/10">İşletme rehberine bak</a>
            </div>
          </div>

          <div className="relative z-10">
            <div className="rounded-[2rem] border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur sm:p-7">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white/80">Yoldaş&apos;ta neler var?</span>
                <span className="rounded-full bg-lime/15 px-3 py-1 text-xs font-bold text-lime">İlk sürüm</span>
              </div>
              <div className="mt-6 space-y-3">
                {[
                  ["💬", "Şoför topluluğu", "Bilgi paylaş, tecrübelerden faydalan."],
                  ["📍", "İşletme rehberi", "İhtiyacın olan noktaları bul."],
                  ["🤝", "Dayanışma", "Yolda birbirimize destek olalım."]
                ].map(([icon, title, detail]) => (
                  <div key={title} className="flex items-center gap-4 rounded-2xl bg-white/10 p-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-2xl">{icon}</span>
                    <span><span className="block font-bold">{title}</span><span className="mt-1 block text-sm text-white/60">{detail}</span></span>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl bg-lime p-5 text-ink">
                <p className="text-xs font-black uppercase tracking-widest text-forest/70">Bu platform kimin için?</p>
                <p className="mt-2 text-xl font-black">Direksiyon başındaki herkes için.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="rehber" className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-forest">Yol üzerindeki ihtiyaçlar</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Aradığın yer, bir adım yakınında.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/60">Tır parkından lastikçiye, yemekten duşa kadar şoförlerin ihtiyaç duyduğu noktalar tek rehberde.</p>
          </div>
          <span className="text-sm font-bold text-forest">Türkiye genelinde</span>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link key={category.title} href="/isletme-rehberi" className="group rounded-3xl border border-black/5 bg-white p-5 shadow-soft transition hover:-translate-y-1 hover:border-forest/20">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-2xl">{category.icon}</span>
              <span className="mt-5 block text-lg font-extrabold">{category.title}</span>
              <span className="mt-1 block text-sm text-ink/55">{category.detail}</span>
              <span className="mt-5 block text-sm font-bold text-forest">Rehberi aç <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section id="topluluk" className="bg-white py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-forest">Şoförden şoföre</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Yolun bilgisi, yolda paylaşılır.</h2>
            <p className="mt-4 text-sm leading-7 text-ink/60">Yol bilgilerini, sorularını, fotoğraf ve videolarını paylaşabileceğin; diğer şoförlerin gönderilerine yorum yapıp destek verebileceğin aktif topluluk alanı.</p>
            <CommunityJoinButton />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Link href="/topluluk" className="rounded-3xl border border-black/5 bg-sand p-6 transition hover:border-forest/25 hover:shadow-soft">
              <span className="text-2xl" aria-hidden="true">💬</span>
              <h3 className="mt-4 text-xl font-extrabold">Topluluk akışına katıl</h3>
              <p className="mt-2 text-sm leading-6 text-ink/60">Şoförlerin paylaşımlarını gör, yorum yap ve kendi yol bilgini paylaş.</p>
              <span className="mt-5 inline-flex text-sm font-bold text-forest">Topluluğu aç →</span>
            </Link>
            <Link href="/auth?mode=signup" className="rounded-3xl border border-black/5 bg-sand p-6 transition hover:border-forest/25 hover:shadow-soft">
              <span className="text-2xl" aria-hidden="true">🤝</span>
              <h3 className="mt-4 text-xl font-extrabold">Ücretsiz üye ol</h3>
              <p className="mt-2 text-sm leading-6 text-ink/60">Hesabını oluştur; topluluğa katıl, paylaşım yap ve diğer şoförlerle iletişim kur.</p>
              <span className="mt-5 inline-flex text-sm font-bold text-forest">Üyeliği başlat →</span>
            </Link>
          </div>
        </div>
      </section>

      <section id="nasil-calisir" className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="rounded-[2rem] bg-[#e9eddf] p-7 sm:p-10 lg:p-14">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-forest">Birlikte güçlenelim</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">Yolda öğrendiğini paylaş. Başkasının işini kolaylaştır.</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              ["01", "Katıl", "Ücretsiz üyelikle topluluğun parçası ol."],
              ["02", "Paylaş", "Bilgini, sorunu veya tavsiyeni paylaş."],
              ["03", "Keşfet", "İşine yarayan işletmeleri ve bilgileri bul."]
            ].map(([number, title, detail]) => (
              <div key={number} className="border-t border-forest/20 pt-4">
                <span className="text-sm font-black text-forest/50">{number}</span>
                <h3 className="mt-3 text-xl font-extrabold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/60">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="uye-ol" className="bg-forest px-5 py-14 text-center text-white">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-lime">Yoldaş topluluğu</p>
        <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">Bu yol hepimizin.</h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-white/65">Ücretsiz hesabını oluştur, topluluğa katıl ve yol üzerindeki ihtiyaç noktalarını keşfet.</p>
        <a id="giris" href="/auth?mode=signup" className="mt-7 inline-flex rounded-full bg-lime px-6 py-3 font-extrabold text-ink">Ücretsiz üye ol</a>
      </section>

      <footer className="bg-[#102f26] px-5 py-7 text-center text-xs text-white/45">
        © {new Date().getFullYear()} Yoldaş — Proje adı geçicidir. Türkiye&apos;deki şoförlerin yol arkadaşı.
      </footer>
    </main>
  );
}