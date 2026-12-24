"use client";

import { useRef } from "react";
import { calm, gsap, useGSAP } from "./gsap";

/** Scoreboard number: each digit is a reel that rolls to its value. */
export function Roll({ value, className = "" }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    if (calm()) return;
    // Set both ends explicitly: GSAP can't tell a percentage from pixels in the markup's transform.
    gsap.fromTo("[data-reel]", { y: 0, yPercent: 0 }, {
      yPercent: (_, el: HTMLElement) => Number(el.dataset.reel) * -10, duration: 1.3, ease: "expo.out", stagger: 0.07,
      scrollTrigger: { trigger: ref.current, start: "top 100%", once: true },
    });
  }, { scope: ref, dependencies: [value], revertOnUpdate: true });

  return (
    <span ref={ref} className={`inline-flex ${className}`}>
      <span className="sr-only">{value}</span>
      {value.split("").map((c, i) =>
        /\d/.test(c) ? (
          <span key={i} aria-hidden className="inline-block h-[1em] overflow-hidden leading-none">
            <span data-reel={c} className="flex flex-col" style={{ transform: `translateY(-${Number(c) * 10}%)` }}>
              {Array.from({ length: 10 }, (_, n) => <span key={n} className="h-[1em] leading-none">{n}</span>)}
            </span>
          </span>
        ) : <span key={i} aria-hidden className="leading-none">{c}</span>,
      )}
    </span>
  );
}
