"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SiteHeader() {
  const router = useRouter();
  const [globalSearch, setGlobalSearch] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    let active = true;

    async function loadSession() {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      setUser(data.user);
      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();
        if (active) setIsAdmin(profile?.role === "admin");
      } else {
        setIsAdmin(false);
      }
      if (active) setReady(true);
    }

    void loadSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        setIsAdmin(false);
        setReady(true);
        return;
      }
      window.setTimeout(async () => {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .maybeSingle();
        if (active) {
          setIsAdmin(profile?.role === "admin");
          setReady(true);
        }
      }, 0);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Hesabım";

  return (
    <header className="sticky top-0 z-20 border-b border-black/5 bg-sand/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Yoldaş ana sayfa">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest text-xl text-lime">Y</span>
          <span>
            <span className="block text-xl font-black tracking-tight">YOLDAŞ</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-forest/60">Yolun ortak sesi</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-semibold text-ink/70 md:flex">
          <Link className="transition hover:text-forest" href="/topluluk">Topluluk</Link>
          <Link className="transition hover:text-forest" href="/isletme-rehberi">İşletme rehberi</Link>
          <Link className="transition hover:text-forest" href="/#nasil-calisir">Nasıl çalışır?</Link>
        </nav>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            const term = globalSearch.trim();
            if (term) router.push("/arama?q=" + encodeURIComponent(term));
          }}
          className="mx-3 hidden min-w-0 max-w-sm flex-1 items-center gap-2 rounded-full border border-black/10 bg-white/90 px-3 py-2 text-forest shadow-sm lg:flex"
          role="search"
        >
          <span aria-hidden="true" className="text-base leading-none">⌕</span>
          <input
            value={globalSearch}
            onChange={(event) => setGlobalSearch(event.target.value)}
            className="w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-ink/40"
            placeholder="İşletme, hizmet veya yol bilgisi ara..."
            aria-label="Yoldaş genel arama"
          />
          <button type="submit" className="shrink-0 rounded-full bg-forest px-3 py-1.5 text-[10px] font-bold text-white">Ara</button>
        </form>

        <div className="flex items-center gap-2">
          {!ready ? (
            <span className="px-4 py-2.5 text-sm text-ink/40">Yükleniyor...</span>
          ) : user ? (
            <>
              {isAdmin && (
                <Link href="/yonetim" className="rounded-full bg-[#eaf5c9] px-3 py-2 text-xs font-extrabold text-[#174f40]">
                  Yönetim
                </Link>
              )}
              <span className="hidden max-w-36 truncate px-3 text-sm font-bold text-forest sm:inline" title={user.email ?? displayName}>
                Merhaba, {displayName}
              </span>
              <button onClick={handleSignOut} className="rounded-full border border-forest/20 px-4 py-2.5 text-sm font-bold text-forest transition hover:bg-forest/5">
                Çıkış yap
              </button>
            </>
          ) : (
            <>
              <Link href="/auth?mode=login" className="hidden rounded-full px-4 py-2.5 text-sm font-bold text-forest sm:inline-flex">Giriş yap</Link>
              <Link href="/auth?mode=signup" className="rounded-full bg-forest px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-ink">Üye ol</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
