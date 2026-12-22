// A tiny hash router: '#/t/abc?tab=history'. The browser's Back button and the
// phone's back gesture walk through screens (and builder steps) for free.
import { useMemo, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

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

// Moving between Everything's screens animates (Julian, 15 December: "no smooth transitions between pages"): a screen
// further in slides in from the right and the one behind slides a little left, back is the reverse, and an app opens
// from the library by growing into place and shrinks back into it. Steps inside one screen (builder steps, the
// journey) are left alone. Uses the browser's view transitions, so nothing in the screens themselves has to change.
const RANK: Record<string, number> = { '': 0, x: 0, start: 1, you: 1, ready: 1, mine: 1, safe: 2, page: 2, make: 2, new: 2 };
let shown = typeof location !== 'undefined' ? parseHash(location.hash).parts : [];
function kindOf(from: string[], to: string[]): string | null {
  const a = from[0] || '', b = to[0] || '';
  if (a === b && (from[1] || '') === (to[1] || '')) return null;
  if (b === 't') return a === 'make' ? 'fade' : 'open';
  if (a === 't') return (RANK[b] ?? 1) === 0 ? 'close' : 'fade';
  const ra = RANK[a] ?? 1, rb = RANK[b] ?? 1;
  return rb > ra ? 'push' : rb < ra ? 'pop' : 'fade';
}
// While a screen change is animating, the screen it lands on holds back its heavy parts (an app's page, the previews of
// apps in the library), so the animation never has to wait for them; they start the moment it ends (0.49, Julian,
// 16 December: "low FPS... not super smooth").
let moving = 0;
const settledSubs = new Set<() => void>();
export function useSettled(): boolean {
  return useSyncExternalStore(
    (f) => {
      settledSubs.add(f);
      return () => settledSubs.delete(f);
    },
    () => moving === 0,
  );
}
/** True while a screen change is animating (read once when a screen mounts, to skip its own entrance animation). */
export function isMoving(): boolean {
  return moving > 0;
}
const listen = (fn: () => void) => {
  const on = () => {
    const to = parseHash(location.hash).parts;
    const kind = kindOf(shown, to);
    shown = to;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    const slow = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!kind || !doc.startViewTransition || (navigator as Navigator & { webdriver?: boolean }).webdriver || document.hidden) return fn();
    document.documentElement.dataset.vt = slow ? 'fade' : kind;
    moving++;
    const done = () => {
      moving = Math.max(0, moving - 1);
      if (!moving) {
        delete document.documentElement.dataset.vt;
        settledSubs.forEach((f) => f());
      }
    };
    try {
      const t = doc.startViewTransition(() => flushSync(fn));
      t.finished.finally(done);
    } catch {
      done();
      fn();
    }
  };
  window.addEventListener('hashchange', on);
  return () => window.removeEventListener('hashchange', on);
};

export function useRoute(): Route {
  const hash = useSyncExternalStore(listen, () => location.hash);
  return useMemo(() => parseHash(hash), [hash]);
}
