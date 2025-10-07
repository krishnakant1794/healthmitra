/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Define brand colors using CSS variables
        'brand-cyan': 'var(--brand-cyan)',
        'white-custom': 'var(--white)',
      },
      fontFamily: {
        // You can define a custom font here if needed
      }
    },
  },
  plugins: [],
}