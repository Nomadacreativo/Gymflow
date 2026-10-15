import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: parseInt(process.env.PORT || '3000'),
    host: true
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: false
  }
});
