"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { KineticText } from "@/components/motion/KineticText";
import { CLASSES, CLASS_COLOR, CLASS_NAME, DAMAGE_RANGES, type ClassId, type ClassStats } from "@/lib/meta";
import { SampleNote } from "./MetaHeader";
import { MiniLine } from "./MiniLine";

const SHAPE: Record<ClassId, { w: number; h: number; tall: string; bg: string }> = {
  LIGHT: { w: 315, h: 911, tall: "h-[76%]", bg: "bg-cash" },
  MEDIUM: { w: 416, h: 893, tall: "h-[79%]", bg: "bg-[#FF5A70]" },
  HEAVY: { w: 552, h: 1003, tall: "h-[86%]", bg: "bg-[#A79FCB]" },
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
  const still = useReducedMotion();
  const px = useMotionValue(0);
  const spring = useSpring(px, { stiffness: 90, damping: 18 });
  const near = useTransform(spring, [-0.5, 0.5], still ? [0, 0] : [26, -26]);
  const far = useTransform(spring, [-0.5, 0.5], still ? [0, 0] : [-34, 34]);

  const accent = light ? "#17122B" : id === "MEDIUM" ? "#FFFFFF" : "#FFC700";

  return (
    <div className="on-paper">
      {/* First screen: who they are on the left, what they do on the right */}
      <div className="grid lg:min-h-[calc(100svh-64px)] lg:grid-cols-[1.15fr_1fr]">
        <div className="relative flex h-[74svh] min-h-[480px] flex-col lg:h-auto"
          onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); px.set((e.clientX - b.left) / b.width - 0.5); }} onPointerLeave={() => px.set(0)}>
          <div className="led bleed-l shrink-0 bg-studio py-5 text-white">
            <KineticText rest={108} className="d text-[clamp(2.4rem,5vw,6rem)]">Classes</KineticText>
          </div>
          <div role="group" aria-label="Choose a class" className="flex min-h-0 w-full flex-1">
            {CLASSES.map((c) => {
              const on = c.id === id, s = SHAPE[c.id];
              return (
                <button key={c.id} onClick={() => setId(c.id)} aria-pressed={on}
                  className={cn("group relative min-w-0 basis-0 overflow-hidden transition-[flex-grow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]", s.bg, on ? "grow-[2.1]" : "grow")}>
                  {/* The name stands behind the contestant like a set piece */}
                  <motion.span aria-hidden style={{ x: far }} className="led pointer-events-none absolute inset-0">
                    <span className={cn("d absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-180 whitespace-nowrap text-white/45 transition-[font-size] duration-500 [writing-mode:vertical-rl]", `w-${c.id}`, on ? "text-[min(30svh,21vw)]" : "text-[min(20svh,12vw)]")}>{CLASS_NAME[c.id]}</span>
                  </motion.span>
                  <motion.span style={{ x: near }} className="absolute inset-0">
                  <Image src={`/images/contestant-${c.id.toLowerCase()}-hd.webp`} alt="" width={s.w} height={s.h} priority quality={90} sizes="(max-width:1024px) 70vw, 40vw"
                    className={cn("absolute -bottom-2 left-1/2 w-auto max-w-none origin-bottom -translate-x-1/2 transition duration-500", s.tall, on ? "" : "scale-[.84] opacity-85 group-hover:scale-90 group-hover:opacity-100")} />
                  </motion.span>
                  <span className={cn("d absolute inset-x-0 bottom-0 bg-ink py-3 text-white md:py-4", `w-${c.id}`, on ? "text-[clamp(1.4rem,2.6vw,2.8rem)]" : "text-[clamp(1rem,1.7vw,1.8rem)] group-hover:bg-ink-soft")}>{CLASS_NAME[c.id]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <section aria-live="polite" className={cn("led relative overflow-hidden transition-colors duration-500", light ? "bg-cash text-ink" : id === "MEDIUM" ? "bg-studio text-white" : "bg-ink text-white")}>
          <AnimatePresence mode="wait" initial={false}>
          <motion.div key={id} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }} className="flex h-full flex-col justify-between gap-9 px-4 py-10 md:px-10 bleed-r">
          <div>
            <h2 className={`d w-${id} text-[clamp(2.6rem,5vw,6rem)]`}>{CLASS_NAME[id]}</h2>
            <p className="mt-3 text-[clamp(1.25rem,1.7vw,1.8rem)] leading-snug">{cls.blurb} {cls.playstyle}.</p>
          </div>
          <div className="grid gap-x-12 gap-y-8 border-t-2 border-current pt-6 sm:grid-cols-[1.2fr_1fr]">
            <div>
              <h3 className="font-bold">Bring this</h3>
              <ul className={`d w-${id} mt-3 flex flex-col gap-2 text-[clamp(1.4rem,2vw,2.2rem)]`}>{cls.loadout.map((l) => <li key={l}>{l}</li>)}</ul>
            </div>
            <dl className="flex flex-col gap-4">
              <div><dt className="font-bold">Best weapons</dt><dd>{cls.weapons.join(", ")}</dd></div>
              <div><dt className="font-bold">Best gadgets</dt><dd>{cls.gadgets.join(", ")}</dd></div>
            </dl>
          </div>
          <div className="grid gap-x-12 gap-y-8 border-t-2 border-current pt-6 sm:grid-cols-2">
            <div>
              <h3 className="font-bold">Win rate over four weeks</h3>
              <MiniLine values={cls.trend} labels={["3 ago", "2 ago", "Last", "Now"]} min={45} max={54} color={accent} className="h-24" />
            </div>
            <div>
              <h3 className="mb-4 font-bold">Damage dealt in a match</h3>
              {cls.damage.map((v, i) => (
                <div key={i} className="mb-2 flex items-center gap-3">
                  <span className="w-24 shrink-0">{DAMAGE_RANGES[i]}</span>
                  <span className="flex min-w-0 flex-1 items-center gap-2"><motion.span className="h-7" initial={{ width: 0 }} animate={{ width: `${v * 1.5}%` }} transition={{ duration: 0.7, delay: 0.15 + i * 0.06, ease: [0.16, 1, 0.3, 1] }} style={{ background: accent }} /><span className="d text-lg [font-stretch:85%]">{v}%</span></span>
                </div>
              ))}
            </div>
          </div>
          <SampleNote />
          </motion.div>
          </AnimatePresence>
        </section>
      </div>

      <section className="wrap py-16 md:py-20">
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
