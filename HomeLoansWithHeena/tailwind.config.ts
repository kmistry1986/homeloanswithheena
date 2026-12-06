import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1A365D',
          light: '#2D4A7C',
        },
        teal: {
          DEFAULT: '#14B8A6',
          light: '#5EEAD4',
        },
        cream: {
          DEFAULT: '#FAFAF8',
          dark: '#F5F1E8',
        },
        mint: '#E8F5F1',
        peach: '#FFE8DC',
        lavender: '#EDE9FE',
        // Keystone design system
        keystone: {
          DEFAULT: '#4F46E5', // indigo-600, primary accent
          dark: '#4338CA',    // indigo-700, hover
          soft: '#EEF2FF',    // indigo-50, active nav / tints
          ring: '#C7D2FE',    // indigo-200, borders on tinted
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;