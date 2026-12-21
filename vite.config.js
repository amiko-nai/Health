import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths work both on a static host and inside Capacitor's WebView.
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
