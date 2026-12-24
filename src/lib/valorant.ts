import type { CSSProperties } from "react";
import raw from "@/data/valorant.json";

export interface Ability { slot: string; name: string; about: string; icon: string }
export interface Agent { id: string; name: string; role: string; about: string; portrait: string; icon: string; art: string; colors: string[]; abilities: Ability[] }
export interface DamageBand { from: number; to: number; head: number; body: number; legs: number }
export interface Gun { id: string; name: string; category: string; cost: number; icon: string; fireRate: number; magazine: number; reload: number; wall: string | null; pellets: number; damage: DamageBand[] }
export interface Callout { name: string; area: string; x: number; y: number }
export interface ValMap { id: string; name: string; sites: string; about: string; coordinates: string; path: string; splash: string; strip: string; minimap: string; callouts: Callout[] }

/** Snapshot written by scripts/sync-valorant.mjs. */
export const VALORANT = raw as { patch: string; synced: string; agents: Agent[]; weapons: Gun[]; maps: ValMap[] };

export type Zone = "head" | "body" | "legs";
export const bandAt = (g: Gun, metres: number) => g.damage.find((b) => metres < b.to) ?? g.damage[g.damage.length - 1];
/** Damage of one trigger pull with every pellet landing. */
export const hit = (g: Gun, metres: number, zone: Zone) => bandAt(g, metres)[zone] * g.pellets;
export const shotsToKill = (g: Gun, metres: number, zone: Zone, hp: number) => Math.ceil(hp / hit(g, metres, zone) - 1e-6);
/** Seconds from the first bullet landing to the last one needed. */
export const timeToKill = (g: Gun, metres: number, zone: Zone, hp: number) => (shotsToKill(g, metres, zone, hp) - 1) / g.fireRate;

/** Riot refers to agents and guns by uuid, which is also in every asset address. */
export const uuidOf = (url: string) => url.split("/")[4];

const WIDTHS = [640, 750, 828, 1080, 1200, 1920, 2048, 3840];
/** Remote art through our own address. CSS masks need that: browsers block masks from other sites. */
export const viaNext = (url: string, width = 1080, quality = 75) => `/_next/image?url=${encodeURIComponent(url)}&w=${WIDTHS.find((w) => w >= width) ?? 3840}&q=${quality}`;
/** `mask` styles that cut an element to the shape of a picture. */
export const cutout = (url: string, size = "contain", position = "center"): CSSProperties => {
  const image = `url("${viaNext(url)}")`;
  return { maskImage: image, WebkitMaskImage: image, maskSize: size, WebkitMaskSize: size, maskPosition: position, WebkitMaskPosition: position, maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" };
};
