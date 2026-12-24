import type { Agent } from "./valorant";

export type RGB = [number, number, number];
/** Deep shadow to lit edge: the five flat tones the smoke is drawn with. */
export type Tones = [RGB, RGB, RGB, RGB, RGB];

export function hueOf(hex: string): [number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return [250, 10];
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, (d / (1 - Math.abs(2 * l - 1))) * 100];
}
function rgb(h: number, s: number, l: number): RGB {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => { const k = (n + h / 30) % 12; return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}
export function tonesFromHue(h: number, s: number): Tones {
  // Shadows lean toward violet so every agent sits in the same world.
  const cool = h + (((255 - h + 540) % 360) - 180) * 0.22;
  return [rgb(cool, s * 0.8, 10), rgb(cool, s, 19), rgb(h, s, 30), rgb(h, s, 41), rgb(h, Math.min(95, s + 22), 72)];
}
export const tonesFor = (a: Agent): Tones => {
  const [h, s] = hueOf(a.colors[0] ?? "#444466");
  return tonesFromHue(h, Math.min(80, Math.max(38, s * 1.2 + 8)));
};
export const css = (c: RGB, alpha = 1) => `rgb(${c.map((v) => Math.round(v * 255)).join(" ")} / ${alpha})`;
