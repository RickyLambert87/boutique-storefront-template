/** @type {import('tailwindcss').Config} */
const withOpacity = (varName) => `rgb(var(${varName}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        linen: withOpacity("--color-linen"),
        surface: withOpacity("--color-surface"),
        oat: withOpacity("--color-oat"),
        stone: withOpacity("--color-stone"),
        sage: {
          soft: withOpacity("--color-sage-soft"),
          DEFAULT: withOpacity("--color-sage"),
          deep: withOpacity("--color-sage-deep"),
          hover: withOpacity("--color-sage-hover"),
        },
        bark: {
          DEFAULT: withOpacity("--color-bark"),
          muted: withOpacity("--color-bark-muted"),
          subtle: withOpacity("--color-bark-subtle"),
        },
        espresso: withOpacity("--color-espresso"),
        sand: {
          soft: withOpacity("--color-sand-soft"),
          DEFAULT: withOpacity("--color-sand"),
          deep: withOpacity("--color-sand-deep"),
        },
        clay: withOpacity("--color-clay"),
        terracotta: {
          soft: withOpacity("--color-terracotta-soft"),
          DEFAULT: withOpacity("--color-terracotta"),
          hover: withOpacity("--color-terracotta-hover"),
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "Cambria", "serif"],
        sans: [
          '"Plus Jakarta Sans"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "sans-serif",
        ],
      },
      boxShadow: {
        soft: "0 8px 28px -12px rgba(45, 38, 32, 0.14)",
        card: "0 2px 12px -4px rgba(45, 38, 32, 0.08)",
      },
    },
  },
  plugins: [],
};
