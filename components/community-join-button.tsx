"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function CommunityJoinButton() {
  const router = useRouter();
  const [checking, setChecking] = useState(false);

  async function handleJoin() {
    if (checking) return;
    setChecking(true);
    try {
      const { data, error } = await getSupabaseBrowserClient().auth.getUser();
      if (error) throw error;
      router.push(data.user ? "/topluluk" : "/auth?mode=signup");
    } catch {
      router.push("/auth?mode=login");
    } finally {
      setChecking(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleJoin}
      disabled={checking}
      className="mt-7 inline-flex rounded-full bg-forest px-6 py-3 font-bold text-white transition hover:bg-ink disabled:opacity-60"
    >
      {checking ? "Kontrol ediliyor..." : "Topluluğa katıl"}
    </button>
  );
}
