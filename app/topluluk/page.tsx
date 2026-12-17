"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import SiteHeader from "@/components/site-header";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function CommunityPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();

    supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error || !data.user) {
        router.replace("/auth?mode=login");
        return;
      }
      setUser(data.user);
      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (!session?.user) {
        router.replace("/auth?mode=login");
      } else {
        setUser(session.user);
        setChecking(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  if (checking || !user) {
    return (
      <main className="min-h-screen bg-[#f5f4ef]">
        <div className="mx-auto max-w-3xl px-5 py-24 text-center text-sm font-semibold text-[#174f40]">
          Hesabın kontrol ediliyor...
        </div>
      </main>
    );
  }

  const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Yol arkadaşımız";

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#17211f]">
      <SiteHeader />
      <section className="mx-auto max-w-5xl px-5 py-14 sm:py-20">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#174f40]">Şoförden şoföre</p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">Hoş geldin, {displayName}.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-black/60">
          Burası Yoldaş topluluğu. Yol bilgileri, güzergâh uyarıları, dinlenme tesisi tavsiyeleri ve meslek tecrübeleri burada bir araya gelecek.
        </p>

        <div className="mt-9 rounded-3xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex rounded-full bg-[#d8f36a] px-3 py-1 text-[10px] font-black tracking-widest text-[#174f40]">İLK AŞAMA</span>
          <h2 className="mt-4 text-xl font-extrabold">Topluluk alanının girişini açtık.</h2>
          <p className="mt-2 text-sm leading-7 text-black/60">
            Hesabınla bu sayfaya güvenli şekilde ulaşabiliyorsun. Gerçek gönderi yazma ve paylaşma özelliğini açmadan önce veritabanı tablolarını ve üye yetkilerini güvenli biçimde tamamlamamız gerekiyor. Bu nedenle şu an burada örnek gönderi veya çalışıyormuş gibi görünen bir paylaşım düğmesi göstermiyoruz.
          </p>
          <div className="mt-6 rounded-2xl bg-[#f5f4ef] p-4 text-sm leading-6 text-black/65">
            <strong className="text-[#174f40]">Sıradaki geliştirme:</strong> Yol bilgisi, soru, tavsiye ve dayanışma başlıklarıyla gerçek gönderi paylaşımı.
          </div>
        </div>

        <Link href="/" className="mt-7 inline-flex text-sm font-bold text-[#174f40]">← Ana sayfaya dön</Link>
      </section>
    </main>
  );
}
