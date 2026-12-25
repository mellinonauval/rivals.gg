"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { Logo } from "@/components/site/Logo";
import { gsap } from "./gsap";
import { introOn } from "./intro";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const MIN = 1.7, MAX = 5; // seconds

/**
 * The count grows wider as the page loads while the blade is drawn across it. At 100 the blade cuts:
 * number and screen come apart along the same line that divides the front page underneath.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);

  useIso(() => {
    if (!introOn()) return;
    const html = document.documentElement, el = root.current!;
    const [left, right, blade] = ["left", "right", "blade"].map((k) => el.querySelector<HTMLElement>(`[data-cover=${k}]`)!);
    const counts = Array.from(el.querySelectorAll<HTMLElement>("[data-count]"));
    let phone = false, stage = 0, a = [0, 0], b = [0, 0], edge = 0;

    const strip = (from: number, to: number) => {
      const at = (t: number, s: number) => phone
        ? `${a[0] + (b[0] - a[0]) * t}px ${a[1] + (b[1] - a[1]) * t + s * edge}px`
        : `${a[0] + (b[0] - a[0]) * t + s * edge}px ${a[1] + (b[1] - a[1]) * t}px`;
      blade.style.clipPath = `polygon(${at(from, -1)},${at(from, 1)},${at(to, 1)},${at(to, -1)})`;
    };
    // Same line as .clash in globals.css, carried on to the bottom of the window.
    const measure = () => {
      const w = html.clientWidth, h = innerHeight;
      const rem = parseFloat(getComputedStyle(html).fontSize);
      stage = document.querySelector<HTMLElement>(".clash")?.offsetHeight || (h <= 500 && w > h ? h : Math.max(35 * rem, h - 9.25 * rem));
      phone = h >= w;
      if (phone) { a = [0, stage * 0.56]; b = [w, stage * 0.44]; edge = stage * 0.008; }
      else { a = [w * 0.65, 0]; b = [w * (0.65 - (0.3 * h) / stage), h]; edge = w * 0.009; }
      const A = `${a[0]}px ${a[1]}px`, B = `${b[0]}px ${b[1]}px`;
      left.style.clipPath = phone ? `polygon(0 0,100% 0,${B},${A})` : `polygon(0 0,${A},${B},0 100%)`;
      right.style.clipPath = phone ? `polygon(${A},${B},100% 100%,0 100%)` : `polygon(${A},100% 0,100% 100%,${B})`;
      const size = phone ? Math.min(w * 0.46, h * 0.4) : Math.min(w * 0.29, h * 0.68);
      counts.forEach((c) => { c.style.left = `${(a[0] + b[0]) / 2}px`; c.style.top = `${(a[1] + b[1]) / 2}px`; c.style.fontSize = `${size}px`; });
    };
    measure();

    // What is really being waited for: the display font and every picture above the fold.
    let done = 0, total = 1;
    const tick = () => { done++; };
    const family = getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "Impact";
    document.fonts.load(`800 40px ${family}`).then(tick, tick);
    document.querySelectorAll<HTMLImageElement>("main img").forEach((img) => {
      if (img.loading === "lazy" || !img.getClientRects().length) return;
      total++;
      if (img.complete) tick();
      else { img.addEventListener("load", tick, { once: true }); img.addEventListener("error", tick, { once: true }); }
    });

    let shown = 0, last = -1, open: gsap.core.Timeline | null = null, hurry = false;
    const born = performance.now();
    const draw = () => {
      const n = Math.round(shown * 100);
      strip(0, shown);
      if (n === last) return;
      last = n;
      counts.forEach((c) => { c.textContent = String(n); c.style.fontStretch = `${phone ? 50 + n * 0.42 : 50 + n}%`; });
    };
    const step = (_t: number, ms: number) => {
      const age = (performance.now() - born) / 1000;
      const goal = hurry || age > MAX ? 1 : Math.min(done / total, age / MIN);
      const dt = Math.min(0.05, ms / 1000);
      shown = Math.min(goal, shown + Math.max((goal - shown) * dt * 9, dt * 0.12));
      if (goal === 1 && shown > 0.985) shown = 1;
      draw();
      if (shown === 1) { gsap.ticker.remove(step); cut(); }
    };
    const end = () => html.removeAttribute("data-intro");
    const cut = () => {
      // Apart, at right angles to the blade
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      const nx = phone ? 0 : Math.abs(dy / len), ny = Math.abs(dx / len), far = phone ? innerHeight * 0.75 : html.clientWidth * 0.85;
      const hub = document.querySelector(".clash") && scrollY < 4;
      const s = { from: 0, to: 1 };
      open = gsap.timeline({ onComplete: end })
        .to([left, right], { [phone ? "y" : "x"]: (i: number) => (i ? 1 : -1) * 14, duration: 0.09, ease: "power4.out" }, 0.22)
        .to([left, right], { x: (i) => (i ? 1 : -1) * nx * far, y: (i) => (i ? 1 : -1) * ny * far, duration: 0.85, ease: "expo.in" }, 0.36)
        .call(() => { window.dispatchEvent(new Event("rivals:in")); }, [], 0.88);
      // On the front page the same blade is waiting underneath; elsewhere it leaves the way it came.
      if (!hub) open.to(s, { from: 1, duration: 0.5, ease: "power3.in", onUpdate: () => strip(s.from, 1) }, 0.75);
      else if (!phone) open.to(s, { to: stage / innerHeight, duration: 0.35, ease: "power3.inOut", onUpdate: () => strip(0, s.to) }, 0.4);
    };

    const resize = () => { measure(); strip(0, shown); };
    const skip = () => { hurry = true; };
    const hold = (e: Event) => { if (e.cancelable) e.preventDefault(); e.stopPropagation(); };
    draw();
    gsap.ticker.add(step);
    addEventListener("resize", resize);
    addEventListener("keydown", skip);
    el.addEventListener("pointerdown", skip);
    el.addEventListener("wheel", hold, { passive: false });
    el.addEventListener("touchmove", hold, { passive: false });
    return () => {
      gsap.ticker.remove(step); open?.kill();
      gsap.set([left, right], { clearProps: "transform" });
      removeEventListener("resize", resize); removeEventListener("keydown", skip);
      el.removeEventListener("pointerdown", skip); el.removeEventListener("wheel", hold); el.removeEventListener("touchmove", hold);
    };
  }, []);

  return (
    <div ref={root} aria-hidden className="intro fixed inset-0 z-[95] overflow-hidden">
      <div data-cover="right" className="absolute inset-0 bg-[#120E22] will-change-transform">
        <span data-count className="intro-count text-cash">0</span>
      </div>
      <div data-cover="left" className="led absolute inset-0 bg-studio will-change-transform">
        <span data-count className="intro-count text-white">0</span>
      </div>
      <div data-cover="blade" className="absolute inset-0 bg-cash" />
      <div className="wrap absolute inset-x-0 top-0 flex h-16 items-center"><Logo className="h-[1.4rem] min-[360px]:h-7 md:h-[1.875rem]" /></div>
    </div>
  );
}
