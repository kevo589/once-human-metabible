/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Theme-adaptive Sleek Minimalist Light (default) & Sleek Dark (.dark)
        obsidian: {
          950: 'rgb(var(--c-ground) / <alpha-value>)',
          900: 'rgb(var(--c-panel) / <alpha-value>)',
          850: 'rgb(var(--c-panel) / <alpha-value>)',
          800: 'rgb(var(--c-raised) / <alpha-value>)',
          700: 'rgb(var(--c-seam) / <alpha-value>)',
        },
        sign: {
          black: 'rgb(var(--c-black) / <alpha-value>)',
          ground: 'rgb(var(--c-ground) / <alpha-value>)',
          panel: 'rgb(var(--c-panel) / <alpha-value>)',
          raised: 'rgb(var(--c-raised) / <alpha-value>)',
          seam: 'rgb(var(--c-seam) / <alpha-value>)',
          dim: 'rgb(var(--c-dim) / <alpha-value>)',
          mute: 'rgb(var(--c-mute) / <alpha-value>)',
          white: 'rgb(var(--c-white) / <alpha-value>)',
        },
        // Stitch Sleek Minimalist semantic accents
        sleek: {
          primary: 'rgb(var(--c-primary) / <alpha-value>)',
          'on-primary': 'rgb(var(--c-on-primary) / <alpha-value>)',
          'primary-tint': 'rgb(var(--c-primary-tint) / <alpha-value>)',
          'on-primary-tint': 'rgb(var(--c-on-primary-tint) / <alpha-value>)',
          secondary: 'rgb(var(--c-secondary) / <alpha-value>)',
          'secondary-tint': 'rgb(var(--c-secondary-tint) / <alpha-value>)',
          outline: 'rgb(var(--c-dim) / <alpha-value>)',
        },
        // One route colour per feature line
        line: {
          discover: '#005c55',
          dps: '#d95b16',
          builds: '#c92a2a',
          workbench: '#b47d00',
          map: '#0f766e',
          enc: '#2563eb',
          timers: '#7c3aed',
          gardener: '#4d7c0f',
        },
        stardust: {
          400: 'rgb(var(--c-primary) / <alpha-value>)',
          500: 'rgb(var(--c-primary) / <alpha-value>)',
          glow: 'rgb(var(--c-primary) / <alpha-value>)',
        },
        anomaly: {
          400: '#d97706',
          500: '#b45309',
        },
        crimson: {
          400: '#dc2626',
          500: '#b91c1c',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Archivo', 'sans-serif'],
        sans: ['"Geist"', 'Archivo', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['"Geist Mono"', 'JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
