"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { valPlayerHref } from "@/lib/valstats";

/** Riot IDs only: name, then # and a 3 to 5 character tag. */
export function PlayerLookup({ autoFocus = false, compact = false, onNavigate }: { autoFocus?: boolean; compact?: boolean; onNavigate?: () => void }) {
  const id = useId();
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (autoFocus) input.current?.focus(); }, [autoFocus]);

  return (
    <form noValidate onSubmit={(e) => {
      e.preventDefault();
      const m = value.trim().match(/^(.{3,16})#([^\s#]{3,5})$/);
      if (!m) { setError(true); input.current?.focus(); return; }
      onNavigate?.();
      router.push(valPlayerHref(m[1], m[2]));
    }}>
      <label htmlFor={id} className={compact ? "sr-only" : "mb-2 block text-lg font-semibold text-white"}>Riot ID</label>
      <div className="flex">
        <input ref={input} id={id} value={value} onChange={(e) => { setValue(e.target.value); setError(false); }} placeholder={compact ? "Riot ID, like Name#TAG" : "Name#TAG"} autoComplete="off" spellCheck={false} aria-invalid={error} aria-describedby={`${id}-help`}
          className="h-16 min-w-0 flex-1 bg-white px-5 text-xl text-ink placeholder:text-mute" />
        <button className="h-16 bg-cash px-7 text-lg font-bold text-ink hover:bg-white">Find</button>
      </div>
      <p id={`${id}-help`} className={compact && !error ? "sr-only" : "mt-3 text-haze"} role={error ? "alert" : undefined}>
        {error ? "Add the tag too, like Name#EUW. It’s under your name in the VALORANT menu." : <>Or open the <Link href={valPlayerHref("Demo", "RVLS")} onClick={onNavigate} className="link text-white">demo profile</Link>.</>}
      </p>
    </form>
  );
}
