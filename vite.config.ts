import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// BASE_PATH nur setzen, wenn die Seite NICHT unter der eigenen Domain läuft,
// z. B. BASE_PATH=/repo-name/ für https://benutzer.github.io/repo-name/.
// Mit evanxphotography.com (CNAME) bleibt es bei "/".
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 2048,
  },
  server: { port: 5180 },
});
