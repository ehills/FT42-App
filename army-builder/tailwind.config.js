/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4ade80', // Military green-ish accent
          dark: '#22c55e',
        },
        background: '#0f172a', // slate-900
        surface: '#1e293b', // slate-800
        surfaceHighlight: '#334155', // slate-700
      }
    },
  },
  plugins: [],
}
