import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brown: {
          DEFAULT: '#8B5E3C',
          light: '#A67C52',
          dark: '#6B4423',
          50: '#FBF5EF',
          100: '#F3E4D4',
        },
        gold: {
          DEFAULT: '#C9A84C',
          light: '#E0C270',
          dark: '#A8862E',
        },
        'off-white': '#F5F0EB',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-pattern': "url('/images/hero-bg.jpg')",
      },
    },
  },
  plugins: [],
};

export default config;
