"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, LayoutGroup } from "framer-motion";
import * as M from "framer-motion/m";
import { cn } from "@/lib/utils";
import { calm, gsap } from "@/components/motion/gsap";
import { Art } from "@/components/site/Art";
import { artAt } from "@/lib/art";
import { cutout, hit, shotsToKill, timeToKill, bandAt, type Agent, type Gun, type Zone } from "@/lib/valorant";

const CATEGORIES = [["Sidearm", "Sidearms"], ["SMG", "SMGs"], ["Shotgun", "Shotguns"], ["Rifle", "Rifles"], ["Sniper", "Snipers"], ["Heavy", "Machine guns"]] as const;
const ARMOUR = [{ hp: 100, name: "No armour", short: "None" }, { hp: 125, name: "Light armour", short: "Light" }, { hp: 150, name: "Heavy armour", short: "Heavy" }];
const RANGE = "/valorant/maps/range.webp";
/** Where KAY/O's head, body and legs start and end in his artwork, from the top. */
const BANDS: Record<Zone, [number, number]> = { head: [8, 20], body: [20, 52], legs: [52, 99] };
const fmt = (n: number) => String(Math.round(n * 10) / 10);

interface Pop { key: number; x: number; y: number; text: string; crit: boolean }

export function GunRange({ guns, target }: { guns: Gun[]; target: Agent }) {
  const [id, setId] = useState("vandal");
  const [metres, setMetres] = useState(15);
  const [hp, setHp] = useState(150);
  const [zone, setZone] = useState<Zone>("body");
  const [left, setLeft] = useState(150);
  const [result, setResult] = useState<string | null>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const gun = guns.find((g) => g.id === id) ?? guns[0];
  const scene = useRef<HTMLDivElement>(null), dummy = useRef<HTMLDivElement>(null), barrel = useRef<HTMLDivElement>(null);
  const live = useRef({ left: 150, shots: 0, down: false, n: 0 });
  const trigger = useRef<ReturnType<typeof setInterval>>();
  const respawn = useRef<ReturnType<typeof setTimeout>>();
  const aim = useRef<{ x: number; y: number } | null>(null);

  const reset = useCallback(() => {
    clearTimeout(respawn.current);
    live.current = { ...live.current, left: hp, shots: 0, down: false };
    setLeft(hp); setResult(null);
  }, [hp]);
  useEffect(() => { reset(); }, [reset, id, metres]);
  const release = useCallback(() => clearInterval(trigger.current), []);
  useEffect(() => {
    window.addEventListener("pointerup", release); window.addEventListener("pointercancel", release);
    return () => { release(); clearTimeout(respawn.current); window.removeEventListener("pointerup", release); window.removeEventListener("pointercancel", release); };
  }, [release]);

  const shoot = (forced?: Zone) => {
    const s = live.current;
    const box = dummy.current!.getBoundingClientRect(), sc = scene.current!.getBoundingClientRect();
    if (!calm()) {
      gsap.fromTo(barrel.current, { x: -16, rotation: -11 }, { x: 0, rotation: -7, duration: 0.22, ease: "power2.out", overwrite: true });
      gsap.fromTo("[data-flash]", { opacity: 1, scale: 0.6 }, { opacity: 0, scale: 1.5, duration: 0.16, overwrite: true });
    }
    let z = forced ?? null, x = box.left + box.width * 0.48, y = box.top + box.height * ((forced ? (BANDS[forced][0] + BANDS[forced][1]) / 200 : 0.35));
    if (!forced && aim.current) {
      ({ x, y } = aim.current);
      const fx = ((x - box.left) / box.width) * 100, fy = ((y - box.top) / box.height) * 100;
      if (fx > 24 && fx < 74) z = (Object.keys(BANDS) as Zone[]).find((k) => fy >= BANDS[k][0] && fy < BANDS[k][1]) ?? null;
    }
    if (!z || s.down) return;
    setZone(z);
    const dmg = hit(gun, metres, z);
    s.left -= dmg; s.shots += 1; s.n += 1;
    setLeft(Math.max(0, s.left));
    const pop = { key: s.n, x: x - sc.left, y: y - sc.top, text: fmt(dmg), crit: z === "head" };
    setPops((p) => [...p.slice(-7), pop]);
    setTimeout(() => setPops((p) => p.filter((q) => q.key !== pop.key)), 750);
    if (!calm()) gsap.fromTo("[data-dummy]", { x: 7, filter: "brightness(2.4)" }, { x: 0, filter: "brightness(1)", duration: 0.2, overwrite: "auto" });
    if (s.left <= 0.01) {
      s.down = true; release();
      const t = (s.shots - 1) / gun.fireRate;
      setResult(s.shots === 1 ? "One shot" : `${s.shots} shots, ${t.toFixed(2)} s`);
      respawn.current = setTimeout(reset, 1500);
    }
  };
  const press = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    aim.current = { x: e.clientX, y: e.clientY };
    shoot(); release();
    trigger.current = setInterval(() => shoot(), 1000 / gun.fireRate);
  };

  const band = bandAt(gun, metres);
  const near = 1 / (1 + metres / 30);
  const zones: { z: Zone; name: string }[] = [{ z: "head", name: "Head" }, { z: "body", name: "Body" }, { z: "legs", name: "Legs" }];
  const top = [...guns].sort((a, b) => timeToKill(a, metres, zone, hp) - timeToKill(b, metres, zone, hp) || a.cost - b.cost);
  const slowest = Math.max(...top.map((g) => timeToKill(g, metres, zone, hp)));
  const pickGun = (g: string) => { setId(g); scene.current?.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }); };

  return (
    <div className="bg-[#120E22] text-white">
      <div className="lg:grid lg:min-h-[calc(100svh-4rem)] lg:grid-rows-[minmax(26.25rem,1fr)_auto]">
        <div ref={scene} onPointerDown={press} onPointerMove={(e) => { aim.current = { x: e.clientX, y: e.clientY }; }}
          className="relative h-[62svh] cursor-crosshair touch-manipulation select-none overflow-hidden lg:h-auto">
          {/* The practice range, pushed into one ink-and-red duotone so the target reads */}
          <Art src={RANGE} alt="" fill priority sizes="100vw" className="object-cover object-[50%_60%] grayscale" />
          <div aria-hidden className="absolute inset-0 bg-[#D3122B] mix-blend-multiply" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#120E22] via-[#120E22]/25 to-[#120E22]/70" />

          <div className="wrap pointer-events-none absolute inset-x-0 top-8 md:top-10">
            <AnimatePresence mode="wait" initial={false}>
              <M.div key={gun.id} initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.2 }}>
                <h2 className="d text-[clamp(3rem,10vw,12rem)] leading-[.86] [font-stretch:112%]">{gun.name}</h2>
                <p className="mt-3 text-xl font-semibold">{gun.cost ? `${gun.cost.toLocaleString("en-US")} credits` : "Free every round"}</p>
              </M.div>
            </AnimatePresence>
          </div>

          <M.div className="pointer-events-none absolute left-[64%] h-[76%] origin-bottom md:left-[70%] md:h-[104%]" initial={false} animate={{ scale: near, bottom: `${-6 + (1 - near) * 44}%` }} transition={{ type: "spring", stiffness: 130, damping: 20 }} style={{ aspectRatio: "2048/1860", x: "-50%" }}>
            <M.div ref={dummy} className="absolute inset-0" initial={false} animate={result ? { rotate: 78, y: "12%", opacity: 0.25 } : { rotate: 0, y: 0, opacity: 1 }} transition={result ? { duration: 0.45, ease: "easeIn" } : { duration: 0.25 }} style={{ originY: 1 }}>
              <div data-dummy className="absolute inset-0">
                <Art decoding="sync" src={target.portrait} alt={`Practice target at ${metres} metres`} fill sizes="(max-width:767px) 66vw, 60vw" className="object-contain md:drop-shadow-[0_20px_30px_rgba(0,0,0,.6)]" draggable={false} />
                <M.div aria-hidden className="absolute inset-0 bg-cash opacity-60 mix-blend-hard-light" initial={false} animate={{ clipPath: `inset(${BANDS[zone][0]}% 0% ${100 - BANDS[zone][1]}% 0%)` }} transition={{ duration: 0.2 }} style={cutout(artAt(target.portrait, 800))} />
              </div>
            </M.div>
            <div className="absolute left-[22%] right-[26%] top-[1%] origin-bottom" style={{ transform: `scale(${Math.min(1.6, 0.8 / near)})` }}>
              <div className="h-3 -skew-x-[20deg] bg-black/60"><M.div className="h-full bg-white" initial={false} animate={{ width: `${(left / hp) * 100}%` }} transition={{ duration: 0.1 }} /></div>
            </div>
          </M.div>

          <div ref={barrel} aria-hidden className="pointer-events-none absolute -bottom-[2%] left-[1%] w-[46%] max-w-[45rem] -rotate-[7deg]">
            <Image key={gun.id} src={gun.icon} alt="" width={840} height={256} quality={90} priority sizes="(max-width:767px) 46vw, 720px" className="h-auto w-full -scale-x-100 md:drop-shadow-[0_24px_24px_rgba(0,0,0,.6)] brightness-0 invert" />
            <span data-flash className="absolute -right-[7%] top-[14%] size-24 opacity-0 [background:radial-gradient(circle,#fff_12%,#FFC700_30%,transparent_66%)] md:size-36" />
          </div>

          {pops.map((p) => (
            <M.span key={p.key} aria-hidden initial={{ opacity: 1, y: 0, scale: 1.3 }} animate={{ opacity: 0, y: -90, scale: 1 }} transition={{ duration: 0.75, ease: "easeOut" }}
              className={cn("d pointer-events-none absolute text-4xl [text-shadow:0_3px_12px_rgba(0,0,0,.8)] md:text-6xl", p.crit && "text-cash")} style={{ left: p.x + 18, top: p.y - 50 }}>{p.text}</M.span>
          ))}
          <div role="status" className="pointer-events-none absolute left-[70%] top-[30%] -translate-x-1/2">
            <AnimatePresence>{result && (
              <M.p initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 26 }} className="d -skew-x-[10deg] whitespace-nowrap bg-cash px-6 py-3 text-2xl text-ink md:text-5xl">{result}</M.p>
            )}</AnimatePresence>
          </div>
        </div>

        <div className="wrap py-6">
          <div className="grid items-center gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1fr)_auto]">
            <label className="flex items-center gap-5 text-lg font-semibold">
              <span className="shrink-0">Distance</span>
              <input type="range" min={0} max={50} value={metres} onChange={(e) => setMetres(Number(e.target.value))} aria-valuetext={`${metres} metres`} className="range h-10 min-w-0 flex-1" style={{ "--v": `${metres * 2}%` } as React.CSSProperties} />
              <span className="d w-20 text-right text-3xl [font-stretch:88%]">{metres} m</span>
            </label>
            <div role="group" aria-label="Target armour" className="flex gap-1.5">
              {ARMOUR.map((x) => (
                <button key={x.hp} aria-pressed={hp === x.hp} aria-label={x.name} onClick={() => setHp(x.hp)} className={cn("flex-1 -skew-x-[10deg] whitespace-nowrap px-4 py-3 font-semibold", hp === x.hp ? "bg-cash text-ink" : "bg-white/10 hover:bg-white/25")}>
                  <span className="inline-block skew-x-[10deg]"><span className="sm:hidden">{x.short}</span><span className="hidden sm:inline">{x.name}</span></span>
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-label="Where you hit" className="mt-5 grid grid-cols-3 gap-1.5">
            {zones.map(({ z, name }) => {
              const shots = shotsToKill(gun, metres, z, hp);
              return (
                <button key={z} aria-pressed={zone === z} onClick={() => { setZone(z); shoot(z); }} className={cn("p-3 text-left md:flex md:items-end md:justify-between md:gap-4 md:p-5", zone === z ? "bg-cash text-ink" : "bg-white/[.07] hover:bg-white/15")}>
                  <span><span className="block font-semibold">{name}</span><span className="d mt-1 block text-4xl [font-stretch:88%] md:text-7xl">{fmt(band[z])}</span></span>
                  <span className="mt-1 block leading-tight md:text-right md:text-lg">{shots === 1 ? "one shot kills" : `${shots} shots to kill`}</span>
                </button>
              );
            })}
          </div>
          <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-2">
            {[["Shots a second", fmt(gun.fireRate)], ["Magazine", gun.magazine], ["Reload", `${fmt(gun.reload)} s`], ["Through walls", gun.wall?.toLowerCase() ?? "none"]].map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-2"><dt className="text-haze">{k}</dt><dd className="d text-xl [font-stretch:88%]">{v}</dd></div>
            ))}
            <p className="text-haze lg:ml-auto">{gun.pellets > 1 ? `Damage is per pellet. ${gun.pellets} pellets a shot, all counted as hits.` : "Click the target to shoot. Hold for full auto."}</p>
          </dl>
        </div>
      </div>

      {/* The buy menu */}
      <section aria-label="Choose a gun" className="border-t-2 border-white/10">
        <div className="wrap grid gap-x-6 gap-y-10 py-14 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
          {CATEGORIES.map(([key, label]) => (
            <div key={key}>
              <h2 className="d mb-4 text-2xl">{label}</h2>
              <ul className="flex flex-col gap-1.5">
                {guns.filter((g) => g.category === key).sort((a, b) => a.cost - b.cost).map((g) => (
                  <li key={g.id}>
                    <button onClick={() => pickGun(g.id)} aria-pressed={g.id === id} className={cn("group relative flex h-24 w-full flex-col justify-between overflow-hidden p-3 text-left", g.id === id ? "bg-cash text-ink" : "bg-white/[.07] hover:bg-studio")}>
                      <span className="flex justify-between gap-2"><span className="d text-xl">{g.name}</span><span>{g.cost ? g.cost.toLocaleString("en-US") : "Free"}</span></span>
                      <Image src={g.icon} alt="" width={420} height={128} className={cn("ml-auto h-10 w-auto max-w-[85%] -scale-x-100 object-contain transition-transform duration-300 group-hover:-translate-x-2", g.id === id ? "brightness-0" : "brightness-0 invert")} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink">
        <div className="wrap py-16 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="d text-[clamp(2.2rem,6vw,7rem)]">Fastest at {metres} m</h2>
            <p className="max-w-[44ch] text-lg text-haze">Every bullet to the {zone}, against {ARMOUR.find((x) => x.hp === hp)!.name.toLowerCase()}. Change the distance or armour above and the order changes.</p>
          </div>
          <LayoutGroup>
            <ol className="mt-10 grid gap-x-10 lg:grid-cols-2">
              {[top.slice(0, 10), top.slice(10)].map((col, ci) => (
                <li key={ci}><ol start={ci * 10 + 1}>
                  {col.map((g, i) => {
                    const t = timeToKill(g, metres, zone, hp), on = g.id === id;
                    return (
                      <M.li layoutId={`rank-${g.id}`} key={g.id} transition={{ type: "spring", stiffness: 320, damping: 34 }}>
                        <button onClick={() => pickGun(g.id)} aria-pressed={on} className={cn("relative isolate grid h-14 w-full grid-cols-[2rem_minmax(0,1fr)_auto_4.6rem] sm:grid-cols-[2.6rem_minmax(0,1fr)_auto_5.5rem] items-center gap-3 overflow-hidden px-3 text-left", on ? "text-ink" : "hover:text-cash")}>
                          <M.span aria-hidden className={cn("absolute inset-y-1 left-0 -z-10", on ? "bg-cash" : "bg-white/10")} initial={false} animate={{ width: `${on ? 100 : 100 - (slowest ? (t / slowest) * 82 : 0)}%` }} />
                          <span className="d text-lg [font-stretch:80%]">{ci * 10 + i + 1}</span>
                          <span className="d text-2xl">{g.name}</span>
                          <span className="hidden sm:block">{shotsToKill(g, metres, zone, hp) === 1 ? "one shot" : `${shotsToKill(g, metres, zone, hp)} shots`}</span>
                          <span className="d text-right text-2xl [font-stretch:88%]">{t === 0 ? "0 s" : `${t.toFixed(2)} s`}</span>
                        </button>
                      </M.li>
                    );
                  })}
                </ol></li>
              ))}
            </ol>
          </LayoutGroup>
          <p className="mt-8 text-haze">Time from first hit to kill, from damage and fire rate alone. Recoil, spread, burst modes and spin-up aren’t counted.</p>
        </div>
      </section>
    </div>
  );
}
