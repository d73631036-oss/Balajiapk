import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
optimizeDeps: {
    include: ['@capacitor-community/background-geolocation'],
  },
  build: {
    commonjsOptions: {
      include: [/@capacitor-community\/background-geolocation/, /node_modules/],
    },
  },
});

