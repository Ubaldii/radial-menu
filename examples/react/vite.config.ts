import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// In your app: npm install @ubaldii/radial-menu-react and drop this alias.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@ubaldii/radial-menu-react/radial-menu.css': fileURLToPath(new URL('../../packages/react/radial-menu.css', import.meta.url)),
      '@ubaldii/radial-menu-react': fileURLToPath(new URL('../../packages/react/src/index.ts', import.meta.url)),
    },
    dedupe: ['react', 'react-dom'],
  },
});
