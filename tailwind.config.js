/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        elmo: {
          DEFAULT: '#E53935',
          dark: '#C62828',
          deeper: '#9E1C1C',
          light: '#FF6F5E',
          pale: '#FFE9E5',
          mist: '#FFF3F0',
        },
        cream: '#FFFDF9',
        charcoal: '#2D2D2D',
        sunshine: {
          DEFAULT: '#FFB300',
          pale: '#FFF3D6',
          deep: '#C68400',
        },
        moss: '#3E9B4F',
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'PingFang SC',
          'Hiragino Sans GB',
          'Microsoft YaHei',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 4px 20px rgba(229, 57, 53, 0.10)',
        pop: '0 12px 40px rgba(45, 45, 45, 0.25)',
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0.85)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'breathe': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.04)' },
        },
        'wiggle': {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        'confetti-fall': {
          '0%': { transform: 'translateY(-24px) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(105vh) rotate(720deg)', opacity: '0.6' },
        },
        'elmo-poke': {
          '0%, 100%': { transform: 'translateY(0)' },
          '40%': { transform: 'translateY(-18px) rotate(-6deg)' },
          '70%': { transform: 'translateY(-6px) rotate(4deg)' },
        },
        'elmo-hop': {
          '0%, 100%': { transform: 'translateY(0)' },
          '30%': { transform: 'translateY(-14px)' },
          '60%': { transform: 'translateY(-4px)' },
        },
        'elmo-cheer': {
          '0%, 100%': { transform: 'translateY(0)' },
          '25%': { transform: 'translateY(-20px)' },
          '50%': { transform: 'translateY(0)' },
          '75%': { transform: 'translateY(-20px)' },
        },
        'elmo-shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px) rotate(-3deg)' },
          '40%': { transform: 'translateX(6px) rotate(3deg)' },
          '60%': { transform: 'translateX(-5px)' },
          '80%': { transform: 'translateX(5px)' },
        },
        'elmo-sway': {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-8deg)' },
          '75%': { transform: 'rotate(8deg)' },
        },
      },
      animation: {
        'pop-in': 'pop-in 0.25s ease-out',
        breathe: 'breathe 2.6s ease-in-out infinite',
        wiggle: 'wiggle 1.2s ease-in-out infinite',
        'confetti-fall': 'confetti-fall linear forwards',
        'elmo-poke': 'elmo-poke 0.9s ease-in-out infinite',
        'elmo-hop': 'elmo-hop 1s ease-in-out infinite',
        'elmo-cheer': 'elmo-cheer 1.2s ease-in-out infinite',
        'elmo-shake': 'elmo-shake 0.6s ease-in-out infinite',
        'elmo-sway': 'elmo-sway 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
