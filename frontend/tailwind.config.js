/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        kiosk: {
          primary: '#0d9488',
          dark: '#0f172a',
          accent: '#06b6d4',
        },
      },
    },
  },
  plugins: [],
};
