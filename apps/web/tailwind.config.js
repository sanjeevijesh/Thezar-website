const path = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    path.join(__dirname, 'app/**/*.{js,ts,jsx,tsx,mdx}'),
    path.join(__dirname, 'components/**/*.{js,ts,jsx,tsx,mdx}'),
    path.join(__dirname, 'features/**/*.{js,ts,jsx,tsx,mdx}'),
    path.join(__dirname, '../../packages/**/*.{js,ts,jsx,tsx,mdx}'),
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        thezar: {
          background: '#FFFFFF',
          'background-secondary': '#FAFAFA',
          surface: '#FFFFFF',
          primary: '#292929',
          'primary-hover': '#171717',
          'primary-light': '#F5F5F5',
          accent: '#E9B44C',
          'accent-hover': '#D9A339',
          'accent-light': '#FCF1D9',
          'accent-subtle': '#FFFAF0',
          'accent-text': '#805A12',
          text: '#171717',
          'text-secondary': '#64748B',
          border: '#E2E8F0',
          'border-light': '#F1F5F9',
          'border-hover': '#CBD5E1',
          success: '#15803D',
          'success-light': '#DCFCE7',
          warning: '#B45309',
          'warning-light': '#FEF3C7',
          error: '#DC2626',
          'error-light': '#FEE2E2',
          info: '#2563EB',
          'info-light': '#DBEAFE',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'var(--font-tamil)', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        heading: ['var(--font-manrope)', 'var(--font-tamil)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['var(--font-manrope)', 'var(--font-tamil)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['var(--font-manrope)', 'var(--font-tamil)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        tamil: ['var(--font-tamil)', 'var(--font-inter)', 'sans-serif'],
      },
      boxShadow: {
        sm: '0 1px 3px rgba(0, 0, 0, 0.04)',
        md: '0 4px 16px rgba(0, 0, 0, 0.06)',
        lg: '0 12px 32px rgba(0, 0, 0, 0.08)',
        editorial: '0 4px 16px rgba(0, 0, 0, 0.06)',
        'editorial-lg': '0 12px 32px rgba(0, 0, 0, 0.08)',
        'gold-subtle': '0 4px 14px rgba(233, 180, 76, 0.22)',
      },
    },
  },
  plugins: [],
};
