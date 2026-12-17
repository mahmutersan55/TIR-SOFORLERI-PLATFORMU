"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import SiteHeader from "@/components/site-header";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Category = { id: string; name: string; slug: string };
type Post = {
  id: string;
  author_id: string;
  category_id: string | null;
  title: string;
  body: string;
  city: string | null;
  route_label: string | null;
  created_at: string;
  categoryName: string;
  authorName: string;
};

const inputClass = "mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-sm font-normal outline-none transition focus:border-[#174f40]";

export default function CommunityPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [databaseReady, setDatabaseReady] = useState(true);
  const [databaseError, setDatabaseError] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [city, setCity] = useState("");
  const [routeLabel, setRouteLabel] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadCommunity = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    setLoadingPosts(true);
    setError("");
    const [{ data: categoryData, error: categoryError }, { data: postData, error: postError }] = await Promise.all([
      supabase.from("post_categories").select("id,name,slug").order("name"),
      supabase.from("posts").select("id,author_id,category_id,title,body,city,route_label,created_at").eq("status", "published").order("created_at", { ascending: false }).limit(50)
    ]);

    if (categoryError || postError) {
      const details = [
        categoryError ? "Konu başlıkları: " + categoryError.message : "",
        postError ? "Paylaşımlar: " + postError.message : ""
      ].filter(Boolean).join(" | ");
      setDatabaseError(details || "Veritabanı tabloları okunamadı.");
      setDatabaseReady(false);
      setCategories([]);
      setPosts([]);
      setLoadingPosts(false);
      return;
    }

    setDatabaseError("");

    const categoryRows = (categoryData ?? []) as Category[];
    const postRows = (postData ?? []) as Omit<Post, "categoryName" | "authorName">[];
    const authorIds = Array.from(new Set(postRows.map((post) => post.author_id)));
    const [profileResult] = authorIds.length
      ? await Promise.all([supabase.from("profiles").select("id,display_name").in("id", authorIds)])
      : [{ data: [], error: null } as { data: { id: string; display_name: string }[]; error: null }];

    const profileMap = new Map(((profileResult.data ?? []) as { id: string; display_name: string }[]).map((profile) => [profile.id, profile.display_name]));
    const categoryMap = new Map(categoryRows.map((category) => [category.id, category.name]));

    setCategories(categoryRows);
    setPosts(postRows.map((post) => ({
      ...post,
      categoryName: post.category_id ? categoryMap.get(post.category_id) ?? "Diğer" : "Genel",
      authorName: profileMap.get(post.author_id) ?? "Yol arkadaşımız"
    })));
    setCategoryId((current) => current || categoryRows[0]?.id || "");
    setDatabaseReady(true);
    setLoadingPosts(false);
  }, []);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();

    supabase.auth.getUser().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError || !data.user) {
        router.replace("/auth?mode=login");
        return;
      }
      setUser(data.user);
      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (!session?.user) router.replace("/auth?mode=login");
      else {
        setUser(session.user);
        setChecking(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    if (user) void loadCommunity();
  }, [user, loadCommunity]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setSaving(true);
    setNotice("");
    setError("");

    try {
      const { error: insertError } = await getSupabaseBrowserClient().from("posts").insert({
        author_id: user.id,
        category_id: categoryId || null,
        title: title.trim(),
        body: body.trim(),
        city: city.trim() || null,
        route_label: routeLabel.trim() || null,
        status: "published"
      });
      if (insertError) throw insertError;

      setTitle("");
      setBody("");
      setCity("");
      setRouteLabel("");
      setNotice("Paylaşımın topluluğa eklendi. Teşekkürler!");
      await loadCommunity();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Paylaşım kaydedilemedi. Lütfen tekrar dene.");
    } finally {
      setSaving(false);
    }
  }

  if (checking || !user) {
    return <main className="min-h-screen bg-[#f5f4ef]"><div className="mx-auto max-w-3xl px-5 py-24 text-center text-sm font-semibold text-[#174f40]">Hesabın kontrol ediliyor...</div></main>;
  }

  const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Yol arkadaşımız";

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#17211f]">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#174f40]">Şoförden şoföre</p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">Yol arkadaşların burada, {displayName}.</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-black/60">Yol bilgilerini, sorularını ve tavsiyelerini paylaş. Başka bir şoförün işini kolaylaştıracak bilgi burada kaybolmasın.</p>

        {!databaseReady ? (
          <div className="mt-8 rounded-3xl border border-[#e7d7a7] bg-[#fff9e9] p-6 sm:p-8">
            <h2 className="text-lg font-extrabold">Topluluk veritabanı henüz etkinleştirilmedi.</h2>
            <p className="mt-2 text-sm leading-7 text-black/65">Veritabanı bağlantısı veya tablo izinleri kontrol edilmeli. Sorunun tam nedeni aşağıda görünüyor.</p>
            <p className="mt-3 break-words rounded-xl bg-white/80 p-3 text-xs leading-6 text-[#7a3b18]">{databaseError || "Henüz ayrıntı alınamadı."}</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
            <section className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
              <span className="inline-flex rounded-full bg-[#d8f36a] px-3 py-1 text-[10px] font-black tracking-widest text-[#174f40]">YENİ PAYLAŞIM</span>
              <h2 className="mt-4 text-xl font-extrabold">Yolda ne öğrendin?</h2>
              <p className="mt-2 text-sm leading-6 text-black/55">Kısa ve anlaşılır yaz. Paylaşımın diğer üyeler tarafından görülebilir.</p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <label className="block text-sm font-bold">Paylaşım türü
                  <select required value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className={inputClass}>
                    <option value="" disabled>Konu seç</option>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </label>
                <label className="block text-sm font-bold">Başlık
                  <input required minLength={5} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} className={inputClass} placeholder="Örn. Samsun - Ordu yolunda sis var" />
                </label>
                <label className="block text-sm font-bold">Açıklama
                  <textarea required minLength={10} maxLength={5000} rows={5} value={body} onChange={(event) => setBody(event.target.value)} className={inputClass} placeholder="Yol arkadaşlarına anlatmak istediğini yaz..." />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-bold">Şehir (isteğe bağlı)
                    <input maxLength={80} value={city} onChange={(event) => setCity(event.target.value)} className={inputClass} placeholder="Örn. Samsun" />
                  </label>
                  <label className="block text-sm font-bold">Güzergâh (isteğe bağlı)
                    <input maxLength={120} value={routeLabel} onChange={(event) => setRouteLabel(event.target.value)} className={inputClass} placeholder="Örn. Samsun - Ordu" />
                  </label>
                </div>
                {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm leading-6 text-red-700">{error}</p>}
                {notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm leading-6 text-green-800">{notice}</p>}
                <button disabled={saving || !categoryId} type="submit" className="w-full rounded-full bg-[#174f40] px-5 py-3.5 font-extrabold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60">
                  {saving ? "Paylaşılıyor..." : "Toplulukta paylaş"}
                </button>
              </form>
            </section>

            <section>
              <div className="flex items-end justify-between gap-3">
                <div><p className="text-xs font-black uppercase tracking-[0.18em] text-[#174f40]">Topluluk akışı</p><h2 className="mt-2 text-2xl font-black">Son paylaşımlar</h2></div>
                <button onClick={() => void loadCommunity()} className="rounded-full border border-black/10 px-4 py-2 text-xs font-bold text-[#174f40] hover:bg-white">Yenile</button>
              </div>

              {loadingPosts ? <p className="mt-6 text-sm text-black/50">Paylaşımlar yükleniyor...</p> : posts.length === 0 ? (
                <div className="mt-5 rounded-3xl border border-dashed border-black/15 bg-white/60 p-7">
                  <h3 className="font-extrabold">Henüz paylaşım yok.</h3>
                  <p className="mt-2 text-sm leading-6 text-black/55">İlk yol bilgisini sen paylaşabilirsin. Böylece Yoldaş topluluğunun ilk katkılarından biri seninki olur.</p>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {posts.map((post) => (
                    <article key={post.id} className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-[#eaf5c9] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#174f40]">{post.categoryName}</span>
                        <time className="text-xs text-black/40">{new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(post.created_at))}</time>
                      </div>
                      <h3 className="mt-4 text-lg font-extrabold">{post.title}</h3>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-black/65">{post.body}</p>
                      {(post.city || post.route_label) && <p className="mt-4 text-xs font-semibold text-[#174f40]">{[post.city, post.route_label].filter(Boolean).join(" · ")}</p>}
                      <div className="mt-4 border-t border-black/5 pt-3 text-xs font-semibold text-black/45">{post.authorName}</div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
        <Link href="/" className="mt-9 inline-flex text-sm font-bold text-[#174f40]">← Ana sayfaya dön</Link>
      </section>
    </main>
  );
}
