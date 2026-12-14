import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  base: './',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  server: {
    proxy: {
      '/api/sarfe': {
        target: 'https://sarfe.erfjab.com',
        changeOrigin: true,
        rewrite: () => '/api/prices',
      },
    },
  },
  preview: {
    proxy: {
      '/api/sarfe': {
        target: 'https://sarfe.erfjab.com',
        changeOrigin: true,
        rewrite: () => '/api/prices',
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2020',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
      },
      output: {
        manualChunks: {
          motion: ['framer-motion'],
          vendor: ['react', 'react-dom', 'zustand'],
        },
      },
    },
  },
});
