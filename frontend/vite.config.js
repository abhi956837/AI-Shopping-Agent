import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Exposes the app to the local network automatically
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000'
    }
  }
});
