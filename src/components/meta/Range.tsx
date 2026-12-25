"use client";

import { useRef } from "react";
import * as M from "framer-motion/m";
import { calm, gsap, useGSAP } from "@/components/motion/gsap";
import type { Weapon } from "@/lib/meta";

const TARGETS = [
  { at: "0 m", left: 13, bottom: 4, h: 78 },
  { at: "10 m", left: 41, bottom: 17, h: 58 },
  { at: "20 m", left: 65, bottom: 27, h: 44 },
  { at: "30 m+", left: 85, bottom: 34, h: 34 },
];
const MASK = "url(/images/contestant-medium-hd-489.webp)";

/** A shooting range: each target fills up with the share of damage that still lands at that distance. */
export function Range({ w }: { w: Weapon }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (calm()) return;
    const tl = gsap.timeline();
    tl.fromTo("[data-flash]", { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.22, ease: "power4.in", transformOrigin: "left" })
      .to("[data-flash]", { opacity: 0, duration: 0.35 })
      .fromTo("[data-target]", { rotation: 0 }, { keyframes: { rotation: [0, 5, -3, 1.5, 0] }, duration: 0.6, stagger: 0.06, transformOrigin: "50% 100%" }, 0.16);
  }, { scope: ref, dependencies: [w.name], revertOnUpdate: true });

  return (
    <div ref={ref} role="img" aria-label={`Damage kept: ${w.falloff.map((v, i) => `${v}% at ${TARGETS[i].at}`).join(", ")}`}
      className="relative h-[18.75rem] overflow-hidden bg-[#0C0918] md:h-[23.75rem]">
      {/* Back wall and floor meet at the horizon */}
      <div aria-hidden className="led absolute inset-x-0 top-0 h-[52%] bg-studio" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[48%] [perspective:420px]">
        <div className="absolute -inset-x-[60%] bottom-0 h-[260%] origin-bottom [transform:rotateX(68deg)] [background:repeating-linear-gradient(0deg,#3A3162_0_3px,transparent_3px_70px),repeating-linear-gradient(90deg,#3A3162_0_3px,transparent_3px_90px),#17122B]" />
      </div>
      <span data-flash aria-hidden className="absolute left-0 top-[46%] h-1 w-full origin-left -rotate-[4deg] bg-cash opacity-0 shadow-[0_0_24px_6px_rgba(255,199,0,.7)]" />
      {TARGETS.map((t, i) => (
        <div key={t.at} aria-hidden className="absolute -translate-x-1/2" style={{ left: `${t.left}%`, bottom: `${t.bottom}%`, height: `${t.h}%`, aspectRatio: "416/893" }}>
          <div data-target className="relative h-full w-full">
            <div className="absolute inset-0 bg-ink" style={{ maskImage: MASK, WebkitMaskImage: MASK, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}>
              <M.div className="absolute inset-x-0 bottom-0 bg-cash" initial={false} animate={{ height: `${w.falloff[i]}%` }} transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.18 + i * 0.06 }} />
            </div>
          </div>
          <span className="absolute bottom-[8%] left-[96%] whitespace-nowrap text-white">
            <span className="d block text-[clamp(1.3rem,1.9vw,2.1rem)] [font-stretch:88%] [text-shadow:0_2px_10px_#0C0918]">{w.falloff[i]}%</span>
            <span className="font-semibold [text-shadow:0_1px_8px_#0C0918]">{t.at}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
