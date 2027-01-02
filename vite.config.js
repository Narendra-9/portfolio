import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createHandler } from './api/avatar-session.js';

/** Vercel runs the files in `api`. This does the same on this computer, with the keys from `.env.local`. */
const api = (environment) => ({
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use('/api/avatar-session', createHandler(environment));
  },
});

export default defineConfig(({ mode }) => ({
  plugins: [react(), api(loadEnv(mode, process.cwd(), ''))],
  server: { host: '127.0.0.1', port: 3000, strictPort: true },
}));
