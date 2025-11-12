/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aqua: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        dao: {
          50: '#fef7ff',
          100: '#fceeff',
          200: '#f8ddff',
          300: '#f2c1ff',
          400: '#e899ff',
          500: '#dc6bff',
          600: '#c243f0',
          700: '#a325d4',
          800: '#8920ae',
          900: '#711f8c',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounce 2s infinite',
      },
      fontFamily: {
        openSans: ['"Open Sans"', 'sans-serif'],
        fugaz: ['"Fugaz One"', 'cursive'],
      },
    },
  },
  plugins: [],
}
