"use client";

import { Fragment, useState } from "react";
import { cn } from "@/lib/utils";
import { CLASS_NAME, WEAPONS, type ClassId, type Tier, type Weapon } from "@/lib/meta";
import { MiniLine } from "./MiniLine";

const TIERS: { id: Tier; note: string; tone: string }[] = [
  { id: "S", note: "Pick these", tone: "bg-cash text-ink" },
  { id: "A", note: "Strong", tone: "bg-studio text-white" },
  { id: "B", note: "Situational", tone: "bg-ink text-white" },
  { id: "C", note: "For fun", tone: "bg-paper-dim text-ink" },
];
const FILTERS: (ClassId | "ALL")[] = ["ALL", "LIGHT", "MEDIUM", "HEAVY"];

export function TierList() {
  const [filter, setFilter] = useState<ClassId | "ALL">("ALL");
  const [open, setOpen] = useState<string | null>("FCAR");

  return (
    <div className="on-paper wrap py-12 md:py-16">
      <div role="group" aria-label="Class" className="mb-8 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => { setFilter(f); setOpen(null); }}
            className={cn("d px-4 py-3 text-lg", `w-${f}`, filter === f ? "bg-ink text-white" : "bg-white hover:bg-cash")}>
            {f === "ALL" ? "All" : CLASS_NAME[f]}
          </button>
        ))}
      </div>

      {TIERS.map((t) => {
        const list = WEAPONS.filter((w) => w.tier === t.id && (filter === "ALL" || w.class === filter));
        if (!list.length) return null;
        return (
          <section key={t.id} aria-label={`${t.id} tier`} className="mb-3 flex flex-col md:flex-row">
            <div className={cn("flex shrink-0 items-center justify-between gap-3 px-5 py-3 md:w-44 md:flex-col md:items-start md:py-6", t.tone)}>
              <span className="d text-5xl md:text-8xl">{t.id}</span>
              <span className="font-medium">{t.note}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="grid grid-flow-row-dense gap-px sm:grid-cols-2 lg:grid-cols-3">
                {list.map((w) => (
                  <Fragment key={w.name}>
                  <button aria-expanded={open === w.name} onClick={() => setOpen(open === w.name ? null : w.name)}
                    className={cn("flex min-h-44 flex-col justify-between p-5 text-left", open === w.name ? "bg-ink text-white" : "bg-white hover:bg-cash")}>
                    <span className="flex items-start justify-between gap-3">
                      <span className={`d w-${w.class} text-[clamp(1.6rem,2.4vw,2.2rem)]`}>{w.name}</span>
                      <span className="shrink-0 text-right text-sm">{w.type}</span>
                    </span>
                    <span className="flex items-end justify-between gap-4">
                      <Falloff w={w} />
                      <span className="text-right"><span className="d block text-2xl [font-stretch:80%]">{w.pickRate}%</span><span className="text-sm">pick rate</span></span>
                    </span>
                  </button>
                  {open === w.name && <Detail w={w} />}
                  </Fragment>
                ))}
              </div>
            </div>
          </section>
        );
      })}
      <p className="mt-6 text-mute">The small shape on each card is damage kept over distance, from point blank to 30 metres. Choose a weapon for the details.</p>
    </div>
  );
}

function Falloff({ w }: { w: Weapon }) {
  const pts = w.falloff.map((v, i) => `${(i / 3) * 100},${40 - v * 0.4}`).join(" ");
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-11 w-28 overflow-visible" role="img" aria-label={`Keeps ${w.falloff[2]}% damage at 20 metres`}>
      <polygon points={`0,40 ${pts} 100,40`} fill="currentColor" />
    </svg>
  );
}

function Detail({ w }: { w: Weapon }) {
  const facts = [
    ["Win rate", `${w.winRate}%`], ["Kills per match", w.avgKills], ["Damage per match", w.avgDamage.toLocaleString("en-US")],
    ["Accuracy", `${w.accuracy}%`], ["Pairs best with", w.pairing],
  ] as const;
  const lo = Math.min(...w.trend), hi = Math.max(...w.trend), pad = Math.max(1, (hi - lo) * 0.4);
  return (
    <div className="col-span-full grid gap-10 bg-ink p-5 pb-8 text-white md:p-8 lg:grid-cols-[1fr_1.3fr_1fr]">
      <dl className="flex flex-col gap-3">
        {facts.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 border-b border-ink-soft pb-2">
            <dt className="text-haze">{k}</dt><dd className="d text-right text-xl [font-stretch:80%]">{v}</dd>
          </div>
        ))}
      </dl>
      <div>
        <h3 className="font-semibold">Damage kept over distance</h3>
        <MiniLine values={w.falloff} labels={["0 m", "10 m", "20 m", "30 m+"]} min={0} max={100} color="#FFC700" area />
      </div>
      <div>
        <h3 className="font-semibold">Pick rate this week</h3>
        <MiniLine values={w.trend} labels={["Mon", "Tue", "Wed"]} min={lo - pad} max={hi + pad} color="#FF5A70" />
      </div>
    </div>
  );
}
