/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.js"],
  // El diseño usa su propio reset en src/styles/base.css
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        ink: "#0B0B0C",
        gris: "#6E6E73",
        linea: "#E4E4E7",
        niebla: "#F5F5F7",
        wa: "#22C55E",
      },
      fontFamily: { sans: ["Figtree", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
