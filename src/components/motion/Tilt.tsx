"use client";

import { useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import * as M from "framer-motion/m";

/** A card that leans toward the pointer, with a light that follows it. Children can use translateZ. */
export function Tilt({ children, className = "", amount = 9 }: { children: React.ReactNode; className?: string; amount?: number }) {
  const still = useReducedMotion();
  const x = useMotionValue(0.5), y = useMotionValue(0.5);
  const sx = useSpring(x, { stiffness: 180, damping: 18 }), sy = useSpring(y, { stiffness: 180, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-amount, amount]);
  const rotateX = useTransform(sy, [0, 1], [amount, -amount]);
  const lx = useTransform(sx, (v) => v * 100), ly = useTransform(sy, (v) => v * 100);
  const light = useMotionTemplate`radial-gradient(420px circle at ${lx}% ${ly}%, rgba(255,255,255,.28), transparent 70%)`;

  return (
    <div className={`[perspective:1100px] ${className}`}>
      <M.div
        className="group/tilt relative h-full [transform-style:preserve-3d]"
        style={still ? undefined : { rotateX, rotateY }}
        whileHover={still ? undefined : { z: 30 }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          x.set((e.clientX - r.left) / r.width); y.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => { x.set(0.5); y.set(0.5); }}>
        {children}
        <M.span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100" style={{ background: light }} />
      </M.div>
    </div>
  );
}
