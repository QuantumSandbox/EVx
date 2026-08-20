/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0F766E",
          light: "#CCFBF1",
          dark: "#115E59",
          50: "#F0FDFA",
          100: "#CCFBF1",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
          800: "#115E59",
          900: "#134E4A",
        },
        secondary: { DEFAULT: "#059669", light: "#ECFDF5", dark: "#065F46", 50: "#ECFDF5" },
        warning: { DEFAULT: "#D97706", light: "#FFFBEB", dark: "#92400E", 50: "#FFFBEB" },
        danger: { DEFAULT: "#E11D48", light: "#FFF1F2", dark: "#9F1239", 50: "#FFF1F2" },
        accent: { DEFAULT: "#6366F1", light: "#EEF2FF", dark: "#4338CA" },
        surface: { DEFAULT: "#ffffff", muted: "#F8FAFC", border: "#E2E8F0" },
        ink: { DEFAULT: "#0F172A", light: "#1E293B", dark: "#0B1220" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: { "2xl": "1rem", "3xl": "1.5rem" },
      boxShadow: {
        soft: "0 1px 3px rgba(15,23,42,0.06), 0 12px 32px rgba(15,23,42,0.06)",
        glow: "0 0 24px rgba(20,184,166,0.18)",
        card: "0 4px 24px rgba(15,23,42,0.07)",
      },
    },
  },
  plugins: [],
};