/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./components/**/*.{js,vue,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./plugins/**/*.{js,ts}",
    "./utils/**/*.{js,ts}",
    "./app.vue",
    "./error.vue",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "sans-serif"], // Poppins untuk teks
        display: ['"Baloo 2"', "Poppins", "sans-serif"], // Baloo 2 untuk judul
      },
      colors: {
        cream: "#FFF7EA",
        ink: { DEFAULT: "#2B2140", deep: "#1A1428" },
        body: "#4B4363",
        brand: { DEFAULT: "#C2410C", dark: "#9A3412" },
        decor: "#F97316",
        star: "#FBBF24",
      },
      borderRadius: {
        card: "24px",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        drift: { "0%,100%": { transform: "translate(0,0) rotate(0deg)" }, "50%": { transform: "translate(10px,-12px) rotate(8deg)" } },
        twinkle: { "0%,100%": { transform: "scale(1) rotate(0deg)", opacity: "1" }, "50%": { transform: "scale(.75) rotate(20deg)", opacity: ".6" } },
        pop: { "0%": { transform: "scale(1)" }, "40%": { transform: "scale(1.08)" }, "100%": { transform: "scale(1)" } },
      },
      animation: {
        float: "float 3s ease-in-out infinite",
        drift: "drift 9s ease-in-out infinite",
        "drift-slow": "drift 13s ease-in-out infinite reverse",
        twinkle: "twinkle 2.4s ease-in-out infinite",
        "spin-slow": "spin 12s linear infinite",
        pop: "pop .35s ease-out",
      },
    }
  },
  plugins: [],
}
