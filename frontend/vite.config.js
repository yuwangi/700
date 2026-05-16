import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3700,
    proxy: {
      '/api': {
        target: 'http://localhost:8700',
        changeOrigin: true,
        // rewrite: (path) => path.replace(/^\/api/, '') 
        // Note: Check if backend expects /api or not. My app.js had commented out route.
        // If app.js doesn't have global prefix /api, I should either add it there or strip it here.
        // I will assume I will uncomment the route in app.js and mount it at /api/delivery-notes
        // But wait, the user rule says "Backend: ... 100% containerized".
        // Let's standardise on /api prefix.
      }
    }
  }
})
