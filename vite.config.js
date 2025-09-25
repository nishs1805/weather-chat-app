import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Proxy requests from /api to the new target URL
      '/api': {
        target: 'https://millions-screeching-vultur.mastra.cloud',
        changeOrigin: true,
        secure: false,
        // Rewrite the path to ensure the final URL is correct
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});