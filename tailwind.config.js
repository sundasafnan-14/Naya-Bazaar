/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Poppins', 'Inter', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'] },
      colors: {
        fresh: { 300: '#9dff7a', 400: '#6ee84a', 500: '#3fd13a', 600: '#22a94a', 700: '#178a3d' },
        ink: { 900: '#070d0a', 800: '#0c1511', 700: '#121f19' },
      },
      boxShadow: {
        glass: '0 10px 40px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.08)',
        glow: '0 0 24px rgba(110,232,74,.45)',
      },
      keyframes: {
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        pulseRing: { '0%': { transform: 'scale(.8)', opacity: '.9' }, '100%': { transform: 'scale(1.8)', opacity: '0' } },
      },
      animation: { floaty: 'floaty 3s ease-in-out infinite', pulseRing: 'pulseRing 1.6s ease-out infinite' },
    },
  },
  plugins: [],
};
