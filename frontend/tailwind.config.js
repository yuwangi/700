/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3b82f6', // Example Blue
        secondary: '#64748b',
        background: '#f8fafc',
      }
    },
  },
  plugins: [],
}
