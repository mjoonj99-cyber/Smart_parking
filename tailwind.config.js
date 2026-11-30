/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/site/**/*.{ts,tsx}", "./src/App.tsx"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "IBM Plex Sans Arabic", "system-ui", "sans-serif"],
        ar: ["IBM Plex Sans Arabic", "Inter", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        ink: { 950: "#050a16", 900: "#08111f", 850: "#0b1628", 800: "#0f1c33", 700: "#16264a", 600: "#22355f" },
        brand: { 300: "#93c5fd", 400: "#60a5fa", 500: "#3b82f6", 600: "#2563eb", 700: "#1d4ed8" },
      },
    },
  },
  plugins: [],
};
