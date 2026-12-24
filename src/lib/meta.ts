/**
 * SAMPLE DATA. No public source publishes class, weapon or gadget stats for THE FINALS yet,
 * so these numbers are placeholders. Swap this file for real data and remove <SampleNote />.
 */
export type ClassId = "LIGHT" | "MEDIUM" | "HEAVY";
export type Tier = "S" | "A" | "B" | "C";

export const CLASS_NAME: Record<ClassId | "ALL", string> = { LIGHT: "Light", MEDIUM: "Medium", HEAVY: "Heavy", ALL: "Every class" };
export const CLASS_COLOR: Record<ClassId, string> = { LIGHT: "#FFC700", MEDIUM: "#E5142D", HEAVY: "#17122B" };

export const CLASSES = [
  {
    id: "LIGHT" as ClassId, blurb: "Fast and fragile. Get in, get the pick, get out.", playstyle: "Hit and run, flanking",
    pickRate: 18.5, winRate: 48.2, avgDamage: 3100, objective: 850, revives: 1.2, survive: "1m 45s", surviveSec: 105,
    attributes: { Mobility: 100, Health: 30, Damage: 90, Utility: 40, Destruction: 20 },
    trend: [46.5, 47.1, 47.9, 48.2], damage: [40, 35, 20, 5],
    weapons: ["XP-54", "V9S", "M11"], gadgets: ["Stun Gun", "Glitch Grenade", "Breach Charge"], loadout: ["XP-54", "Stun Gun", "Breach Charge"],
  },
  {
    id: "MEDIUM" as ClassId, blurb: "The one who brings everybody back.", playstyle: "Support, team core",
    pickRate: 52.4, winRate: 52.4, avgDamage: 4500, objective: 2100, revives: 6.8, survive: "3m 12s", surviveSec: 192,
    attributes: { Mobility: 60, Health: 60, Damage: 70, Utility: 90, Destruction: 50 },
    trend: [51.8, 52.0, 51.5, 52.4], damage: [15, 45, 30, 10],
    weapons: ["FCAR", "AKM", "Model 1887"], gadgets: ["Defibrillator", "Jump Pad", "Gas Mine"], loadout: ["FCAR", "Defibrillator", "Jump Pad"],
  },
  {
    id: "HEAVY" as ClassId, blurb: "Slow, huge, and the wall is optional.", playstyle: "Anchor, demolition",
    pickRate: 29.1, winRate: 51.1, avgDamage: 5800, objective: 1800, revives: 2.1, survive: "4m 05s", surviveSec: 245,
    attributes: { Mobility: 30, Health: 100, Damage: 85, Utility: 60, Destruction: 100 },
    trend: [49.8, 50.3, 50.9, 51.1], damage: [5, 15, 45, 35],
    weapons: ["Lewis Gun", "M60", "SA1216"], gadgets: ["RPG-7", "Dome Shield", "Barricade"], loadout: ["M60", "RPG-7", "Dome Shield"],
  },
];
export type ClassStats = (typeof CLASSES)[number];
export const DAMAGE_RANGES = ["Under 2k", "2k to 4k", "4k to 6k", "Over 6k"];

export interface Weapon {
  name: string; class: ClassId; type: string; tier: Tier;
  pickRate: number; winRate: number; avgDamage: number; avgKills: number; accuracy: number;
  trend: number[]; pairing: string;
  /** Percent of full damage at 0, 10, 20 and 30+ metres. */
  falloff: [number, number, number, number];
}
export const WEAPONS: Weapon[] = [
  { name: "FCAR", class: "MEDIUM", type: "Assault rifle", tier: "S", pickRate: 32.1, winRate: 53.4, avgDamage: 4100, avgKills: 18.5, accuracy: 35, trend: [32, 32, 32.1], pairing: "Defibrillator", falloff: [100, 100, 90, 80] },
  { name: "Lewis Gun", class: "HEAVY", type: "Machine gun", tier: "S", pickRate: 25.4, winRate: 54.2, avgDamage: 4800, avgKills: 21, accuracy: 22, trend: [22, 24, 25.4], pairing: "Dome Shield", falloff: [100, 100, 95, 85] },
  { name: "V9S", class: "LIGHT", type: "Pistol", tier: "S", pickRate: 18.4, winRate: 51.2, avgDamage: 2400, avgKills: 14.2, accuracy: 48, trend: [15, 16, 18.4], pairing: "Stun Gun", falloff: [100, 100, 75, 40] },
  { name: "AKM", class: "MEDIUM", type: "Assault rifle", tier: "A", pickRate: 28.5, winRate: 50.1, avgDamage: 3800, avgKills: 15.2, accuracy: 28, trend: [30, 29, 28.5], pairing: "Healing Beam", falloff: [100, 100, 85, 60] },
  { name: "XP-54", class: "LIGHT", type: "SMG", tier: "A", pickRate: 15.2, winRate: 49.8, avgDamage: 2800, avgKills: 12.5, accuracy: 42, trend: [12, 14, 15.2], pairing: "Cloaking Device", falloff: [100, 80, 50, 20] },
  { name: "SA1216", class: "HEAVY", type: "Shotgun", tier: "A", pickRate: 12.8, winRate: 51.5, avgDamage: 3200, avgKills: 16.8, accuracy: 65, trend: [15, 13, 12.8], pairing: "Mesh Shield", falloff: [100, 40, 10, 0] },
  { name: "Dagger", class: "LIGHT", type: "Melee", tier: "B", pickRate: 8.5, winRate: 48.5, avgDamage: 1200, avgKills: 11.2, accuracy: 100, trend: [6, 7, 8.5], pairing: "Evasive Dash", falloff: [100, 0, 0, 0] },
  { name: "Riot Shield", class: "MEDIUM", type: "Melee", tier: "C", pickRate: 4.2, winRate: 45.2, avgDamage: 1500, avgKills: 6.5, accuracy: 100, trend: [4, 4.1, 4.2], pairing: "Healing Beam", falloff: [100, 0, 0, 0] },
];

export interface Gadget { name: string; class: ClassId | "ALL"; type: string; pickRate: number; winRate: number; effectiveness: number }
export const GADGETS: Gadget[] = [
  { name: "Defibrillator", class: "MEDIUM", type: "Support", pickRate: 85.2, winRate: 54.1, effectiveness: 98 },
  { name: "RPG-7", class: "HEAVY", type: "Lethal", pickRate: 78.4, winRate: 52.8, effectiveness: 92 },
  { name: "Stun Gun", class: "LIGHT", type: "Tactical", pickRate: 64.5, winRate: 49.2, effectiveness: 85 },
  { name: "Jump Pad", class: "MEDIUM", type: "Tactical", pickRate: 62.1, winRate: 51.5, effectiveness: 88 },
  { name: "Dome Shield", class: "HEAVY", type: "Support", pickRate: 58.7, winRate: 53.4, effectiveness: 90 },
  { name: "Breach Charge", class: "LIGHT", type: "Lethal", pickRate: 45.2, winRate: 48.9, effectiveness: 74 },
  { name: "Gas Mine", class: "ALL", type: "Tactical", pickRate: 38.5, winRate: 50.1, effectiveness: 81 },
  { name: "Goo Grenade", class: "ALL", type: "Tactical", pickRate: 35.8, winRate: 51.2, effectiveness: 76 },
];
export const COMBOS: { name: string; class: ClassId; items: string[]; winRate: number }[] = [
  { name: "Ghost Assassin", class: "LIGHT", items: ["Evasive Dash", "Cloaking Device", "Stun Gun"], winRate: 51.2 },
  { name: "Combat Medic", class: "MEDIUM", items: ["Healing Beam", "Defibrillator", "Jump Pad"], winRate: 55.4 },
  { name: "Immovable Object", class: "HEAVY", items: ["Mesh Shield", "Dome Shield", "RPG-7"], winRate: 54.8 },
];
export const GADGET_USE: { class: ClassId; share: number }[] = [
  { class: "LIGHT", share: 25 }, { class: "MEDIUM", share: 45 }, { class: "HEAVY", share: 30 },
];
