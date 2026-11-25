import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleAPIRequest } from './server/api.ts';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'dental-api-server',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (req.url && req.url.startsWith('/api/')) {
            const handled = await handleAPIRequest(req, res);
            if (handled) return;
          }
          next();
        });
      },
    },
  ],
  server: {
    port: 5173,
    host: true,
  },
});

