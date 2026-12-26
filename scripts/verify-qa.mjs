import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import { extname, join, resolve } from 'node:path';
import { createVisitsHandler } from '../netlify/functions/visits.mjs';
import { getArgentinaDateKey } from '../netlify/functions/visit-analytics.mjs';

const ROOT_DIR = resolve(import.meta.dirname, '..');
const DIST_DIR = resolve(ROOT_DIR, 'dist');

const VIEWPORTS = [
  { label: '320x640', width: 320, height: 640, deviceScaleFactor: 2, mobile: true },
  { label: '390x844', width: 390, height: 844, deviceScaleFactor: 3, mobile: true },
  { label: '1280x800', width: 1280, height: 800, deviceScaleFactor: 1, mobile: false },
  { label: '1440x900', width: 1440, height: 900, deviceScaleFactor: 1, mobile: false },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function sleep(ms) {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}

function logStep(message) {
  console.log(`[QA] ${message}`);
}

function parseNetlifyHeaders(rawText) {
  const rules = [];
  let currentRule = null;

  for (const rawLine of rawText.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (/^\s/.test(rawLine)) {
      if (!currentRule) continue;
      const colonIdx = trimmed.indexOf(':');
      if (colonIdx <= 0) continue;
      const name = trimmed.slice(0, colonIdx).trim();
      const value = trimmed.slice(colonIdx + 1).trim();
      currentRule.headers.push([name, value]);
    } else {
      currentRule = { pattern: trimmed, headers: [] };
      rules.push(currentRule);
    }
  }
  return rules;
}

function matchesHeaderPattern(pattern, pathname) {
  if (pattern === '/*') return true;
  if (pattern.endsWith('/*')) {
    const prefix = pattern.slice(0, -1);
    return pathname.startsWith(prefix);
  }
  return pathname === pattern;
}

function applyNetlifyHeaders(res, rules, pathname, { skipCacheControl = false } = {}) {
  for (const rule of rules) {
    if (!matchesHeaderPattern(rule.pattern, pathname)) continue;
    for (const [name, value] of rule.headers) {
      if (skipCacheControl && name.toLowerCase() === 'cache-control') continue;
      res.setHeader(name, value);
    }
  }
}

function createFakeStore(initialEntries = {}) {
  const data = new Map();
  let etagCounter = 0;

  for (const [key, value] of Object.entries(initialEntries)) {
    etagCounter += 1;
    data.set(key, {
      value: structuredClone(value),
      etag: `etag-${etagCounter}`,
      metadata: {},
    });
  }

  return {
    async getWithMetadata(key) {
      if (!data.has(key)) return null;
      const entry = data.get(key);
      return {
        data: structuredClone(entry.value),
        etag: entry.etag,
        metadata: entry.metadata || {},
      };
    },
    async setJSON(key, value, options = {}) {
      const existing = data.get(key);
      if (options.onlyIfNew && existing) return { modified: false };
      if (options.onlyIfMatch && existing?.etag !== options.onlyIfMatch) return { modified: false };
      etagCounter += 1;
      const etag = `etag-${etagCounter}`;
      data.set(key, {
        value: structuredClone(value),
        etag,
        metadata: options.metadata || {},
      });
      return { modified: true, etag };
    },
  };
}

function readNodeRequestBody(req) {
  return new Promise((resolvePromise, rejectPromise) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolvePromise(chunks.length > 0 ? Buffer.concat(chunks) : undefined));
    req.on('error', rejectPromise);
  });
}

function resolveDistFile(pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname || '/');
  } catch {
    return null;
  }

  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const candidates = [
    resolve(DIST_DIR, relativePath),
    resolve(DIST_DIR, relativePath, 'index.html'),
  ];

  const sep = process.platform === 'win32' ? '\\' : '/';
  for (const candidate of candidates) {
    if (candidate !== DIST_DIR && !candidate.startsWith(DIST_DIR + sep)) continue;
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

async function startQaServer() {
  if (!existsSync(join(DIST_DIR, 'index.html'))) {
    throw new Error(`No se encontró dist/index.html en ${DIST_DIR}. Ejecutá "npm run build" antes.`);
  }
  const headersPath = join(DIST_DIR, '_headers');
  if (!existsSync(headersPath)) {
    throw new Error(`No se encontró dist/_headers en ${headersPath}.`);
  }

  const headerRules = parseNetlifyHeaders(readFileSync(headersPath, 'utf8'));
  const wildcardRule = headerRules.find((r) => r.pattern === '/*');
  assert.ok(wildcardRule, 'dist/_headers debe definir regla /*');
  assert.ok(
    wildcardRule.headers.some(([name]) => name.toLowerCase() === 'content-security-policy'),
    'dist/_headers debe incluir Content-Security-Policy bajo /*',
  );

  const today = getArgentinaDateKey();
  const store = createFakeStore({
    visits: {
      count: 37,
      daily: { [today]: 4 },
      recentVisitors: {},
      updatedAt: new Date().toISOString(),
    },
  });

  const visitsHandler = createVisitsHandler({
    getStore: () => store,
    env: () => '',
    rateLimits: { visitsMax: 1000, windowMs: 60_000 },
  });

  const server = http.createServer(async (req, res) => {
    try {
      const host = req.headers.host || '127.0.0.1';
      const fullUrl = new URL(req.url || '/', `http://${host}`);
      const method = (req.method || 'GET').toUpperCase();

      if (fullUrl.pathname === '/api/visits') {
        const hasBody = method !== 'GET' && method !== 'HEAD';
        const rawBody = hasBody ? await readNodeRequestBody(req) : undefined;
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
          if (value === undefined) continue;
          if (Array.isArray(value)) {
            for (const v of value) headers.append(key, v);
          } else {
            headers.set(key, value);
          }
        }
        if (!headers.has('x-forwarded-for') && req.socket?.remoteAddress) {
          headers.set('x-forwarded-for', req.socket.remoteAddress);
        }

        const webRequest = new Request(fullUrl.toString(), {
          method,
          headers,
          body: rawBody,
        });
        const webResponse = await visitsHandler(webRequest, { ip: req.socket?.remoteAddress || '127.0.0.1' });

        applyNetlifyHeaders(res, headerRules, fullUrl.pathname, { skipCacheControl: true });
        res.statusCode = webResponse.status;

        const setCookies = typeof webResponse.headers.getSetCookie === 'function'
          ? webResponse.headers.getSetCookie()
          : [];
        webResponse.headers.forEach((value, key) => {
          if (key.toLowerCase() === 'set-cookie') return;
          res.setHeader(key, value);
        });
        if (setCookies.length > 0) {
          res.setHeader('Set-Cookie', setCookies);
        }
        const bodyBuf = Buffer.from(await webResponse.arrayBuffer());
        res.end(method === 'HEAD' ? undefined : bodyBuf);
        return;
      }

      if (method !== 'GET' && method !== 'HEAD') {
        applyNetlifyHeaders(res, headerRules, fullUrl.pathname);
        res.statusCode = 405;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end('Method Not Allowed');
        return;
      }

      const filePath = resolveDistFile(fullUrl.pathname);
      if (!filePath) {
        applyNetlifyHeaders(res, headerRules, fullUrl.pathname);
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        const notFoundFile = join(DIST_DIR, '404.html');
        res.end(method === 'HEAD' ? undefined : (existsSync(notFoundFile) ? readFileSync(notFoundFile) : 'Not Found'));
        return;
      }

      const ext = extname(filePath).toLowerCase();
      applyNetlifyHeaders(res, headerRules, fullUrl.pathname);
      res.statusCode = 200;
      res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
      res.end(method === 'HEAD' ? undefined : readFileSync(filePath));
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end(`Internal Error: ${err?.message || err}`);
    }
  });

  await new Promise((resolvePromise, rejectPromise) => {
    server.once('error', rejectPromise);
    server.listen(0, '127.0.0.1', () => resolvePromise());
  });

  const { port } = server.address();
  return { server, origin: `http://127.0.0.1:${port}`, store };
}

function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error(`No se encontró Chrome/Edge en: ${candidates.join(', ')}`);
}

async function pollJson(url, predicate, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = null;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (predicate(json)) return json;
      } else {
        lastErr = new Error(`HTTP ${res.status}`);
      }
    } catch (err) {
      lastErr = err;
    }
    await sleep(100);
  }
  throw new Error(`Timeout esperando ${url}: ${lastErr?.message || lastErr}`);
}

async function terminateProcess(proc) {
  if (!proc || proc.exitCode !== null || proc.signalCode !== null || proc.killed) return;
  try {
    proc.kill('SIGTERM');
  } catch {
    // ignore
  }
  const exited = await Promise.race([
    new Promise((resolvePromise) => proc.once('exit', () => resolvePromise(true))),
    sleep(1500).then(() => false),
  ]);
  if (!exited && proc.pid && proc.exitCode === null && proc.signalCode === null) {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/T', '/F', '/PID', String(proc.pid)], { stdio: 'ignore' });
    } else {
      try {
        proc.kill('SIGKILL');
      } catch {
        // ignore
      }
    }
    await Promise.race([
      new Promise((resolvePromise) => proc.once('exit', () => resolvePromise(true))),
      sleep(1000).then(() => false),
    ]);
  }
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new globalThis.WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.closed = false;

    this.readyPromise = new Promise((resolvePromise, rejectPromise) => {
      this.ws.addEventListener('open', () => resolvePromise(), { once: true });
      this.ws.addEventListener('error', (evt) => {
        rejectPromise(new Error(`CDP WebSocket error: ${evt?.message || 'unknown'}`));
      }, { once: true });
    });

    this.ws.addEventListener('message', (event) => {
      let msg;
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (typeof msg.id === 'number') {
        const entry = this.pending.get(msg.id);
        if (entry) {
          this.pending.delete(msg.id);
          if (msg.error) {
            entry.reject(new Error(`CDP ${entry.method}: ${msg.error.message}`));
          } else {
            entry.resolve(msg.result);
          }
        }
      } else if (msg.method) {
        const handlers = this.listeners.get(msg.method);
        if (handlers) {
          for (const handler of handlers) handler(msg.params);
        }
      }
    });

    this.ws.addEventListener('close', () => {
      this.closed = true;
      for (const entry of this.pending.values()) {
        entry.reject(new Error(`CDP cerrado esperando ${entry.method}`));
      }
      this.pending.clear();
    });
  }

  async connect() {
    await this.readyPromise;
  }

  on(method, handler) {
    if (!this.listeners.has(method)) this.listeners.set(method, new Set());
    this.listeners.get(method).add(handler);
  }

  send(method, params = {}, timeoutMs = 15000) {
    if (this.closed) return Promise.reject(new Error(`CDP cerrado (${method})`));
    const id = this.nextId++;
    return new Promise((resolvePromise, rejectPromise) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          rejectPromise(new Error(`CDP timeout (${timeoutMs}ms) en ${method}`));
        }
      }, timeoutMs);
      this.pending.set(id, {
        method,
        resolve: (res) => {
          clearTimeout(timer);
          resolvePromise(res);
        },
        reject: (err) => {
          clearTimeout(timer);
          rejectPromise(err);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalJS(expression, timeoutMs = 15000) {
    const res = await this.send(
      'Runtime.evaluate',
      { expression, awaitPromise: true, returnByValue: true },
      timeoutMs,
    );
    if (res.exceptionDetails) {
      const text =
        res.exceptionDetails.exception?.description ||
        res.exceptionDetails.text ||
        'Excepción JS en página';
      throw new Error(`Error JS en página: ${text}`);
    }
    return res.result?.value;
  }

  async waitFor(fnExpr, timeoutMs = 15000, description = 'condición') {
    const deadline = Date.now() + timeoutMs;
    let lastVal = null;
    while (Date.now() < deadline) {
      lastVal = await this.evalJS(`(() => (${fnExpr}))()`);
      if (lastVal) return lastVal;
      await sleep(50);
    }
    throw new Error(`Timeout (${timeoutMs}ms) esperando ${description} (último=${JSON.stringify(lastVal)})`);
  }

  async waitAnimationFrames(count = 2) {
    await this.evalJS(`new Promise((resolve) => {
      let rem = ${Math.max(1, count)};
      function step() {
        rem -= 1;
        if (rem <= 0) resolve(true);
        else requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    })`);
  }

  async setViewport(vp) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.deviceScaleFactor,
      mobile: vp.mobile,
    });
    await this.waitAnimationFrames(2);
  }

  async clickElement(selectorOrIndexFn) {
    const box = await this.evalJS(`(() => {
      const el = (${selectorOrIndexFn})();
      if (!el || el.disabled) return null;
      el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return null;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    })()`);
    assert.ok(box, 'Elemento clickeable no encontrado o deshabilitado');
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y });
    await this.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: box.x,
      y: box.y,
      button: 'left',
      clickCount: 1,
    });
    await this.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: box.x,
      y: box.y,
      button: 'left',
      clickCount: 1,
    });
    await this.waitAnimationFrames(2);
  }

  close() {
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

async function launchHeadlessBrowser(browserExe, userDataDir) {
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1280,800',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ];
  const proc = spawn(browserExe, args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });

  let stderrBuf = '';
  const debugPort = await new Promise((resolvePromise, rejectPromise) => {
    const timer = setTimeout(() => {
      rejectPromise(new Error(`Timeout esperando puerto DevTools de ${browserExe}. stderr:\n${stderrBuf}`));
    }, 15000);

    proc.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString('utf8');
      const match = stderrBuf.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
      if (match) {
        clearTimeout(timer);
        resolvePromise(Number(match[1]));
      }
    });
    proc.once('exit', (code) => {
      clearTimeout(timer);
      rejectPromise(new Error(`El navegador salió prematuramente con código ${code}. stderr:\n${stderrBuf}`));
    });
  });

  const targets = await pollJson(
    `http://127.0.0.1:${debugPort}/json/list`,
    (arr) => Array.isArray(arr) && arr.some((t) => t.type === 'page' && t.webSocketDebuggerUrl),
    10000,
  );
  const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
  return { proc, wsUrl: pageTarget.webSocketDebuggerUrl };
}

async function stepCarouselAndVerify(cdp, sectionId, { expectControlsVisible }) {
  const info = await cdp.evalJS(`(() => {
    const section = document.getElementById(${JSON.stringify(sectionId)});
    if (!section) return null;
    const region = section.querySelector('[aria-roledescription="carousel"]');
    if (!region) return null;
    const nextBtn = region.querySelector('button[aria-label="Siguiente diapositiva"]');
    const prevBtn = region.querySelector('button[aria-label="Diapositiva anterior"]');
    const slides = region.querySelectorAll('[aria-roledescription="slide"]').length;
    const nextStyle = nextBtn ? getComputedStyle(nextBtn) : null;
    const controlsVisible = Boolean(
      nextBtn &&
      nextStyle &&
      nextStyle.display !== 'none' &&
      nextStyle.visibility !== 'hidden' &&
      nextBtn.getBoundingClientRect().width > 0
    );
    return { slides, controlsVisible, hasPrev: Boolean(prevBtn), hasNext: Boolean(nextBtn) };
  })()`);

  assert.ok(info, `Carrusel no encontrado en #${sectionId}`);
  assert.ok(info.hasPrev && info.hasNext, `Faltan controles prev/next en #${sectionId}`);
  if (!expectControlsVisible) return;

  assert.equal(info.controlsVisible, true, `Controles del carrusel en #${sectionId} deberían ser visibles`);

  for (let step = 0; step < info.slides - 1; step += 1) {
    await cdp.clickElement(
      `() => document.querySelector('#${sectionId} [aria-roledescription="carousel"] button[aria-label="Siguiente diapositiva"]')`,
    );
    await sleep(220);
  }

  const lastSlideState = await cdp.evalJS(`(() => {
    const region = document.querySelector('#${sectionId} [aria-roledescription="carousel"]');
    const activeMarkers = Array.from(region.querySelectorAll('nav button[aria-current="true"]')).length;
    const nextBtn = region.querySelector('button[aria-label="Siguiente diapositiva"]');
    return { activeMarkers, nextDisabled: Boolean(nextBtn?.disabled) };
  })()`);
  assert.equal(lastSlideState.activeMarkers, 1, `Debe haber 1 marcador activo en #${sectionId}`);
  assert.equal(lastSlideState.nextDisabled, true, `El botón siguiente debe deshabilitarse al final en #${sectionId}`);

  await cdp.clickElement(
    `() => document.querySelector('#${sectionId} [aria-roledescription="carousel"] button[aria-label="Diapositiva anterior"]')`,
  );
  await sleep(220);
}

async function verifyAllImagesLoaded(cdp) {
  const count = await cdp.evalJS(`document.querySelectorAll('img').length`);
  assert.ok(count > 0, 'Deben existir imágenes en la página');

  for (let idx = 0; idx < count; idx += 1) {
    await cdp.evalJS(`(() => {
      const img = document.querySelectorAll('img')[${idx}];
      if (img) {
        if (img.closest('footer')) {
          window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
        } else {
          img.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        }
        if (img.loading === 'lazy' && !img.complete) {
          img.loading = 'eager';
        }
      }
      return true;
    })()`);
    await cdp.waitFor(
      `(() => {
        const img = document.querySelectorAll('img')[${idx}];
        return Boolean(img && img.complete);
      })()`,
      10000,
      `carga completa de imagen #${idx}`,
    );
  }

  const broken = await cdp.evalJS(`(() => {
    return Array.from(document.querySelectorAll('img'))
      .filter((img) => !img.complete || img.naturalWidth <= 0)
      .map((img) => ({ src: img.getAttribute('src'), complete: img.complete, naturalWidth: img.naturalWidth }));
  })()`);
  assert.deepEqual(broken, [], `Imágenes rotas detectadas: ${JSON.stringify(broken)}`);
}

async function verifyInteractiveFilters(cdp) {
  const solResult = await cdp.evalJS(`(() => {
    const sec = document.getElementById('soluciones');
    if (!sec) return null;
    const buttons = Array.from(sec.querySelectorAll('[role="group"] button'));
    const initialCards = sec.querySelectorAll('article').length;
    return {
      buttonLabels: buttons.map((b) => b.textContent.trim()),
      initialCards,
    };
  })()`);
  assert.ok(solResult, 'Sección #soluciones no encontrada');
  assert.equal(solResult.initialCards, 10, 'Deben mostrarse 10 soluciones por defecto');
  assert.ok(solResult.buttonLabels.length >= 4, 'Debe haber botones de filtro en #soluciones');

  for (let i = 1; i < solResult.buttonLabels.length; i += 1) {
    await cdp.clickElement(
      `() => document.querySelectorAll('#soluciones [role="group"] button')[${i}]`,
    );
    const filtered = await cdp.evalJS(`(() => {
      const sec = document.getElementById('soluciones');
      const btn = sec.querySelectorAll('[role="group"] button')[${i}];
      return {
        pressed: btn.getAttribute('aria-pressed'),
        cards: sec.querySelectorAll('article').length,
      };
    })()`);
    assert.equal(filtered.pressed, 'true', `Filtro #soluciones[${i}] debe marcar aria-pressed="true"`);
    assert.ok(filtered.cards > 0 && filtered.cards < 10, `Filtro #soluciones[${i}] debe filtrar tarjetas (${filtered.cards})`);
  }

  await cdp.clickElement(`() => document.querySelectorAll('#soluciones [role="group"] button')[0]`);
  const restoredCards = await cdp.evalJS(`document.querySelectorAll('#soluciones article').length`);
  assert.equal(restoredCards, 10, 'Volver a "Todas" debe restaurar las 10 soluciones');

  const stackButtons = await cdp.evalJS(`document.querySelectorAll('#stack [role="group"] button').length`);
  const stackInitial = await cdp.evalJS(`document.querySelectorAll('#stack ul li').length`);
  assert.ok(stackButtons >= 2 && stackInitial >= 20, 'Filtros y lista de #stack deben estar presentes');

  await cdp.clickElement(`() => document.querySelectorAll('#stack [role="group"] button')[1]`);
  const stackFiltered = await cdp.evalJS(`(() => ({
    pressed: document.querySelectorAll('#stack [role="group"] button')[1].getAttribute('aria-pressed'),
    count: document.querySelectorAll('#stack ul li').length,
  }))()`);
  assert.equal(stackFiltered.pressed, 'true');
  assert.ok(stackFiltered.count > 0 && stackFiltered.count < stackInitial, 'El filtro de #stack debe reducir los ítems visibles');

  await cdp.clickElement(`() => document.querySelectorAll('#stack [role="group"] button')[0]`);
  const stackRestored = await cdp.evalJS(`document.querySelectorAll('#stack ul li').length`);
  assert.equal(stackRestored, stackInitial, 'Volver a "Todos" en #stack debe restaurar todos los ítems');
}

async function runQa() {
  const userDataDir = mkdtempSync(join(os.tmpdir(), 'smlich-qa-'));
  let server = null;
  let browserProc = null;
  let cdp = null;

  try {
    const started = await startQaServer();
    server = started.server;
    const { origin } = started;
    logStep(`Servidor local iniciado en ${origin} con cabeceras de dist/_headers`);

    const browserExe = findBrowserExecutable();
    const launched = await launchHeadlessBrowser(browserExe, userDataDir);
    browserProc = launched.proc;

    cdp = new CdpClient(launched.wsUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Network.enable');
    await cdp.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        window.__qaCspViolations = [];
        document.addEventListener('securitypolicyviolation', (evt) => {
          window.__qaCspViolations.push({
            violatedDirective: evt.violatedDirective,
            blockedURI: evt.blockedURI,
            sourceFile: evt.sourceFile,
            lineNumber: evt.lineNumber,
          });
        });
      `,
    });

    const consoleErrors = [];
    const pageErrors = [];
    const networkFailures = [];
    const httpErrors = [];

    cdp.on('Runtime.consoleAPICalled', (params) => {
      if (params.type === 'error') {
        const text = (params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        consoleErrors.push(text);
      }
    });
    cdp.on('Log.entryAdded', (params) => {
      if (params.entry?.level === 'error') {
        consoleErrors.push(`[Log:${params.entry.source}] ${params.entry.text}`);
      }
    });
    cdp.on('Runtime.exceptionThrown', (params) => {
      pageErrors.push(params.exceptionDetails?.exception?.description || params.exceptionDetails?.text || 'exceptionThrown');
    });
    cdp.on('Network.responseReceived', (params) => {
      if (params.response?.status >= 400 && !params.response.url.endsWith('/favicon.ico')) {
        httpErrors.push({ url: params.response.url, status: params.response.status });
      }
    });
    cdp.on('Network.loadingFailed', (params) => {
      if (!params.canceled) {
        networkFailures.push(params.errorText || 'loadingFailed');
      }
    });

    for (const vp of VIEWPORTS) {
      logStep(`Verificando Home en viewport ${vp.label}`);
      await cdp.setViewport(vp);
      await cdp.send('Page.navigate', { url: `${origin}/` }, 30000);
      await cdp.waitFor(`document.readyState === 'complete'`, 15000, 'readyState complete');
      await cdp.waitFor(`Boolean(document.getElementById('root')?.children.length)`, 15000, 'React root montado');
      await cdp.waitFor(
        `document.querySelector('[data-visit-counter]')?.dataset?.visitState === 'live'`,
        10000,
        'VisitCounter en estado live',
      );
      await cdp.evalJS(`document.fonts.ready`).catch(() => {});
      await cdp.waitAnimationFrames(2);

      const visitState = await cdp.evalJS(`(() => {
        const wrap = document.querySelector('[data-visit-counter]');
        const countEl = document.querySelector('[data-visit-count]');
        const captionEl = document.querySelector('[data-visit-caption]');
        return {
          state: wrap?.dataset?.visitState,
          countText: countEl?.textContent?.trim(),
          captionText: captionEl?.textContent?.trim(),
        };
      })()`);
      assert.equal(visitState.state, 'live', `VisitCounter debe estar live en ${vp.label}`);
      assert.equal(visitState.countText, '37', `VisitCounter debe mostrar 37 en ${vp.label}`);
      assert.match(visitState.captionText || '', /4 hoy · visitas reales/);

      const overflow = await cdp.evalJS(`({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      })`);
      assert.ok(
        overflow.scrollWidth <= overflow.innerWidth,
        `Overflow horizontal en ${vp.label}: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`,
      );

      await stepCarouselAndVerify(cdp, 'capacidades', { expectControlsVisible: vp.width < 768 });
      await stepCarouselAndVerify(cdp, 'caso', { expectControlsVisible: true });
      await verifyAllImagesLoaded(cdp);
      await verifyInteractiveFilters(cdp);

      const contactAndFaq = await cdp.evalJS(`(async () => {
        const waitFrame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const faqItem = document.querySelector('#faq details');
        if (!faqItem) return { ok: false, reason: 'missing faq details' };
        const summary = faqItem.querySelector('summary');
        if (summary) summary.click();
        await waitFrame();
        const faqOpened = faqItem.open === true;
        if (summary) summary.click();

        const previewEl = document.querySelector('#contacto [data-whatsapp-preview]');
        const ctaLink = document.querySelector('#contacto a[href^="https://wa.me/"]');
        const solBtn = Array.from(document.querySelectorAll('#contacto button')).find((b) =>
          b.textContent.includes('Pedidos por WhatsApp')
        );
        const goalBtn = Array.from(document.querySelectorAll('#contacto button')).find((b) =>
          b.textContent.includes('Recibir más consultas')
        );
        if (!previewEl || !ctaLink || !solBtn || !goalBtn) {
          return { ok: false, reason: 'missing contact assistant elements' };
        }
        const initialHref = ctaLink.getAttribute('href');
        solBtn.click();
        await waitFrame();
        goalBtn.click();
        await waitFrame();
        const updatedHref = ctaLink.getAttribute('href');
        const updatedPreview = previewEl.textContent || '';
        const clearBtn = Array.from(document.querySelectorAll('#contacto button')).find((b) =>
          b.textContent.includes('Limpiar selección')
        );
        if (clearBtn) clearBtn.click();
        await waitFrame();
        const resetHref = ctaLink.getAttribute('href');
        return {
          ok: true,
          faqOpened,
          initialHref,
          updatedHref,
          updatedPreview,
          resetHref,
        };
      })()`);
      assert.equal(contactAndFaq.ok, true, `Asistente de contacto / FAQ en ${vp.label}: ${contactAndFaq.reason || 'error'}`);
      assert.equal(contactAndFaq.faqOpened, true, `El acordeón FAQ debe abrirse en ${vp.label}`);
      assert.match(contactAndFaq.updatedPreview, /Pedidos por WhatsApp/);
      assert.match(contactAndFaq.updatedPreview, /Recibir más consultas/);
      assert.notEqual(contactAndFaq.updatedHref, contactAndFaq.initialHref, `El enlace WhatsApp debe actualizarse en ${vp.label}`);
      assert.equal(contactAndFaq.resetHref, contactAndFaq.initialHref, `Limpiar selección debe restaurar el mensaje base en ${vp.label}`);

      const langAndCopy = await cdp.evalJS(`({
        lang: document.documentElement.lang,
        text: document.body.innerText,
      })`);
      assert.equal(langAndCopy.lang, 'es-AR');
      for (const marker of ['podés', 'tenés', 'filtrá', 'contanos']) {
        assert.ok(
          langAndCopy.text.toLowerCase().includes(marker),
          `Falta marcador de voseo "${marker}" en ${vp.label}`,
        );
      }
      const tuMatch = langAndCopy.text.match(/\b(puedes|tienes|cuéntanos|escríbenos|háblanos|sabes|quieres)\b/i);
      assert.equal(tuMatch, null, `Regresión de tuteo detectada (${tuMatch?.[0]}) en ${vp.label}`);

      const cspViolations = await cdp.evalJS(`window.__qaCspViolations || []`);
      assert.deepEqual(cspViolations, [], `Violaciones CSP en ${vp.label}: ${JSON.stringify(cspViolations)}`);
    }

    logStep('Verificando POST /api/visits mismo origen bajo CSP connect-src self');
    const postCheck = await cdp.evalJS(`(async () => {
      const res = await fetch('/api/visits', {
        method: 'POST',
        headers: { 'X-Counter-Request': '1' },
      });
      const body = await res.json();
      return { status: res.status, ok: res.ok, body };
    })()`);
    assert.equal(postCheck.status, 200);
    assert.equal(postCheck.ok, true);
    assert.equal(postCheck.body.counted ? postCheck.body.count === 38 : postCheck.body.reason === 'bot' && postCheck.body.count === 37, true);

    logStep('Verificando /404.html bajo CSP estricta');
    await cdp.setViewport(VIEWPORTS[1]);
    await cdp.send('Page.navigate', { url: `${origin}/404.html` }, 30000);
    await cdp.waitFor(`document.readyState === 'complete'`, 15000, '404 readyState complete');
    await cdp.waitAnimationFrames(2);

    const notFoundState = await cdp.evalJS(`(() => ({
      lang: document.documentElement.lang,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      hasHomeLink: Boolean(document.querySelector('a[href="/"]')),
      bgColor: getComputedStyle(document.body).backgroundColor,
      cspViolations: window.__qaCspViolations || [],
    }))()`);
    assert.equal(notFoundState.lang, 'es-AR');
    assert.ok(notFoundState.scrollWidth <= notFoundState.innerWidth, '404.html sin overflow horizontal');
    assert.equal(notFoundState.hasHomeLink, true, '404.html debe enlazar a /');
    assert.notEqual(notFoundState.bgColor, 'rgba(0, 0, 0, 0)', '404.css debe aplicarse al body');
    assert.deepEqual(notFoundState.cspViolations, [], '404.html sin violaciones CSP');

    assert.deepEqual(consoleErrors, [], `Errores de consola: ${JSON.stringify(consoleErrors)}`);
    assert.deepEqual(pageErrors, [], `Errores de página: ${JSON.stringify(pageErrors)}`);
    assert.deepEqual(httpErrors, [], `Respuestas HTTP >= 400: ${JSON.stringify(httpErrors)}`);
    assert.deepEqual(networkFailures, [], `Fallos de red: ${JSON.stringify(networkFailures)}`);

    logStep('QA headless Chrome CDP aprobado en todos los viewports.');
  } finally {
    if (cdp) cdp.close();
    await terminateProcess(browserProc);
    if (server) {
      await new Promise((resolvePromise) => server.close(() => resolvePromise()));
    }
    rmSync(userDataDir, { recursive: true, force: true });
  }
}

runQa().catch((err) => {
  console.error('[QA] FAIL:', err);
  process.exit(1);
});
