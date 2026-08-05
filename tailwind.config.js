/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        chillax: ['Chillax', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
        luciole: ['Luciole', 'sans-serif'],
      },
      colors: {
        bg: '#f1eff0',
      },
    },
  },
  plugins: [],
}
