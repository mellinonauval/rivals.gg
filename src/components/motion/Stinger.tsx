"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { calm, gsap } from "./gsap";

const COLS = 12, ROWS = 7;
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Page change: the new page starts behind a wall of LED panels, which then falls. */
export function Stinger() {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useIso(() => {
    if (first.current) { first.current = false; return; }
    if (calm()) return;
    const el = root.current!;
    const tiles = el.children;
    gsap.killTweensOf(tiles);
    gsap.set(el, { autoAlpha: 1 });
    gsap.set(tiles, { x: 0, y: 0, rotationX: 0, rotationZ: 0, opacity: 1 });
    gsap.to(tiles, {
      y: () => gsap.utils.random(innerHeight * 0.7, innerHeight * 1.3),
      x: () => gsap.utils.random(-120, 120),
      rotationX: () => gsap.utils.random(-260, 260),
      rotationZ: () => gsap.utils.random(-70, 70),
      duration: 0.75, ease: "power2.in",
      stagger: { grid: [ROWS, COLS], from: "end", amount: 0.3 },
      onComplete: () => gsap.set(el, { autoAlpha: 0 }),
    });
  }, [pathname]);

  return (
    <div ref={root} aria-hidden className="pointer-events-none invisible fixed inset-0 z-[90] grid [perspective:1100px]"
      style={{ gridTemplateColumns: `repeat(${COLS},1fr)`, gridTemplateRows: `repeat(${ROWS},1fr)` }}>
      {Array.from({ length: COLS * ROWS }, (_, i) => <span key={i} className="led bg-studio outline outline-1 outline-studio-deep" />)}
    </div>
  );
}
