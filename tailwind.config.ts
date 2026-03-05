import type { Config } from 'tailwindcss';

/**
 * AfterNightID Tailwind Configuration
 * Neon Cyberpunk Luxury Theme
 */
const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Golden Night UI Theme - Light Mode
        'bg-deep': '#0A0A0A',
        'card-deep': '#1A1A1A',
        'gold-neon': '#D4AF37',
        'text-light': '#FEFDFB',
        'crimson-red': '#E12E3F',
        
        // Light Mode Colors
        'light-bg': '#E2E4E6',
        'light-surface': '#FFFFFF',
        'dark-text': '#000000',
        'gray-text': '#4B5563',
        
        // Dark backgrounds
        dark: {
          bg: '#050505',
          DEFAULT: '#050505',
          100: '#0a0a0a',
          200: '#121212',
          300: '#1a1a1a',
          400: '#252525',
          500: '#2d2d2d',
        },
        
        // Night background (as requested)
        night: {
          bg: '#050505',
        },
        
        // Neon Gold (#D4AF37) - as requested
        gold: {
          neon: '#D4AF37',
          DEFAULT: '#D4AF37',
          light: '#E5C76B',
          dark: '#B8962E',
        },
        
        // Electric Purple (#9D00FF) - as requested
        purple: {
          electric: '#9D00FF',
          DEFAULT: '#9D00FF',
          light: '#B54DFF',
          dark: '#7A00CC',
        },
        
        // Full neon palette
        neon: {
          gold: '#D4AF37',
          goldLight: '#E5C76B',
          goldDark: '#B8962E',
          purple: '#9D00FF',
          purpleLight: '#B54DFF',
          purpleDark: '#7A00CC',
          pink: '#EC4899',
          cyan: '#22D3EE',
          green: '#10B981',
          red: '#EF4444',
        },
        
        // Luxury metallic
        metallic: {
          gold: '#D4AF37',
          silver: '#C0C0C0',
          platinum: '#E5E4E2',
        },
        
        // Glass effect colors
        glass: {
          white: 'rgba(255, 255, 255, 0.03)',
          gold: 'rgba(212, 175, 55, 0.05)',
        },
      },
      
      fontFamily: {
        // Inter for body (modern/tech)
        sans: ['Inter', 'var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        // Syncopate or Oswald for headings (modern/tech)
        heading: ['Syncopate', 'Oswald', 'var(--font-oswald)', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
      
      boxShadow: {
        // Custom gold-glow as requested
        'gold-glow': '0 0 15px rgba(212, 175, 55, 0.5)',
        'gold-glow-sm': '0 0 5px rgba(212, 175, 55, 0.3)',
        'gold-glow-lg': '0 0 25px rgba(212, 175, 55, 0.7)',
        
        // Neon glow effects
        'neon-gold': '0 0 5px rgba(212, 175, 55, 0.5), 0 0 10px rgba(212, 175, 55, 0.3), 0 0 20px rgba(212, 175, 55, 0.2)',
        'neon-gold-lg': '0 0 10px rgba(212, 175, 55, 0.7), 0 0 20px rgba(212, 175, 55, 0.5), 0 0 40px rgba(212, 175, 55, 0.3)',
        'neon-purple': '0 0 5px rgba(157, 0, 255, 0.5), 0 0 10px rgba(157, 0, 255, 0.3)',
        'neon-pink': '0 0 5px rgba(236, 72, 153, 0.5), 0 0 10px rgba(236, 72, 153, 0.3)',
        'neon-cyan': '0 0 5px rgba(34, 211, 238, 0.5), 0 0 10px rgba(34, 211, 238, 0.3)',
        'neon-red': '0 0 10px rgba(239, 68, 68, 0.5), 0 0 20px rgba(239, 68, 68, 0.3)',
        
        // Glass shadows
        'glass': '0 8px 32px rgba(0, 0, 0, 0.3)',
        'glass-gold': '0 8px 32px rgba(212, 175, 55, 0.1)',
      },
      
      backgroundImage: {
        'gold-gradient': 'linear-gradient(to right, #D4AF37, #E5C76B, #D4AF37)',
        'neon-gradient': 'linear-gradient(135deg, #D4AF37 0%, #9D00FF 50%, #EC4899 100%)',
        'dark-gradient': 'linear-gradient(to bottom, #050505, #121212)',
        'glass-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.03) 100%)',
        'grid-pattern': 'linear-gradient(rgba(212, 175, 55, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(212, 175, 55, 0.03) 1px, transparent 1px)',
      },
      
      backgroundSize: {
        'grid': '50px 50px',
      },
      
      animation: {
        'glow-gold': 'glow-gold 2s ease-in-out infinite alternate',
        'glow-purple': 'glow-purple 2s ease-in-out infinite alternate',
        'glow-pink': 'glow-pink 2s ease-in-out infinite alternate',
        'live-pulse': 'live-pulse 2s infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 5s linear infinite',
      },
      
      keyframes: {
        'glow-gold': {
          '0%': { boxShadow: '0 0 5px rgba(212, 175, 55, 0.4)' },
          '100%': { boxShadow: '0 0 20px rgba(212, 175, 55, 0.8), 0 0 40px rgba(212, 175, 55, 0.4)' },
        },
        'glow-purple': {
          '0%': { boxShadow: '0 0 5px rgba(157, 0, 255, 0.4)' },
          '100%': { boxShadow: '0 0 20px rgba(157, 0, 255, 0.8)' },
        },
        'glow-pink': {
          '0%': { boxShadow: '0 0 5px rgba(236, 72, 153, 0.4)' },
          '100%': { boxShadow: '0 0 20px rgba(236, 72, 153, 0.8)' },
        },
        'live-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.05)', opacity: '0.8' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '200% center' },
          '100%': { backgroundPosition: '-200% center' },
        },
      },
      
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};

export default config;
