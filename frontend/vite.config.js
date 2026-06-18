import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  // Set the base path for the application. '/' is correct for a root-level deployment.
  base: '/',
  server: {
    port: 5173,
    // Proxy API requests to the backend during local development.
    // This avoids CORS issues and mimics the Vercel routing structure.
    proxy: {
      '/_/backend': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true, // Helpful for debugging
  }
})