import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    // SECURITY INVARIANT: Never inline server-side AI credentials or secrets via `define`.
    // Obsidian Mini Brain routes through the server-side Cloudflare Worker (/api/minibrain).
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-firebase': ['firebase/app', 'firebase/firestore', 'firebase/auth'],
            'vendor-ui': ['lucide-react', 'motion', 'motion/react'],
            'vendor-3d': ['three'],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        '/api': {
          target: process.env.LOCAL_WORKER_URL || 'http://127.0.0.1:8787',
          changeOrigin: true,
        },
      },
    },
  };
});
