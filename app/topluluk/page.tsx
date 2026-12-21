"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import SiteHeader from "@/components/site-header";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Category = { id: string; name: string; slug: string };
type Comment = { id: string; post_id: string; author_id: string; body: string; created_at: string; authorName: string };
type Post = {
  id: string;
  author_id: string;
  category_id: string | null;
  title: string;
  body: string;
  city: string | null;
  route_label: string | null;
  media_path: string | null;
  media_type: "image" | "video" | null;
  created_at: string;
  categoryName: string;
  authorName: string;
  likeCount: number;
  likedByMe: boolean;
  comments: Comment[];
};

const inputClass = "mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-sm font-normal outline-none transition focus:border-[#174f40]";
const MAX_MEDIA_SIZE = 50 * 1024 * 1024;
const ALLOWED_MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm", "video/quicktime"];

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
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentSaving, setCommentSaving] = useState<string | null>(null);
  const [interactionError, setInteractionError] = useState("");

  const loadCommunity = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    setLoadingPosts(true);
    const [
      { data: categoryData, error: categoryError },
      { data: postData, error: postError },
      { data: likeData, error: likeError },
      { data: commentData, error: commentError }
    ] = await Promise.all([
      supabase.from("post_categories").select("id,name,slug").order("name"),
      supabase.from("posts").select("id,author_id,category_id,title,body,city,route_label,media_path,media_type,created_at").eq("status", "published").order("created_at", { ascending: false }).limit(50),
      supabase.from("post_likes").select("post_id,user_id"),
      supabase.from("comments").select("id,post_id,author_id,body,created_at").eq("status", "published").order("created_at", { ascending: true })
    ]);

    if (categoryError || postError || likeError || commentError) {
      const details = [
        categoryError ? "Konu başlıkları: " + categoryError.message : "",
        postError ? "Paylaşımlar: " + postError.message : "",
        likeError ? "Beğeniler: " + likeError.message : "",
        commentError ? "Yorumlar: " + commentError.message : ""
      ].filter(Boolean).join(" | ");
      setDatabaseError(details || "Topluluk verileri okunamadı.");
      setDatabaseReady(false);
      setCategories([]);
      setPosts([]);
      setLoadingPosts(false);
      return;
    }

    const categoryRows = (categoryData ?? []) as Category[];
    const postRows = (postData ?? []) as Omit<Post, "categoryName" | "authorName" | "likeCount" | "likedByMe" | "comments">[];
    const likes = (likeData ?? []) as { post_id: string; user_id: string }[];
    const commentRows = (commentData ?? []) as Omit<Comment, "authorName">[];
    const authorIds = Array.from(new Set([...postRows.map((post) => post.author_id), ...commentRows.map((comment) => comment.author_id)]));
    const profileResult = authorIds.length
      ? await supabase.from("public_profiles").select("id,display_name").in("id", authorIds)
      : { data: [], error: null };

    if (profileResult.error) {
      setDatabaseError("Üye bilgileri: " + profileResult.error.message);
      setDatabaseReady(false);
      setLoadingPosts(false);
      return;
    }

    const profileMap = new Map(((profileResult.data ?? []) as { id: string; display_name: string }[]).map((profile) => [profile.id, profile.display_name]));
    const categoryMap = new Map(categoryRows.map((category) => [category.id, category.name]));
    const commentsByPost = new Map<string, Comment[]>();
    commentRows.forEach((comment) => {
      const list = commentsByPost.get(comment.post_id) ?? [];
      list.push({ ...comment, authorName: profileMap.get(comment.author_id) ?? "Yol arkadaşımız" });
      commentsByPost.set(comment.post_id, list);
    });

    setCategories(categoryRows);
    setPosts(postRows.map((post) => ({
      ...post,
      categoryName: post.category_id ? categoryMap.get(post.category_id) ?? "Diğer" : "Genel",
      authorName: profileMap.get(post.author_id) ?? "Yol arkadaşımız",
      likeCount: likes.filter((like) => like.post_id === post.id).length,
      likedByMe: likes.some((like) => like.post_id === post.id && like.user_id === user?.id),
      comments: commentsByPost.get(post.id) ?? []
    })));
    setCategoryId((current) => current || categoryRows[0]?.id || "");
    setDatabaseError("");
    setDatabaseReady(true);
    setLoadingPosts(false);
  }, [user]);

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

  function handleMediaChange(file: File | null) {
    setError("");
    if (!file) {
      setMediaFile(null);
      return;
    }
    if (!ALLOWED_MEDIA_TYPES.includes(file.type)) {
      setMediaFile(null);
      setError("Bu dosya türü desteklenmiyor. JPG, PNG, WEBP, GIF, MP4, WEBM veya MOV seçebilirsin.");
      return;
    }
    if (file.size > MAX_MEDIA_SIZE) {
      setMediaFile(null);
      setError("Dosya 50 MB sınırını aşıyor. Daha küçük bir fotoğraf veya video seç.");
      return;
    }
    setMediaFile(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setSaving(true);
    setNotice("");
    setError("");
    const supabase = getSupabaseBrowserClient();
    let uploadedPath: string | null = null;

    try {
      if (mediaFile) {
        const extension = mediaFile.name.split(".").pop()?.toLowerCase() || (mediaFile.type.startsWith("image/") ? "jpg" : "mp4");
        uploadedPath = user.id + "/" + crypto.randomUUID() + "." + extension;
        const { error: uploadError } = await supabase.storage.from("community-media").upload(uploadedPath, mediaFile, {
          contentType: mediaFile.type,
          upsert: false
        });
        if (uploadError) throw uploadError;
      }

      const { error: insertError } = await supabase.from("posts").insert({
        author_id: user.id,
        category_id: categoryId || null,
        title: title.trim(),
        body: body.trim(),
        city: city.trim() || null,
        route_label: routeLabel.trim() || null,
        media_path: uploadedPath,
        media_type: mediaFile ? (mediaFile.type.startsWith("image/") ? "image" : "video") : null,
        status: "published"
      });
      if (insertError) {
        if (uploadedPath) await supabase.storage.from("community-media").remove([uploadedPath]);
        throw insertError;
      }

      setTitle("");
      setBody("");
      setCity("");
      setRouteLabel("");
      setMediaFile(null);
      setNotice("Paylaşımın topluluğa eklendi. Teşekkürler!");
      await loadCommunity();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Paylaşım kaydedilemedi. Lütfen tekrar dene.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLike(post: Post) {
    if (!user) return;
    setInteractionError("");
    const supabase = getSupabaseBrowserClient();
    const result = post.likedByMe
      ? await supabase.from("post_likes").delete().eq("post_id", post.id).eq("user_id", user.id)
      : await supabase.from("post_likes").insert({ post_id: post.id, user_id: user.id });
    if (result.error) {
      setInteractionError("Beğeni kaydedilemedi: " + result.error.message);
      return;
    }
    await loadCommunity();
  }

  async function handleComment(event: FormEvent<HTMLFormElement>, postId: string) {
    event.preventDefault();
    if (!user) return;
    const commentBody = (commentDrafts[postId] ?? "").trim();
    if (!commentBody) return;
    setCommentSaving(postId);
    setInteractionError("");
    const { error: commentError } = await getSupabaseBrowserClient().from("comments").insert({
      post_id: postId,
      author_id: user.id,
      body: commentBody,
      status: "published"
    });
    if (commentError) {
      setInteractionError("Yorum eklenemedi: " + commentError.message);
    } else {
      setCommentDrafts((current) => ({ ...current, [postId]: "" }));
      await loadCommunity();
    }
    setCommentSaving(null);
  }

  if (checking || !user) {
    return <main className="min-h-screen bg-[#f5f4ef]"><div className="mx-auto max-w-3xl px-5 py-24 text-center text-sm font-semibold text-[#174f40]">Hesabın kontrol ediliyor...</div></main>;
  }

  const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Yol arkadaşımız";
  const supabase = getSupabaseBrowserClient();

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
              <p className="mt-2 text-sm leading-6 text-black/55">Kısa ve anlaşılır yaz. İstersen paylaşımına bir fotoğraf veya video da ekleyebilirsin.</p>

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

                <div className="rounded-2xl border border-dashed border-[#174f40]/30 bg-[#f7f8f2] p-4">
                  <label className="block text-sm font-bold text-[#174f40]">Fotoğraf veya video ekle (isteğe bağlı)
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                      onChange={(event) => handleMediaChange(event.target.files?.[0] ?? null)}
                      className="mt-3 block w-full text-sm text-black/65 file:mr-3 file:rounded-full file:border-0 file:bg-[#174f40] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-[#102f26]"
                    />
                  </label>
                  <p className="mt-2 text-xs leading-5 text-black/50">JPG, PNG, WEBP, GIF, MP4, WEBM veya MOV. En fazla 50 MB. Her paylaşımda şimdilik tek dosya eklenebilir.</p>
                  {mediaFile && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white p-3 text-xs">
                      <span className="min-w-0 truncate font-semibold">{mediaFile.name} · {(mediaFile.size / (1024 * 1024)).toFixed(1)} MB</span>
                      <button type="button" onClick={() => setMediaFile(null)} className="shrink-0 font-bold text-red-600">Kaldır</button>
                    </div>
                  )}
                </div>

                {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm leading-6 text-red-700">{error}</p>}
                {notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm leading-6 text-green-800">{notice}</p>}
                <button disabled={saving || !categoryId} type="submit" className="w-full rounded-full bg-[#174f40] px-5 py-3.5 font-extrabold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60">
                  {saving ? (mediaFile ? "Dosya yükleniyor ve paylaşılıyor..." : "Paylaşılıyor...") : "Toplulukta paylaş"}
                </button>
              </form>
            </section>

            <section>
              <div className="flex items-end justify-between gap-3">
                <div><p className="text-xs font-black uppercase tracking-[0.18em] text-[#174f40]">Topluluk akışı</p><h2 className="mt-2 text-2xl font-black">Son paylaşımlar</h2></div>
                <button onClick={() => void loadCommunity()} className="rounded-full border border-black/10 px-4 py-2 text-xs font-bold text-[#174f40] hover:bg-white">Yenile</button>
              </div>

              {interactionError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{interactionError}</p>}
              {loadingPosts ? <p className="mt-6 text-sm text-black/50">Paylaşımlar yükleniyor...</p> : posts.length === 0 ? (
                <div className="mt-5 rounded-3xl border border-dashed border-black/15 bg-white/60 p-7">
                  <h3 className="font-extrabold">Henüz paylaşım yok.</h3>
                  <p className="mt-2 text-sm leading-6 text-black/55">İlk yol bilgisini sen paylaşabilirsin. Böylece Yoldaş topluluğunun ilk katkılarından biri seninki olur.</p>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {posts.map((post) => {
                    const mediaUrl = post.media_path
                      ? supabase.storage.from("community-media").getPublicUrl(post.media_path).data.publicUrl
                      : null;
                    return (
                      <article key={post.id} className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-[#eaf5c9] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#174f40]">{post.categoryName}</span>
                          <time className="text-xs text-black/40">{new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(post.created_at))}</time>
                        </div>
                        <h3 className="mt-4 text-lg font-extrabold">{post.title}</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-black/65">{post.body}</p>
                        {mediaUrl && post.media_type === "image" && <img src={mediaUrl} alt={post.title} loading="lazy" className="mt-4 max-h-[480px] w-full rounded-2xl bg-black/5 object-contain" />}
                        {mediaUrl && post.media_type === "video" && <video src={mediaUrl} controls preload="metadata" className="mt-4 max-h-[480px] w-full rounded-2xl bg-black" />}
                        {(post.city || post.route_label) && <p className="mt-4 text-xs font-semibold text-[#174f40]">{[post.city, post.route_label].filter(Boolean).join(" · ")}</p>}
                        <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-3 text-xs font-semibold text-black/45">
                          <span>{post.authorName}</span>
                          <button type="button" onClick={() => void handleLike(post)} className={`rounded-full px-3 py-2 text-sm font-bold transition ${post.likedByMe ? "bg-[#eaf5c9] text-[#174f40]" : "bg-[#f5f4ef] text-black/65 hover:bg-[#eaf5c9]"}`} aria-pressed={post.likedByMe}>
                            {post.likedByMe ? "♥ Beğendin" : "♡ Beğen"} · {post.likeCount}
                          </button>
                        </div>
                        <div className="mt-4 border-t border-black/5 pt-4">
                          <h4 className="text-sm font-extrabold">Yorumlar ({post.comments.length})</h4>
                          {post.comments.length > 0 && <div className="mt-3 space-y-3">
                            {post.comments.map((comment) => <div key={comment.id} className="rounded-xl bg-[#f7f7f3] p-3">
                              <p className="text-xs font-bold text-[#174f40]">{comment.authorName}</p>
                              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-black/70">{comment.body}</p>
                            </div>)}
                          </div>}
                          <form onSubmit={(event) => void handleComment(event, post.id)} className="mt-3 flex flex-col gap-2">
                            <textarea value={commentDrafts[post.id] ?? ""} onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))} rows={2} maxLength={2000} required placeholder="Bu paylaşıma yorum yaz..." className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:border-[#174f40]" />
                            <button disabled={commentSaving === post.id || !(commentDrafts[post.id] ?? "").trim()} type="submit" className="self-end rounded-full bg-[#174f40] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
                              {commentSaving === post.id ? "Gönderiliyor..." : "Yorum yap"}
                            </button>
                          </form>
                        </div>
                      </article>
                    );
                  })}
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
