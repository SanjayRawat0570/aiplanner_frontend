import type { Config } from "tailwindcss";

// Dark mode via a `.dark` class on <html> (toggled in Phase 4; wired now).
const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Category accent colors reused across the timeline UI.
        category: {
          study: "#6366f1",
          work: "#0ea5e9",
          health: "#10b981",
          personal: "#f59e0b",
          break: "#94a3b8",
          other: "#a855f7",
        },
      },
    },
  },
  plugins: [],
};

export default config;
