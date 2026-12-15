import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    // Proxy: el navegador le habla solo a Vite (5173), y Vite reenvía /api al backend (3000).
    // Así frontend y backend parecen el MISMO origen: las cookies funcionan y no hay problemas de CORS.
    proxy: {
      '/api': 'http://localhost:3000',
      '/admin': 'http://localhost:3000',
      '/health': 'http://localhost:3000',
    },
  },
  build: {
    // Source maps (archivos .map): permiten que Chrome y VSCode te muestren TU código original
    // aunque el navegador ejecute el código minificado de dist/. Abre dist/assets y compara.
    // En una empresa a veces se usa 'hidden' para no publicar el código fuente.
    sourcemap: true,
    // MapLibre pesa ~1 MB; es normal. Subimos el límite del aviso para no asustarnos.
    chunkSizeWarningLimit: 1200,
  },
});
