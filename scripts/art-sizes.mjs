/**
 * Writes the smaller copies of the artwork that src/lib/art.ts points to. Keep the widths in step with it.
 * Run on its own with npm run art, and by npm run sync:valorant after a patch.
 */
import { readdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const FOLDERS = [
  { dir: "valorant/agents", widths: () => [480, 800] },
  { dir: "valorant/maps", widths: () => [640, 1200] },
  { dir: "images", widths: (w) => [Math.round(w / 2)] },
];

export async function artSizes(root = process.cwd()) {
  let n = 0;
  for (const { dir, widths } of FOLDERS) {
    const folder = path.join(root, "public", dir);
    for (const file of (await readdir(folder)).filter((f) => f.endsWith(".webp") && !/-\d+\.webp$/.test(f))) {
      const from = path.join(folder, file);
      for (const width of widths((await sharp(from).metadata()).width)) {
        await sharp(from).resize({ width, kernel: "lanczos3" }).webp({ quality: 84, smartSubsample: true }).toFile(from.replace(/\.webp$/, `-${width}.webp`));
        n++;
      }
    }
  }
  return n;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(`${await artSizes()} files written`);
