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
        // Primary text / brand palette
        "primary-text": "#134e4a",
        brand: {
          DEFAULT: "#134e4a",
          dark: "#0d3d3a",
          light: "#0d9488",
          muted: "#5eead4",
        },
        teal: {
          950: "#134e4a",
          900: "#134e4a",
        },
        // Page gradient colors
        "page-from": "#e0f2f1",
        "page-via": "#f3e5f5",
        "page-to": "#e8f5e9",
      },
      fontFamily: {
        // font-sora → Plus Jakarta Sans (headings)
        sora: ["var(--font-sora)", "sans-serif"],
        // font-dm → Poppins (body)
        dm: ["var(--font-dm-sans)", "sans-serif"],
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(19, 78, 74, 0.08), inset 0 1px 0 rgba(255,255,255,0.6)",
        "glass-hover": "0 16px 48px rgba(19, 78, 74, 0.14), inset 0 1px 0 rgba(255,255,255,0.8)",
        "glass-sm": "0 4px 16px rgba(19, 78, 74, 0.06), inset 0 1px 0 rgba(255,255,255,0.5)",
      },
      keyframes: {
        "float-in": {
          "0%": { opacity: "0", transform: "translateY(20px) scale(0.96)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "float-in": "float-in 0.5s ease-out forwards",
        shimmer: "shimmer 2s infinite linear",
      },
    },
  },
  plugins: [],
};

export default config;
