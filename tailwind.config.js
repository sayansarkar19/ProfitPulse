/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Surfaces
        'pulse-bg': '#F1F5F9',        // slate-100 — soft app background
        'pulse-card': '#FFFFFF',       // white cards
        'pulse-subtle': '#F8FAFC',     // slate-50 — table headers, hover rows

        // Brand / accent
        'pulse-accent': '#0891B2',     // cyan-600 — readable on white
        'pulse-accent-soft': '#ECFEFF', // cyan-50 — tinted backgrounds

        // Semantic
        'pulse-success': '#059669',    // emerald-600
        'pulse-warning': '#D97706',    // amber-600
        'pulse-danger':  '#DC2626',    // red-600

        // Text + lines
        'pulse-text':    '#0F172A',    // slate-900 — primary text
        'pulse-muted':   '#64748B',    // slate-500 — secondary text
        'pulse-faint':   '#94A3B8',    // slate-400 — captions, labels
        'pulse-border':  '#E2E8F0',    // slate-200
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      boxShadow: {
        'pulse-card': '0 1px 2px 0 rgb(15 23 42 / 0.04), 0 1px 3px 0 rgb(15 23 42 / 0.06)',
        'pulse-card-hover': '0 4px 6px -1px rgb(15 23 42 / 0.08), 0 2px 4px -2px rgb(15 23 42 / 0.06)',
      },
    },
  },
  plugins: [],
}
