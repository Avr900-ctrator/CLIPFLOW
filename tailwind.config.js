/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#09090B',
        card: '#121216',
        border: 'rgba(255,255,255,0.08)',
        primary: {
          DEFAULT: '#7C3AED',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
        },
        secondary: '#4F46E5',
        metric: '#06B6D4',
        success: '#10B981',
        text: '#FAFAFA',
        muted: '#A1A1AA',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      keyframes: {
        aurora: {
          '0%, 100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(6%, -8%) scale(1.1)' },
          '66%': { transform: 'translate(-7%, 5%) scale(0.95)' },
        },
        bob: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-14px) rotate(1.5deg)' },
        },
        'caption-in': {
          '0%': { transform: 'scale(0.7)', opacity: '0' },
          '60%': { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pill-fade': {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '10%, 90%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(-100%)', opacity: '0' },
        },
      },
      animation: {
        aurora: 'aurora 20s ease-in-out infinite',
        bob: 'bob 6s ease-in-out infinite',
        'caption-in': 'caption-in 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
        shimmer: 'shimmer 1.6s linear infinite',
        'pill-fade': 'pill-fade 3.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
