import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// If VITE_API_BASE_URL is set to an empty string, the browser calls the same origin
// and this proxy forwards /api/* to the gateway (a CORS-free way to develop locally).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget = env.VITE_PROXY_TARGET || 'http://localhost:8080';
  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': { target: proxyTarget, changeOrigin: true },
      },
    },
  };
});
