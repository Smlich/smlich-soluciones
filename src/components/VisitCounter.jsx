import { Activity } from 'lucide-react';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'smlich-soluciones:visit-session:v1';
const VISIT_ENDPOINT = '/api/visits';
const VISIT_WINDOW_MS = 30 * 60 * 1000;

const numberFormatter = new Intl.NumberFormat('es-AR');

let sharedVisitLoadPromise = null;

function formatCount(value) {
  return numberFormatter.format(value);
}

function readStoredVisitState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Number.isSafeInteger(parsed.count) || parsed.count < 0) {
      return null;
    }
    return {
      count: parsed.count,
      todayCount:
        Number.isSafeInteger(parsed.todayCount) && parsed.todayCount >= 0
          ? parsed.todayCount
          : 0,
      last7DaysCount:
        Number.isSafeInteger(parsed.last7DaysCount) && parsed.last7DaysCount >= 0
          ? parsed.last7DaysCount
          : 0,
      lastCountedAt: Number.isFinite(parsed.lastCountedAt) ? parsed.lastCountedAt : 0,
      cachedAt: Number.isFinite(parsed.cachedAt) ? parsed.cachedAt : 0,
    };
  } catch {
    return null;
  }
}

function writeStoredVisitState(nextState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Fallback silencioso en modos restringidos de almacenamiento.
  }
}

function hasActiveSession(storedState, nowMs = Date.now()) {
  return Boolean(
    storedState?.lastCountedAt && nowMs - storedState.lastCountedAt < VISIT_WINDOW_MS
  );
}

function formatLiveCaption(summary) {
  if (Number.isSafeInteger(summary?.todayCount) && summary.todayCount > 0) {
    return `${formatCount(summary.todayCount)} hoy · visitas reales`;
  }
  return 'visitas reales registradas';
}

function waitUntilPageVisible() {
  if (typeof document === 'undefined' || document.visibilityState === 'visible') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    function onVisibilityChange() {
      if (document.visibilityState === 'visible') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
        resolve();
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
  });
}

async function performSharedVisitLoad(endpoint) {
  const isAutomatedClient =
    typeof navigator !== 'undefined' && navigator.webdriver === true;

  if (!isAutomatedClient) {
    await waitUntilPageVisible();
  }

  const freshStored = readStoredVisitState();
  const shouldRegister = !isAutomatedClient && !hasActiveSession(freshStored);

  try {
    const response = await fetch(endpoint, {
      method: shouldRegister ? 'POST' : 'GET',
      headers: shouldRegister ? { 'X-Counter-Request': '1' } : undefined,
      cache: 'no-store',
      credentials: 'same-origin',
    });

    if (!response.ok) {
      return { summary: null, fallbackStored: freshStored };
    }

    const result = await response.json();
    if (!Number.isSafeInteger(result?.count) || result.count < 0) {
      return { summary: null, fallbackStored: freshStored };
    }

    const nowMs = Date.now();
    const prevLastCounted = freshStored?.lastCountedAt || 0;
    const countedNow =
      result.counted === true ||
      result.reason === 'session-active' ||
      result.reason === 'recent-visit';
    const nextLastCounted = countedNow
      ? Math.max(prevLastCounted, nowMs)
      : prevLastCounted;

    writeStoredVisitState({
      count: result.count,
      todayCount:
        Number.isSafeInteger(result.todayCount) && result.todayCount >= 0
          ? result.todayCount
          : 0,
      last7DaysCount:
        Number.isSafeInteger(result.last7DaysCount) && result.last7DaysCount >= 0
          ? result.last7DaysCount
          : 0,
      lastCountedAt: nextLastCounted,
      cachedAt: nowMs,
    });

    return { summary: result, fallbackStored: freshStored };
  } catch {
    return { summary: null, fallbackStored: freshStored };
  }
}

function getSharedVisitLoad(endpoint) {
  if (!sharedVisitLoadPromise) {
    sharedVisitLoadPromise = performSharedVisitLoad(endpoint);
  }
  return sharedVisitLoadPromise;
}

export default function VisitCounter() {
  const [display, setDisplay] = useState({
    value: '—',
    caption: 'conectando el contador',
    state: 'idle',
  });

  useEffect(() => {
    let cancelled = false;

    const initialStored = readStoredVisitState();
    if (initialStored) {
      setDisplay({
        value: formatCount(initialStored.count),
        caption: 'sincronizando visitas…',
        state: 'cached',
      });
    }

    getSharedVisitLoad(VISIT_ENDPOINT).then(({ summary, fallbackStored }) => {
      if (cancelled) return;

      if (summary) {
        setDisplay({
          value: formatCount(summary.count),
          caption: formatLiveCaption(summary),
          state: 'live',
        });
      } else if (fallbackStored) {
        setDisplay({
          value: formatCount(fallbackStored.count),
          caption: 'último registro guardado',
          state: 'cached',
        });
      } else {
        setDisplay({
          value: '—',
          caption: 'contador temporalmente no disponible',
          state: 'offline',
        });
      }
    });

    function handleStorage(event) {
      if (cancelled || event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue);
        if (!Number.isSafeInteger(parsed?.count) || parsed.count < 0) return;
        setDisplay({
          value: formatCount(parsed.count),
          caption: formatLiveCaption(parsed),
          state: 'live',
        });
      } catch {
        // Ignorar payloads malformados de otras pestañas.
      }
    }

    window.addEventListener('storage', handleStorage);

    return () => {
      cancelled = true;
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return (
    <div
      className="visit-counter inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border border-sky/22 bg-surface/65 px-3.5 py-2 backdrop-blur-md"
      data-visit-counter=""
      data-visit-endpoint={VISIT_ENDPOINT}
      data-visit-state={display.state}
      aria-live="polite"
      aria-atomic="true"
    >
      <span
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-teal/30 bg-teal/10 text-teal"
        aria-hidden="true"
      >
        <Activity className="h-3.5 w-3.5" />
      </span>

      <span className="font-mono text-[11px] font-medium tracking-wide text-sky/85 uppercase">
        Visitas
      </span>

      <strong
        className="font-mono text-sm font-bold text-teal tabular-nums"
        data-visit-count=""
      >
        {display.value}
      </strong>

      <span
        className="text-xs leading-snug text-ice/75"
        data-visit-caption=""
      >
        {display.caption}
      </span>
    </div>
  );
}
