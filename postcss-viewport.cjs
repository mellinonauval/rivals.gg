/**
 * Browsers from before 2022 don't know svh and dvh and would drop the whole line, leaving sections without
 * a height. This writes the same line with vh in front of it, which newer browsers then override.
 */
const viewportFallback = () => ({
  postcssPlugin: "viewport-fallback",
  Declaration(decl) {
    if (decl.prop.startsWith("--") || !/\d[sdl]vh\b/.test(decl.value) || decl.prev()?.vhFallback) return;
    const copy = decl.cloneBefore({ value: decl.value.replace(/(\d)[sdl]vh\b/g, "$1vh") });
    copy.vhFallback = true;
  },
});
viewportFallback.postcss = true;
module.exports = viewportFallback;
