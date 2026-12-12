import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/real-estate-india/',
  plugins: [react()],
  server: { port: 5173 },
});
