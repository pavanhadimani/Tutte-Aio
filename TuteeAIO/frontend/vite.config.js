import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],  server: {
    host: '0.0.0.0',  // Enable network access
    port: 5173,       // Use port 5173
    proxy: {
      '/api': {
        target: 'http://130.1.47.249:8000',  // Point to network IP backend
        changeOrigin: true,
        secure: false,
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
