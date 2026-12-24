import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0C121E', deep: '#070B12', soft: '#141C2B', line: '#222C3D' },
        cream: { DEFAULT: '#F6F0E7', dim: '#D9D1C4', mute: '#9A9184' },
        gold: { DEFAULT: '#E0B04A', light: '#F0CD86', deep: '#B98A2C' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'var(--font-inter)', 'var(--font-plex)', 'system-ui', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'var(--font-inter)', 'var(--font-alex)', 'var(--font-plex)', 'sans-serif'],
        serifAr: ['var(--font-amiri)', 'serif'],
        serifEn: ['-apple-system', 'BlinkMacSystemFont', 'var(--font-cormorant)', 'serif'],
        ruqaa: ['var(--font-ruqaa)', 'serif'],
        kufi: ['var(--font-kufi)', 'sans-serif'],
        lalezar: ['var(--font-lalezar)', 'sans-serif'],
        quran: ['var(--font-quran)', 'serif'],
        playfair: ['var(--font-playfair)', 'serif'],
        marcellus: ['var(--font-marcellus)', 'serif'],
        messiri: ['var(--font-messiri)', 'serif'],
        rakkas: ['var(--font-rakkas)', 'serif'],
        katibeh: ['var(--font-katibeh)', 'serif'],
        marhey: ['var(--font-marhey)', 'sans-serif'],
        cairo: ['var(--font-cairo)', 'sans-serif'],
      },
      borderRadius: { xl2: '1.5rem', xl3: '2rem' },
      boxShadow: {
        gold: '0 18px 50px -18px rgba(224,176,74,0.45)',
        card: '0 30px 80px -40px rgba(0,0,0,0.85)',
      },
      keyframes: {
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        shine: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        pulseGold: { '0%,100%': { boxShadow: '0 0 0 0 rgba(224,176,74,0.35)' }, '50%': { boxShadow: '0 0 0 18px rgba(224,176,74,0)' } },
      },
      animation: {
        floaty: 'floaty 7s ease-in-out infinite',
        shine: 'shine 6s linear infinite',
        pulseGold: 'pulseGold 3.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;
