// A tiny hash router: '#/t/abc?tab=history'. The browser's Back button and the
// phone's back gesture walk through screens (and builder steps) for free.
import { useMemo, useSyncExternalStore } from 'react';

export type Route = { parts: string[]; q: Record<string, string> };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#\/?/, '');
  const [p, qs = ''] = h.split('?');
  const q: Record<string, string> = {};
  new URLSearchParams(qs).forEach((v, k) => (q[k] = v));
  return { parts: p.split('/').filter(Boolean).map(decodeURIComponent), q };
}

export function href(path: string, q?: Record<string, string | number | undefined>): string {
  const qs = q
    ? Object.entries(q)
        .filter(([, v]) => v !== undefined && v !== '')
        .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
        .join('&')
    : '';
  return '#/' + path.replace(/^\/+/, '') + (qs ? '?' + qs : '');
}

export function go(path: string, q?: Record<string, string | number | undefined>, replace = false): void {
  const url = href(path, q);
  if (replace) {
    history.replaceState(null, '', url);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    location.hash = url;
  }
}

export function back(fallback = ''): void {
  if (history.length > 1) history.back();
  else go(fallback, undefined, true);
}

const listen = (fn: () => void) => {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
};

export function useRoute(): Route {
  const hash = useSyncExternalStore(listen, () => location.hash);
  return useMemo(() => parseHash(hash), [hash]);
}
