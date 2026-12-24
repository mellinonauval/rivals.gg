"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search as SearchIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { Search } from "./Search";

const NAV = [
  { name: "Leaderboard", href: "/leaderboards" },
  { name: "Classes", href: "/meta/classes" },
  { name: "Weapons", href: "/meta/weapons" },
  { name: "Gadgets", href: "/meta/gadgets" },
];

export function Header() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [overStage, setOverStage] = useState(true);
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // On the home page the header floats over the stage until the stage scrolls away.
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
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPanel("search"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className={cn("top-0 z-50 w-full text-white transition-colors", home ? "fixed" : "sticky", home && overStage ? "bg-gradient-to-b from-[#5A0412]/85 to-transparent" : "bg-ink")}>
      <div className="wrap flex h-16 items-center gap-8">
        <Link href="/" aria-label="rivals.gg home" className="shrink-0"><Logo /></Link>
        <span className="hidden text-base font-semibold lg:block">THE FINALS</span>
        <nav aria-label="Main" className="ml-auto hidden gap-7 md:flex lg:gap-9">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname.startsWith(l.href) ? "page" : undefined}
              className={cn("border-b-[3px] border-transparent py-1 text-[1.1rem] font-semibold hover:border-white", pathname.startsWith(l.href) && "border-cash hover:border-cash")}>
              {l.name}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button onClick={() => setPanel("search")} className="grid size-11 place-items-center" aria-label="Find a player">
            <SearchIcon className="size-5" />
          </button>
          <button onClick={() => setPanel("menu")} className="-mr-2 grid size-11 place-items-center md:hidden" aria-label="Open menu">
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
            <Search autoFocus onNavigate={() => setPanel(null)} />
          </div>
        )}
        {panel === "menu" && (
          <nav aria-label="Menu" className="wrap flex flex-col gap-3 pt-8">
            {NAV.map((l, i) => (
              <Link key={l.href} href={l.href} onClick={() => setPanel(null)} className="d py-2 text-4xl" style={{ fontStretch: `${60 + i * 22}%` }}>{l.name}</Link>
            ))}
          </nav>
        )}
      </dialog>
    </header>
  );
}
