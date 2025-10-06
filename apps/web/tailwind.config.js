/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fefdf8',
          500: '#caa35a',
          600: '#caa35a',
          700: '#b8924f',
        },
        game: {
          background: '#2C3E50',
          grid: '#34495E',
          safe: '#27AE60',
          victory: '#E74C3C',
          coin: '#F1C40F',
          wall: '#7F8C8D',
        },
        player: {
          1: '#FF6B6B',
          2: '#4ECDC4',
          3: '#45B7D1',
          4: '#96CEB4',
          5: '#FFEAA7',
          6: '#DDA0DD',
          7: '#98D8C8',
          8: '#F7DC6F',
          9: '#BB8FCE',
          10: '#85C1E9',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'robot-move': 'robotMove 0.4s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        robotMove: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
