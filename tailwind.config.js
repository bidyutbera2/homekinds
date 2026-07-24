/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./*.html', './js/**/*.js'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        /* brand */
        primary: '#E85D3D',
        'primary-600': '#D14A2B',

        /* pastel feature-card fills */
        apricot: '#FFCB9D',
        peach: '#FFD5C5',
        coral: '#F6979A',
        sky: '#C6D8BF',

        /* surfaces */
        mist: '#F9F9F9',
        cloud: '#F3F3F3',
        slate: '#47565B',
        footer: '#2D3639',

        /* text */
        ink: '#1C1C1C',
        charcoal: '#222222',
        stone: '#343330',
        teal: '#022F2D',
        green: '#2C9A67',
        'gray-1': '#747474',
        'gray-2': '#606060',
        'gray-3': '#8D8D8D',
        'gray-4': '#424242',

        /* borders */
        line: '#E8E8E8',
        border2: '#DFDFDF',
      },
      boxShadow: {
        card: '0 12px 24px rgba(0,0,0,.06)',
        search: '0 12px 24px rgba(0,0,0,.03)',
      },
    },
  },
  plugins: [],
};
