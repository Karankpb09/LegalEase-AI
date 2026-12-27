/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Source Serif 4', 'Georgia', 'serif']
      },
      colors: {
        navy: {
          50: '#f1f5f9',
          100: '#e2e8f0',
          600: '#243f66',
          700: '#1a3459',
          800: '#0f223d',
          900: '#091526'
        },
        brass: {
          50: '#fbf7ee',
          100: '#f6ebd6',
          200: '#ebd5a7',
          400: '#d4a656',
          500: '#c5933e',
          600: '#a67527',
          700: '#855b1b'
        }
      }
    }
  },
  plugins: []
};
