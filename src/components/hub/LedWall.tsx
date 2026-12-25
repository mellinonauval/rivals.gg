"use client";

import { useEffect, useRef } from "react";
import { MIN_FRAME, lite, pace } from "@/lib/pace";
import { calm } from "@/components/motion/gsap";
import type { Segment, Wall } from "@/components/home/wall";

/** The LED wall from THE FINALS, on its own: just the marquee, no scroll story. */
export function LedWall({ segments }: { segments: Segment[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    let wall: Wall | null = null, raf = 0, last = 0, seen = true, dead = false;
    const tune = pace((q) => wall?.setQuality(q)), least = lite() ? 48 : MIN_FRAME;
    const loop = (now: number) => {
      raf = 0;
      if (dead || !seen || document.hidden) return;
      if (now - last < least) { raf = requestAnimationFrame(loop); return; }
      tune(now - last);
      wall?.render(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf && wall && seen && !calm()) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const ro = new ResizeObserver(() => { wall?.resize(); if (calm()) wall?.render(0, 0); });
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
    ro.observe(cv); io.observe(cv);
    document.addEventListener("visibilitychange", wake);
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      wall?.pointer(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, e.pointerType === "mouse");
    };
    window.addEventListener("pointermove", move, { passive: true });
    (async () => {
      const family = getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "Impact";
      await document.fonts.load(`800 40px ${family}`).catch(() => {});
      const { createWall } = await import("@/components/home/wall");
      if (dead) return;
      try { wall = createWall(cv, family); if (lite()) wall.setQuality(0.62); else wall.resize(); wall.setText(segments); wall.render(0, 0); wake(); } catch { /* the red behind stays */ }
    })();
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", wake); window.removeEventListener("pointermove", move); wall?.dispose(); };
  }, [segments]);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}
