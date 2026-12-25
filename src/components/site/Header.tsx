"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search as SearchIcon, X } from "lucide-react";
import { GAMES, gameFor } from "@/lib/games";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { PlayerLookup } from "@/components/valorant/PlayerLookup";
import { Search } from "./Search";

/** `valorantBoard` is true once a Riot key is configured on the server. */
export function Header({ valorantBoard = false }: { valorantBoard?: boolean }) {
  const pathname = usePathname();
  const game = gameFor(pathname);
  const NAV = !game ? [] : game.id === "valorant" && valorantBoard ? [...game.nav, { name: "Leaderboard", href: "/valorant/leaderboards" }] : game.nav;
  const isOn = (href: string) => (href === game?.home ? pathname === href : pathname.startsWith(href));
  const home = pathname === "/" || pathname === "/the-finals"; // pages that open on a full-screen stage
  const [overStage, setOverStage] = useState(true);
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // On stage pages the header floats over the stage until the stage scrolls away.
  useEffect(() => {
    if (!home) return;
    const onScroll = () => {
      const stage = document.getElementById("stage");
      setOverStage(!!stage && stage.getBoundingClientRect().bottom > 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [home]);

  useEffect(() => { setPanel(null); }, [pathname]);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (panel && !el.open) el.showModal();
    if (!panel && el.open) el.close();
  }, [panel]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (game?.playerSearch && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPanel("search"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game?.playerSearch]);

  return (
    <header className={cn("top-0 z-50 w-full text-white transition-colors", home ? "fixed" : "sticky", home && overStage ? "bg-gradient-to-b from-[#17060F]/85 to-transparent" : "bg-ink")}>
      <div className="wrap flex h-16 items-center gap-3 md:gap-8">
        <Link href="/" aria-label="rivals.gg home" className="shrink-0"><Logo className="h-[1.4rem] min-[360px]:h-7 md:h-[1.875rem]" /></Link>
        <nav aria-label="Game" className="hidden md:flex">
          {GAMES.map((g) => (
            <Link key={g.id} href={g.home} aria-current={g.id === game?.id ? "true" : undefined}
              className={cn("whitespace-nowrap px-3.5 py-1.5 text-[.95rem] font-bold", g.id === game?.id ? "bg-white text-ink" : "bg-black/25 text-white hover:bg-black/50")}>{g.name}</Link>
          ))}
        </nav>
        <nav aria-label="Main" className="ml-auto hidden gap-7 lg:flex lg:gap-6 xl:gap-9">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isOn(l.href) ? "page" : undefined}
              className={cn("border-b-[3px] border-transparent py-1 text-[1.1rem] font-semibold hover:border-white", isOn(l.href) && "border-cash hover:border-cash")}>
              {l.name}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          {game?.playerSearch && (
          <button onClick={() => setPanel("search")} className="grid size-11 place-items-center" aria-label="Find a player">
            <SearchIcon className="size-5" />
          </button>
          )}
          <button onClick={() => setPanel("menu")} className="-mr-2 grid size-11 place-items-center lg:hidden" aria-label="Open menu">
            <Menu className="size-6" />
          </button>
        </div>
      </div>

      <dialog data-lenis-prevent ref={dialog} onClose={() => setPanel(null)} aria-label={panel === "menu" ? "Menu" : "Find a player"}
        onClick={(e) => { if (e.target === e.currentTarget) setPanel(null); }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-ink/95 p-0 text-white backdrop:bg-transparent">
        <div className="wrap flex h-16 items-center justify-between">
          <Logo />
          <button onClick={() => setPanel(null)} className="-mr-2 grid size-11 place-items-center" aria-label="Close"><X className="size-6" /></button>
        </div>
        {panel === "search" && (
          <div className="mx-auto max-w-2xl px-4 pt-[10vh]">
            {game?.id === "valorant" ? <PlayerLookup autoFocus onNavigate={() => setPanel(null)} /> : <Search autoFocus onNavigate={() => setPanel(null)} />}
          </div>
        )}
        {panel === "menu" && (
          <div className="wrap pt-6">
          <nav aria-label="Game" className="grid grid-cols-2">
            {GAMES.map((g) => (
              <Link key={g.id} href={g.home} onClick={() => setPanel(null)} aria-current={g.id === game?.id ? "true" : undefined} className={cn("py-3 text-center font-bold", g.id === game?.id ? "bg-white text-ink" : "bg-ink-soft")}>{g.name}</Link>
            ))}
          </nav>
          <nav aria-label="Menu" className="flex flex-col gap-3 pt-8">
            {NAV.map((l, i) => (
              <Link key={l.href} href={l.href} onClick={() => setPanel(null)} className="d py-2 text-4xl" style={{ fontStretch: `${60 + i * 22}%` }}>{l.name}</Link>
            ))}
          </nav>
          </div>
        )}
      </dialog>
    </header>
  );
}
