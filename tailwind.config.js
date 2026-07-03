/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1F4036',
          dark: '#283A2F',
        },
        sage: {
          DEFAULT: '#727B64',
          olive: '#5C6627',
        },
        background: {
          DEFAULT: '#F1EAE2',
          surface: '#E1D8CC',
          soft: '#D7DDD0',
        },
        border: {
          DEFAULT: '#CEC3B1',
          wood: '#BEAC8E',
        },
        accent: {
          DEFAULT: '#CD822D',
          dark: '#915617',
        },
        text: {
          DEFAULT: '#131307',
          muted: '#727B64',
        },
      },
      fontFamily: {
        heading: ['PlayfairDisplay_700Bold'],
        body: ['DMSans_400Regular'],
        'body-medium': ['DMSans_500Medium'],
      },
    },
  },
  presets: [require('nativewind/preset')],
  plugins: [],
};
