import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-fredoka)", "sans-serif"],
        sans: ["var(--font-nunito)", "sans-serif"],
        script: ["var(--font-pacifico)", "cursive"],
      },
      colors: {
        sun: {
          50: "#FFFDF4",
          100: "#FEF8DA",
          200: "#FCEEA8",
          300: "#FADF73",
          400: "#F5C242",
          500: "#E5A229",
          600: "#B87A14",
        },
        cocoa: {
          700: "#73563A",
          800: "#5A4129",
          900: "#4A3520",
        },
        girl: {
          50: "#FFF5F9",
          100: "#FDE6EE",
          200: "#F8BBD0",
          300: "#F092B3",
          400: "#E36B95",
          700: "#8C3B5A",
        },
        boy: {
          50: "#F2F9FF",
          100: "#E6F4FD",
          200: "#B6DDF8",
          300: "#7BBCEB",
          400: "#4E9CD8",
          700: "#285478",
        },
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px) rotate(-1deg)" },
          "50%": { transform: "translateY(-12px) rotate(1.5deg)" },
        },
        spinSlow: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        pulseSoft: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.06)" },
        },
        heartbeat: {
          "0%, 100%": { transform: "scale(1)" },
          "15%": { transform: "scale(1.16)" },
          "30%": { transform: "scale(1)" },
          "45%": { transform: "scale(1.12)" },
        },
        fadeSlideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        wiggleSoft: {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
      },
      animation: {
        "float-slow": "floatSlow 6s ease-in-out infinite",
        "spin-slow": "spinSlow 36s linear infinite",
        "pulse-soft": "pulseSoft 2.8s ease-in-out infinite",
        heartbeat: "heartbeat 1.8s ease-in-out infinite",
        "fade-slide-up": "fadeSlideUp 0.45s ease-out both",
        "wiggle-soft": "wiggleSoft 3.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
