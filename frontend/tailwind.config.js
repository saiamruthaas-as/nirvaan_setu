/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'navy-ink': '#0a3560',
        'saffron-action': '#f5921e',
        'growth-green': '#2e7d32',
        'error': '#c62828',
        'background': '#f5f6fa',
        'surface-white': '#ffffff',
        'surface-container': '#eef1f6',
        'surface-container-low': '#f0f3f9',
        'surface-container-high': '#e2e8f0',
        'surface-alt': '#f8f9fc',
        'surface': '#ffffff',
        'on-surface-variant': '#6b7280',
        'on-background': '#1a1a2e',
        'border-subtle': '#e2e8f0',
        'primary-container': '#dbeafe',
        'on-primary-container': '#1e3a5f',
      },
      fontFamily: {
        serif: [
          'Merriweather',
          'Noto Serif',
          'Noto Serif Devanagari',
          'Georgia',
          'Cambria',
          'serif',
        ],
        sans: [
          'Inter',
          'Noto Sans Devanagari',
          'Noto Sans Kannada',
          'Noto Sans Tamil',
          'Noto Sans Telugu',
          'Noto Sans Malayalam',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
      },
      boxShadow: {
        'xs': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      },
      spacing: {
        'margin-mobile': '1rem',
        'margin-desktop': '2rem',
      },
    },
  },
  plugins: [],
};
