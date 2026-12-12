/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./src/**/*.{js,jsx}', './public/index.html'],
  theme: {
    extend: {
      colors: { canvas: '#f3f7fc', ink: '#102541', muted: '#516782', accent: '#2366eb' },
      fontFamily: { display: ['Manrope', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'], sans: ['DM Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'] },
      boxShadow: { glass: '0 8px 35px rgba(21,51,91,.06), inset 0 1px 0 #fff' },
    },
  },
  plugins: [],
};
