import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  safelist: ["w-LIGHT", "w-MEDIUM", "w-HEAVY", "w-ALL"],
  // Hover styles only where there is a real pointer: on touch they would stick after a tap.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        studio: { DEFAULT: "#E5142D", deep: "#B80C22" },
        ink: { DEFAULT: "#17122B", soft: "#2A2347" },
        cash: "#FFC700",
        paper: { DEFAULT: "#F3F3F7", dim: "#DFDEE8" },
        mute: "#544E69",
        haze: "#C6C1D8", // muted text on ink
      },
      fontSize: { sm: ["1rem", "1.45"] },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      addVariant("upright", "@media (orientation: portrait)");
      // Side-by-side layouts: any wide screen, plus a phone held sideways
      addVariant("side", "@media (min-width: 1024px), (max-height: 500px) and (orientation: landscape)");
      // Wide, and not a portrait tablet
      addVariant("desk", "@media (min-width: 1024px) and (orientation: landscape)");
    }),
  ],
};
export default config;
