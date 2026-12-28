import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#0B1220", soft: "#2B3A5E", muted: "#4A5468" },
        paper: { DEFAULT: "#FFFFFF", raised: "#FFFFFF", sunk: "#F5F7FC" },
        line: "#E2E7F2",
        // Button orange: slightly deeper than the brand orange so white text is readable (WCAG AA).
        accent: { DEFAULT: "#CF3F1C", deep: "#B03312" },
        // Brand orange. Kept under its old name so existing classes keep working.
        marigold: { DEFAULT: "#FF5C39", soft: "#FFF1EC", deep: "#C23A1B" },
        moss: { DEFAULT: "#17734A", soft: "#DDF2E7" },
        rose: { DEFAULT: "#C8384F", soft: "#FADDE2" },
        sky: { DEFAULT: "#1A47E5", soft: "#EEF2FF", deep: "#1236B8" },
      },
      fontFamily: {
        display: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: { field: "12px", panel: "16px" },
      boxShadow: {
        lift: "0 1px 2px rgba(11,18,32,.06), 0 8px 24px rgba(11,18,32,.06)",
      },
      keyframes: {
        travel: { "0%": { left: "0%" }, "100%": { left: "var(--travel-to)" } },
        pop: { "0%": { transform: "scale(.6)", opacity: "0" }, "100%": { transform: "scale(1)", opacity: "1" } },
      },
      animation: {
        travel: "travel 2.4s cubic-bezier(.65,0,.35,1) .4s both",
        pop: "pop .35s ease-out both",
      },
    },
  },
  plugins: [],
} satisfies Config;
