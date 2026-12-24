import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  safelist: ["w-LIGHT", "w-MEDIUM", "w-HEAVY", "w-ALL"],
  theme: {
    extend: {
      colors: {
        studio: { DEFAULT: "#E5142D", deep: "#B80C22" },
        ink: { DEFAULT: "#17122B", soft: "#2A2347" },
        cash: "#FFC700",
        paper: { DEFAULT: "#F3F3F7", dim: "#DFDEE8" },
        mute: "#635D78",
        haze: "#B5AFCB", // muted text on ink
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
