"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import * as M from "framer-motion/m";
import { cn } from "@/lib/utils";
import { KineticText } from "@/components/motion/KineticText";
import { css, tonesFor } from "@/lib/smoke";
import { Art } from "@/components/site/Art";
import { alike, artAt } from "@/lib/art";
import { cutout, type Agent } from "@/lib/valorant";
import { Smoke } from "./Smoke";

const ROLES = ["Duelist", "Initiator", "Controller", "Sentinel"];
const KEY: Record<string, string> = { Ability1: "Q", Ability2: "E", Grenade: "C", Ultimate: "X" };
const ORDER = ["Grenade", "Ability1", "Ability2", "Ultimate"];

export function AgentStage({ agents, start }: { agents: Agent[]; start: string }) {
  const [id, setId] = useState(start);
  const [role, setRole] = useState<string | null>(null);
  const [slot, setSlot] = useState("Ultimate");
  const stage = useRef<HTMLElement>(null);
  const roster = useRef<HTMLDivElement>(null);
  const from = useRef<[number, number]>([0.5, 0.1]);
  const switched = useRef(false); // the first agent is simply there; only changes animate
  const a = agents.find((x) => x.id === id) ?? agents[0];
  const tones = tonesFor(a);
  const accent = css(tones[4]);
  const abilities = ORDER.map((s) => a.abilities.find((x) => x.slot === s)).filter((x) => !!x);
  const ability = abilities.find((x) => x.slot === slot) ?? abilities[0];

  const still = useReducedMotion();
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 70, damping: 18 }), sy = useSpring(py, { stiffness: 70, damping: 18 });
  const k = still ? 0 : 1;
  const nearX = useTransform(sx, (v) => v * -44 * k), nearY = useTransform(sy, (v) => v * -18 * k);
  const midX = useTransform(sx, (v) => v * -90 * k), lateX = useTransform(sx, (v) => v * -150 * k);
  const farX = useTransform(sx, (v) => v * 36 * k);

  const pick = (next: string, el?: Element | null) => {
    if (next === a.id) return;
    if (el && stage.current) {
      const r = el.getBoundingClientRect(), s = stage.current.getBoundingClientRect();
      from.current = [(r.left + r.width / 2 - s.left) / s.width, 1 - (r.top - s.top) / s.height];
    }
    switched.current = true;
    setId(next);
    window.history.replaceState(null, "", `/valorant?agent=${next}`);
  };
  // Fetch the big artwork while the pointer is still on its way to the click.
  const warm = (x: Agent) => { new window.Image().src = alike(stage.current?.querySelector<HTMLImageElement>("[data-portrait]"), a.id, x.id); };
  const step = (d: number) => {
    const list = role ? agents.filter((x) => x.role === role) : agents;
    const next = list[(list.findIndex((x) => x.id === a.id) + d + list.length) % list.length];
    const el = roster.current?.querySelector<HTMLElement>(`[data-id="${next.id}"]`);
    pick(next.id, el);
    el?.focus({ preventScroll: true });
  };
  useEffect(() => {
    const el = roster.current, b = el?.querySelector<HTMLElement>(`[data-id="${a.id}"]`);
    if (el && b) el.scrollTo({ left: b.offsetLeft - el.clientWidth / 2 + b.clientWidth / 2, behavior: "smooth" });
  }, [a.id]);

  const size = (narrow: boolean) => `min(${((narrow ? 92 : 95) / (Math.max(a.name.length, 4) * 0.735)).toFixed(2)}cqw, calc(${narrow ? 24 : 51} * var(--svh)))`;

  return (
    <section ref={stage} aria-label="Agents" className="relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden text-white desk:h-[calc(100svh-4rem)] desk:min-h-[43.75rem]"
      style={{ background: css(tones[1]), containerType: "inline-size" }}
      onPointerMove={(e) => { px.set(e.clientX / window.innerWidth - 0.5); py.set(e.clientY / window.innerHeight - 0.5); }}>
      <Smoke tones={tones} from={from} />

      {/* Name fills the width and stands behind the agent */}
      <M.div style={{ x: farX, "--n": size(false), "--nm": size(true) } as unknown as React.CSSProperties} className="pointer-events-none absolute inset-x-0 top-[7svh] flex justify-center desk:top-[5svh]">
        <KineticText key={a.id} rest={105} max={118} reach={260} className="d pointer-events-auto whitespace-nowrap leading-[.86] text-[length:var(--nm)] desk:text-[length:var(--n)]">{a.name}</KineticText>
      </M.div>

      {/* The agent, with two flat afterimages trailing behind */}
      <div aria-hidden className="pointer-events-none relative h-[58svh] desk:absolute desk:inset-x-0 desk:top-[3%] desk:h-[128%]">
        <AnimatePresence initial={false}>
          <M.div key={a.id} className="absolute inset-0" exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.18 }}>
            {[{ x: lateX, tone: tones[2], d: 0.16, shift: "7%" }, { x: midX, tone: tones[4], d: 0.08, shift: "3.2%" }].map((e, i) => (
              <M.div key={i} style={{ x: e.x }} className="absolute inset-0">
                <M.div className="absolute inset-0" initial={still ? false : { x: "-45%", opacity: 0 }} animate={{ x: i ? `-${e.shift}` : e.shift, opacity: 1 }} transition={{ duration: 0.75, delay: e.d, ease: [0.16, 1, 0.3, 1] }}
                  >
                  <div className="absolute inset-0" style={{ background: css(e.tone), ...cutout(artAt(a.portrait, 800)) }} />
                </M.div>
              </M.div>
            ))}
            <M.div style={{ x: nearX, y: nearY }} className="absolute inset-0">
              <M.div className="absolute inset-0" initial={still ? false : { x: "-30%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                <Art data-portrait decoding="sync" src={a.portrait} alt="" fill priority sizes="(max-width:767px) 66vw, 75vw" className="object-contain" />
              </M.div>
            </M.div>
          </M.div>
        </AnimatePresence>
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%]" style={{ background: `linear-gradient(to top, ${css(tones[0], 0.96)} 18%, ${css(tones[0], 0.55)} 52%, transparent)` }} />

      <div className="wrap relative mt-auto grid gap-x-10 gap-y-8 pb-6 desk:grid-cols-[minmax(0,26.875rem)_1fr_minmax(0,26.875rem)] desk:items-end">
        <M.div key={a.id} initial={still || !switched.current ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.5 }}>
          <p className="d inline-block -skew-x-[10deg] px-4 py-2 text-xl text-ink" style={{ background: accent }}><span className="inline-block skew-x-[10deg]">{a.role}</span></p>
          <p className="mt-4 text-lg leading-snug">{a.about}</p>
        </M.div>
        <div className="desk:col-start-3">
          <div aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <M.div key={a.id + ability.slot} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="desk:flex desk:min-h-[13.125rem] desk:flex-col desk:justify-end">
                <h2 className="d text-[clamp(1.7rem,2.2vw,2.5rem)]" style={{ color: accent }}>{ability.name}</h2>
                <p className="mt-2 line-clamp-6 whitespace-pre-line leading-snug">{ability.about.replace(/\n{2,}/g, "\n")}</p>
              </M.div>
            </AnimatePresence>
          </div>
          <div role="group" aria-label={`${a.name}'s abilities`} className="mt-5 flex gap-1.5">
            {abilities.map((x) => {
              const on = x.slot === ability.slot;
              return (
                <button key={x.slot} onClick={() => setSlot(x.slot)} aria-pressed={on} aria-label={x.name}
                  className={cn("flex h-20 flex-1 -skew-x-[10deg] items-center justify-center gap-3 transition-colors", on ? "text-ink" : "bg-white/15 hover:bg-white/25")} style={on ? { background: accent } : undefined}>
                  <Image src={x.icon} alt="" width={40} height={40} className={cn("size-9 skew-x-[10deg]", on && "brightness-0")} />
                  <kbd className="d hidden skew-x-[10deg] text-lg sm:block">{KEY[x.slot]}</kbd>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="relative pb-5" style={{ background: css(tones[0], 0.96) }}>
        <div role="group" aria-label="Role" className="wrap flex gap-x-6 overflow-x-auto pb-1">
          {[null, ...ROLES].map((r) => (
            <button key={r ?? "all"} aria-pressed={role === r} onClick={() => setRole(r)} className={cn("shrink-0 border-b-[3px] py-1.5 font-semibold", role === r ? "" : "border-transparent text-white/70 hover:text-white")} style={role === r ? { borderColor: accent } : undefined}>
              {r ? `${r}s` : `All ${agents.length}`}
            </button>
          ))}
        </div>
        <div ref={roster} role="group" aria-label="Choose an agent" className="flex h-[6rem] items-end gap-1 overflow-x-auto overflow-y-hidden px-5 pt-3 desk:gap-[3px] desk:overflow-visible desk:px-8"
          onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } }}>
          {agents.map((x) => {
            const on = x.id === a.id, dim = role && x.role !== role, t = tonesFor(x);
            return (
              <button key={x.id} data-id={x.id} onPointerEnter={() => warm(x)} onClick={(e) => pick(x.id, e.currentTarget)} aria-pressed={on} aria-label={x.name} title={x.name}
                className={cn("group relative h-[3.875rem] w-14 shrink-0 -skew-x-[10deg] overflow-hidden transition-all duration-300 ease-out desk:w-0 desk:flex-1", on ? "h-[5.125rem] w-20 desk:flex-[2.1]" : "hover:h-[4.875rem] desk:hover:flex-[1.7]", dim && "opacity-20 grayscale")}
                style={{ background: on ? accent : css(t[2]) }}>
                <Image src={x.icon} alt="" width={96} height={96} className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 skew-x-[10deg] scale-110 object-cover" />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
