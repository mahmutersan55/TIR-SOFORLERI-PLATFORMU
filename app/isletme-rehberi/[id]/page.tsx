"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import SiteHeader from "@/components/site-header";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { parseBusinessPhones } from "@/lib/business-phones";

type Business = {
  id: string; name: string; description: string | null; city: string;
  district: string | null; address: string | null; latitude: number | null;
  longitude: number | null; phone: string | null; website: string | null;
  category_id: string; verification_status: string;
  truck_access: boolean; truck_parking: boolean; shower_available: boolean; toilet_available: boolean; food_available: boolean; open_24_hours: boolean; service_types: string[]; working_hours: string | null;
};
type Review = {
  id: string; author_id: string; rating: number; body: string | null;
  created_at: string; profiles: { display_name: string } | null;
};

const fieldClass = "w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-[#174f40]";

export default function BusinessDetailPage() {
  const params = useParams<{ id: string }>();
  const businessId = params.id;
  const [business, setBusiness] = useState<Business | null>(null);
  const [categoryName, setCategoryName] = useState("İşletme");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [rating, setRating] = useState("5");
  const [reviewBody, setReviewBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError("");
    const supabase = getSupabaseBrowserClient();
    const [{ data: businessRow, error: businessError }, { data: reviewRows, error: reviewError }, { data: authData }] = await Promise.all([
      supabase.from("businesses").select("id,name,description,city,district,address,latitude,longitude,phone,website,category_id,verification_status,truck_access,truck_parking,shower_available,toilet_available,food_available,open_24_hours,service_types,working_hours").eq("id", businessId).eq("verification_status", "verified").maybeSingle(),
      supabase.from("business_reviews").select("id,author_id,rating,body,created_at,profiles(display_name)").eq("business_id", businessId).order("created_at", { ascending: false }),
      supabase.auth.getUser()
    ]);
    if (businessError || reviewError) {
      setError("İşletme bilgileri yüklenemedi. " + (businessError || reviewError)?.message);
      setLoading(false);
      return;
    }
    if (!businessRow) {
      setBusiness(null);
      setLoading(false);
      return;
    }
    setBusiness(businessRow as Business);
    setReviews((reviewRows ?? []) as unknown as Review[]);
    setUserId(authData.user?.id ?? null);
    const { data: categoryRow } = await supabase.from("business_categories").select("name").eq("id", businessRow.category_id).maybeSingle();
    setCategoryName(categoryRow?.name ?? "İşletme");
    setLoading(false);
  }, [businessId]);

  useEffect(() => { void loadDetails(); }, [loadDetails]);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");
    if (!userId) {
      setError("Değerlendirme yazmak için önce hesabına giriş yapmalısın.");
      return;
    }
    setSaving(true);
    const supabase = getSupabaseBrowserClient();
    const { error: insertError } = await supabase.from("business_reviews").insert({
      business_id: businessId,
      author_id: userId,
      rating: Number(rating),
      body: reviewBody.trim() || null
    });
    if (insertError) {
      setError(insertError.code === "23505" ? "Bu işletmeyi zaten değerlendirmişsin. Her üye bir işletmeye bir değerlendirme yazabilir." : "Değerlendirme kaydedilemedi. " + insertError.message);
    } else {
      setReviewBody("");
      setNotice("Değerlendirmen kaydedildi. Teşekkürler!");
      await loadDetails();
    }
    setSaving(false);
  }

  const average = reviews.length ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length : null;
  const phoneContacts = parseBusinessPhones(business?.phone);
  const mapUrl = business
    ? business.latitude !== null && business.longitude !== null
      ? "https://www.openstreetmap.org/?mlat=" + business.latitude + "&mlon=" + business.longitude + "#map=16/" + business.latitude + "/" + business.longitude
      : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([business.name, business.address, business.district, business.city, "Türkiye"].filter(Boolean).join(", "))
    : "#";

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#17211f]">
      <SiteHeader />
      <section className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <Link href="/isletme-rehberi" className="text-sm font-bold text-[#174f40]">← İşletme rehberine dön</Link>
        {loading ? <p className="mt-8 text-sm text-black/55">İşletme bilgileri yükleniyor...</p> : !business ? (
          <div className="mt-8 rounded-3xl border border-black/5 bg-white p-8">
            <h1 className="text-2xl font-black">İşletme bulunamadı</h1>
            <p className="mt-2 text-sm text-black/60">Bu işletme yayından kaldırılmış veya bağlantı hatalı olabilir.</p>
          </div>
        ) : (
          <>
            <div className="mt-7 rounded-3xl border border-black/5 bg-white p-7 shadow-sm sm:p-10">
              <span className="inline-flex rounded-full bg-[#eaf5c9] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#174f40]">{categoryName}</span>
              <h1 className="mt-4 text-3xl font-black sm:text-4xl">{business.name}</h1>
              <p className="mt-2 text-base font-semibold text-[#174f40]">{[business.district, business.city].filter(Boolean).join(", ")}</p>
              {business.description && <p className="mt-5 max-w-3xl text-sm leading-7 text-black/65">{business.description}</p>}
              <div className="mt-7 grid gap-4 border-t border-black/5 pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-black/45">Açık adres</p>
                  <p className="mt-2 text-sm leading-6">{business.address || "Adres bilgisi eklenmemiş."}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-black/45">Telefon</p>
                  {phoneContacts.length ? <div className="mt-2 space-y-2">{phoneContacts.map((contact) => <a key={contact.href + contact.label} href={contact.href} className="block text-sm font-bold text-[#174f40]">{contact.label ? contact.label + " · " : ""}{contact.number}</a>)}</div> : <p className="mt-2 text-sm text-black/55">Telefon bilgisi eklenmemiş.</p>}
                </div>
                {business.website && <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-black/45">İnternet sitesi</p>
                  <a href={business.website} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all text-sm font-bold text-[#174f40]">{business.website}</a>
                </div>}
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                {phoneContacts.map((contact) => <a key={contact.href + contact.label} href={contact.href} className="rounded-full bg-[#174f40] px-6 py-3 text-sm font-bold text-white">{contact.label ? contact.label + " ara" : "İşletmeyi ara"}</a>)}
                <a href={mapUrl} target="_blank" rel="noreferrer" className="rounded-full border border-black/10 px-6 py-3 text-sm font-bold text-[#174f40]">Haritada gör / yol tarifi</a>
              </div>
              <div className="mt-7 grid gap-5 border-t border-black/5 pt-6 sm:grid-cols-2">
                <div>
                  <h2 className="text-lg font-extrabold">Sunulan hizmetler</h2>
                  {business.service_types?.length ? <div className="mt-3 flex flex-wrap gap-2">{business.service_types.map((service) => <span key={service} className="rounded-full bg-[#eaf5c9] px-3 py-2 text-xs font-bold text-[#174f40]">{service}</span>)}</div> : <p className="mt-2 text-sm text-black/50">Hizmet bilgisi henüz eklenmemiş.</p>}
                </div>
                <div>
                  <h2 className="text-lg font-extrabold">Çalışma saatleri</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-black/65">{business.working_hours || (business.open_24_hours ? "7 gün 24 saat açık" : "Çalışma saatleri henüz eklenmemiş.")}</p>
                </div>
              </div>
              <div className="mt-7 border-t border-black/5 pt-6">
                <h2 className="text-lg font-extrabold">Şoförlere sunulan imkânlar</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    [business.truck_access, "🚛 Tırla giriş"],
                    [business.truck_parking, "🅿️ Tır park yeri"],
                    [business.shower_available, "🚿 Duş"],
                    [business.toilet_available, "🚻 Tuvalet"],
                    [business.food_available, "🍽️ Yemek"],
                    [business.open_24_hours, "🕒 7/24 açık"]
                  ].filter(([available]) => available).map(([, label]) => (
                    <span key={String(label)} className="rounded-full bg-[#eaf5c9] px-4 py-2 text-xs font-bold text-[#174f40]">{String(label)}</span>
                  ))}
                  {!business.truck_access && !business.truck_parking && !business.shower_available && !business.toilet_available && !business.food_available && !business.open_24_hours && (
                    <p className="text-sm text-black/50">Bu işletmenin şoför imkânları henüz doğrulanıp eklenmemiş.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <section className="rounded-3xl border border-black/5 bg-white p-7 shadow-sm">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-[#174f40]">Şoför değerlendirmeleri</p>
                <h2 className="mt-2 text-2xl font-black">{average === null ? "Henüz puan yok" : "★ " + average.toFixed(1) + " / 5"}</h2>
                <p className="mt-1 text-sm text-black/50">{reviews.length} değerlendirme</p>
                <form onSubmit={submitReview} className="mt-6 border-t border-black/5 pt-6">
                  <h3 className="font-extrabold">Deneyimini paylaş</h3>
                  <label className="mt-4 block text-xs font-bold text-black/65">Puanın
                    <select value={rating} onChange={(event) => setRating(event.target.value)} className={fieldClass + " mt-2"}>
                      <option value="5">5 - Çok iyi</option><option value="4">4 - İyi</option><option value="3">3 - Orta</option><option value="2">2 - Zayıf</option><option value="1">1 - Kötü</option>
                    </select>
                  </label>
                  <label className="mt-4 block text-xs font-bold text-black/65">Yorumun (isteğe bağlı)
                    <textarea value={reviewBody} onChange={(event) => setReviewBody(event.target.value)} maxLength={2000} rows={4} className={fieldClass + " mt-2"} placeholder="Hizmet, ilgi, fiyat veya tırla giriş imkânı hakkında deneyimini yaz..." />
                  </label>
                  {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
                  {notice && <p className="mt-3 rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
                  {userId ? (
                    <button disabled={saving} className="mt-4 rounded-full bg-[#174f40] px-6 py-3 text-sm font-bold text-white disabled:opacity-50">{saving ? "Kaydediliyor..." : "Değerlendirmeyi gönder"}</button>
                  ) : (
                    <Link href="/auth" className="mt-4 inline-flex rounded-full bg-[#174f40] px-6 py-3 text-sm font-bold text-white">Giriş yap</Link>
                  )}
                  {!userId && <p className="mt-2 text-xs text-black/45">Yorum göndermek için hesabına giriş yapmalısın.</p>}
                </form>
              </section>

              <section className="rounded-3xl border border-black/5 bg-white p-7 shadow-sm">
                <h2 className="text-xl font-black">Yol arkadaşlarının yorumları</h2>
                {reviews.length === 0 ? <p className="mt-4 rounded-2xl bg-[#f7f7f3] p-5 text-sm text-black/55">İlk deneyimini paylaşan sen olabilirsin.</p> : (
                  <div className="mt-4 space-y-3">
                    {reviews.map((review) => <article key={review.id} className="rounded-2xl bg-[#f7f7f3] p-5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-bold">{review.profiles?.display_name || "Yol arkadaşı"}</p>
                        <p className="whitespace-nowrap text-sm font-bold text-[#174f40]">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
                      </div>
                      {review.body && <p className="mt-3 text-sm leading-6 text-black/70">{review.body}</p>}
                      <p className="mt-3 text-xs text-black/40">{new Date(review.created_at).toLocaleDateString("tr-TR")}</p>
                    </article>)}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
