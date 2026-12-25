"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import * as M from "framer-motion/m";
import { cn } from "@/lib/utils";
import { KineticText } from "@/components/motion/KineticText";
import { Art } from "@/components/site/Art";
import type { ValMap } from "@/lib/valorant";

const TONE: Record<string, string> = { A: "#FFC700", B: "#FF5A70", C: "#5ED6C4", Mid: "#A79FCB" };
const tone = (area: string) => TONE[area] ?? "#FFFFFF";
const areaName = (area: string) => (/^[ABC]$/.test(area) ? `${area} site` : area);

export function MapAtlas({ maps, start }: { maps: ValMap[]; start: string }) {
  const [id, setId] = useState(start);
  const [area, setArea] = useState<string | null>(null);
  const [spot, setSpot] = useState<string | null>(null);
  const still = useReducedMotion();
  const px = useMotionValue(0), py = useMotionValue(0);
  const rotateY = useTransform(useSpring(px, { stiffness: 80, damping: 18 }), (v) => (still ? 0 : v * 16));
  const rotateX = useTransform(useSpring(py, { stiffness: 80, damping: 18 }), (v) => (still ? 0 : 20 - v * 16));
  const m = maps.find((x) => x.id === id) ?? maps[0];
  const areas = Array.from(new Set(m.callouts.map((c) => c.area))).sort((a, b) => Number(!TONE[a]) - Number(!TONE[b]) || a.localeCompare(b));

  const pick = (next: string) => {
    setId(next); setArea(null); setSpot(null);
    window.history.replaceState(null, "", `/valorant/maps?map=${next}`);
  };

  return (
    <>
      <div role="group" aria-label="Choose a map" className="flex h-auto snap-x overflow-x-auto bg-ink md:h-[66svh] md:min-h-[28.75rem] md:overflow-hidden md:gap-1 md:px-[3.5svh]">
        {maps.map((x) => {
          const on = x.id === m.id;
          return (
            <button key={x.id} onClick={() => pick(x.id)} aria-pressed={on}
              className={cn("group relative h-56 w-40 shrink-0 snap-center overflow-hidden text-white transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] md:h-full md:w-auto md:shrink md:basis-0 md:-skew-x-[6deg]", on ? "w-72 md:grow-[9]" : "md:grow md:hover:grow-[1.8]")}>
              {on && <Art key="wide" src={x.splash} alt="" fill priority sizes="(max-width:767px) 400px, 85vw" className="z-[1] object-cover md:skew-x-[6deg] md:scale-[1.12]" />}
              <Image src={x.strip} alt="" fill sizes="(max-width:767px) 160px, 320px" className={cn("object-cover transition duration-700 md:skew-x-[6deg] md:scale-[1.35]", on ? "" : "brightness-50 saturate-50 group-hover:brightness-90 group-hover:saturate-100")} />
              <span className={cn("d absolute bottom-4 left-4 z-[2] whitespace-nowrap transition-all duration-500 md:bottom-6", on ? "text-4xl md:left-10 md:text-[clamp(3rem,5.6vw,6.8rem)] md:[font-stretch:120%]" : "text-2xl md:left-1/2 md:origin-left md:-rotate-90 md:text-[clamp(1.2rem,1.9vw,2.1rem)]", "[text-shadow:0_4px_24px_rgba(0,0,0,.55)]")}>{x.name}</span>
            </button>
          );
        })}
      </div>

      <div className="relative isolate grid overflow-hidden bg-[#120E22] text-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]"
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); px.set((e.clientX - r.left) / r.width - 0.5); py.set((e.clientY - r.top) / r.height - 0.5); }}>
        <Art key={m.id + "bg"} src={m.splash} alt="" fill sizes="1px" className="-z-10 scale-110 object-cover opacity-30 blur-2xl" />
        <div className="bleed-l order-2 py-8 pr-4 md:py-14 lg:order-1">
          <KineticText key={m.id} as="h2" rest={100} className="d text-[clamp(2rem,3.4vw,4rem)]">{`${m.callouts.length} callouts`}</KineticText>
          <p className="mt-3 text-xl">{m.sites.replace(" Sites", " sites")} on {m.name}</p>
          {m.about && <p className="mt-4 max-w-[48ch] text-lg text-haze">{m.about}</p>}
          <div className="mt-8 flex flex-col">
            {areas.map((s) => (
              <div key={s} onPointerEnter={() => setArea(s)} onPointerLeave={() => setArea(null)} className={cn("border-t-2 border-ink-soft py-4 transition-opacity", area && area !== s && "opacity-35")}>
                <h3 className="d text-2xl" style={{ color: tone(s) }}>{areaName(s)}</h3>
                <ul className="mt-2 flex flex-wrap gap-x-1 gap-y-1">
                  {m.callouts.filter((c) => c.area === s).map((c) => (
                    <li key={c.name}>
                      <button onPointerEnter={() => setSpot(s + c.name)} onPointerLeave={() => setSpot(null)} onFocus={() => setSpot(s + c.name)} onBlur={() => setSpot(null)} onClick={() => setSpot(s + c.name)}
                        className={cn("px-2.5 py-1", spot === s + c.name ? "bg-white text-ink" : "bg-ink-soft")}>{c.name}</button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="order-1 flex items-center justify-center p-4 md:p-10 lg:order-2">
          <AnimatePresence mode="wait" initial={false}>
            <M.div key={m.id} initial={{ opacity: 0, y: 90, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative aspect-square w-full max-w-[62.5rem] [perspective:1500px]">
              <M.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateX, rotateY }}>
              <Image src={m.minimap} alt="" aria-hidden fill sizes="(max-width:1024px) 100vw, 60vw" className="object-contain opacity-60 brightness-0 [transform:translateZ(-46px)]" />
              <Image src={m.minimap} alt={`${m.name} from above`} fill sizes="(max-width:1024px) 100vw, 60vw" className="object-contain brightness-125" />
              {m.callouts.map((c) => {
                const key = c.area + c.name, on = spot === key, dim = (area && area !== c.area) || (spot && !on);
                return (
                  <span key={key} aria-hidden onPointerEnter={() => setSpot(key)} onPointerLeave={() => setSpot(null)} className={cn("absolute transition-[opacity,transform] duration-300", dim ? "opacity-20" : "", on && "z-10")} style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%`, transform: `translate(-50%,-50%) translateZ(${on ? 70 : 26}px)` }}>
                    <span className={cn("mx-auto block size-3 rounded-full ring-2 ring-ink sm:hidden", on && "hidden")} style={{ background: tone(c.area) }} />
                    <span className={cn("whitespace-nowrap px-2 py-1 text-[clamp(.8rem,.95vw,1.05rem)] font-bold leading-tight text-ink", on ? "block text-xl" : "hidden sm:block")} style={{ background: tone(c.area) }}>{c.name}</span>
                  </span>
                );
              })}
              </M.div>
            </M.div>
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
