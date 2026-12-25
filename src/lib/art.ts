/**
 * Artwork on this site comes in a few widths, written by scripts/art-sizes.mjs, so a phone never
 * downloads the picture meant for a desktop. Nothing is resized while a visitor waits.
 */
const WIDTHS: Record<string, number[]> = {
  "valorant/agents": [480, 800, 1600],
  "valorant/maps": [640, 1200, 1920],
  "images/contestant-light": [363, 726],
  "images/contestant-medium": [489, 978],
  "images/contestant-heavy": [578, 1156],
};

/** Address of the smallest copy that is about `width` pixels wide or more. Ten percent short is not visible. */
export function artAt(src: string, width: number) {
  const key = Object.keys(WIDTHS).find((k) => src.startsWith(`/${k}`));
  if (!key) return src;
  const all = WIDTHS[key], w = all.find((x) => x >= width * 0.9);
  return !w || w === all[all.length - 1] ? src : src.replace(/\.webp$/, `-${w}.webp`);
}

/** Address of another picture in the same folder, at the size the browser picked for this one. */
export const alike = (img: HTMLImageElement | null | undefined, from: string, to: string) => img?.currentSrc.replace(`/${from}`, `/${to}`) ?? "";
