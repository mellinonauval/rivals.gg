"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search as SearchIcon } from "lucide-react";
import { CURRENT_SEASON } from "@/lib/finals";
import { cn } from "@/lib/utils";

interface Hit { rank: number; name: string; clubTag?: string; league?: string; season: number }
type State = "idle" | "loading" | "done" | "error";

export function Search({ up = false, autoFocus = false, onNavigate }: {
  up?: boolean; autoFocus?: boolean; onNavigate?: () => void;
}) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [state, setState] = useState<State>("idle");
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { if (autoFocus) input.current?.focus(); }, [autoFocus]);

  useEffect(() => {
    const term = q.trim();
    setActive(-1);
    if (term.length < 2) { setHits([]); setState("idle"); return; }
    setState("loading");
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error();
        setHits((await res.json()).hits);
        setState("done");
      } catch {
        if (!ctrl.signal.aborted) { setHits([]); setState("error"); }
      }
    }, 220);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  const go = (hit: Hit) => {
    setOpen(false);
    onNavigate?.();
    router.push(`/the-finals/player/${encodeURIComponent(hit.name)}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!hits.length) return;
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (a + step + hits.length) % hits.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const hit = hits[Math.max(active, 0)];
      if (hit && state === "done") go(hit);
    } else if (e.key === "Escape") setOpen(false);
  };

  const show = open && q.trim().length >= 2;

  return (
    <div className="relative w-full" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <label htmlFor={id} className="sr-only">Find a player</label>
      <div className="flex h-16 items-center bg-white text-ink focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-[3px] focus-within:outline-cash">
        <SearchIcon aria-hidden className="ml-5 size-5 shrink-0" />
        <input
          ref={input} id={id} value={q} type="text" autoComplete="off" spellCheck={false}
          role="combobox" aria-expanded={show} aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
          placeholder="Player, Steam or PSN name"
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)} onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent px-4 text-lg outline-none placeholder:text-mute"
        />
      </div>
      {show && (
        <div data-lenis-prevent className={cn("absolute inset-x-0 z-30 max-h-[min(27.5rem,50svh)] overflow-y-auto bg-white text-ink shadow-[0_24px_60px_rgba(23,18,43,.35)]", up ? "bottom-full mb-2" : "top-full mt-2")}>
          <ul id={`${id}-list`} role="listbox" aria-label="Players">
            {hits.map((h, i) => (
              <li key={h.name + h.rank} id={`${id}-${i}`} role="option" aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()} onClick={() => go(h)} onMouseEnter={() => setActive(i)}
                className={cn("flex cursor-pointer items-baseline gap-4 px-5 py-3", i === active && "bg-cash")}>
                <span className="d w-16 shrink-0 text-lg [font-stretch:70%]">{h.rank.toLocaleString("en-US")}</span>
                <span className="min-w-0 flex-1 truncate font-semibold">{h.name}</span>
                <span className="shrink-0 text-sm text-mute">
                  {h.season === CURRENT_SEASON ? h.league : `Season ${h.season}`}
                </span>
              </li>
            ))}
          </ul>
          <p role="status" className={cn("px-5 py-4 text-mute", hits.length > 0 && "sr-only")}>
            {state === "loading" && !hits.length && "Searching the top 10,000"}
            {state === "done" && !hits.length && `Nobody called “${q.trim()}” is in the top 10,000. Check the spelling, or try their Steam name.`}
            {state === "done" && hits.length > 0 && `${hits.length} players found`}
            {state === "error" && "The leaderboard isn’t responding. Try again in a minute."}
          </p>
        </div>
      )}
    </div>
  );
}
