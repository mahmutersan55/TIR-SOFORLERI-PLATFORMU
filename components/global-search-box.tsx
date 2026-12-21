"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const examples = ["Yakınımda tır parkı", "Samsun lastikçi", "Yolda arıza yardımı"];

export default function GlobalSearchBox({ variant = "compact" }: { variant?: "compact" | "hero" }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function submit(value = query) {
    const term = value.trim();
    if (!term) return;
    router.push("/arama?q=" + encodeURIComponent(term));
  }

  if (variant === "hero") {
    return (
      <div className="rounded-2xl border border-white/20 bg-white p-3 text-[#17211f] shadow-xl">
        <form onSubmit={(event) => { event.preventDefault(); submit(); }} role="search" className="flex items-center gap-2">
          <span aria-hidden="true" className="pl-2 text-2xl text-[#174f40]">⌕</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm outline-none placeholder:text-black/40 sm:text-base"
            placeholder="Ne arıyorsun? İşletme, hizmet veya yol bilgisi..."
            aria-label="Yoldaş'ta genel ara"
          />
          <button type="submit" className="rounded-xl bg-[#d8f36a] px-5 py-3 text-sm font-extrabold text-[#17211f] transition hover:bg-[#c8e85a]">Ara</button>
        </form>
        <div className="mt-2 flex flex-wrap gap-2 px-2">
          {examples.map((example) => (
            <button key={example} type="button" onClick={() => { setQuery(example); submit(example); }} className="rounded-full bg-[#f1f3eb] px-3 py-1.5 text-[11px] font-semibold text-[#174f40] hover:bg-[#e5edcf]">
              {example}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
