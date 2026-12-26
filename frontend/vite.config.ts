import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    host: true, // permite abrirlo desde el teléfono en la misma red (http://IP-de-tu-PC:5180)
    proxy: {
      '/api': { target: 'http://localhost:3333', changeOrigin: true },
    },
  },
});
