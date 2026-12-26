import assert from 'node:assert/strict';
import test from 'node:test';
import { createVisitsHandler } from '../netlify/functions/visits.mjs';
import { getArgentinaDateKey } from '../netlify/functions/visit-analytics.mjs';

function createMockBlobStore(initial = null, { onBeforeWrite } = {}) {
  let stored = initial === null ? null : { value: structuredClone(initial), etag: 'etag-1' };
  let etagCounter = initial === null ? 0 : 1;
  let writeCount = 0;

  return {
    get writeCount() {
      return writeCount;
    },
    get raw() {
      return stored ? structuredClone(stored.value) : null;
    },
    async getWithMetadata(key, options = {}) {
      assert.equal(key, 'visits');
      assert.equal(options.consistency, 'strong');
      if (!stored) return null;
      return {
        data: structuredClone(stored.value),
        etag: stored.etag,
        metadata: {},
      };
    },
    async setJSON(key, value, options = {}) {
      assert.equal(key, 'visits');
      writeCount += 1;

      if (typeof onBeforeWrite === 'function') {
        await onBeforeWrite({
          writeNumber: writeCount,
          options,
          getCurrent: () => stored,
          setCurrent: (nextVal) => {
            etagCounter += 1;
            stored = { value: structuredClone(nextVal), etag: `etag-${etagCounter}` };
          },
        });
      }

      if (options.onlyIfNew && stored) {
        return { modified: false };
      }
      if (options.onlyIfMatch && stored?.etag !== options.onlyIfMatch) {
        return { modified: false };
      }

      etagCounter += 1;
      stored = {
        value: structuredClone(value),
        etag: `etag-${etagCounter}`,
      };
      return { modified: true, etag: stored.etag };
    },
  };
}

function makeRequest(method = 'GET', { headers = {}, url = 'https://smlich.com.ar/api/visits' } = {}) {
  return new Request(url, {
    method,
    headers,
  });
}

test('GET /api/visits returns initial count 0 without writing to Blob store', async () => {
  const store = createMockBlobStore();
  const handler = createVisitsHandler({
    getStore: () => store,
    env: () => '',
  });

  const res = await handler(makeRequest('GET'), { ip: '203.0.113.10' });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'application/json; charset=utf-8');
  assert.equal(res.headers.get('cache-control'), 'no-store, max-age=0');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');

  const body = await res.json();
  assert.equal(body.count, 0);
  assert.equal(body.todayCount, 0);
  assert.equal(body.last7DaysCount, 0);
  assert.equal(body.counted, false);
  assert.equal(body.todayDate, getArgentinaDateKey());
  assert.equal(store.writeCount, 0);
});

test('POST /api/visits rejects missing X-Counter-Request (400) and mismatched Origin (403)', async () => {
  const store = createMockBlobStore();
  const handler = createVisitsHandler({
    getStore: () => store,
    env: () => '',
  });

  const missingHeaderRes = await handler(
    makeRequest('POST', {
      headers: {
        Origin: 'https://smlich.com.ar',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    }),
    { ip: '203.0.113.11' },
  );
  assert.equal(missingHeaderRes.status, 400);
  const missingBody = await missingHeaderRes.json();
  assert.equal(missingBody.error?.code, 'INVALID_REQUEST');
  assert.equal(store.writeCount, 0);

  const badOriginRes = await handler(
    makeRequest('POST', {
      headers: {
        Origin: 'https://evil.example',
        'X-Counter-Request': '1',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    }),
    { ip: '203.0.113.11' },
  );
  assert.equal(badOriginRes.status, 403);
  const badOriginBody = await badOriginRes.json();
  assert.equal(badOriginBody.error?.code, 'FORBIDDEN_ORIGIN');
  assert.equal(store.writeCount, 0);
});

test('POST /api/visits increments count and daily[todayDate] and sets sm_visit_v1 cookie', async () => {
  const store = createMockBlobStore();
  const handler = createVisitsHandler({
    getStore: () => store,
    env: () => '',
  });

  const res = await handler(
    makeRequest('POST', {
      headers: {
        Origin: 'https://smlich.com.ar',
        'X-Counter-Request': '1',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0',
        'X-Forwarded-For': '198.51.100.25',
      },
    }),
  );

  assert.equal(res.status, 200);
  const body = await res.json();
  const today = getArgentinaDateKey();
  assert.equal(body.count, 1);
  assert.equal(body.todayCount, 1);
  assert.equal(body.last7DaysCount, 1);
  assert.equal(body.todayDate, today);
  assert.equal(body.counted, true);
  assert.equal(body.reason, 'counted');

  const setCookie = res.headers.get('set-cookie') || '';
  assert.match(setCookie, /^sm_visit_v1=\d{4}-\d{2}-\d{2}\.\d+/);
  assert.match(setCookie, /Path=\//);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Lax/i);
  assert.match(setCookie, /Max-Age=1800/);
  assert.match(setCookie, /Secure/i);

  assert.equal(store.raw?.count, 1);
  assert.equal(store.raw?.daily?.[today], 1);
});

test('Repeat POST with active sm_visit_v1 cookie returns counted: false (session-active)', async () => {
  const store = createMockBlobStore();
  const handler = createVisitsHandler({
    getStore: () => store,
    env: () => '',
  });

  const firstRes = await handler(
    makeRequest('POST', {
      headers: {
        Origin: 'https://smlich.com.ar',
        'X-Counter-Request': '1',
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64)',
        'X-Forwarded-For': '198.51.100.30',
      },
    }),
  );
  assert.equal(firstRes.status, 200);
  const cookiePair = (firstRes.headers.get('set-cookie') || '').split(';')[0];
  assert.ok(cookiePair.startsWith('sm_visit_v1='));

  const secondRes = await handler(
    makeRequest('POST', {
      headers: {
        Origin: 'https://smlich.com.ar',
        'X-Counter-Request': '1',
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64)',
        'X-Forwarded-For': '198.51.100.31',
        Cookie: cookiePair,
      },
    }),
  );
  assert.equal(secondRes.status, 200);
  const secondBody = await secondRes.json();
  assert.equal(secondBody.count, 1);
  assert.equal(secondBody.counted, false);
  assert.equal(secondBody.reason, 'session-active');
  assert.equal(store.writeCount, 1);
});

test('Repeat POST without cookie from same IP+UA within 30 min returns counted: false (recent-visit)', async () => {
  const store = createMockBlobStore();
  const handler = createVisitsHandler({
    getStore: () => store,
    env: () => 'test-salt',
  });

  const commonHeaders = {
    Origin: 'https://smlich.com.ar',
    'X-Counter-Request': '1',
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    'X-Nf-Client-Connection-Ip': '198.51.100.40',
  };

  const first = await handler(makeRequest('POST', { headers: commonHeaders }));
  assert.equal((await first.json()).counted, true);

  const second = await handler(makeRequest('POST', { headers: commonHeaders }));
  assert.equal(second.status, 200);
  const secondBody = await second.json();
  assert.equal(secondBody.count, 1);
  assert.equal(secondBody.counted, false);
  assert.equal(secondBody.reason, 'recent-visit');
  assert.match(second.headers.get('set-cookie') || '', /^sm_visit_v1=/);
});

test('Bot UA and Sec-Purpose: prefetch return counted: false (bot) without incrementing', async () => {
  const store = createMockBlobStore();
  const handler = createVisitsHandler({
    getStore: () => store,
    env: () => '',
  });

  const botRes = await handler(
    makeRequest('POST', {
      headers: {
        Origin: 'https://smlich.com.ar',
        'X-Counter-Request': '1',
        'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        'X-Forwarded-For': '66.249.66.1',
      },
    }),
  );
  assert.equal(botRes.status, 200);
  const botBody = await botRes.json();
  assert.equal(botBody.count, 0);
  assert.equal(botBody.counted, false);
  assert.equal(botBody.reason, 'bot');

  const prefetchRes = await handler(
    makeRequest('POST', {
      headers: {
        Origin: 'https://smlich.com.ar',
        'X-Counter-Request': '1',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Sec-Purpose': 'prefetch',
        'X-Forwarded-For': '198.51.100.55',
      },
    }),
  );
  assert.equal(prefetchRes.status, 200);
  const prefetchBody = await prefetchRes.json();
  assert.equal(prefetchBody.count, 0);
  assert.equal(prefetchBody.counted, false);
  assert.equal(prefetchBody.reason, 'bot');
  assert.equal(store.writeCount, 0);
});

test('Concurrent ETag conflict retries cleanly via onlyIfMatch and preserves both increments', async () => {
  const today = getArgentinaDateKey();
  let injectedConflict = false;

  const store = createMockBlobStore(
    { count: 10, daily: { [today]: 2 }, recentVisitors: {}, updatedAt: '2026-12-26T00:00:00.000Z' },
    {
      onBeforeWrite({ writeNumber, getCurrent, setCurrent }) {
        if (!injectedConflict && writeNumber === 1) {
          injectedConflict = true;
          const cur = getCurrent().value;
          setCurrent({
            ...cur,
            count: cur.count + 1,
            daily: { ...cur.daily, [today]: (cur.daily[today] || 0) + 1 },
          });
        }
      },
    },
  );

  const handler = createVisitsHandler({
    getStore: () => store,
    env: () => '',
  });

  const res = await handler(
    makeRequest('POST', {
      headers: {
        Origin: 'https://smlich.com.ar',
        'X-Counter-Request': '1',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'X-Forwarded-For': '198.51.100.77',
      },
    }),
  );

  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(injectedConflict, true);
  assert.equal(body.counted, true);
  assert.equal(body.count, 12);
  assert.equal(body.todayCount, 4);
  assert.ok(store.writeCount >= 2);
});

test('Rate limit returns 429 with Retry-After header when exceeded', async () => {
  const store = createMockBlobStore();
  const handler = createVisitsHandler({
    getStore: () => store,
    env: () => '',
    rateLimits: { visitsMax: 2, windowMs: 60_000 },
  });

  const makeReq = (uaSuffix) =>
    makeRequest('POST', {
      headers: {
        Origin: 'https://smlich.com.ar',
        'X-Counter-Request': '1',
        'User-Agent': `Mozilla/5.0 Client-${uaSuffix}`,
        'X-Forwarded-For': '198.51.100.99',
      },
    });

  assert.equal((await handler(makeReq('1'))).status, 200);
  assert.equal((await handler(makeReq('2'))).status, 200);

  const limitedRes = await handler(makeReq('3'));
  assert.equal(limitedRes.status, 429);
  const retryAfter = Number(limitedRes.headers.get('retry-after'));
  assert.ok(Number.isFinite(retryAfter) && retryAfter >= 1);
  const limitedBody = await limitedRes.json();
  assert.ok(limitedBody.error?.code);
});

test('Unsupported HTTP methods return 405 with Allow: GET, POST', async () => {
  const store = createMockBlobStore();
  const handler = createVisitsHandler({
    getStore: () => store,
    env: () => '',
  });

  const res = await handler(makeRequest('DELETE'), { ip: '198.51.100.120' });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('allow'), 'GET, POST');
  const body = await res.json();
  assert.ok(body.error?.code);
});
