"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { CLASSES, CLASS_COLOR, CLASS_NAME, DAMAGE_RANGES, type ClassId, type ClassStats } from "@/lib/meta";
import { MiniLine } from "./MiniLine";

const SHAPE: Record<ClassId, { w: number; h: number; tall: string; bg: string }> = {
  LIGHT: { w: 315, h: 911, tall: "h-[88%]", bg: "bg-cash" },
  MEDIUM: { w: 416, h: 893, tall: "h-[91%]", bg: "bg-[#FF5A70]" },
  HEAVY: { w: 552, h: 1003, tall: "h-full", bg: "bg-[#A79FCB]" },
};

const ROWS: { label: string; value: (c: ClassStats) => number; show: (c: ClassStats) => string }[] = [
  { label: "Pick rate", value: (c) => c.pickRate, show: (c) => `${c.pickRate}%` },
  { label: "Win rate", value: (c) => c.winRate, show: (c) => `${c.winRate}%` },
  { label: "Damage per match", value: (c) => c.avgDamage, show: (c) => c.avgDamage.toLocaleString("en-US") },
  { label: "Objective score", value: (c) => c.objective, show: (c) => c.objective.toLocaleString("en-US") },
  { label: "Revives per match", value: (c) => c.revives, show: (c) => String(c.revives) },
  { label: "Time alive", value: (c) => c.surviveSec, show: (c) => c.survive },
];

export function ClassCompare({ start }: { start: ClassId }) {
  const [id, setId] = useState<ClassId>(start);
  const cls = CLASSES.find((c) => c.id === id)!;
  const light = id === "LIGHT";

  return (
    <div className="on-paper">
      <div role="group" aria-label="Choose a class" className="flex h-[46svh] min-h-[340px] md:h-[600px]">
        {CLASSES.map((c) => {
          const on = c.id === id, s = SHAPE[c.id];
          return (
            <button key={c.id} onClick={() => setId(c.id)} aria-pressed={on}
              className={cn("group relative min-w-0 overflow-hidden transition-[flex-grow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]", s.bg, on ? "grow-[1.7]" : "grow", "basis-0")}>
              <Image src={`/images/contestant-${c.id.toLowerCase()}.webp`} alt="" width={s.w} height={s.h} sizes="40vw"
                className={cn("absolute bottom-0 left-1/2 w-auto max-w-none -translate-x-1/2 origin-bottom transition duration-500", s.tall, on ? "" : "scale-[.86] opacity-80 group-hover:scale-90 group-hover:opacity-100")} />
              <span className={cn("d absolute inset-x-0 bottom-5 text-white drop-shadow-[0_2px_10px_rgba(23,18,43,.8)]", `w-${c.id}`, on ? "text-[clamp(1.7rem,5vw,4.8rem)]" : "text-[clamp(1.1rem,3vw,2.6rem)]")}>{CLASS_NAME[c.id]}</span>
            </button>
          );
        })}
      </div>

      <section aria-live="polite" className={cn("py-16 md:py-20", light ? "bg-cash text-ink" : id === "MEDIUM" ? "bg-studio text-white" : "bg-ink text-white")}>
        <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <h2 className={`h2 w-${id}`}>{CLASS_NAME[id]}</h2>
            <p className="mt-4 text-2xl">{cls.blurb}</p>
            <p className="mt-2 opacity-85">Plays as: {cls.playstyle.toLowerCase()}</p>
            <h3 className="mt-10 font-semibold">Bring this</h3>
            <ul className={`d w-${id} mt-3 flex flex-col gap-2 text-[clamp(1.5rem,2.6vw,2.4rem)]`}>
              {cls.loadout.map((l) => <li key={l}>{l}</li>)}
            </ul>
            <dl className="mt-10 grid gap-6 sm:grid-cols-2">
              <div><dt className="font-semibold">Best weapons</dt><dd className="mt-1">{cls.weapons.join(", ")}</dd></div>
              <div><dt className="font-semibold">Best gadgets</dt><dd className="mt-1">{cls.gadgets.join(", ")}</dd></div>
            </dl>
          </div>
          <div className="flex flex-col gap-14">
            <div>
              <h3 className="text-xl font-semibold">Win rate, last four weeks</h3>
              <MiniLine values={cls.trend} labels={["Week 1", "Week 2", "Week 3", "This week"]} min={45} max={54} color={light ? "#17122B" : id === "MEDIUM" ? "#FFFFFF" : "#FFC700"} />
            </div>
            <div>
              <h3 className="mb-4 text-xl font-semibold">How much damage they deal in a match</h3>
              {cls.damage.map((v, i) => (
                <div key={i} className="mb-2 flex items-center gap-4">
                  <span className="w-20 shrink-0 text-sm">{DAMAGE_RANGES[i]}</span>
                  <span className={cn("h-7", light ? "bg-ink" : id === "MEDIUM" ? "bg-white" : "bg-cash")} style={{ width: `${v * 1.4}%` }} />
                  <span className="d text-lg [font-stretch:80%]">{v}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-20 md:py-28">
        <h2 className="h2">Side by side</h2>
        <div className="mt-10 grid gap-x-24 gap-y-16 lg:grid-cols-[1.2fr_1fr]">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-ink">
                <td />
                {CLASSES.map((c) => <th key={c.id} scope="col" className={`d w-${c.id} w-[22%] pb-3 text-right text-xs sm:text-base md:text-xl`}>{CLASS_NAME[c.id]}</th>)}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => {
                const top = Math.max(...CLASSES.map(r.value));
                return (
                  <tr key={r.label} className="border-b border-paper-dim">
                    <th scope="row" className="py-4 pr-2 font-medium">{r.label}</th>
                    {CLASSES.map((c) => (
                      <td key={c.id} className="d py-4 text-right text-lg [font-stretch:80%] md:text-2xl">
                        <span className={r.value(c) === top ? "bg-cash px-1.5 py-0.5" : ""}>{r.show(c)}</span>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div>
            <div className="mb-8 flex flex-wrap gap-6">
              {CLASSES.map((c) => (
                <span key={c.id} className="flex items-center gap-2"><span className="size-4 rounded-full" style={{ background: CLASS_COLOR[c.id] }} />{CLASS_NAME[c.id]}</span>
              ))}
            </div>
            {(Object.keys(CLASSES[0].attributes) as (keyof ClassStats["attributes"])[]).map((a) => (
              <div key={a} className="mb-7">
                <p className="mb-2 font-medium">{a}</p>
                <div className="relative mx-3 h-6">
                  <span className="absolute inset-x-0 top-1/2 h-0.5 bg-paper-dim" />
                  {CLASSES.map((c, i) => {
                    const v = c.attributes[a];
                    const twin = CLASSES.slice(0, i).filter((o) => o.attributes[a] === v).length;
                    return <span key={c.id} title={`${CLASS_NAME[c.id]}: ${v}`} className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-paper" style={{ left: `calc(${v}% - ${twin * 14}px)`, background: CLASS_COLOR[c.id] }}><span className="sr-only">{CLASS_NAME[c.id]} {v} of 100</span></span>;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
