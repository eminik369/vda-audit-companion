import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          base: 'hsl(220 13% 7%)',
          surface: 'hsl(220 12% 10%)',
          elevated: 'hsl(220 11% 13%)',
          sunken: 'hsl(220 14% 5%)',
          hover: 'hsl(220 11% 15%)',
        },
        fg: {
          primary: 'hsl(220 10% 95%)',
          muted: 'hsl(220 8% 65%)',
          subtle: 'hsl(220 8% 42%)',
          faint: 'hsl(220 8% 30%)',
        },
        border: {
          DEFAULT: 'hsl(220 10% 18%)',
          strong: 'hsl(220 10% 26%)',
          subtle: 'hsl(220 10% 14%)',
        },
        accent: {
          DEFAULT: 'hsl(24 95% 55%)',
          muted: 'hsl(24 70% 35%)',
          faint: 'hsl(24 60% 22%)',
          glow: 'hsl(24 95% 65%)',
        },
        status: {
          success: 'hsl(145 55% 45%)',
          warning: 'hsl(38 92% 52%)',
          danger: 'hsl(0 75% 55%)',
          info: 'hsl(200 80% 55%)',
          neutral: 'hsl(220 8% 55%)',
        },
        defect: {
          a: 'hsl(355 78% 48%)',
          b: 'hsl(28 90% 52%)',
          c: 'hsl(48 95% 55%)',
        },
      },
      fontFamily: {
        sans: ['var(--font-plex-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-geist)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['10px', { lineHeight: '1.3' }],
        xs: ['11px', { lineHeight: '1.4' }],
        sm: ['12px', { lineHeight: '1.45' }],
        base: ['13px', { lineHeight: '1.5' }],
        md: ['15px', { lineHeight: '1.5' }],
        lg: ['18px', { lineHeight: '1.4' }],
        xl: ['22px', { lineHeight: '1.25' }],
        '2xl': ['28px', { lineHeight: '1.2' }],
        '3xl': ['36px', { lineHeight: '1.1' }],
      },
      spacing: {
        '0.5': '2px',
        '1': '4px',
        '1.5': '6px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '8': '32px',
        '10': '40px',
        '12': '48px',
        '14': '56px',
        '16': '64px',
        sidebar: '248px',
        'sidebar-rail': '56px',
        header: '48px',
        footbar: '24px',
      },
      borderRadius: {
        none: '0',
        sm: '2px',
        DEFAULT: '4px',
        md: '4px',
        lg: '6px',
        xl: '8px',
      },
      transitionTimingFunction: {
        cmd: 'cubic-bezier(0.2, 0, 0, 1)',
      },
      transitionDuration: {
        cmd: '150ms',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideInRight: {
          from: { transform: 'translateX(8px)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        progressBar: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(400%)' },
        },
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        wormStamp: {
          '0%': { transform: 'scale(1.25)', opacity: '0' },
          '60%': { transform: 'scale(0.96)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        wormGlow: {
          '0%': { opacity: '0.6', transform: 'scale(0.92)' },
          '70%': { opacity: '0', transform: 'scale(1.2)' },
          '100%': { opacity: '0', transform: 'scale(1.25)' },
        },
        drawerIn: {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 200ms cubic-bezier(0.2, 0, 0, 1)',
        slideInRight: 'slideInRight 200ms cubic-bezier(0.2, 0, 0, 1)',
        shimmer: 'shimmer 2.5s ease-in-out infinite',
        progressBar: 'progressBar 1.5s cubic-bezier(0.2, 0, 0, 1) infinite',
        pulseSubtle: 'pulse 2s ease-in-out infinite',
        'worm-stamp': 'wormStamp 450ms cubic-bezier(0.2, 0, 0, 1) both',
        'worm-glow': 'wormGlow 1600ms ease-out infinite',
        'drawer-in': 'drawerIn 200ms cubic-bezier(0.2, 0, 0, 1)',
      },
      gridTemplateColumns: {
        '12': 'repeat(12, minmax(0, 1fr))',
        'kpi-4': 'repeat(4, minmax(0, 1fr))',
        'app': '248px 1fr',
        'app-rail': '56px 1fr',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};

export default config;
