
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pine: {
          50: "#eef6f1",
          100: "#d5eadd",
          200: "#acd5bd",
          300: "#79b995",
          400: "#4a9a6f",
          500: "#2d7d55",
          600: "#1f6444",
          700: "#184f37",
          800: "#123d2b",
          900: "#0b2e22",
          950: "#061a13",
        },
        celeste: { 300: "#a9cdef", 400: "#74acdf", 500: "#4f8fca" },
        gold: { 300: "#ead59a", 400: "#d9b85c", 500: "#c39a35", 600: "#9c7a25" },
        ivory: { 50: "#fbfaf6", 100: "#f5f2ea", 200: "#ebe6d9" },
        ink: { 400: "#7b8580", 500: "#5b6660", 700: "#2a332f", 900: "#111a16" },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(17,26,22,.04), 0 8px 24px -8px rgba(17,26,22,.10)",
        lift: "0 2px 4px rgba(17,26,22,.05), 0 24px 48px -16px rgba(17,26,22,.22)",
        glow: "0 0 0 1px rgba(217,184,92,.35), 0 12px 40px -10px rgba(217,184,92,.45)",
      },
      keyframes: {
        drift: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "33%": { transform: "translate(6%,-8%) scale(1.08)" },
          "66%": { transform: "translate(-5%,6%) scale(.95)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
      },
      animation: {
        drift: "drift 18s ease-in-out infinite",
        "drift-slow": "drift 26s ease-in-out infinite reverse",
        shimmer: "shimmer 3s linear infinite",
        "spin-slow": "spin-slow 40s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
