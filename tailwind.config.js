/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F2EDE7',
          50: '#FAF7F3',
          100: '#F7F3EE',
          200: '#F2EDE7',
          300: '#E8E0D6',
          400: '#D9CDBE',
        },
        navy: {
          DEFAULT: '#03254E',
          900: '#021B3A',
          800: '#03254E',
          700: '#1A3A63',
          600: '#3A5578',
          500: '#5E7391',
          400: '#8A9AB0',
          300: '#B5BFCD',
        },
        burgundy: {
          DEFAULT: '#AC355E',
          50: '#FBF0F3',
          100: '#F5DCE4',
          200: '#E9B9C9',
          500: '#AC355E',
          600: '#952B50',
          700: '#7D2342',
        },
        blush: {
          DEFAULT: '#E5C2C0',
          50: '#F8EDEC',
          100: '#F2DEDD',
          200: '#E5C2C0',
          300: '#D9A9A6',
        },
        leaf: {
          DEFAULT: '#329F5B',
          50: '#E9F5EE',
          100: '#CFE9D9',
          500: '#329F5B',
          600: '#2A8A4E',
          700: '#206B3D',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 6px 24px -8px rgba(3,37,78,0.18)',
        lift: '0 14px 34px -12px rgba(3,37,78,0.28)',
        pop: '4px 4px 0 0 #03254E',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-7px)' } },
        sway: { '0%,100%': { transform: 'rotate(-2deg)' }, '50%': { transform: 'rotate(2deg)' } },
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        toastIn: { '0%': { opacity: '0', transform: 'translateX(16px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        grow: { '0%': { transform: 'scaleX(0)' }, '100%': { transform: 'scaleX(1)' } },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        sway: 'sway 6s ease-in-out infinite',
        'fade-up': 'fadeUp .6s ease-out both',
        'toast-in': 'toastIn .25s ease-out both',
        grow: 'grow .9s ease-out both',
      },
    },
  },
  plugins: [],
};
