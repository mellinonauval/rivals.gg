"use client";

import { useRef } from "react";
import { SplitText, calm, gsap, useGSAP } from "./gsap";

/**
 * Headline whose letters start narrow, open to their resting width, then widen near the pointer.
 * `rest` and `max` are font-stretch percentages (Anybody runs from 50 to 150).
 */
export function KineticText({ as: Tag = "h1", rest = 110, max = 150, reach = 190, className, style, children }: {
  as?: "h1" | "h2" | "p"; rest?: number; max?: number; reach?: number;
  className?: string; style?: React.CSSProperties; children: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP((_, contextSafe) => {
    const el = ref.current!;
    if (calm()) return;
    let off = () => {};
    let dead = false;

    document.fonts.ready.then(contextSafe!(() => {
      if (dead) return;
      const split = SplitText.create(el, { type: "lines,words,chars", linesClass: "whitespace-nowrap", aria: "auto" });
      const chars = split.chars as HTMLElement[];
      const width = chars.map(() => rest);
      gsap.fromTo(chars, { yPercent: 70, opacity: 0, fontStretch: "50%" },
        { yPercent: 0, opacity: 1, fontStretch: `${rest}%`, duration: 0.9, ease: "expo.out", stagger: { amount: 0.35 },
          scrollTrigger: { trigger: el, start: "top 88%", once: true } });

      if (!matchMedia("(hover: hover)").matches) { off = () => split.revert(); return; }
      let mx = -9999, my = -9999, live = false;
      const move = (e: PointerEvent) => {
        mx = e.clientX; my = e.clientY;
        const r = el.getBoundingClientRect();
        const near = mx > r.left - reach && mx < r.right + reach && my > r.top - reach && my < r.bottom + reach;
        if (near && !live) { live = true; gsap.ticker.add(tick); }
      };
      const tick = () => {
        // Read every position first, then write, so the browser lays out once per frame.
        const aim = chars.map((c) => {
          const b = c.getBoundingClientRect();
          const d = Math.hypot(mx - (b.left + b.width / 2), my - (b.top + b.height / 2));
          return rest + (max - rest) * Math.max(0, 1 - d / reach);
        });
        let moving = false;
        chars.forEach((c, i) => {
          const next = width[i] + (aim[i] - width[i]) * 0.16;
          if (Math.abs(next - width[i]) > 0.05) { width[i] = next; c.style.fontStretch = `${next.toFixed(1)}%`; moving = true; }
        });
        if (!moving) { live = false; gsap.ticker.remove(tick); }
      };
      window.addEventListener("pointermove", move, { passive: true });
      off = () => { window.removeEventListener("pointermove", move); gsap.ticker.remove(tick); split.revert(); };
    }));

    return () => { dead = true; off(); };
  }, { scope: ref, dependencies: [children, rest, max] });

  return <Tag ref={ref} className={className} style={{ fontStretch: `${rest}%`, ...style }}>{children}</Tag>;
}
