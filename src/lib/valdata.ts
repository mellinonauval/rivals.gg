import raw from "@/data/valorant.json";
import type { Agent, Gun, ValMap } from "./valorant";

/** Snapshot written by scripts/sync-valorant.mjs. Only for server code: pages hand the browser just the parts it shows. */
export const VALORANT = raw as { patch: string; synced: string; agents: Agent[]; weapons: Gun[]; maps: ValMap[] };
