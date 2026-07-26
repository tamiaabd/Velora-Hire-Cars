import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  future: {
    // hover: utilities only apply on devices that truly support hover, so taps on
    // iOS/touch don't leave elements stuck in their hover state.
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        navy: "#002D58",
        gold: "#FACC15",
        backgroundLight: "#F8F9FA",
      },
      boxShadow: {
        panel: "0 18px 45px rgba(0, 45, 88, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
