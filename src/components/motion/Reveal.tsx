"use client";

import { useRef } from "react";
import { calm, gsap, useGSAP } from "./gsap";

/**
 * Scroll-driven entrances for server-rendered markup. Mark children with
 *   data-grow  bars that extend from the left
 *   data-draw  rules and charts that are uncovered left to right
 *   data-pop   points that spring in
 */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (calm()) return;
    const st = { trigger: ref.current, start: "top 78%", once: true };
    const q = gsap.utils.selector(ref);
    if (q("[data-grow]").length) gsap.from(q("[data-grow]"), { scaleX: 0, transformOrigin: "left", duration: 1.1, ease: "expo.out", stagger: 0.07, scrollTrigger: st });
    if (q("[data-draw]").length) gsap.fromTo(q("[data-draw]"), { clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% 0% -20% 0)", duration: 1.5, ease: "power2.inOut", clearProps: "clipPath", scrollTrigger: st });
    if (q("[data-pop]").length) gsap.from(q("[data-pop]"), { scale: 0, opacity: 0, duration: 0.5, ease: "back.out(2.5)", stagger: 0.09, delay: 0.35, scrollTrigger: st });
  }, { scope: ref });
  return <div ref={ref} className={className}>{children}</div>;
}
