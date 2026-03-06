import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          yellow: "#FF6A00", // PRIMARY: Vibrant Orange (replaces old yellow)
          orange: "#FF6A00", // Primary vibrant orange
          amber: "#FF9A2A", // Secondary accent amber
          glow: "#FF7A1A",  // Warm orange glow
          red: "#ef4444",   // Combat red (keep for LOSS/kills)
        },
        deep: {
          black: "#0B0B0B", // Deep matte black background
          gray: "#161616",  // Charcoal black panels
          panel: "#1a1a1a", // Dark panel surfaces
        },
      },
      fontFamily: {
        rajdhani: ["var(--font-rajdhani)", "sans-serif"],
        inter: ["var(--font-inter)", "sans-serif"],
        orbitron: ["var(--font-orbitron)", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "esports-panel": "linear-gradient(135deg, rgba(26,26,26,0.9) 0%, rgba(11,11,11,0.9) 100%)",
        // Premium orange gradients
        "orange-primary": "linear-gradient(135deg, #FF6A00, #FF9A2A)",
        "orange-secondary": "linear-gradient(135deg, #FF7A1A, #FF3C00)",
        "orange-glow": "linear-gradient(135deg, #FF9A2A, #FF6A00, #FF3C00)",
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "scanline": "scanline 8s linear infinite",
        "gradient-shift": "gradient-shift 4s ease infinite",
        "border-glow": "border-glow 2s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: ".5" },
        },
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        "gradient-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "border-glow": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
      },
      boxShadow: {
        // Orange glow shadows
        "neon-yellow": "0 0 12px rgba(255, 106, 0, 0.6), 0 0 28px rgba(255, 106, 0, 0.3)",
        "neon-orange": "0 0 12px rgba(255, 106, 0, 0.6), 0 0 28px rgba(255, 106, 0, 0.3)",
        "neon-amber": "0 0 12px rgba(255, 154, 42, 0.6), 0 0 28px rgba(255, 154, 42, 0.3)",
        "neon-red": "0 0 10px rgba(239, 68, 68, 0.5), 0 0 20px rgba(239, 68, 68, 0.3)",
        "panel": "inset 0 1px 1px rgba(255, 255, 255, 0.05), 0 4px 20px rgba(0, 0, 0, 0.5)",
        "card-orange": "0 4px 24px rgba(255, 106, 0, 0.15), 0 1px 4px rgba(0,0,0,0.4)",
      },
    },
  },
  plugins: [],
};
export default config;
