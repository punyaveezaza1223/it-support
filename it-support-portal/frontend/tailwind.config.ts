import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#13293d",
        sky: {
          DEFAULT: "#1b98e0",
          50: "#f0f9ff",
          600: "#0284c7",
          700: "#0369a1"
        },
        sand: "#e8f1f2",
        ember: "#ff6b35"
      },
      fontFamily: {
        sans: ["Kanit", "sans-serif"]
      }
    }
  },
  plugins: []
} satisfies Config;
