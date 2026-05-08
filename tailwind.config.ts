import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // 고려대 학교색 기반 팔레트
        crimson: {
          50: '#fdf4f4',
          100: '#fbe8e8',
          200: '#f7d0d0',
          300: '#eeadad',
          400: '#df7878',
          500: '#8B0029', // 고대 crimson
          600: '#6b0020',
          700: '#540018',
          800: '#3d0012',
          900: '#28000c',
        },
        amber: {
          500: '#f59e0b',
          600: '#d97706',
        },
        ink: {
          900: '#0a0a0b',
          800: '#121215',
          700: '#1a1a1f',
          600: '#242429',
          500: '#36363d',
          400: '#6b6b76',
          300: '#a8a8b3',
        },
      },
      fontFamily: {
        sans: ['Pretendard', 'system-ui', 'sans-serif'],
        display: ['Pretendard', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'IBM Plex Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
export default config;
