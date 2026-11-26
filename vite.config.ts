import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative Pfade: die App läuft so unter https://<name>.github.io/<repo>/ ebenso wie lokal
  base: './',
  server: { port: 5173 },
  build: {
    chunkSizeWarningLimit: 2000,
  },
});
