/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Luxury Dark Palette for Brown by Bhumika
        espresso: {
          950: '#140c08',
          900: '#1e130c',
          850: '#241710', // Dark espresso brown
          800: '#2d1c14',
          700: '#38251E', // Deep chocolate
          600: '#4a3227',
          500: '#604333', // Soft caramel / warm mocha
          400: '#7b5742',
        },
        champagne: {
          50: '#FAF8F5',
          100: '#F4EEE5', // Warm ivory
          200: '#EAE1D3',
          300: '#DECDBD',
          400: '#D2B79A',
          500: '#C6A477', // Champagne gold
          600: '#B5905F',
          700: '#947246',
          800: '#6E522F',
        },
        gold: {
          100: '#FAF4E8',
          200: '#F4E7D0',
          300: '#E4CCA0',
          400: '#D5B57A',
          500: '#C6A477',
          600: '#A8854E',
          700: '#836332',
        },
        noir: {
          950: '#100B08',
          900: '#160F0B',
          850: '#1E1510',
          800: '#281D17',
          700: '#38251E',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Cormorant Garamond', 'Georgia', 'serif'],
        display: ['"Cinzel"', 'Playfair Display', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Montserrat', '-apple-system', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 24s linear infinite',
        'pulse-subtle': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      }
    },
  },
  plugins: [],
}
