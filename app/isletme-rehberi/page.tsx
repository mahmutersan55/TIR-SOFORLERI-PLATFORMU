"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import BusinessMap from "@/components/business-map";
import { parseBusinessPhones } from "@/lib/business-phones";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Category = { id: string; name: string; slug: string };
type Business = {
  id: string;
  name: string;
  category_id: string;
  description: string | null;
  city: string;
  district: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  website: string | null;
  truck_access: boolean; truck_parking: boolean; shower_available: boolean; toilet_available: boolean; food_available: boolean; open_24_hours: boolean; service_types: string[]; working_hours: string | null;
};
type Review = { business_id: string; rating: number };
type UserLocation = { latitude: number; longitude: number };

function distanceKm(from: UserLocation, to: UserLocation) {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const dLat = radians(to.latitude - from.latitude);
  const dLon = radians(to.longitude - from.longitude);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const fieldClass = "w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#174f40]";

export default function BusinessDirectoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [city, setCity] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [search, setSearch] = useState("");
  const [truckAccessOnly, setTruckAccessOnly] = useState(false);
  const [truckParkingOnly, setTruckParkingOnly] = useState(false);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [locating, setLocating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    setError("");
    const supabase = getSupabaseBrowserClient();
    const [
      { data: categoryRows, error: categoryError },
      { data: businessRows, error: businessError },
      { data: reviewRows, error: reviewError }
    ] = await Promise.all([
      supabase.from("business_categories").select("id,name,slug").order("name"),
      supabase.from("businesses").select("id,name,category_id,description,city,district,address,latitude,longitude,phone,website,truck_access,truck_parking,shower_available,toilet_available,food_available,open_24_hours,service_types,working_hours").eq("verification_status", "verified").order("name"),
      supabase.from("business_reviews").select("business_id,rating")
    ]);

    const issue = categoryError || businessError || reviewError;
    if (issue) {
      setError("İşletme rehberi şu anda yüklenemedi. " + issue.message);
      setLoading(false);
      return;
    }
    setCategories((categoryRows ?? []) as Category[]);
    setBusinesses((businessRows ?? []) as Business[]);
    setReviews((reviewRows ?? []) as Review[]);
    setLoading(false);
  }, []);

  useEffect(() => { void loadDirectory(); }, [loadDirectory]);

  const findNearbyBusinesses = () => {
    if (!navigator.geolocation) {
      setLocationMessage("Bu tarayıcı konum bilgisini desteklemiyor.");
      return;
    }
    setLocating(true);
    setLocationMessage("Konumunuz alınıyor...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        setLocationMessage("Yakın işletmeler mesafeye göre sıralandı.");
        setLocating(false);
      },
      (geoError) => {
        setLocationMessage(geoError.code === geoError.PERMISSION_DENIED ? "Konum izni verilmedi. Tarayıcı ayarlarından konum izni verebilirsiniz." : "Konum alınamadı. Lütfen tekrar deneyin.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  const visibleBusinesses = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("tr-TR");
    const filtered = businesses.filter((business) => {
      const matchesCity = !city || business.city.toLocaleLowerCase("tr-TR").includes(city.toLocaleLowerCase("tr-TR"));
      const matchesCategory = categoryId === "all" || business.category_id === categoryId;
      const categoryName = categories.find((category) => category.id === business.category_id)?.name ?? "";
      const haystack = [business.name, categoryName, business.description ?? "", business.city, business.district ?? "", business.address ?? "", ...(business.service_types ?? []), business.phone ?? ""].join(" ").toLocaleLowerCase("tr-TR");
      const matchesTruckAccess = !truckAccessOnly || business.truck_access;
      const matchesTruckParking = !truckParkingOnly || business.truck_parking;
      return matchesCity && matchesCategory && matchesTruckAccess && matchesTruckParking && (!term || haystack.includes(term));
    });
    if (!userLocation) return filtered;
    return [...filtered].sort((a, b) => {
      const distanceA = a.latitude !== null && a.longitude !== null ? distanceKm(userLocation, { latitude: a.latitude, longitude: a.longitude }) : Number.POSITIVE_INFINITY;
      const distanceB = b.latitude !== null && b.longitude !== null ? distanceKm(userLocation, { latitude: b.latitude, longitude: b.longitude }) : Number.POSITIVE_INFINITY;
      return distanceA - distanceB;
    });
  }, [businesses, categories, city, categoryId, search, truckAccessOnly, truckParkingOnly, userLocation]);

  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#17211f]">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#174f40]">Yol üzerindeki ihtiyaçlar</p>
        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-black sm:text-4xl">İşletme rehberi</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-black/60">Tır parklarını, dinlenme tesislerini, lastikçileri, servisleri ve yol üzerindeki diğer ihtiyaç noktalarını keşfet.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={findNearbyBusinesses} disabled={locating} className="rounded-full bg-[#174f40] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#103b30] disabled:opacity-60">{locating ? "Konum alınıyor..." : userLocation ? "Konumumu güncelle" : "📍 Yakınımdaki işletmeler"}</button>
            <button type="button" onClick={() => void loadDirectory()} className="rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm font-bold text-[#174f40] hover:bg-[#f9faf7]">Yenile</button>
          </div>
        </div>

        <div className="mb-7 rounded-2xl border border-black/5 bg-white p-3 shadow-sm sm:p-4 lg:hidden">
          <label className="block text-sm font-extrabold text-[#17211f]">Ne arıyorsunuz?
            <div className="relative mt-2">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-lg text-[#174f40]" aria-hidden="true">⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} className={fieldClass + " py-3 pl-11 text-sm"} placeholder="İşletme, lastikçi, tamirci, tır parkı, ilçe veya adres ara..." />
            </div>
          </label>
        </div>

        <div className="rounded-3xl border border-black/5 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-black/65">Şehir
              <input value={city} onChange={(event) => setCity(event.target.value)} className={fieldClass + " mt-2"} placeholder="Örn. Samsun" />
            </label>
            <label className="text-xs font-bold text-black/65">İşletme türü
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className={fieldClass + " mt-2"}>
                <option value="all">Tüm kategoriler</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm font-semibold text-black/65">
                <input type="checkbox" checked={truckAccessOnly} onChange={(event) => setTruckAccessOnly(event.target.checked)} className="h-4 w-4 accent-[#174f40]" />
                Tırla giriş mümkün
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-black/65">
                <input type="checkbox" checked={truckParkingOnly} onChange={(event) => setTruckParkingOnly(event.target.checked)} className="h-4 w-4 accent-[#174f40]" />
                Tır park yeri var
              </label>
            </div>
          </div>
        </div>

        {locationMessage && <p className="mt-3 text-sm text-[#174f40]" role="status">{locationMessage}</p>}
        {error && <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm leading-6 text-red-700">{error}</div>}
        {loading ? (
          <p className="mt-8 text-sm text-black/50">İşletmeler yükleniyor...</p>
        ) : visibleBusinesses.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-black/15 bg-white/70 p-8 sm:p-10">
            <span className="text-3xl" aria-hidden="true">📍</span>
            <h2 className="mt-4 text-xl font-extrabold">{businesses.length === 0 ? "Rehberin ilk işletmelerini bekliyoruz." : "Bu aramaya uygun işletme bulunamadı."}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-black/60">{businesses.length === 0 ? "İşletmeler doğrulandıktan sonra burada yayınlanacak. Böylece yanlış veya kontrol edilmemiş adresleri şoförlere göstermemiş olacağız." : "Şehir, kategori veya arama kelimesini değiştirerek tekrar deneyebilirsin."}</p>
            {(city || categoryId !== "all" || search) && <button type="button" onClick={() => { setCity(""); setCategoryId("all"); setSearch(""); setTruckAccessOnly(false); setTruckParkingOnly(false); }} className="mt-5 rounded-full bg-[#174f40] px-5 py-3 text-sm font-bold text-white">Filtreleri temizle</button>}
          </div>
        ) : (
          <>
            <p className="mt-7 text-sm font-semibold text-black/50">{visibleBusinesses.length} işletme listeleniyor</p>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Görünüm seçimi">
              <button type="button" onClick={() => setViewMode("list")} aria-pressed={viewMode === "list"} className={"rounded-full px-4 py-2 text-sm font-bold " + (viewMode === "list" ? "bg-[#174f40] text-white" : "border border-black/10 bg-white text-[#174f40]")}>Liste görünümü</button>
              <button type="button" onClick={() => setViewMode("map")} aria-pressed={viewMode === "map"} className={"rounded-full px-4 py-2 text-sm font-bold " + (viewMode === "map" ? "bg-[#174f40] text-white" : "border border-black/10 bg-white text-[#174f40]")}>Harita görünümü</button>
            </div>
            {viewMode === "map" ? (
              <BusinessMap businesses={visibleBusinesses.map((business) => ({
                id: business.id,
                name: business.name,
                city: business.city,
                district: business.district,
                address: business.address,
                latitude: business.latitude,
                longitude: business.longitude,
                categoryName: categoryNames.get(business.category_id) ?? "İşletme"
              }))} />
            ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visibleBusinesses.map((business) => {
                const businessReviews = reviews.filter((review) => review.business_id === business.id);
                const average = businessReviews.length ? businessReviews.reduce((sum, review) => sum + review.rating, 0) / businessReviews.length : null;
                const phoneContacts = parseBusinessPhones(business.phone);
                const distance = userLocation && business.latitude !== null && business.longitude !== null ? distanceKm(userLocation, { latitude: business.latitude, longitude: business.longitude }) : null;
                return (
                  <article key={business.id} className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
                    <span className="inline-flex rounded-full bg-[#eaf5c9] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#174f40]">{categoryNames.get(business.category_id) ?? "İşletme"}</span>
                    <h2 className="mt-4 text-xl font-extrabold">{business.name}</h2>
                    <p className="mt-1 text-sm font-semibold text-[#174f40]">{[business.district, business.city].filter(Boolean).join(", ")}</p>
                    {userLocation && <p className="mt-2 text-xs font-bold text-[#174f40]">{distance === null ? "Mesafe bilgisi yok" : "📍 " + (distance < 1 ? Math.round(distance * 1000) + " m" : distance.toFixed(1) + " km") + " uzaklıkta"}</p>}
                    {business.description && <p className="mt-3 text-sm leading-6 text-black/60">{business.description}</p>}
                    {business.address && <p className="mt-3 text-sm leading-6 text-black/65">{business.address}</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {business.truck_access && <span className="rounded-full bg-[#eaf5c9] px-3 py-1 text-[10px] font-bold text-[#174f40]">🚛 Tırla giriş</span>}
                      {business.truck_parking && <span className="rounded-full bg-[#eaf5c9] px-3 py-1 text-[10px] font-bold text-[#174f40]">🅿️ Tır parkı</span>}
                      {business.shower_available && <span className="rounded-full bg-[#eaf5c9] px-3 py-1 text-[10px] font-bold text-[#174f40]">🚿 Duş</span>}
                      {business.toilet_available && <span className="rounded-full bg-[#eaf5c9] px-3 py-1 text-[10px] font-bold text-[#174f40]">🚻 Tuvalet</span>}
                      {business.food_available && <span className="rounded-full bg-[#eaf5c9] px-3 py-1 text-[10px] font-bold text-[#174f40]">🍽️ Yemek</span>}
                      {business.open_24_hours && <span className="rounded-full bg-[#eaf5c9] px-3 py-1 text-[10px] font-bold text-[#174f40]">🕒 7/24 açık</span>}
                    </div>
                    {business.service_types?.length ? <div className="mt-3 flex flex-wrap gap-2">{business.service_types.slice(0, 4).map((service) => <span key={service} className="rounded-full bg-[#f1f2eb] px-3 py-1 text-[10px] font-semibold text-[#174f40]">{service}</span>)}</div> : null}
                    {business.working_hours && <p className="mt-3 text-xs text-black/55">Çalışma saatleri: {business.working_hours}</p>}
                    <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-4 text-sm">
                      <span className="font-bold text-[#174f40]">{average === null ? "Henüz puan yok" : "★ " + average.toFixed(1) + " / 5"} <span className="font-normal text-black/40">({businessReviews.length} değerlendirme)</span></span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={"/isletme-rehberi/" + business.id} className="rounded-full bg-[#174f40] px-4 py-2 text-xs font-bold text-white">Detayları gör</Link>
                      {phoneContacts.map((contact) => <a key={contact.href + contact.label} href={contact.href} className="rounded-full border border-black/10 px-4 py-2 text-xs font-bold text-[#174f40]">{contact.label ? contact.label + " ara" : "Ara"}</a>)}
                      {business.website && <a href={business.website} target="_blank" rel="noreferrer" className="rounded-full border border-black/10 px-4 py-2 text-xs font-bold text-[#174f40]">Web sitesi</a>}
                      <a
                        href={business.latitude !== null && business.longitude !== null
                          ? "https://www.openstreetmap.org/?mlat=" + business.latitude + "&mlon=" + business.longitude + "#map=16/" + business.latitude + "/" + business.longitude
                          : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([business.name, business.address, business.district, business.city, "Türkiye"].filter(Boolean).join(", "))}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-black/10 px-4 py-2 text-xs font-bold text-[#174f40]"
                      >Haritada gör / yol tarifi</a>
                    </div>
                  </article>
                );
              })}
            </div>
            )}
          </>
        )}
        <Link href="/" className="mt-9 inline-flex text-sm font-bold text-[#174f40]">← Ana sayfaya dön</Link>
      </section>
    </main>
  );
}
