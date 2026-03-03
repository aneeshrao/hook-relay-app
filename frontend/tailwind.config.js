/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
          950: '#451a03',
        },
        accent: {
          50: '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
          950: '#083344',
        },
        dark: {
          50: '#f0f1f5',
          100: '#d9dbe4',
          200: '#b3b7c9',
          300: '#8d93ae',
          400: '#676f93',
          500: '#4a5171',
          600: '#363c58',
          700: '#252a3f',
          800: '#161a2b',
          900: '#0d1120',
          950: '#080b16',
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #fbbf24, #f59e0b, #d97706)',
        'gradient-accent': 'linear-gradient(135deg, #06b6d4, #3b82f6)',
        'gradient-glow': 'radial-gradient(ellipse at center, rgba(245,158,11,0.12) 0%, transparent 70%)',
        'gradient-mesh': 'radial-gradient(at 40% 20%, rgba(245,158,11,0.06) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(6,182,212,0.06) 0px, transparent 50%), radial-gradient(at 0% 50%, rgba(245,158,11,0.03) 0px, transparent 50%)',
      },
      boxShadow: {
        'glow-brand': '0 0 20px rgba(245,158,11,0.25), 0 0 60px rgba(245,158,11,0.08)',
        'glow-accent': '0 0 20px rgba(6,182,212,0.3), 0 0 60px rgba(6,182,212,0.1)',
        'glow-sm': '0 0 10px rgba(245,158,11,0.15)',
      },
      animation: {
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 10s ease-in-out infinite',
        'float-slower': 'float 14s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s ease-in-out infinite',
        'gradient-shift': 'gradient-shift 8s ease infinite',
        'border-spin': 'border-spin 4s linear infinite',
        'slide-up': 'slide-up 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up-delay': 'slide-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both',
        'slide-up-delay-2': 'slide-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both',
        'scale-in': 'scale-in 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in': 'fade-in 0.8s ease-out',
        'ripple': 'ripple 2s ease-out infinite',
        'morph': 'morph 15s ease-in-out infinite',
        'morph-delay': 'morph 15s ease-in-out 5s infinite',
        'ticker': 'ticker 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'gradient-shift': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'border-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'ripple': {
          '0%': { transform: 'scale(1)', opacity: '0.5' },
          '100%': { transform: 'scale(2.5)', opacity: '0' },
        },
        'morph': {
          '0%, 100%': { borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%' },
          '25%': { borderRadius: '30% 60% 70% 40% / 50% 60% 30% 60%' },
          '50%': { borderRadius: '50% 60% 30% 60% / 30% 50% 70% 50%' },
          '75%': { borderRadius: '40% 60% 50% 40% / 60% 30% 60% 50%' },
        },
        'ticker': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
