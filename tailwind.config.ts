import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './features/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#F4F2ED', deep: '#E8E4DC' },
        ink: { DEFAULT: '#171716', soft: '#3F3E3A' },
        muted: '#5F5E59',
        line: '#E3E0D8',
        copper: { DEFAULT: '#9A451C', bright: '#C56A32', soft: '#F6EBE3' },
        graphite: { DEFAULT: '#171716', raised: '#232320' },
        ok: '#1E6A45',
        danger: '#8E2F2F',
      },
      fontFamily: {
        sans: ['var(--font-manrope)', 'Manrope', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        display: ['clamp(2.75rem,5vw,4.9rem)', { lineHeight: '1.02', letterSpacing: '-0.045em', fontWeight: '700' }],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(23,23,22,0.04)',
        card: '0 1px 2px rgba(23,23,22,0.04), 0 16px 40px rgba(23,23,22,0.06)',
      },
      maxWidth: {
        page: '1400px',
      },
    },
  },
  plugins: [],
};

export default config;
