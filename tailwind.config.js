/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#1dd1c2",
        darkbg: "#0b0f1a",
        cardbg: "rgba(255,255,255,0.05)"
      },
      boxShadow: {
        glow: "0 0 20px rgba(29, 209, 194, 0.6)"
      }
    },
  },
  plugins: [],
}