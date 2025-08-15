/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1.1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.3rem' }],
        'base': ['1rem', { lineHeight: '1.6rem' }],
        'lg': ['1.125rem', { lineHeight: '1.8rem' }],
        'xl': ['1.25rem', { lineHeight: '1.8rem' }],
        '2xl': ['1.5rem', { lineHeight: '2.1rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.3rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.6rem' }],
        '5xl': ['3rem', { lineHeight: '3.5rem' }],
        '6xl': ['3.75rem', { lineHeight: '4rem' }],
      },
      spacing: {
        '4xs': '2px',
        '3xs': '4px',
        '2xs': '8px',
        'xs': '12px',
        'sm': '16px',
        'md': '24px',
        'lg': '32px',
        'xl': '40px',
        '2xl': '48px',
      },
      colors: {
        content: {
          white: '#ffffff',
          navy: {
            DEFAULT: '#001f3f',
            light: '#003366',
            dark: '#00152a',
            100: '#e6ebf0',
            200: '#ccd7e1',
            300: '#99afc3',
            400: '#6687a5',
            500: '#335f87',
            600: '#003366',
            700: '#002952',
            800: '#001f3f',
            900: '#00152a'
          },
          accent: '#a3d5ff',
          blue: {
            DEFAULT: '#0099ff',
            light: '#33adff',
            dark: '#0077cc',
            100: '#e6f5ff',
            200: '#ccebff',
            300: '#99d6ff',
            400: '#66c2ff',
            500: '#33adff',
            600: '#0099ff',
            700: '#0077cc',
            800: '#005599',
            900: '#004466'
          },
          black: '#212121',
          orange: {
            DEFAULT: '#ff9f1c',
            light: '#ffb24d',
            dark: '#e68a00',
            100: '#fff5e6',
            200: '#ffebcc',
            300: '#ffd699',
            400: '#ffc266',
            500: '#ffad33',
            600: '#ff9f1c',
            700: '#e68a00',
            800: '#cc7a00',
            900: '#b36b00'
          },
          purple: {
            DEFAULT: '#6740bf',
            light: '#8566cc',
            dark: '#4a2c94',
            100: '#f0ebfa',
            200: '#e1d7f5',
            300: '#c3afeb',
            400: '#a588e0',
            500: '#8566cc',
            600: '#6740bf',
            700: '#4a2c94',
            800: '#3d2478',
            900: '#301c5c'
          },
          'dark-purple': {
            DEFAULT: '#4a2c94',
            light: '#6740bf',
            dark: '#3d2478',
            100: '#ece8f5',
            200: '#d9d1eb',
            300: '#b3a3d7',
            400: '#8d75c3',
            500: '#6740bf',
            600: '#4a2c94',
            700: '#3d2478',
            800: '#301c5c',
            900: '#231440'
          }
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-in': 'slideIn 0.3s ease-out forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'scale': 'scale 0.3s ease-out forwards',
        'lift': 'lift 0.3s ease-out forwards',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite'
      },
      boxShadow: {
        'soft': '0 2px 10px 0 rgba(0, 0, 0, 0.05)',
        'hover': '0 15px 30px -5px rgba(0, 0, 0, 0.1), 0 10px 15px -5px rgba(0, 0, 0, 0.05)',
        'focus': '0 0 0 3px rgba(103, 64, 191, 0.5)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
        'neumorphic': '12px 12px 24px #d1d9e6, -12px -12px 24px #ffffff'
      },
      borderRadius: {
        'xs': '4px',
        'sm': '6px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '20px',
        '3xl': '24px',
        '4xl': '32px'
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")"
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' }
        }
      }
    },
  },
  plugins: [
    function({ addUtilities }) {
      const newUtilities = {
        '.text-shadow-sm': {
          textShadow: '0 1px 1px rgba(0, 0, 0, 0.05)'
        },
        '.text-shadow': {
          textShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        },
        '.text-shadow-lg': {
          textShadow: '0 2px 5px rgba(0, 0, 0, 0.2)'
        },
        '.text-shadow-xl': {
          textShadow: '0 3px 6px rgba(0, 0, 0, 0.3)'
        },
        '.backdrop-blur-xs': {
          backdropFilter: 'blur(2px)'
        },
        '.backdrop-blur-2xl': {
          backdropFilter: 'blur(40px)'
        },
        '.backdrop-blur-3xl': {
          backdropFilter: 'blur(64px)'
        },
        '.glass': {
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.18)'
        },
        '.glass-dark': {
          background: 'rgba(15, 23, 42, 0.25)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(15, 23, 42, 0.18)'
        }
      }
      addUtilities(newUtilities)
    }
  ],
};