import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Let local .env select a free API port when another workspace uses port 3000.
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    build: { outDir: '../dist' },
    server: { port: 5173, proxy: { '/api': env.VITE_API_TARGET || 'http://localhost:3000' } }
  };
});
