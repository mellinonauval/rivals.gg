"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ScrollTrigger, calm, gsap, useGSAP } from "@/components/motion/gsap";

export interface Champion { season: number; name: string; href: string; wins: number; reigning: boolean }

export function Banners({ champions }: { champions: Champion[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  // They hang from a rail, so a hard scroll sets them swinging.
  useGSAP(() => {
    if (calm()) return;
    const items = gsap.utils.toArray<HTMLElement>("[data-hang]");
    ScrollTrigger.create({
      trigger: ref.current, start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const v = gsap.utils.clamp(-9, 9, self.getVelocity() / -260);
        if (Math.abs(v) < 1) return;
        gsap.to(items, { rotation: (i) => v * (i % 2 ? 1 : 0.7), duration: 0.35, ease: "power2.out", overwrite: true,
          onComplete: () => { gsap.to(items, { rotation: 0, duration: 2.6, ease: "elastic.out(1.1,0.28)", stagger: 0.03 }); } });
      },
    });
  }, { scope: ref });

  return (
    <div ref={ref} data-in={seen} className="banners overflow-x-auto overflow-y-hidden border-t-[10px] border-ink">
      <ol className="wrap grid min-w-[67.5rem] grid-cols-12 gap-2 md:gap-3">
        {champions.map((c, i) => (
          <li key={c.season} data-hang className="origin-top" style={{ "--i": i } as React.CSSProperties}>
            <Link href={c.href}
              className={cn("banner flex h-[28.75rem] flex-col items-center px-1 pb-14 pt-4 hover:brightness-110 md:h-[37.5rem]", c.wins > 1 ? "bg-cash text-ink" : "bg-ink text-white")}>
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
