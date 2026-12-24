/** @type {import('tailwindcss').Config} */
const colors = require('tailwindcss/colors');

module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef2f2',
          100: '#ffe1e1',
          200: '#ffc8c8',
          300: '#ffa2a2',
          400: '#f87171',
          500: '#E53935', // Master PRD primary token
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
          DEFAULT: '#E53935',
        },
        surface: {
          light: '#FFF9F9',
          'light-secondary': '#FFF4F4',
          dark: '#050507',
          'dark-secondary': '#0d0d11',
          'dark-card': '#121216',
        },
        slate: {
          ...colors.slate,
          800: '#141418',
          900: '#09090c',
          950: '#040406',
        },
        medical: {
          red: '#BB2B29',
          darkRed: '#530404',
          crimson: '#BB2B29',
          lightRed: '#FFE8E8',
          rose: '#ECA0A0',
          slate: '#1F2937',
          gray: '#6B7280',
          green: '#16A34A',
          amber: '#F59E0B',
        }
      },
      borderRadius: {
        'card': '18px',
        'btn': '11px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'soft-lg': '0 10px 30px -4px rgba(0, 0, 0, 0.08)',
        'glow-red': '0 0 25px -3px rgba(229, 57, 53, 0.35)',
      },
      animation: {
        'pulse-fast': 'pulse 1.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
