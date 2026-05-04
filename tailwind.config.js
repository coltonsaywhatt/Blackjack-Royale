/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 36px rgba(244, 190, 87, 0.28)',
        table: 'inset 0 0 120px rgba(0, 0, 0, 0.45)',
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        shimmer: 'shimmer 2.6s linear infinite',
        pop: 'pop 0.35s ease-out',
        deal: 'deal 0.5s cubic-bezier(.2,.8,.2,1) both',
        sparkle: 'sparkle 1.4s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        pop: {
          '0%': { transform: 'scale(.92)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        deal: {
          '0%': { transform: 'translate3d(42px,-42px,0) rotate(8deg)', opacity: '0' },
          '100%': { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: '1' },
        },
        sparkle: {
          '0%, 100%': { opacity: '.35', transform: 'scale(.9)' },
          '50%': { opacity: '1', transform: 'scale(1.1)' },
        },
      },
    },
  },
  plugins: [],
};
