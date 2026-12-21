/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      colors: {
        metal: {
          950: '#050e0a',
          900: '#091812',
          850: '#0d221a',
          800: '#122e23',
          700: '#1b4233',
          600: '#275b46',
          border: 'rgba(110, 231, 183, 0.22)',
        },
        emeraldglow: {
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
        },
        brass: {
          300: '#fde68a',
          400: '#fbbf24',
          500: '#d4af37',
          600: '#b45309',
        },
      },
      boxShadow: {
        metal:
          '0 18px 40px rgba(0, 0, 0, 0.52), 0 4px 12px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(209, 250, 229, 0.22), inset 0 -1px 0 rgba(0, 0, 0, 0.6)',
        'metal-lg':
          '0 28px 64px rgba(0, 0, 0, 0.65), 0 0 36px rgba(16, 185, 129, 0.16), inset 0 1px 0 rgba(209, 250, 229, 0.3), inset 0 -1px 0 rgba(0, 0, 0, 0.72)',
        'metal-glow':
          '0 10px 26px rgba(16, 185, 129, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
        glass:
          '0 18px 40px rgba(0, 0, 0, 0.52), 0 4px 12px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(209, 250, 229, 0.22)',
        'glass-lg':
          '0 28px 64px rgba(0, 0, 0, 0.65), 0 0 36px rgba(16, 185, 129, 0.16), inset 0 1px 0 rgba(209, 250, 229, 0.3)',
      },
    },
  },
  plugins: [],
};
