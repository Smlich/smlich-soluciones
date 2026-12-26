import { getStore as netlifyGetStore } from '@netlify/blobs';
import {
  applyVisitIncrement,
  buildPublicVisitSummary,
  buildVisitCookie,
  createVisitorFingerprint,
  getArgentinaDateKey,
  hasActiveVisitCookie,
  isAutomatedVisit,
  normalizeVisitRecord,
} from './visit-analytics.mjs';

export const config = { path: '/api/visits' };

const STORE_NAME = 'smlich-soluciones-site';
const VISITS_KEY = 'visits';
const MAX_WRITE_ATTEMPTS = 16;

function readRuntimeEnv(name) {
  if (typeof globalThis.Netlify?.env?.get === 'function') {
    const value = globalThis.Netlify.env.get(name);
    if (value !== undefined) return value;
  }
  return process.env[name];
}

function createEnvReader(envOption) {
  if (typeof envOption === 'function') return envOption;
  if (envOption && typeof envOption === 'object') {
    return (name) => envOption[name];
  }
  return readRuntimeEnv;
}

function getDefaultStore() {
  return netlifyGetStore({ name: STORE_NAME, consistency: 'strong' });
}

function jsonResponse(payload, status = 200, extraHeaders = {}, cookies = []) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  for (const cookie of cookies) {
    if (cookie) headers.append('Set-Cookie', cookie);
  }
  return new Response(JSON.stringify(payload), { status, headers });
}

function errorResponse(status, code, message, extraHeaders = {}) {
  return jsonResponse({ error: { code, message } }, status, extraHeaders);
}

function isSameOriginRequest(request, url) {
  const originHeader = request.headers.get('origin');
  if (!originHeader) return true;
  try {
    return new URL(originHeader).origin === url.origin;
  } catch {
    return false;
  }
}

function isHttpsRequest(request, url) {
  return url.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';
}

function getClientIp(request, context) {
  const forwarded = request.headers.get('x-nf-client-connection-ip')
    || request.headers.get('x-forwarded-for')
    || '';
  const first = forwarded.split(',')[0].trim();
  if (first) return first;
  const contextIp = typeof context?.ip === 'string' ? context.ip.trim() : '';
  return contextIp || 'unknown';
}

function createMemoryLimiter({ windowMs, max }) {
  const hits = new Map();
  return function checkLimit(key) {
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      if (!entry && hits.size >= 5000) {
        for (const [k, item] of hits) {
          if (item.resetAt <= now) hits.delete(k);
        }
        if (hits.size >= 5000) hits.delete(hits.keys().next().value);
      }
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      return Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    }
    return 0;
  };
}

class WriteConflictError extends Error {}

async function readVisitRecord(store, now = new Date()) {
  const entry = await store.getWithMetadata(VISITS_KEY, { type: 'json', consistency: 'strong' });
  return normalizeVisitRecord(entry?.data, now);
}

async function recordVisit(store, { request, context, readEnv, https }) {
  const now = new Date();
  const ua = request.headers.get('user-agent') || '';
  const secPurpose = request.headers.get('sec-purpose') || '';
  const purpose = request.headers.get('purpose') || '';
  const xPurpose = request.headers.get('x-purpose') || '';

  if (isAutomatedVisit({ userAgent: ua, secPurpose, purpose, xPurpose })) {
    const current = await readVisitRecord(store, now);
    return {
      summary: buildPublicVisitSummary(current, { now, counted: false, reason: 'bot' }),
      cookie: null,
    };
  }

  const cookieHeader = request.headers.get('cookie') || '';
  if (hasActiveVisitCookie(cookieHeader, now.getTime())) {
    const current = await readVisitRecord(store, now);
    return {
      summary: buildPublicVisitSummary(current, { now, counted: false, reason: 'session-active' }),
      cookie: null,
    };
  }

  const todayDate = getArgentinaDateKey(now);
  const salt = readEnv('VISIT_COUNTER_SALT') || readEnv('SITE_ID') || 'sm-visit-salt';
  const fingerprint = createVisitorFingerprint({
    ip: getClientIp(request, context),
    userAgent: ua,
    dateKey: todayDate,
    salt,
  });

  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt += 1) {
    const entry = await store.getWithMetadata(VISITS_KEY, { type: 'json', consistency: 'strong' });
    const hasValidShape = entry?.data && typeof entry.data === 'object' && !Array.isArray(entry.data);
    const current = hasValidShape ? entry.data : { count: 0, daily: {}, recentVisitors: {} };

    const applied = applyVisitIncrement(current, { now, fingerprint });
    if (!applied.counted) {
      return {
        summary: buildPublicVisitSummary(applied.record, {
          now,
          counted: false,
          reason: applied.reason,
        }),
        cookie: buildVisitCookie({ dateKey: todayDate, timestampMs: now.getTime(), secure: https }),
      };
    }

    const write = entry
      ? await store.setJSON(VISITS_KEY, applied.record, { onlyIfMatch: entry.etag })
      : await store.setJSON(VISITS_KEY, applied.record, { onlyIfNew: true });

    if (write?.modified) {
      return {
        summary: buildPublicVisitSummary(applied.record, {
          now,
          counted: true,
          reason: 'counted',
        }),
        cookie: buildVisitCookie({ dateKey: todayDate, timestampMs: now.getTime(), secure: https }),
      };
    }
  }

  throw new WriteConflictError('No se pudo actualizar el contador por escrituras simultáneas.');
}

export function createVisitsHandler({
  getStore: resolveStoreOption = getDefaultStore,
  env = readRuntimeEnv,
  rateLimits = {},
} = {}) {
  const resolveStore = () => resolveStoreOption({ name: STORE_NAME, consistency: 'strong' });
  const readEnv = createEnvReader(env);
  const checkVisitsLimit = createMemoryLimiter({
    windowMs: rateLimits.visitsWindowMs ?? 60_000,
    max: rateLimits.visitsMax ?? 20,
  });

  return async function handler(request, context = {}) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    const https = isHttpsRequest(request, url);

    try {
      if (method === 'GET') {
        const store = resolveStore();
        const visitRecord = await readVisitRecord(store);
        return jsonResponse(buildPublicVisitSummary(visitRecord, { counted: false }));
      }

      if (method === 'POST') {
        if (!isSameOriginRequest(request, url)) {
          return errorResponse(403, 'FORBIDDEN_ORIGIN', 'Origen no autorizado para esta operación.');
        }

        if (request.headers.get('x-counter-request') !== '1') {
          return errorResponse(400, 'INVALID_REQUEST', 'Solicitud de contador inválida.');
        }

        const retryAfter = checkVisitsLimit(getClientIp(request, context));
        if (retryAfter > 0) {
          return errorResponse(
            429,
            'RATE_LIMIT_EXCEEDED',
            'Demasiadas consultas en poco tiempo. Esperá unos segundos y volvé a intentarlo.',
            { 'Retry-After': String(retryAfter) },
          );
        }

        const store = resolveStore();
        const { summary, cookie } = await recordVisit(store, {
          request,
          context,
          readEnv,
          https,
        });
        return jsonResponse(summary, 200, {}, cookie ? [cookie] : []);
      }

      return errorResponse(
        405,
        'METHOD_NOT_ALLOWED',
        'Método HTTP no permitido en este endpoint.',
        { Allow: 'GET, POST' },
      );
    } catch (error) {
      if (error instanceof WriteConflictError) {
        return errorResponse(
          503,
          'WRITE_CONFLICT',
          'El contador está recibiendo muchas solicitudes simultáneas. Intentá de nuevo en unos segundos.',
        );
      }
      return errorResponse(500, 'INTERNAL_ERROR', 'Error interno al procesar el contador.');
    }
  };
}

export default createVisitsHandler();
