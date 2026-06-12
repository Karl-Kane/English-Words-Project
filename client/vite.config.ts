import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // .env лежит в корне монорепо, а не в client/
  envDir: fileURLToPath(new URL('..', import.meta.url)),
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern',
        // Авто-инъекция переменных и миксинов в каждый .scss файл
        additionalData: `@use "@/styles/variables" as *;\n@use "@/styles/mixins" as *;\n`,
      },
    },
  },
  server: {
    port: 5173,
  },
});
