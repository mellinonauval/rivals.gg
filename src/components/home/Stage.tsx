"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "@/components/site/Search";
import { num, playerHref, scoreOf, splitName, type Entry } from "@/lib/finals";
import { KineticText } from "@/components/motion/KineticText";
import { calm, gsap, useGSAP } from "@/components/motion/gsap";
import { onEnter } from "@/components/motion/intro";
import type { Segment, Wall } from "./wall";

const CONTESTANTS = [
  { id: "LIGHT", name: "Light", w: 315, h: 911, stretch: "ultra-condensed", size: "h-[min(36svh,66vw)] lg:h-[min(62svh,38vw)]" },
  { id: "MEDIUM", name: "Medium", w: 416, h: 893, stretch: "normal", size: "h-[min(37svh,68vw)] lg:h-[min(65svh,40vw)]" },
  { id: "HEAVY", name: "Heavy", w: 552, h: 1003, stretch: "ultra-expanded", size: "h-[min(41svh,76vw)] lg:h-[min(73svh,45vw)]" },
] as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Sizes fall from first to tenth. Names that would overflow shrink to fit instead of truncating. */
const SIZES = [14, 10.4, 8.4, 6.9, 5.9, 5.2, 4.7, 4.3, 4, 3.8];
function nameStyles(names: string[]) {
  let capD = Infinity, capM = Infinity;
  return names.map((name, i) => {
    const wd = 150 - i * 9, wm = 100 - i * 4;
    const chars = Math.max(name.length, 4);
    // Never let a short name further down outgrow the one above it.
    capD = Math.min(64 / (chars * 0.0068 * wd), capD * 0.93);
    capM = Math.min(61 / (chars * 0.0072 * wm), capM * 0.95);
    return {
      "--wd": `${wd}%`, "--wm": `${wm}%`,
      "--fd": `min(${SIZES[i]}svh, ${capD.toFixed(2)}vw)`,
      "--fm": `min(${Math.max(SIZES[i] * 0.72, 3.4).toFixed(2)}svh, ${capM.toFixed(2)}vw)`,
    } as React.CSSProperties;
  });
}

export function Stage({ top, season }: { top: Entry[]; season: number }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const cast = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const wall = useRef<Wall | null>(null);
  const liveText = useRef<Segment[]>([]);

  useEffect(() => {
    const el = section.current!, cv = canvas.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rows = Array.from(board.current!.querySelectorAll<HTMLElement>("[data-row]"));
    let raf = 0, last = 0, p = -1, seen = true, dead = false;
    let drawn = -1;
    let frames = 0, spent = 0, fullRes = 0, tuned = false;

    // On a slow GPU, try a lower resolution, and keep it only if it actually runs faster.
    const tune = (w: Wall, ms: number) => {
      if (tuned || ++frames <= 20) return; // skip start-up frames
      spent += ms;
      if (frames < 80) return;
      const avg = spent / 60;
      frames = spent = 0;
      if (!fullRes) {
        if (avg < 22) tuned = true;
        else { fullRes = avg; w.setQuality(0.65); }
      } else {
        if (avg > fullRes * 0.8) w.setQuality(1);
        tuned = true;
      }
    };

    const target = () => {
      const r = el.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - innerHeight));
    };

    const layout = (v: number) => {
      const out = clamp((v - 0.03) / 0.2);
      hero.current!.style.visibility = v > 0.38 ? "hidden" : "visible";
      copy.current!.style.opacity = String(1 - clamp(out * 1.6));
      copy.current!.style.transform = `translate3d(0,${-out * 90}px,0)`;
      const fall = clamp((v - 0.08) / 0.26);
      cast.current!.style.transform = `translate3d(0,${fall * fall * 115}%,0) scale(${1 + fall * 0.25})`;
      const mix = clamp((v - 0.26) / 0.18);
      el.style.backgroundColor = `rgb(${199 - mix * 176},${14 + mix * 4},${37 + mix * 6})`;
      board.current!.style.visibility = v > 0.56 ? "visible" : "hidden";
      board.current!.style.opacity = v > 0.56 ? "1" : "0";
      rows.forEach((row, i) => {
        const t = clamp((v - 0.57 - i * 0.016) / 0.06);
        row.style.clipPath = `inset(-20% ${(1 - t) * 100}% -20% 0)`;
      });
    };

    const frame = (now: number) => {
      raf = 0;
      if (dead) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const t = target();
      p = p < 0 ? t : p + (t - p) * Math.min(1, dt * 9);
      if (Math.abs(t - p) < 0.0004) p = t;
      layout(p);
      // The finished scoreboard doesn't move, so it only needs drawing once.
      if (wall.current && !(p > 0.72 && drawn === p)) {
        wall.current.render(p, dt);
        drawn = p;
        tune(wall.current, dt * 1000);
      }
      if (seen && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf && !still && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
    io.observe(el);
    document.addEventListener("visibilitychange", wake);

    const onResize = () => { drawn = -1; wall.current?.resize(); if (still) wall.current?.render(0, 0); };
    const ro = new ResizeObserver(onResize);
    ro.observe(cv);

    (async () => {
      const family = getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "Impact";
      await document.fonts.load(`800 40px ${family}`).catch(() => {});
      const { createWall } = await import("./wall");
      if (dead) return;
      try {
        const w = createWall(cv, family);
        w.resize();
        liveText.current = top.length
          ? top.slice(0, 8).flatMap((e) => [
              { text: `${e.rank} `, color: "#FFC700" },
              { text: `${splitName(e.name).name} `, color: "#FFFFFF" },
              { text: `${num(scoreOf(e) ?? 0)}     `, color: "#FFC700" },
            ])
          : [{ text: "rivals.gg     ", color: "#FFFFFF" }];
        w.setText(liveText.current);
        wall.current = w;
        if (still) w.render(0, 0);
      } catch { /* No WebGL: the red stage, contestants and board still work. */ }
    })();

    if (!still) { layout(target()); wake(); }
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", wake);
      wall.current?.dispose(); wall.current = null;
    };
  }, [top]);

  // Contestants walk on; afterwards they shift with the pointer, nearest one the most.
  useGSAP(() => {
    if (calm()) return;
    const people = gsap.utils.toArray<HTMLElement>("[data-cast]");
    const walk = gsap.from(people, { yPercent: 105, duration: 1.1, ease: "expo.out", stagger: 0.12, delay: 0.15, paused: true });
    const off = onEnter(() => { walk.play(); });
    if (!matchMedia("(hover: hover)").matches) return off;
    const shift = people.map((el) => gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }));
    const move = (e: PointerEvent) => shift.forEach((to, i) => to((e.clientX / innerWidth - 0.5) * -(14 + i * 14)));
    window.addEventListener("pointermove", move, { passive: true });
    return () => { off(); window.removeEventListener("pointermove", move); };
  }, { scope: section });

  const at = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2] as const;
  };
  const feature = (c: (typeof CONTESTANTS)[number] | null) => {
    const w = wall.current;
    if (!w) return;
    if (c) w.setText([{ text: `${c.name}   `, color: "#FFC700" }], c.stretch);
    else w.setText(liveText.current);
  };

  const sizes = nameStyles(top.map((e) => splitName(e.name).name));

  return (
    <section ref={section} id="stage" className="stage relative">
      <div className="stage-pin"
        onPointerMove={(e) => e.pointerType === "mouse" && wall.current?.pointer(...at(e), true)}
        onPointerLeave={() => wall.current?.pointer(0, 0, false)}
        onPointerDown={(e) => wall.current?.hit(...at(e))}>
        <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />

        <div ref={hero} className="stage-hero absolute inset-0 text-white">
          {/* Quiets the LEDs behind the headline */}
          <div aria-hidden className="absolute inset-0 hidden bg-[radial-gradient(ellipse_55%_75%_at_8%_88%,#C70E25_45%,transparent)] lg:block" />
          <div ref={cast} className="absolute inset-x-0 bottom-0 flex origin-bottom items-end justify-center gap-[1vw] lg:left-auto lg:right-[3vw] lg:gap-[1.5vw]">
            {CONTESTANTS.map((c) => (
              <Link key={c.id} href={`/the-finals/classes?class=${c.id.toLowerCase()}`} aria-label={`${c.name} class`}
                onPointerEnter={(e) => e.pointerType === "mouse" && feature(c)}
                onPointerLeave={(e) => e.pointerType === "mouse" && feature(null)}
                data-cast className="group relative flex flex-col items-center">
                <Image src={`/images/contestant-${c.id.toLowerCase()}-hd.webp`} alt="" width={c.w} height={c.h} priority
                  sizes="(max-width:768px) 40vw, 30vw"
                  className={`${c.size} -mb-[2svh] w-auto max-w-none transition-transform duration-300 ease-out group-hover:-translate-y-3 group-focus-visible:-translate-y-3`} />
                <span className={`d w-${c.id} contestant-word absolute bottom-5 text-[clamp(1.4rem,3.1vw,3.2rem)] drop-shadow-[0_2px_10px_rgba(60,0,12,.7)] group-hover:text-cash`}>{c.name}</span>
              </Link>
            ))}
          </div>
          <div ref={copy} className="absolute inset-x-4 top-[88px] mx-auto max-w-xl lg:inset-x-auto lg:bottom-[9svh] lg:left-[max(2.5rem,calc((100%-1840px)/2+3.5rem))] lg:top-auto lg:mx-0 lg:w-[min(33vw,600px)]">
            <KineticText rest={100} max={128} className="d text-[clamp(2.1rem,3.7vw,4.4rem)]">Every contestant in THE FINALS, ranked</KineticText>
            <p className="mt-4 hidden max-w-[36ch] text-xl lg:block">
              Search the top 10,000 of Season {season} and see how they placed in every season before it.
            </p>
            <div className="mt-6 hidden lg:block"><Search up /></div>
            <div className="mt-6 lg:hidden"><Search /></div>
          </div>
        </div>

        <div ref={board} className="board bg-transparent text-white">
          <div className="wrap flex h-full flex-col justify-center pb-[3svh] pt-20">
            <div className="mb-[2svh] flex flex-wrap items-baseline justify-between gap-x-8">
              <h2 className="text-xl font-semibold">Season {season}, right now</h2>
              <Link href="/the-finals/leaderboards" className="link">See all 10,000</Link>
            </div>
            <ol>
              {top.map((e, i) => {
                const { name } = splitName(e.name);
                return (
                  <li key={e.name} data-row>
                    <Link href={playerHref(e.name)} className="group flex items-baseline gap-3 hover:text-cash md:gap-6">
                      <span className="d w-7 shrink-0 text-lg text-haze [font-stretch:70%] md:w-12 md:text-2xl">{e.rank}</span>
                      <span className="d board-name min-w-0 flex-1 whitespace-nowrap py-[.04em]" style={sizes[i]}>{name}</span>
                      <span className="hidden w-24 text-haze md:block">{e.clubTag}</span>
                      <span className="d shrink-0 text-right text-base [font-stretch:80%] md:w-24 md:text-2xl">{num(scoreOf(e) ?? 0)}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
