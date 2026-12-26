/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        linen: "#f7f4ee",
        surface: "#fffdf9",
        oat: "#ede9df",
        stone: "#d3d1c4",
        sage: {
          soft: "#eef0e6",
          DEFAULT: "#8c8f70",
          deep: "#586349",
          hover: "#46503a",
        },
        bark: {
          DEFAULT: "#3d3129",
          muted: "#5c4e43",
          subtle: "#6f6055",
        },
        espresso: "#483b32",
        sand: {
          soft: "#f4eadc",
          DEFAULT: "#cfb18e",
          deep: "#9c7b56",
        },
        clay: "#a2958f",
        terracotta: {
          soft: "#faeae8",
          DEFAULT: "#a63d2f",
          hover: "#8c3125",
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
        soft: "0 8px 28px -12px rgba(72, 59, 50, 0.12)",
        card: "0 2px 12px -4px rgba(72, 59, 50, 0.08)",
      },
    },
  },
  plugins: [],
};
