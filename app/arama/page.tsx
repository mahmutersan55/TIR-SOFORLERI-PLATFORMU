"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Business = {
  id: string; name: string; description: string | null; city: string; district: string | null;
  address: string | null; category_id: string; service_types: string[] | null;
};
type Post = {
  id: string; title: string; body: string; city: string | null; route_label: string | null;
  category_id: string | null; created_at: string;
};
type Category = { id: string; name: string };

function norm(value: string) { return value.toLocaleLowerCase("tr-TR").trim(); }

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [businessCategories, setBusinessCategories] = useState<Category[]>([]);
  const [postCategories, setPostCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get("q") ?? "");
    const supabase = getSupabaseBrowserClient();
    let active = true;
    async function load() {
      const [businessResult, postResult, businessCategoryResult, postCategoryResult] = await Promise.all([
        supabase.from("businesses").select("id,name,description,city,district,address,category_id,service_types").eq("verification_status", "verified").order("name").limit(200),
        supabase.from("posts").select("id,title,body,city,route_label,category_id,created_at").eq("status", "published").order("created_at", { ascending: false }).limit(200),
        supabase.from("business_categories").select("id,name").order("name"),
        supabase.from("post_categories").select("id,name").order("name")
      ]);
      if (!active) return;
      const issue = businessResult.error || postResult.error || businessCategoryResult.error || postCategoryResult.error;
      if (issue) setError("Arama sonuçları yüklenemedi. Lütfen biraz sonra tekrar deneyin.");
      setBusinesses((businessResult.data ?? []) as Business[]);
      setPosts((postResult.data ?? []) as Post[]);
      setBusinessCategories((businessCategoryResult.data ?? []) as Category[]);
      setPostCategories((postCategoryResult.data ?? []) as Category[]);
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, []);

  const businessNames = useMemo(() => new Map(businessCategories.map((item) => [item.id, item.name])), [businessCategories]);
  const postNames = useMemo(() => new Map(postCategories.map((item) => [item.id, item.name])), [postCategories]);
  const term = norm(query);
  const searchTerms = term.split(/\s+/).filter(Boolean);

  // Hizmet aramalarını işletmenin kategorisi ve açıkça tanımlanmış hizmetlerinden eşleştir.
  // Açıklama metni tek başına işletmeyi bir hizmet kategorisine sokmaz.
  const serviceIntents = [
    { words: ["lastik", "lastikçi", "lastikci", "rot balans", "rotbalans"], matches: ["lastik", "rot balans", "rotbalans"] },
    { words: ["dorse tamir", "dorse bakım", "dorse onarım", "dorse"], matches: ["dorse"] },
    { words: ["elektrik", "oto elektrik", "araç elektrik"], matches: ["elektrik"] },
    { words: ["tamir", "tamirci", "bakım", "onarım", "servis", "mekanik"], matches: ["tamir", "onarım", "bakım", "mekanik", "servis"] },
    { words: ["tır park", "tır parkı", "park"], matches: ["park"] },
    { words: ["duş", "tuvalet", "yemek", "lokanta", "restoran", "dinlenme tesisi"], matches: ["duş", "tuvalet", "yemek", "lokanta", "restoran", "dinlenme"] }
  ];
  const requestedIntent = serviceIntents.find((intent) =>
    intent.words.some((word) => term.includes(word))
  );

  const businessResults = businesses.filter((item) => {
    const category = norm(businessNames.get(item.category_id) ?? "");
    const services = norm((item.service_types ?? []).join(" "));
    const name = norm(item.name);
    const location = norm([item.city, item.district ?? "", item.address ?? ""].join(" "));
    const serviceText = [category, services, name].join(" ");

    if (requestedIntent) {
      const serviceMatches = requestedIntent.matches.some((word) => serviceText.includes(word));
      if (!serviceMatches) return false;

      // Şehir/ilçe gibi ek arama kelimeleri de eşleşmeli; hizmet kelimesi açıklamadan eşleşemez.
      const locationWords = searchTerms.filter((word) =>
        !requestedIntent.words.some((serviceWord) => serviceWord.includes(word) || word.includes(serviceWord))
      );
      return locationWords.every((word) => location.includes(word));
    }

    const searchable = norm([name, category, services, location].join(" "));
    return searchTerms.length > 0 && searchTerms.every((word) => searchable.includes(word));
  });

  const postResults = posts.filter((item) => {
    const searchable = norm([
      item.title, item.body, item.city ?? "", item.route_label ?? "",
      item.category_id ? postNames.get(item.category_id) ?? "" : ""
    ].join(" "));
    return searchTerms.length > 0 && searchTerms.every((word) => searchable.includes(word));
  });

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#17211f]">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-5 py-10 sm:py-14 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#174f40]">Yoldaş genel arama</p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">Aradığın bilgiye ulaş.</h1>
        <form onSubmit={(event) => { event.preventDefault(); window.history.replaceState(null, "", "/arama?q=" + encodeURIComponent(query)); }} role="search" className="mt-6 flex gap-2 rounded-2xl border border-black/10 bg-white p-3 shadow-sm">
          <span className="pl-2 text-2xl text-[#174f40]" aria-hidden="true">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none" placeholder="İşletme, hizmet, şehir, yol bilgisi veya paylaşım ara..." aria-label="Arama kelimesi" />
          <button type="submit" className="rounded-xl bg-[#174f40] px-5 py-3 text-sm font-bold text-white">Ara</button>
        </form>
        <p className="mt-3 text-sm text-black/55">İşletme aramalarında hizmet türü ve kategori esas alınır; şehir ve diğer kelimeler de birlikte değerlendirilir.</p>
        {loading ? <p className="mt-8 text-sm text-black/50">Sonuçlar aranıyor...</p> : error ? <p role="alert" className="mt-8 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p> : !term ? (
          <div className="mt-8 rounded-2xl bg-white p-6 text-sm text-black/60">Aramak istediğin kelimeyi yukarıya yaz. Örneğin “Samsun lastikçi” veya “tır parkı”.</div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <section>
              <div className="flex items-center justify-between"><h2 className="text-xl font-black">İşletmeler</h2><span className="text-xs font-bold text-black/45">{businessResults.length} sonuç</span></div>
              {businessResults.length ? <div className="mt-4 space-y-3">{businessResults.map((item) => (
                <article key={item.id} className="rounded-2xl border border-black/5 bg-white p-5">
                  <p className="text-[10px] font-black uppercase tracking-wider text-[#174f40]">{businessNames.get(item.category_id) ?? "İşletme"}</p>
                  <h3 className="mt-2 text-lg font-extrabold">{item.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#174f40]">{[item.district, item.city].filter(Boolean).join(", ")}</p>
                  {item.description && <p className="mt-2 text-sm leading-6 text-black/60">{item.description}</p>}
                  <Link href={"/isletme-rehberi/" + item.id} className="mt-3 inline-flex text-sm font-bold text-[#174f40]">İşletme detayını gör →</Link>
                </article>
              ))}</div> : <p className="mt-4 rounded-2xl bg-white p-5 text-sm text-black/50">Bu kelimeyle eşleşen doğrulanmış işletme bulunamadı.</p>}
            </section>
            <section>
              <div className="flex items-center justify-between"><h2 className="text-xl font-black">Topluluk paylaşımları</h2><span className="text-xs font-bold text-black/45">{postResults.length} sonuç</span></div>
              {postResults.length ? <div className="mt-4 space-y-3">{postResults.map((item) => (
                <article key={item.id} className="rounded-2xl border border-black/5 bg-white p-5">
                  <p className="text-[10px] font-black uppercase tracking-wider text-[#174f40]">{item.category_id ? postNames.get(item.category_id) ?? "Topluluk" : "Topluluk"}</p>
                  <h3 className="mt-2 text-lg font-extrabold">{item.title}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-black/60">{item.body.length > 260 ? item.body.slice(0, 260) + "…" : item.body}</p>
                  {(item.city || item.route_label) && <p className="mt-2 text-xs font-semibold text-[#174f40]">{[item.city, item.route_label].filter(Boolean).join(" · ")}</p>}
                  <Link href="/topluluk" className="mt-3 inline-flex text-sm font-bold text-[#174f40]">Topluluğa git →</Link>
                </article>
              ))}</div> : <p className="mt-4 rounded-2xl bg-white p-5 text-sm text-black/50">Bu kelimeyle eşleşen yayımlanmış topluluk paylaşımı bulunamadı.</p>}
            </section>
          </div>
        )}
      </section>
    </main>
  );
}
