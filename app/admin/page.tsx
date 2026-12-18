"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import SiteHeader from "@/components/site-header";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Profile = { id: string; display_name: string; city: string | null; role: "member" | "moderator" | "admin"; account_status: "active" | "suspended"; suspended_until: string | null; suspension_reason: string | null; created_at: string };
type Business = { id: string; name: string; city: string; district: string | null; address: string | null; phone: string | null; latitude: number | null; longitude: number | null; verification_status: "pending" | "verified" | "rejected"; truck_access: boolean; truck_parking: boolean; shower_available: boolean; toilet_available: boolean; food_available: boolean; open_24_hours: boolean; service_types: string[]; working_hours: string | null; created_at: string };
type Post = { id: string; title: string; body: string; status: "draft" | "published" | "hidden"; created_at: string; author_id: string };
type Report = { id: string; target_type: string; target_id: string; reason: string; status: "open" | "reviewed" | "dismissed"; created_at: string; reporter_id: string };

const panelClass = "rounded-3xl border border-black/5 bg-white p-5 shadow-sm sm:p-6";
const buttonClass = "rounded-full px-4 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40";

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [tab, setTab] = useState<"businesses" | "posts" | "members" | "reports">("businesses");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [coordinateDrafts, setCoordinateDrafts] = useState<Record<string, { latitude: string; longitude: string }>>({});
  const [serviceDrafts, setServiceDrafts] = useState<Record<string, { services: string; hours: string }>>({});
  const [phoneDrafts, setPhoneDrafts] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    const supabase = getSupabaseBrowserClient();
    const [profileResult, businessResult, postResult, reportResult] = await Promise.all([
      supabase.from("profiles").select("id,display_name,city,role,account_status,suspended_until,suspension_reason,created_at").order("created_at", { ascending: false }).limit(200),
      supabase.from("businesses").select("id,name,city,district,address,phone,latitude,longitude,verification_status,truck_access,truck_parking,shower_available,toilet_available,food_available,open_24_hours,service_types,working_hours,created_at").order("created_at", { ascending: false }).limit(200),
      supabase.from("posts").select("id,title,body,status,created_at,author_id").order("created_at", { ascending: false }).limit(200),
      supabase.from("reports").select("id,target_type,target_id,reason,status,created_at,reporter_id").order("created_at", { ascending: false }).limit(200)
    ]);
    const failed = profileResult.error || businessResult.error || postResult.error || reportResult.error;
    if (failed) {
      setError("Yönetim verileri alınamadı. Supabase yönetici izinleri henüz uygulanmamış olabilir. Ayrıntı: " + failed.message);
    } else {
      setProfiles((profileResult.data ?? []) as Profile[]);
      setBusinesses((businessResult.data ?? []) as Business[]);
      setCoordinateDrafts(Object.fromEntries(((businessResult.data ?? []) as Business[]).map((business) => [business.id, { latitude: business.latitude?.toString() ?? "", longitude: business.longitude?.toString() ?? "" }])));
      setServiceDrafts(Object.fromEntries(((businessResult.data ?? []) as Business[]).map((business) => [business.id, { services: (business.service_types ?? []).join(", "), hours: business.working_hours ?? "" }])));
      setPhoneDrafts(Object.fromEntries(((businessResult.data ?? []) as Business[]).map((business) => [business.id, business.phone ?? ""])));
      setPosts((postResult.data ?? []) as Post[]);
      setReports((reportResult.data ?? []) as Report[]);
    }
    setLoading(false);
  }, [user]);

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
      const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
      if (!active) return;
      setChecking(false);
      if (profileError || profile?.role !== "admin") {
        setAuthorized(false);
        return;
      }
      setAuthorized(true);
    });
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    if (authorized && user) void loadData();
  }, [authorized, user, loadData]);

  async function updateBusiness(id: string, status: Business["verification_status"]) {
    setBusyId(id); setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient().from("businesses").update({ verification_status: status }).eq("id", id);
    if (updateError) setError("İşletme güncellenemedi: " + updateError.message);
    else { setNotice("İşletme durumu güncellendi."); await loadData(); }
    setBusyId("");
  }

  async function saveBusinessCoordinates(business: Business) {
    const draft = coordinateDrafts[business.id] ?? { latitude: "", longitude: "" };
    const latitude = draft.latitude.trim() === "" ? null : Number(draft.latitude);
    const longitude = draft.longitude.trim() === "" ? null : Number(draft.longitude);
    if ((latitude === null) !== (longitude === null)) {
      setError("Harita konumu için enlem ve boylamı birlikte girmen gerekiyor.");
      return;
    }
    if (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) {
      setError("Enlem -90 ile 90 arasında olmalı.");
      return;
    }
    if (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) {
      setError("Boylam -180 ile 180 arasında olmalı.");
      return;
    }
    setBusyId(business.id); setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient().from("businesses").update({ latitude, longitude }).eq("id", business.id);
    if (updateError) setError("Konum kaydedilemedi: " + updateError.message);
    else { setNotice("İşletme harita konumu kaydedildi."); await loadData(); }
    setBusyId("");
  }

  async function saveBusinessPhone(business: Business) {
    const phone = (phoneDrafts[business.id] ?? "").trim();
    setBusyId(business.id); setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient().from("businesses").update({ phone: phone || null }).eq("id", business.id);
    if (updateError) setError("İletişim bilgileri kaydedilemedi: " + updateError.message);
    else { setNotice("İşletme telefon ve kişi bilgileri kaydedildi."); await loadData(); }
    setBusyId("");
  }

  async function saveBusinessServices(business: Business) {
    const draft = serviceDrafts[business.id] ?? { services: "", hours: "" };
    const service_types = [...new Set(draft.services.split(",").map((item) => item.trim()).filter(Boolean))];
    if (service_types.some((item) => item.length > 60)) {
      setError("Her hizmet adı en fazla 60 karakter olabilir.");
      return;
    }
    setBusyId(business.id); setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient().from("businesses")
      .update({ service_types, working_hours: draft.hours.trim() || null }).eq("id", business.id);
    if (updateError) setError("Hizmet ve çalışma saatleri kaydedilemedi: " + updateError.message);
    else { setNotice("Hizmet türleri ve çalışma saatleri kaydedildi."); await loadData(); }
    setBusyId("");
  }

  async function updateBusinessFacility(id: string, field: "truck_access" | "truck_parking" | "shower_available" | "toilet_available" | "food_available" | "open_24_hours", value: boolean) {
    setBusyId(id); setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient().from("businesses").update({ [field]: value }).eq("id", id);
    if (updateError) setError("İşletme imkânı güncellenemedi: " + updateError.message);
    else { setNotice("İşletme imkânı güncellendi."); await loadData(); }
    setBusyId("");
  }

  async function updatePost(id: string, status: Post["status"]) {
    setBusyId(id); setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient().from("posts").update({ status }).eq("id", id);
    if (updateError) setError("Paylaşım güncellenemedi: " + updateError.message);
    else { setNotice("Paylaşım durumu güncellendi."); await loadData(); }
    setBusyId("");
  }

  async function updateMember(profile: Profile, role: Profile["role"]) {
    if (profile.id === user?.id) { setError("Kendi yönetici yetkini bu ekrandan değiştiremezsin."); return; }
    setBusyId(profile.id); setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient().from("profiles").update({ role }).eq("id", profile.id);
    if (updateError) setError("Üye rolü değiştirilemedi: " + updateError.message);
    else { setNotice("Üye yetkisi güncellendi."); await loadData(); }
    setBusyId("");
  }

  async function suspendMember(profile: Profile, days: number | null) {
    if (profile.id === user?.id) { setError("Kendi hesabını askıya alamazsın."); return; }
    const reason = window.prompt("Askıya alma nedeni:", "Topluluk kurallarının ihlali");
    if (reason === null) return;
    const until = days === null ? null : new Date(Date.now() + days * 86400000).toISOString();
    setBusyId(profile.id); setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient().from("profiles")
      .update({ account_status: "suspended", suspended_until: until, suspension_reason: reason.trim() || null })
      .eq("id", profile.id);
    if (updateError) setError("Üye askıya alınamadı: " + updateError.message);
    else { setNotice("Üye hesabı askıya alındı."); await loadData(); }
    setBusyId("");
  }

  async function reactivateMember(profile: Profile) {
    if (profile.id === user?.id) return;
    setBusyId(profile.id); setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient().from("profiles")
      .update({ account_status: "active", suspended_until: null, suspension_reason: null })
      .eq("id", profile.id);
    if (updateError) setError("Üye yeniden etkinleştirilemedi: " + updateError.message);
    else { setNotice("Üyenin erişimi yeniden açıldı."); await loadData(); }
    setBusyId("");
  }

  async function updateReport(id: string, status: Report["status"]) {
    setBusyId(id); setError(""); setNotice("");
    const { error: updateError } = await getSupabaseBrowserClient().from("reports").update({ status }).eq("id", id);
    if (updateError) setError("Şikâyet güncellenemedi: " + updateError.message);
    else { setNotice("Şikâyet durumu güncellendi."); await loadData(); }
    setBusyId("");
  }

  if (checking) return <main className="min-h-screen bg-[#f5f4ef]"><SiteHeader /><p className="mx-auto max-w-5xl px-5 py-20 text-sm text-[#174f40]">Yönetici yetkin kontrol ediliyor...</p></main>;
  if (!authorized) return <main className="min-h-screen bg-[#f5f4ef]"><SiteHeader /><section className="mx-auto max-w-2xl px-5 py-20"><div className={panelClass}><h1 className="text-2xl font-black">Bu alan yöneticilere özel.</h1><p className="mt-3 text-sm leading-6 text-black/60">Bu hesabın yönetici yetkisi bulunmuyor. Yanlışlık olduğunu düşünüyorsan site yöneticisiyle görüş.</p><Link href="/" className="mt-6 inline-flex rounded-full bg-[#174f40] px-5 py-3 text-sm font-bold text-white">Ana sayfaya dön</Link></div></section></main>;

  const tabs = [
    { id: "businesses" as const, label: "İşletmeler", count: businesses.filter((item) => item.verification_status === "pending").length },
    { id: "posts" as const, label: "Paylaşımlar", count: posts.filter((item) => item.status === "published").length },
    { id: "members" as const, label: "Üyeler", count: profiles.length },
    { id: "reports" as const, label: "Şikâyetler", count: reports.filter((item) => item.status === "open").length }
  ];

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#17211f]">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-5 py-9 sm:py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-xs font-black uppercase tracking-[0.2em] text-[#174f40]">Yoldaş kontrol merkezi</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">Yönetici paneli</h1><p className="mt-2 text-sm text-black/55">İşletmeleri, paylaşımları, üyeleri ve bildirimleri buradan yönet.</p></div>
          <button type="button" onClick={() => void loadData()} className="rounded-full border border-black/10 bg-white px-5 py-3 text-sm font-bold text-[#174f40]">↻ Yenile</button>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Bekleyen işletme", businesses.filter((item) => item.verification_status === "pending").length],
            ["Yayındaki paylaşım", posts.filter((item) => item.status === "published").length],
            ["Toplam üye", profiles.length],
            ["Açık şikâyet", reports.filter((item) => item.status === "open").length]
          ].map(([label, value]) => <div key={label} className={panelClass}><p className="text-sm font-semibold text-black/50">{label}</p><p className="mt-2 text-3xl font-black text-[#174f40]">{value}</p></div>)}
        </div>

        {error && <p role="alert" className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{notice}</p>}

        <div className="mt-8 flex flex-wrap gap-2">
          {tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={buttonClass + " " + (tab === item.id ? "bg-[#174f40] text-white" : "border border-black/10 bg-white text-[#174f40]")}>{item.label} <span className="ml-1 opacity-70">({item.count})</span></button>)}
        </div>

        {loading ? <p className="py-12 text-sm text-black/50">Yönetim kayıtları yükleniyor...</p> : (
          <div className="mt-4 space-y-3">
            {tab === "businesses" && (businesses.length ? businesses.map((item) => <article key={item.id} className={panelClass}><div className="flex flex-col justify-between gap-4 md:flex-row md:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold">{item.name}</h2><span className="rounded-full bg-[#f1f2eb] px-3 py-1 text-[10px] font-black uppercase">{item.verification_status === "pending" ? "Onay bekliyor" : item.verification_status === "verified" ? "Yayında" : "Reddedildi"}</span></div><p className="mt-1 text-sm text-black/55">{[item.district, item.city].filter(Boolean).join(", ")} · {item.address ?? "Adres belirtilmemiş"}</p><div className="mt-4 grid max-w-2xl gap-2"><label className="text-xs font-bold text-black/60">Telefon ve ilgili kişi adları (her kişiyi ayrı satıra yaz)<textarea rows={3} value={phoneDrafts[item.id] ?? ""} onChange={(event) => setPhoneDrafts((current) => ({ ...current, [item.id]: event.target.value }))} placeholder={"Emre Akkuş 0507...\\nEkrem Keleş 0544..."} className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-normal" /></label><p className="text-xs text-black/45">Örnek: Emre Akkuş 0507... — Ekrem Keleş 0544... Telefon numaralarını değiştirmeden yalnızca isimleri de düzeltebilirsin.</p><button type="button" disabled={busyId === item.id} onClick={() => void saveBusinessPhone(item)} className={buttonClass + " w-fit bg-[#174f40] text-white"}>İletişim bilgilerini kaydet</button></div><div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">{([{field:"truck_access",label:"Tırla giriş"},{field:"truck_parking",label:"Tır parkı"},{field:"shower_available",label:"Duş"},{field:"toilet_available",label:"Tuvalet"},{field:"food_available",label:"Yemek"},{field:"open_24_hours",label:"7/24 açık"}] as const).map((facility) => <label key={facility.field} className="flex items-center gap-2 text-xs font-semibold text-black/65"><input type="checkbox" checked={item[facility.field]} disabled={busyId === item.id} onChange={(event) => void updateBusinessFacility(item.id, facility.field, event.target.checked)} />{facility.label}</label>)}</div><div className="mt-4 grid max-w-xl gap-3 sm:grid-cols-2"><label className="text-xs font-bold text-black/60">Enlem (latitude)<input inputMode="decimal" value={coordinateDrafts[item.id]?.latitude ?? ""} onChange={(event) => setCoordinateDrafts((current) => ({ ...current, [item.id]: { latitude: event.target.value, longitude: current[item.id]?.longitude ?? "" } }))} placeholder="Örn. 41.2156" className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-normal" /></label><label className="text-xs font-bold text-black/60">Boylam (longitude)<input inputMode="decimal" value={coordinateDrafts[item.id]?.longitude ?? ""} onChange={(event) => setCoordinateDrafts((current) => ({ ...current, [item.id]: { latitude: current[item.id]?.latitude ?? "", longitude: event.target.value } }))} placeholder="Örn. 36.4594" className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-normal" /></label><p className="text-xs text-black/45 sm:col-span-2">Koordinatları harita uygulamasından alabilirsin. İkisini birlikte gir; boş bırakırsan konum kaldırılır.</p><button type="button" disabled={busyId === item.id} onClick={() => void saveBusinessCoordinates(item)} className={buttonClass + " w-fit bg-[#174f40] text-white"}>Konumu kaydet</button></div><div className="mt-5 grid max-w-2xl gap-3"><label className="text-xs font-bold text-black/60">Hizmet türleri (virgülle ayır)<input value={serviceDrafts[item.id]?.services ?? ""} onChange={(event) => setServiceDrafts((current) => ({ ...current, [item.id]: { services: event.target.value, hours: current[item.id]?.hours ?? "" } }))} placeholder="Örn. Motor bakım, elektrik, arıza tespiti, lastik" className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-normal" /></label><label className="text-xs font-bold text-black/60">Çalışma saatleri<textarea value={serviceDrafts[item.id]?.hours ?? ""} onChange={(event) => setServiceDrafts((current) => ({ ...current, [item.id]: { services: current[item.id]?.services ?? "", hours: event.target.value } }))} placeholder="Örn. Pazartesi-Cumartesi 08.30-18.00, Pazar kapalı" rows={2} className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-normal" /></label><button type="button" disabled={busyId === item.id} onClick={() => void saveBusinessServices(item)} className={buttonClass + " w-fit bg-[#174f40] text-white"}>Hizmetleri ve saatleri kaydet</button></div></div><div className="flex flex-wrap gap-2">{item.verification_status !== "verified" && <button disabled={busyId === item.id} onClick={() => void updateBusiness(item.id, "verified")} className={buttonClass + " bg-[#174f40] text-white"}>Yayınla</button>}{item.verification_status !== "rejected" && <button disabled={busyId === item.id} onClick={() => void updateBusiness(item.id, "rejected")} className={buttonClass + " border border-red-200 text-red-700"}>Reddet</button>}{item.verification_status !== "pending" && <button disabled={busyId === item.id} onClick={() => void updateBusiness(item.id, "pending")} className={buttonClass + " border border-black/10"}>Beklemeye al</button>}</div></div></article>) : <p className={panelClass}>Henüz işletme kaydı yok.</p>)}

            {tab === "posts" && (posts.length ? posts.map((item) => <article key={item.id} className={panelClass}><div className="flex flex-col justify-between gap-4 md:flex-row md:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-extrabold">{item.title}</h2><span className="rounded-full bg-[#f1f2eb] px-3 py-1 text-[10px] font-black uppercase">{item.status === "published" ? "Yayında" : item.status === "hidden" ? "Gizli" : "Taslak"}</span></div><p className="mt-2 line-clamp-2 text-sm text-black/55">{item.body}</p><p className="mt-1 text-xs text-black/40">{new Date(item.created_at).toLocaleString("tr-TR")}</p></div><div className="flex flex-wrap gap-2">{item.status !== "hidden" && <button disabled={busyId === item.id} onClick={() => void updatePost(item.id, "hidden")} className={buttonClass + " border border-red-200 text-red-700"}>Gizle</button>}{item.status !== "published" && <button disabled={busyId === item.id} onClick={() => void updatePost(item.id, "published")} className={buttonClass + " bg-[#174f40] text-white"}>Yayınla</button>}</div></div></article>) : <p className={panelClass}>Henüz paylaşım yok.</p>)}

            {tab === "members" && (profiles.length ? profiles.map((profile) => <article key={profile.id} className={panelClass}><div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-extrabold">{profile.display_name || "İsimsiz üye"} {profile.id === user?.id && <span className="text-xs font-semibold text-[#174f40]">(Sen)</span>}</h2><span className={"rounded-full px-3 py-1 text-[10px] font-black uppercase " + (profile.account_status === "suspended" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700")}>{profile.account_status === "suspended" ? "Askıda" : "Aktif"}</span></div><p className="mt-1 text-sm text-black/50">{profile.city || "Şehir belirtilmemiş"} · {new Date(profile.created_at).toLocaleDateString("tr-TR")}</p>{profile.suspension_reason && profile.account_status === "suspended" && <p className="mt-1 text-xs text-red-700">Neden: {profile.suspension_reason}</p>}{profile.suspended_until && profile.account_status === "suspended" && <p className="mt-1 text-xs text-black/45">Askı bitişi: {new Date(profile.suspended_until).toLocaleString("tr-TR")}</p>}</div><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-black/50">Yetki</span><select aria-label={profile.display_name + " yetkisi"} disabled={busyId === profile.id || profile.id === user?.id} value={profile.role} onChange={(event) => void updateMember(profile, event.target.value as Profile["role"])} className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm"><option value="member">Üye</option><option value="moderator">Moderatör</option><option value="admin">Yönetici</option></select>{profile.id !== user?.id && (profile.account_status === "suspended" ? <button disabled={busyId === profile.id} onClick={() => void reactivateMember(profile)} className={buttonClass + " bg-[#174f40] text-white"}>Engeli kaldır</button> : <><button disabled={busyId === profile.id} onClick={() => void suspendMember(profile, 7)} className={buttonClass + " border border-amber-300 text-amber-800"}>7 gün askıya al</button><button disabled={busyId === profile.id} onClick={() => void suspendMember(profile, null)} className={buttonClass + " border border-red-200 text-red-700"}>Süresiz askıya al</button></>)}</div></div></article>) : <p className={panelClass}>Henüz üye yok.</p>)}

            {tab === "reports" && (reports.length ? reports.map((report) => <article key={report.id} className={panelClass}><div className="flex flex-col justify-between gap-4 md:flex-row md:items-center"><div><div className="flex flex-wrap items-center gap-2"><h2 className="font-extrabold">Bildirim: {report.target_type}</h2><span className="rounded-full bg-[#f1f2eb] px-3 py-1 text-[10px] font-black uppercase">{report.status === "open" ? "Açık" : report.status === "reviewed" ? "İncelendi" : "Kapatıldı"}</span></div><p className="mt-2 text-sm text-black/65">{report.reason}</p><p className="mt-1 break-all text-xs text-black/40">Kayıt: {report.target_id} · {new Date(report.created_at).toLocaleString("tr-TR")}</p></div><div className="flex flex-wrap gap-2"><button disabled={busyId === report.id} onClick={() => void updateReport(report.id, "reviewed")} className={buttonClass + " bg-[#174f40] text-white"}>İncelendi</button><button disabled={busyId === report.id} onClick={() => void updateReport(report.id, "dismissed")} className={buttonClass + " border border-black/10"}>Kapat</button><button disabled={busyId === report.id} onClick={() => void updateReport(report.id, "open")} className={buttonClass + " border border-black/10"}>Açık bırak</button></div></div></article>) : <p className={panelClass}>Henüz şikâyet bildirimi yok.</p>)}
          </div>
        )}
        <p className="mt-8 text-xs leading-5 text-black/40">Güvenlik: Bu ekran, hesabının Supabase profilindeki admin rolünü kontrol eder. Veritabanı satır güvenliği (RLS) izin vermedikçe yönetim işlemleri yapılamaz.</p>
      </section>
    </main>
  );
}
