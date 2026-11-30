/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ivory: '#FAF8F5',
        beige: {
          50: '#FAF8F5',
          100: '#F4EFE8',
          200: '#E8DFD3',
          300: '#D8C8B4',
          400: '#C2AA8D',
          500: '#A68B6A',
        },
        charcoal: {
          700: '#3D3B38',
          800: '#2A2826',
          900: '#161514',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(22, 21, 20, 0.05)',
        card: '0 2px 12px rgba(22, 21, 20, 0.04)',
      },
    },
  },
  plugins: [],
};
