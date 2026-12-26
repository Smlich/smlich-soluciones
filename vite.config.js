import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createVisitsHandler } from './netlify/functions/visits.mjs';

function createLocalVisitsStore(filePath) {
  let queue = Promise.resolve();

  function runExclusive(task) {
    const next = queue.then(task, task);
    queue = next.catch(() => {});
    return next;
  }

  async function readAll() {
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  async function writeAll(storeMap) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(storeMap, null, 2), 'utf8');
  }

  return {
    async getWithMetadata(key) {
      return runExclusive(async () => {
        const storeMap = await readAll();
        const entry = storeMap[key];
        if (!entry || typeof entry !== 'object') return null;
        return {
          data: structuredClone(entry.data),
          etag: entry.etag,
          metadata: {},
        };
      });
    },

    async setJSON(key, value, options = {}) {
      return runExclusive(async () => {
        const storeMap = await readAll();
        const existing = storeMap[key];

        if (options.onlyIfNew && existing) {
          return { modified: false, etag: existing.etag };
        }
        if (options.onlyIfMatch && (!existing || existing.etag !== options.onlyIfMatch)) {
          return { modified: false, etag: existing?.etag ?? null };
        }

        const nextEtag = randomUUID();
        storeMap[key] = {
          data: structuredClone(value),
          etag: nextEtag,
        };
        await writeAll(storeMap);
        return { modified: true, etag: nextEtag };
      });
    },
  };
}

function attachVisitsMiddleware(middlewares, storeFilePath) {
  const localStore = createLocalVisitsStore(storeFilePath);
  const visitsHandler = createVisitsHandler({
    getStore: () => localStore,
  });

  middlewares.use(async (req, res, next) => {
    const pathname = new URL(req.url || '/', 'http://127.0.0.1').pathname;
    if (pathname !== '/api/visits') {
      next();
      return;
    }

    try {
      const protocol = req.socket?.encrypted ? 'https' : 'http';
      const host = req.headers.host || '127.0.0.1';
      const fullUrl = new URL(req.url || '/api/visits', `${protocol}://${host}`).toString();

      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (value === undefined) continue;
        if (Array.isArray(value)) {
          for (const item of value) headers.append(key, item);
        } else {
          headers.set(key, String(value));
        }
      }
      if (!headers.has('x-forwarded-for') && !headers.has('x-nf-client-connection-ip') && req.socket?.remoteAddress) {
        headers.set('x-forwarded-for', req.socket.remoteAddress);
      }

      const method = (req.method || 'GET').toUpperCase();
      let body;
      if (method !== 'GET' && method !== 'HEAD') {
        const chunks = [];
        for await (const chunk of req) {
          chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
        }
        if (chunks.length > 0) {
          body = Buffer.concat(chunks);
        }
      }

      const webRequest = new Request(fullUrl, {
        method,
        headers,
        ...(body !== undefined ? { body } : {}),
      });

      const response = await visitsHandler(webRequest, {
        ip: req.socket?.remoteAddress || undefined,
      });

      res.statusCode = response.status;
      response.headers.forEach((value, key) => {
        if (key.toLowerCase() !== 'set-cookie') {
          res.setHeader(key, value);
        }
      });

      const setCookies = typeof response.headers.getSetCookie === 'function'
        ? response.headers.getSetCookie()
        : [];
      if (setCookies.length > 0) {
        res.setHeader('Set-Cookie', setCookies);
      }

      const payload = Buffer.from(await response.arrayBuffer());
      res.end(payload);
    } catch (error) {
      next(error);
    }
  });
}

function localVisitsApiPlugin() {
  const storeFilePath = path.resolve(import.meta.dirname, '.netlify/local-visits.json');
  return {
    name: 'local-visits-api',
    configureServer(server) {
      attachVisitsMiddleware(server.middlewares, storeFilePath);
    },
    configurePreviewServer(server) {
      attachVisitsMiddleware(server.middlewares, storeFilePath);
    },
  };
}

export default defineConfig({
  define: {
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
  plugins: [react(), tailwindcss(), localVisitsApiPlugin()],
});
