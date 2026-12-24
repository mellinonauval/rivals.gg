"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface Champion { season: number; name: string; href: string; wins: number; reigning: boolean }

export function Banners({ champions }: { champions: Champion[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-in={seen} className="banners overflow-x-auto overflow-y-hidden border-t-[10px] border-ink">
      <ol className="wrap grid min-w-[1080px] grid-cols-12 gap-2 md:gap-3">
        {champions.map((c, i) => (
          <li key={c.season} style={{ "--i": i } as React.CSSProperties}>
            <Link href={c.href}
              className={cn("banner flex h-[460px] flex-col items-center px-1 pb-14 pt-4 hover:brightness-110 md:h-[560px]", c.wins > 1 ? "bg-cash text-ink" : "bg-ink text-white")}>
              <span className="text-sm">{c.reigning ? "Leading" : "Season"}</span>
              <span className="d text-4xl">{c.season}</span>
              <span className="d mt-6 min-h-0 flex-1 whitespace-nowrap [writing-mode:vertical-rl]"
                style={{ fontSize: `min(3.6rem, ${(340 / (c.name.length * 0.72)).toFixed(0)}px)` }}>{c.name}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
