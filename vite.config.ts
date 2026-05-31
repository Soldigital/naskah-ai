import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';

/**
 * Dev-only middleware that runs netlify/functions/*.ts on the Vite server,
 * so `npm run dev` serves the frontend AND the functions on one port (Node 26
 * friendly — no netlify-cli needed). Production still uses real Netlify Functions.
 */
function netlifyFunctionsDev(): Plugin {
  const FN_DIR = path.resolve(__dirname, 'netlify/functions');
  const PREFIX = '/.netlify/functions/';
  return {
    name: 'netlify-functions-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || '';
        if (!url.startsWith(PREFIX)) return next();

        const name = url.slice(PREFIX.length).split('?')[0].replace(/\/$/, '');
        const sendJson = (status: number, body: unknown) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(body));
        };

        // Block private modules (underscore-prefixed) and path traversal.
        if (!name || name.startsWith('_') || name.includes('/') || name.includes('..')) {
          return sendJson(404, { error: 'Function not found' });
        }

        const candidates = ['.ts', '.js', '.mjs'].map((ext) => path.join(FN_DIR, name + ext));
        const filePath = candidates.find((p) => fs.existsSync(p));
        if (!filePath) return sendJson(404, { error: `Function '${name}' not found` });

        try {
          // Read raw body for non-GET/HEAD.
          let body = '';
          if (req.method && !['GET', 'HEAD'].includes(req.method)) {
            body = await new Promise<string>((resolve) => {
              let data = '';
              req.on('data', (c) => (data += c));
              req.on('end', () => resolve(data));
              req.on('error', () => resolve(data));
            });
          }

          const queryStringParameters = Object.fromEntries(
            new URL(url, 'http://localhost').searchParams.entries(),
          );

          const event = {
            httpMethod: req.method,
            headers: req.headers as Record<string, string | undefined>,
            body,
            queryStringParameters,
            rawUrl: url,
          };

          const mod = await server.ssrLoadModule(filePath);
          const handler = mod.handler || mod.default;
          if (typeof handler !== 'function') {
            return sendJson(500, { error: `Function '${name}' has no handler export` });
          }

          const result = await handler(event, {});
          res.statusCode = result?.statusCode ?? 200;
          const headers = result?.headers ?? { 'Content-Type': 'application/json' };
          for (const [k, v] of Object.entries(headers)) res.setHeader(k, v as string);
          res.end(result?.body ?? '');
        } catch (err) {
          console.error(`[functions:${name}]`, err);
          sendJson(500, { error: (err as Error).message || 'Function error' });
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Expose ALL env vars (incl. non-VITE_) to process.env for the dev functions.
  const env = loadEnv(mode, process.cwd(), '');
  for (const k of Object.keys(env)) {
    if (process.env[k] === undefined) process.env[k] = env[k];
  }

  return {
    plugins: [react(), netlifyFunctionsDev()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      port: 5173,
    },
  };
});
