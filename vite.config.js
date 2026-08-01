import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['@capacitor-community/background-geolocation']
  },
  resolve: {
    alias: {
      '@capacitor-community/background-geolocation': '@capacitor/core'
    }
  }
});


