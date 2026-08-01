import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@capacitor-community/background-geolocation': '@capacitor-community/background-geolocation/dist/plugin.js'
    }
  }
});

