import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

function parseDotEnvFile(cwd: string): Record<string, string> {
  const envPath = path.join(cwd, '.env');
  if (!fs.existsSync(envPath)) return {};
  const parsed: Record<string, string> = {};
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1).trim();
    }
    if (key) parsed[key] = value;
  }
  return parsed;
}

function localVercelApiPlugin(mode: string): Plugin {
  return {
    name: 'scamshield-local-api',
    configureServer(server) {
      const syncEnv = () => {
        const dotEnv = parseDotEnvFile(process.cwd());
        const viteEnv = loadEnv(mode, process.cwd(), '');
        const apiKey = dotEnv.GEMINI_API_KEY ?? viteEnv.GEMINI_API_KEY;
        const model = dotEnv.GEMINI_MODEL ?? viteEnv.GEMINI_MODEL;
        const rateMax = dotEnv.RATE_LIMIT_MAX_REQUESTS ?? viteEnv.RATE_LIMIT_MAX_REQUESTS;
        const rateWindow = dotEnv.RATE_LIMIT_WINDOW_MS ?? viteEnv.RATE_LIMIT_WINDOW_MS;

        if (
          apiKey &&
          (apiKey !== 'your_gemini_api_key_here' || !process.env.GEMINI_API_KEY)
        ) {
          process.env.GEMINI_API_KEY = apiKey;
        }
        if (model) {
          process.env.GEMINI_MODEL = model;
        }
        if (rateMax) {
          process.env.RATE_LIMIT_MAX_REQUESTS = rateMax;
        }
        if (rateWindow) {
          process.env.RATE_LIMIT_WINDOW_MS = rateWindow;
        }
      };

      syncEnv();

      server.middlewares.use('/api/analyze', async (req: IncomingMessage, res: ServerResponse) => {
        try {
          syncEnv();
          const chunks: Uint8Array[] = [];
          for await (const chunk of req) {
            chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
          }
          const rawBody = Buffer.concat(chunks).toString('utf-8');
          let parsedBody: unknown = {};
          if (rawBody) {
            try {
              parsedBody = JSON.parse(rawBody);
            } catch {
              parsedBody = rawBody;
            }
          }

          const mod = await server.ssrLoadModule('/api/analyze.ts');
          const handler = mod.default as (
            vReq: unknown,
            vRes: unknown,
          ) => Promise<void>;

          const vercelReq = Object.assign(req, { body: parsedBody });
          const vercelRes = {
            setHeader: (name: string, value: string) => res.setHeader(name, value),
            status(code: number) {
              res.statusCode = code;
              return this;
            },
            json(payload: unknown) {
              if (!res.headersSent) {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
              }
              res.end(JSON.stringify(payload));
            },
          };

          await handler(vercelReq, vercelRes);
        } catch (err) {
          console.error('[local-api] /api/analyze error:', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                ok: false,
                errorCode: 'INTERNAL_ERROR',
                message: 'Unexpected server error while processing analysis request.',
              }),
            );
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  return {
    plugins: [react(), tailwindcss(), localVercelApiPlugin(mode)],
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom'],
            icons: ['lucide-react'],
          },
        },
      },
    },
  };
});
