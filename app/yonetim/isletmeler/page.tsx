"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import SiteHeader from "@/components/site-header";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Category = { id: string; name: string };
type Business = {
  id: string;
  name: string;
  category_id: string;
  city: string;
  district: string | null;
  address: string | null;
  phone: string | null;
  verification_status: "pending" | "verified" | "rejected";
  created_at: string;
};

const inputClass = "mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-[#174f40]";

export default function BusinessAdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [isStaff, setIsStaff] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [description, setDescription] = useState("");

  const loadData = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    setLoading(true);
    const [{ data: categoryRows, error: categoryError }, { data: businessRows, error: businessError }] = await Promise.all([
      supabase.from("business_categories").select("id,name").order("name"),
      supabase.from("businesses").select("id,name,category_id,city,district,address,phone,verification_status,created_at").order("created_at", { ascending: false })
    ]);
    if (categoryError || businessError) {
      setError([categoryError?.message, businessError?.message].filter(Boolean).join(" · "));
    } else {
      const nextCategories = (categoryRows ?? []) as Category[];
      setCategories(nextCategories);
      setCategoryId((current) => current || nextCategories[0]?.id || "");
      setBusinesses((businessRows ?? []) as Business[]);
      setError("");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    supabase.auth.getUser().then(async ({ data, error: authError }) => {
      if (!active) return;
      if (authError || !data.user) {
        router.replace("/auth?mode=login");
        return;
      }
      setUser(data.user);
      const { data: profile, error: profileError } = await supabase
        .from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      if (!active) return;
      if (profileError) setError("Hesap yetkisi okunamadı: " + profileError.message);
      setIsStaff(profile?.role === "admin" || profile?.role === "moderator");
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (!session?.user) router.replace("/auth?mode=login");
      else setUser(session.user);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    if (isStaff) void loadData();
    else setLoading(false);
  }, [isStaff, loadData]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !isStaff) return;
    setSaving(true);
    setNotice("");
    setError("");
    const { error: insertError } = await getSupabaseBrowserClient().from("businesses").insert({
      name: name.trim(),
      category_id: categoryId,
      city: city.trim(),
      district: district.trim() || null,
      address: address.trim() || null,
      phone: phone.trim() || null,
      latitude: latitude.trim() ? Number(latitude) : null,
      longitude: longitude.trim() ? Number(longitude) : null,
      description: description.trim() || null,
      verification_status: "pending"
    });
    if (insertError) setError("İşletme kaydedilemedi: " + insertError.message);
    else {
      setName(""); setCity(""); setDistrict(""); setAddress(""); setPhone(""); setLatitude(""); setLongitude(""); setDescription("");
      setNotice("İşletme kaydedildi. Kontrol edilip onaylanana kadar rehberde görünmeyecek.");
      await loadData();
    }
    setSaving(false);
  }

  async function changeStatus(business: Business, status: Business["verification_status"]) {
    setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient()
      .from("businesses").update({ verification_status: status }).eq("id", business.id);
    if (updateError) setError("İşletme durumu değiştirilemedi: " + updateError.message);
    else {
      setNotice(status === "verified" ? "İşletme rehberde yayınlandı." : status === "rejected" ? "İşletme reddedildi." : "İşletme beklemeye alındı.");
      await loadData();
    }
  }

  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));

  if (checking) return <main className="min-h-screen bg-[#f5f4ef]"><p className="mx-auto max-w-3xl px-5 py-24 text-center text-sm">Hesap yetkisi kontrol ediliyor...</p></main>;

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#17211f]">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#174f40]">Yoldaş yönetim</p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">İşletme yönetimi</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-black/60">Rehbere yeni işletme ekle, bilgilerini kontrol et ve yayınlanmasını onayla.</p>

        {!isStaff ? (
          <div className="mt-8 rounded-3xl border border-[#e7d7a7] bg-[#fff9e9] p-6 sm:p-8">
            <h2 className="text-lg font-extrabold">Bu hesap henüz yönetici yetkisine sahip değil.</h2>
            <p className="mt-2 text-sm leading-7 text-black/65">Güvenlik nedeniyle işletme ekleme ekranı yalnızca yönetici veya moderatör hesaplarına açıktır. Önce Supabase SQL Editor üzerinden kendi hesabına yönetici yetkisi verilmesi gerekiyor.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <section className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-extrabold">Yeni işletme ekle</h2>
              <p className="mt-2 text-sm leading-6 text-black/55">Kaydedilen işletme önce kontrol bekler; onaylayınca herkese açık rehberde görünür.</p>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <label className="block text-sm font-bold">İşletme adı
                  <input required maxLength={160} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="Örn. Samsun Tır Parkı" />
                </label>
                <label className="block text-sm font-bold">İşletme türü
                  <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
                    <option value="" disabled>Kategori seç</option>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-bold">Şehir
                    <input required maxLength={80} value={city} onChange={(e) => setCity(e.target.value)} className={inputClass} placeholder="Samsun" />
                  </label>
                  <label className="block text-sm font-bold">İlçe
                    <input maxLength={100} value={district} onChange={(e) => setDistrict(e.target.value)} className={inputClass} placeholder="İlkadım" />
                  </label>
                </div>
                <label className="block text-sm font-bold">Açık adres
                  <input maxLength={500} value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} placeholder="Cadde, mahalle, konum tarifi" />
                </label>
                <label className="block text-sm font-bold">Telefon
                  <input maxLength={40} value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} placeholder="İsteğe bağlı" />
                </label>
                <div className="rounded-2xl bg-[#f5f4ef] p-4">
                  <p className="text-sm font-bold">Harita koordinatları <span className="font-normal text-black/45">(isteğe bağlı)</span></p>
                  <p className="mt-1 text-xs leading-5 text-black/55">Enlem ve boylam girilirse işletmenin haritadaki işareti tam konumunda gösterilebilir.</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="block text-xs font-bold text-black/65">Enlem
                      <input type="number" step="any" min="-90" max="90" value={latitude} onChange={(e) => setLatitude(e.target.value)} className={inputClass} placeholder="Örn. 41.12345" />
                    </label>
                    <label className="block text-xs font-bold text-black/65">Boylam
                      <input type="number" step="any" min="-180" max="180" value={longitude} onChange={(e) => setLongitude(e.target.value)} className={inputClass} placeholder="Örn. 36.12345" />
                    </label>
                  </div>
                </div>
                <label className="block text-sm font-bold">Açıklama
                  <textarea rows={4} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} placeholder="Tır park yeri, duş, yemek, çalışma saatleri gibi bilgiler..." />
                </label>
                {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                {notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
                <button disabled={saving || !categoryId} className="w-full rounded-full bg-[#174f40] px-5 py-3.5 font-extrabold text-white disabled:opacity-50" type="submit">{saving ? "Kaydediliyor..." : "İşletmeyi kaydet"}</button>
              </form>
            </section>

            <section>
              <div className="flex items-end justify-between gap-3">
                <div><p className="text-xs font-black uppercase tracking-[0.18em] text-[#174f40]">Kontrol listesi</p><h2 className="mt-2 text-2xl font-black">Eklenen işletmeler</h2></div>
                <button type="button" onClick={() => void loadData()} className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-bold text-[#174f40]">Yenile</button>
              </div>
              {loading ? <p className="mt-6 text-sm text-black/50">İşletmeler yükleniyor...</p> : businesses.length === 0 ? (
                <div className="mt-5 rounded-3xl border border-dashed border-black/15 bg-white/70 p-7 text-sm text-black/55">Henüz işletme eklenmedi.</div>
              ) : (
                <div className="mt-5 space-y-3">
                  {businesses.map((business) => (
                    <article key={business.id} className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div><h3 className="font-extrabold">{business.name}</h3><p className="mt-1 text-xs text-black/55">{categoryNames.get(business.category_id) ?? "Kategori"} · {[business.district, business.city].filter(Boolean).join(", ")}</p>{business.address && <p className="mt-2 text-xs text-black/50">{business.address}</p>}</div>
                        <span className={"rounded-full px-3 py-1 text-[10px] font-black " + (business.verification_status === "verified" ? "bg-green-100 text-green-800" : business.verification_status === "rejected" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800")}>{business.verification_status === "verified" ? "YAYINDA" : business.verification_status === "rejected" ? "REDDEDİLDİ" : "ONAY BEKLİYOR"}</span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {business.verification_status !== "verified" && <button type="button" onClick={() => void changeStatus(business, "verified")} className="rounded-full bg-[#174f40] px-4 py-2 text-xs font-bold text-white">Yayınla</button>}
                        {business.verification_status !== "rejected" && <button type="button" onClick={() => void changeStatus(business, "rejected")} className="rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-700">Reddet</button>}
                        {business.verification_status !== "pending" && <button type="button" onClick={() => void changeStatus(business, "pending")} className="rounded-full border border-black/10 px-4 py-2 text-xs font-bold text-black/60">Beklemeye al</button>}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
        <Link href="/isletme-rehberi" className="mt-9 inline-flex text-sm font-bold text-[#174f40]">← İşletme rehberine dön</Link>
      </section>
    </main>
  );
}
