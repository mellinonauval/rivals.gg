"use client";

import { useRef, useState } from "react";
import { AnimatePresence, LayoutGroup } from "framer-motion";
import * as M from "framer-motion/m";
import { cn } from "@/lib/utils";
import { CLASS_NAME, WEAPONS, type ClassId, type Tier, type Weapon } from "@/lib/meta";
import { Roll } from "@/components/motion/Roll";
import { MiniLine } from "./MiniLine";
import { Range } from "./Range";

const TIERS: { id: Tier; note: string; tone: string }[] = [
  { id: "S", note: "Pick these", tone: "bg-cash text-ink" },
  { id: "A", note: "Strong", tone: "bg-studio text-white" },
  { id: "B", note: "Situational", tone: "bg-ink text-white" },
  { id: "C", note: "For fun", tone: "bg-paper-dim text-ink" },
];
const STRETCH: Record<ClassId, string> = { LIGHT: "68%", MEDIUM: "100%", HEAVY: "145%" };
const FILTERS: (ClassId | "ALL")[] = ["ALL", "LIGHT", "MEDIUM", "HEAVY"];

/** Tier list on the left, the chosen weapon always in view on the right. */
export function TierList() {
  const [filter, setFilter] = useState<ClassId | "ALL">("ALL");
  const [open, setOpen] = useState("FCAR");
  const detail = useRef<HTMLDivElement>(null);
  const shown = WEAPONS.filter((w) => filter === "ALL" || w.class === filter);
  const chosen = shown.find((w) => w.name === open) ?? shown[0];

  const choose = (name: string) => {
    setOpen(name);
    // Below the two-column layout the detail sits above the list, so bring it into view.
    if (window.innerWidth < 1024) detail.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  return (
    <div className="on-paper grid lg:grid-cols-[minmax(0,1.35fr)_minmax(26.25rem,1fr)]">
      <div ref={detail} className="led-light scroll-mt-16 bg-ink text-white lg:order-2">
        <Detail w={chosen} />
      </div>

      <div className="px-4 py-8 md:px-10 bleed-l">
        <div role="group" aria-label="Class" className="mb-6 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}
              className={cn("d px-4 py-3 text-lg", `w-${f}`, filter === f ? "bg-ink text-white" : "bg-white hover:bg-cash")}>
              {f === "ALL" ? "All" : CLASS_NAME[f]}
            </button>
          ))}
        </div>
        <LayoutGroup>
        {TIERS.map((t) => {
          const list = shown.filter((w) => w.tier === t.id);
          if (!list.length) return null;
          return (
            <M.section layout="position" key={t.id} aria-label={`${t.id} tier`} className="mb-3 flex">
              <div className={cn("flex w-16 shrink-0 flex-col justify-between p-3 md:w-40 md:p-5", t.tone)}>
                <span className="d text-4xl md:text-7xl">{t.id}</span>
                <span className="hidden font-semibold md:block">{t.note}</span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-px">
                {list.map((w) => {
                  const on = chosen.name === w.name;
                  return (
                    <button key={w.name} aria-pressed={on} onClick={() => choose(w.name)}
                      className={cn("relative isolate grid min-h-[5.5rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 px-4 py-3 text-left md:grid-cols-[minmax(0,1fr)_120px_110px] md:px-6", on ? "bg-white text-white" : "bg-white transition-[padding] duration-300 hover:bg-cash md:hover:pl-10")}>
                      {on && <M.span layoutId="picked" aria-hidden className="absolute inset-0 -z-10 bg-ink" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
                      <span>
                        <span className={`d w-${w.class} block text-[clamp(1.35rem,2.1vw,2.3rem)]`}>{w.name}</span>
                        <span className={cn("mt-1 block", on ? "text-haze" : "text-mute")}>{w.type}</span>
                      </span>
                      <Falloff w={w} />
                      <span className="text-right"><span className="d block text-2xl [font-stretch:85%] md:text-3xl">{w.pickRate}%</span>picked</span>
                    </button>
                  );
                })}
              </div>
            </M.section>
          );
        })}
        </LayoutGroup>
        <p className="mt-4 text-mute">The shape beside each name is damage kept from point blank to 30 metres.</p>
      </div>
    </div>
  );
}

function Falloff({ w }: { w: Weapon }) {
  const pts = w.falloff.map((v, i) => `${(i / 3) * 100},${40 - v * 0.4}`).join(" ");
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="hidden h-11 w-full md:block" role="img" aria-label={`Keeps ${w.falloff[2]}% damage at 20 metres`}>
      <polygon points={`0,40 ${pts} 100,40`} fill="currentColor" />
    </svg>
  );
}

function Detail({ w }: { w: Weapon }) {
  const facts = [
    ["Win rate", `${w.winRate}%`], ["Kills a match", w.avgKills],
    ["Damage a match", w.avgDamage.toLocaleString("en-US")], ["Accuracy", `${w.accuracy}%`],
  ] as const;
  const lo = Math.min(...w.trend), hi = Math.max(...w.trend), pad = Math.max(1, (hi - lo) * 0.4);
  return (
    <div className="lg:sticky lg:top-16">
      <Range w={w} />
      <div aria-live="polite" className="flex flex-col gap-7 px-4 py-7 md:px-10 bleed-r">
        <div className="overflow-hidden" style={{ containerType: "inline-size" }}>
          <p className="text-xl">{CLASS_NAME[w.class]} {w.type.toLowerCase()}, {w.tier} tier</p>
          <AnimatePresence mode="popLayout" initial={false}>
            <M.h2 key={w.name} initial={{ y: "70%", opacity: 0, fontStretch: "50%" }} animate={{ y: 0, opacity: 1, fontStretch: STRETCH[w.class] }} exit={{ y: "-60%", opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="d mt-1 whitespace-nowrap pb-[.1em]"
              style={{ fontSize: `min(6.5rem, ${(100 / (Math.max(w.name.length, 4) * (w.class === "HEAVY" ? 1 : 0.76))).toFixed(1)}cqw)` }}>{w.name}</M.h2>
          </AnimatePresence>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k} className="border-t-2 border-ink-soft pt-3">
              <dd className="d text-3xl text-cash [font-stretch:88%] xl:text-4xl"><Roll key={w.name} value={String(v)} /></dd>
              <dt className="mt-1 leading-tight text-haze">{k}</dt>
            </div>
          ))}
        </dl>
        <div className="grid gap-8 border-t-2 border-ink-soft pt-4 sm:grid-cols-2">
          <p><span className="text-haze">Pairs best with</span><span className="d mt-2 block text-3xl">{w.pairing}</span></p>
          <div>
            <h3 className="font-bold">Pick rate this week</h3>
            <MiniLine values={w.trend} labels={["Mon", "Tue", "Wed"]} min={lo - pad} max={hi + pad} color="#FF5A70" className="h-16" />
          </div>
        </div>
      </div>
    </div>
  );
}
