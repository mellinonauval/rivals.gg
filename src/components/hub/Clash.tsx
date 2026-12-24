"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { calm, gsap, useGSAP } from "@/components/motion/gsap";
import { introOn, onEnter } from "@/components/motion/intro";
import { Smoke } from "@/components/valorant/Smoke";
import { tonesFor } from "@/lib/smoke";
import type { Agent } from "@/lib/valorant";
import { LedWall } from "./LedWall";

export interface Live { rank: number; name: string; score: string }

/**
 * The logo's V at full size. --x is where the blade crosses the middle of the stage (percent),
 * --tilt how far it leans. Point at a side and the blade gives way.
 */
export function Clash({ live, agents }: { live: Live[]; agents: Agent[] }) {
  const ref = useRef<HTMLElement>(null);
  const push = useRef<(v: number) => void>(() => {});
  const [turn, setTurn] = useState(0);
  const agent = agents[turn % agents.length];
  const segments = useMemo(() => (live.length ? live.flatMap((e) => [
    { text: `${e.rank} `, color: "#FFC700" }, { text: `${e.name} `, color: "#FFFFFF" }, { text: `${e.score}     `, color: "#FFC700" },
  ]) : [{ text: "THE FINALS     ", color: "#FFFFFF" }]), [live]);

  // VALORANT's side keeps changing agents, and the smoke with them.
  useEffect(() => {
    if (calm()) return;
    const t = setInterval(() => { if (!document.hidden && ref.current && ref.current.getBoundingClientRect().bottom > 100) setTurn((n) => n + 1); }, 4500);
    return () => clearInterval(t);
  }, []);

  useGSAP(() => {
    const el = ref.current!;
    if (calm()) { push.current = (v) => el.style.setProperty("--x", String(v)); return; }
    const state = { x: 50 };
    const to = gsap.quickTo(state, "x", { duration: 0.8, ease: "power3.out", onUpdate: () => el.style.setProperty("--x", state.x.toFixed(2)) });
    push.current = (v) => { to(v); };

    // The strike: the blade comes down, the two worlds jolt apart.
    // After the opening, the blade is already down: join the timeline at the jolt.
    const cut = introOn();
    const strike = gsap.timeline({ paused: true })
      .fromTo("[data-blade]", { "--cut": 0 }, { "--cut": 1, duration: 0.42, ease: "power4.in" }, 0.1)
      .fromTo("[data-side=left] [data-shove]", { x: 90 }, { x: 0, duration: 1.1, ease: "elastic.out(1,0.5)" }, 0.5)
      .fromTo("[data-side=right] [data-shove]", { x: -90 }, { x: 0, duration: 1.1, ease: "elastic.out(1,0.5)" }, 0.5)
      .fromTo("[data-title]", { yPercent: 115 }, { yPercent: 0, duration: 0.8, ease: "expo.out", stagger: 0.08 }, 0.45);
    if (cut) strike.time(0.53);
    return onEnter(() => { strike.play(); });
  }, { scope: ref });

  const lean = (side: "left" | "right" | null) => push.current(side === "left" ? 63 : side === "right" ? 37 : 50);

  return (
    <section ref={ref} id="stage" aria-label="Choose a game" className="clash relative h-[calc(100svh-148px)] min-h-[560px] overflow-hidden bg-ink text-white" onPointerLeave={() => lean(null)}>
      <Link href="/valorant" data-side="right" aria-label="VALORANT: agents, weapons and maps" onPointerEnter={(e) => e.pointerType === "mouse" && lean("right")} onFocus={() => lean("right")} onBlur={() => lean(null)} className="absolute inset-0 block overflow-hidden focus-visible:outline-none">
        <Smoke tones={tonesFor(agent)} scale={2} />
        <div className="clash-right absolute">
          <div data-shove className="absolute inset-0">
            <AnimatePresence initial={false}>
              <motion.div key={agent.id} className="absolute inset-0" initial={{ x: 140, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -70, opacity: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
                <Image unoptimized priority decoding="sync" src={agent.portrait} alt="" fill className="object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,.45)]" />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#120E22]/90 to-transparent" />
        <div className="bleed-r absolute bottom-6 right-0 overflow-hidden text-right md:bottom-9">
          <span data-title className="block">
            <span className="d block clash-title-r leading-[.9]">VALORANT</span>
            <span className="mt-1 block text-lg font-semibold md:mt-3 md:text-2xl">Agents, weapons and maps</span>
          </span>
        </div>
      </Link>

      <Link href="/the-finals" data-side="left" aria-label="THE FINALS: live ranks for every season" onPointerEnter={(e) => e.pointerType === "mouse" && lean("left")} onFocus={() => lean("left")} onBlur={() => lean(null)} className="clash-left absolute inset-0 block overflow-hidden bg-studio focus-visible:outline-none">
        <div className="absolute inset-x-0 top-0 h-[46%] max-md:[mask-image:linear-gradient(#000_70%,transparent)] md:h-full"><LedWall segments={segments} /></div>
        <div className="clash-cast absolute flex items-end">
          <div data-shove className="flex h-full items-end">
            <Image unoptimized priority src="/images/contestant-heavy-hd.webp" alt="" width={1156} height={2100} className="h-full w-auto max-w-none" />
            <Image unoptimized priority src="/images/contestant-light-hd.webp" alt="" width={726} height={2100} className="-ml-[3%] hidden h-[84%] w-auto max-w-none md:block" />
          </div>
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#4A0410]/90 to-transparent" />
        <div className="clash-name bleed-l absolute overflow-hidden">
          <span data-title className="block">
            <span className="d block whitespace-nowrap clash-title-l leading-[.9]">THE FINALS</span>
            <span className="mt-1 block text-lg font-semibold md:mt-3 md:text-2xl">Live ranks for every season</span>
          </span>
        </div>
      </Link>

      <div data-blade aria-hidden className="clash-blade pointer-events-none absolute inset-0 bg-cash" />
    </section>
  );
}
