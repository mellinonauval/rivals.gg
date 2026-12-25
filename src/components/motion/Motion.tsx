"use client";

import { LazyMotion } from "framer-motion";

const features = () => import("./features").then((m) => m.default);

/** Framer Motion in two parts: a small core with the page, the animation engine right after. */
export const Motion = ({ children }: { children: React.ReactNode }) => <LazyMotion features={features} strict>{children}</LazyMotion>;
