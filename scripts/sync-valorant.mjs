/**
 * Refreshes src/data/valorant.json and the artwork in public/valorant from the community API at valorant-api.com.
 * Run after a VALORANT patch: npm run sync:valorant
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { artSizes } from "./art-sizes.mjs";

const API = "https://valorant-api.com/v1";
const get = async (p) => {
  const res = await fetch(`${API}/${p}`);
  if (!res.ok) throw new Error(`${p}: HTTP ${res.status}`);
  return (await res.json()).data;
};
const slug = (x) => x.displayName.toLowerCase().replace(/[^a-z0-9]/g, "");
const last = (s) => (s ? s.split("::").pop() : null);
/** Descriptions carry the game's own colour tags, e.g. <debuffred>. */
const plain = (s) => (s ?? "").replace(/<[^>]*>/g, "").replace(/\r/g, "").trim();
const cents = (n) => Math.round(n * 100) / 100;
const round = (n) => Math.round(n * 1e6) / 1e6;

export async function sync(root = process.cwd()) {
  const [version, agents, weapons, maps] = await Promise.all([
    get("version"), get("agents?isPlayableCharacter=true"), get("weapons"), get("maps"),
  ]);

  const data = {
    patch: version.branch.replace("release-", ""),
    synced: new Date().toISOString().slice(0, 10),
    agents: agents.map((a) => ({
      id: slug(a),
      name: a.displayName, role: a.role?.displayName ?? "", about: plain(a.description),
      portrait: `/valorant/agents/${slug(a)}.webp`, icon: a.displayIcon,
      colors: (a.backgroundGradientColors ?? []).map((c) => `#${c.slice(0, 6)}`),
      abilities: a.abilities.filter((x) => x.displayIcon && x.slot !== "Passive")
        .map((x) => ({ slot: x.slot, name: x.displayName.trim(), about: plain(x.description), icon: x.displayIcon })),
    })).sort((x, y) => x.name.localeCompare(y.name)),
    weapons: weapons.filter((w) => w.weaponStats).map((w) => ({
      id: w.displayName.toLowerCase(), name: w.displayName, category: last(w.category), cost: w.shopData?.cost ?? 0, icon: w.displayIcon,
      fireRate: round(w.weaponStats.fireRate), magazine: w.weaponStats.magazineSize, reload: round(w.weaponStats.reloadTimeSeconds),
      wall: last(w.weaponStats.wallPenetration), pellets: Math.max(1, w.weaponStats.shotgunPelletCount ?? 1),
      damage: w.weaponStats.damageRanges.map((r) => ({ from: r.rangeStartMeters, to: r.rangeEndMeters, head: cents(r.headDamage), body: cents(r.bodyDamage), legs: cents(r.legDamage) })),
    })),
    maps: maps.filter((m) => m.displayIcon && m.tacticalDescription).map((m) => ({
      id: m.displayName.toLowerCase(), name: m.displayName, sites: m.tacticalDescription, about: m.narrativeDescription ?? "", coordinates: m.coordinates ?? "",
      path: m.mapUrl, splash: `/valorant/maps/${slug(m)}.webp`, strip: m.listViewIconTall ?? m.splash, minimap: m.displayIcon,
      callouts: (m.callouts ?? []).map((c) => ({
        name: c.regionName, area: c.superRegionName,
        x: round(c.location.y * m.xMultiplier + m.xScalarToAdd), y: round(c.location.x * m.yMultiplier + m.yScalarToAdd),
      })),
    })).sort((x, y) => x.name.localeCompare(y.name)),
  };
  // The originals are 1 to 2 MB PNGs. Shrinking them here keeps the site quick.
  const art = [
    ...agents.map((a) => ["agents", slug(a), a.fullPortrait, 1600]),
    ...maps.filter((m) => data.maps.some((x) => x.id === slug(m))).map((m) => ["maps", slug(m), m.splash, 1920]),
    ["maps", "range", maps.find((m) => m.displayName === "The Range")?.splash, 1920],
  ].filter(([, , url]) => url);
  for (const [dir, name, url, width] of art) {
    const out = path.join(root, "public", "valorant", dir);
    await mkdir(out, { recursive: true });
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
    await sharp(Buffer.from(await res.arrayBuffer())).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(out, `${name}.webp`));
  }

  await artSizes(root);

  const file = path.join(root, "src", "data", "valorant.json");
  await writeFile(file, JSON.stringify(data, null, 1));
  return { file, patch: data.patch, agents: data.agents.length, weapons: data.weapons.length, maps: data.maps.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(await sync());
