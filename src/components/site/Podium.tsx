"use client";

import { useRef } from "react";
import Link from "next/link";
import { artAt } from "@/lib/art";
import { calm, gsap, useGSAP } from "@/components/motion/gsap";
import { Roll } from "@/components/motion/Roll";
import { cn } from "@/lib/utils";

export interface Place { rank: number; name: string; href: string; club?: string; score?: string }

/** Boxes are real CSS 3D: a front and a lid. Figures are anonymous silhouettes. */
const BOX = [
  { order: "md:order-2", h: "md:h-[16.875rem]", front: "bg-cash text-ink", top: "bg-[#FFE07A]", who: "medium", ar: "416/893" },
  { order: "md:order-1", h: "md:h-[13.4375rem]", front: "bg-ink text-white", top: "bg-[#453B70]", who: "light", ar: "315/911" },
  { order: "md:order-3", h: "md:h-[11.25rem]", front: "bg-white text-ink", top: "bg-white", who: "heavy", ar: "552/1003" },
];

export function Podium({ places }: { places: Place[] }) {
  const ref = useRef<HTMLOListElement>(null);
  useGSAP(() => {
    if (calm()) return;
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    // Third, second, first: the order a host would call them.
    [2, 1, 0].forEach((i, n) => {
      tl.from(`[data-box="${i}"]`, { yPercent: 115, duration: 1 }, 0.15 + n * 0.22)
        .from(`[data-fig="${i}"]`, { yPercent: 100, duration: 0.8 }, 0.55 + n * 0.22);
    });
  }, { scope: ref });

  return (
    <ol ref={ref} className="grid grid-cols-1 items-end gap-2 overflow-hidden md:grid-cols-3 md:gap-5 md:px-4 md:pt-4">
      {places.map((p, i) => {
        const b = BOX[i];
        const mask = `url(${artAt(`/images/contestant-${b.who}-hd.webp`, 300)})`;
        return (
          <li key={p.name} className={b.order}>
            <Link href={p.href} className="group block">
              <span aria-hidden className="relative z-10 -mb-5 hidden h-[15.625rem] items-end justify-center overflow-hidden md:flex">
                <span data-fig={i} className="block h-[15.625rem] bg-[#7A0818] transition-colors duration-300 group-hover:bg-ink"
                  style={{ aspectRatio: b.ar, maskImage: mask, WebkitMaskImage: mask, maskSize: "100% 118%", WebkitMaskSize: "100% 118%", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }} />
              </span>
              <span className="block [perspective-origin:50%_-260px] [perspective:700px]">
              <span data-box={i} className="relative block [transform-style:preserve-3d]">
                <span aria-hidden className={cn("absolute inset-x-0 top-0 hidden h-16 origin-top [transform:rotateX(-90deg)] md:block", b.top)} />
                <span className={cn("relative flex items-center justify-between gap-4 p-4 md:flex-col md:items-stretch md:p-5", b.front, b.h)}>
                  <span className="flex items-start justify-between gap-3">
                    <span className={cn("d", i === 0 ? "text-5xl md:text-8xl" : i === 1 ? "text-4xl md:text-6xl" : "text-4xl")}>{p.rank}</span>
                    <span className="hidden font-semibold md:inline">{p.club}</span>
                  </span>
                  <span className="min-w-0 flex-1 text-right md:flex-none md:text-left" style={{ containerType: "inline-size" }}>
                    <span className="d block truncate pb-1 leading-tight [font-stretch:92%]" style={{ fontSize: `clamp(1.3rem, ${(100 / (Math.max(p.name.length, 6) * 0.68)).toFixed(1)}cqw, 2.9rem)` }}>{p.name}</span>
                    {p.score && <Roll value={p.score} className="d text-xl [font-stretch:90%] md:text-2xl" />}
                  </span>
                </span>
              </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
