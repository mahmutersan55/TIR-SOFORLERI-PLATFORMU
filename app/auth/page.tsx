"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Mode = "signup" | "login";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signup");

  useEffect(() => {
    const requestedMode = new URLSearchParams(window.location.search).get("mode");
    if (requestedMode === "login") setMode("login");

    let active = true;
    try {
      getSupabaseBrowserClient().auth.getUser().then(({ data }) => {
        if (active && data.user) router.replace("/topluluk");
      });
    } catch {
      // Supabase ayarları yoksa giriş/kayıt ekranı açık kalır.
    }
    return () => { active = false; };
  }, [router]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    try {
      const supabase = getSupabaseBrowserClient();

      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: window.location.origin
          }
        });

        if (authError) throw authError;

        if (data.session) {
          window.location.href = "/";
          return;
        }

        setMessage("Kayıt isteğin alındı. E-posta adresine gelen doğrulama bağlantısını kontrol et.");
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        window.location.href = "/";
        return;
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Bir sorun oluştu. Lütfen tekrar dene.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f4ef] px-5 py-12 text-[#17211f]">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#174f40] text-xl font-bold text-[#d8f36a]">Y</span>
          <span>
            <span className="block text-xl font-black tracking-tight">YOLDAŞ</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#174f40]/60">Yolun ortak sesi</span>
          </span>
        </Link>

        <section className="rounded-3xl border border-black/5 bg-white p-7 shadow-xl sm:p-9">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#174f40]">Yoldaş topluluğu</p>
          <h1 className="mt-3 text-3xl font-black">{mode === "signup" ? "Aramıza katıl." : "Tekrar hoş geldin."}</h1>
          <p className="mt-2 text-sm leading-6 text-black/55">
            {mode === "signup" ? "Ücretsiz hesabını oluştur, yol arkadaşlarınla bilgi paylaş." : "Yoldaş hesabına giriş yap."}
          </p>

          <div className="mt-7 grid grid-cols-2 rounded-full bg-[#f1f2eb] p-1 text-sm font-bold">
            <button type="button" onClick={() => { setMode("signup"); setMessage(""); setError(""); }} className={`rounded-full px-3 py-2.5 transition ${mode === "signup" ? "bg-[#174f40] text-white shadow" : "text-black/55"}`}>Üye ol</button>
            <button type="button" onClick={() => { setMode("login"); setMessage(""); setError(""); }} className={`rounded-full px-3 py-2.5 transition ${mode === "login" ? "bg-[#174f40] text-white shadow" : "text-black/55"}`}>Giriş yap</button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <label className="block text-sm font-bold">
                Adın
                <input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#174f40]" placeholder="Adını yaz" />
              </label>
            )}
            <label className="block text-sm font-bold">
              E-posta
              <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#174f40]" placeholder="ornek@eposta.com" />
            </label>
            <label className="block text-sm font-bold">
              Şifre
              <input required type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#174f40]" placeholder="En az 6 karakter" />
            </label>

            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm leading-6 text-green-800">{message}</p>}

            <button disabled={busy} type="submit" className="w-full rounded-full bg-[#174f40] px-5 py-3.5 font-extrabold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60">
              {busy ? "Lütfen bekle..." : mode === "signup" ? "Ücretsiz üye ol" : "Giriş yap"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-5 text-black/45">Hesap oluşturarak Yoldaş topluluğuna katılırsın. Şifren güvenli biçimde Supabase tarafından yönetilir.</p>
        </section>
        <Link href="/" className="mt-6 block text-center text-sm font-bold text-[#174f40]">← Ana sayfaya dön</Link>
      </div>
    </main>
  );
}
