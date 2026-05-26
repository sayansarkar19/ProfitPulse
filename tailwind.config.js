/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'pulse-bg': '#0A0E1A',
        'pulse-card': '#131825',
        'pulse-accent': '#00D4FF',
        'pulse-success': '#10B981',
        'pulse-warning': '#F59E0B',
        'pulse-danger': '#EF4444',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}