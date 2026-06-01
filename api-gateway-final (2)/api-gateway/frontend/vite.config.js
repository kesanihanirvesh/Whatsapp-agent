import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/auth': 'http://localhost:4000',
      '/orgs': 'http://localhost:4000',
      '/projects': 'http://localhost:4000',
      '/routes': 'http://localhost:4000',
      '/analytics': 'http://localhost:4000',
      '/gateway': 'http://localhost:4000',
    },
  },
});
