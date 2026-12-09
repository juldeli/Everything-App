// The person's tools (recipes) and each tool's own data.
import { useCallback } from 'react';
import { read, remove, useStore, write } from './store';
import { type Hue, type Tool, ToolZ } from '../recipe/types';

const NONE: Tool[] = [];

export const getTools = (): Tool[] => read<Tool[]>('tools', NONE);
export const useTools = (): Tool[] => useStore<Tool[]>('tools', NONE);

/** Drop anything stored that is no longer a valid recipe, so it can never crash a screen. */
export function cleanTools(): void {
  const raw = read<unknown>('tools', NONE);
  const list = Array.isArray(raw) ? raw : [];
  const good = list.map((t) => ToolZ.safeParse(t)).filter((r) => r.success).map((r) => r.data as Tool);
  if (good.length !== list.length || !Array.isArray(raw)) write('tools', good);
}

export function saveTool(t: Tool): void {
  const all = getTools();
  write('tools', all.some((x) => x.id === t.id) ? all.map((x) => (x.id === t.id ? t : x)) : [...all, t]);
}

export function removeTool(id: string): void {
  write('tools', getTools().filter((t) => t.id !== id));
  remove('d:' + id);
}

/** A tool's own data, with a setter that takes the next value or an updater. */
export function useData<T>(id: string, fallback: T): [T, (next: T | ((prev: T) => T)) => void] {
  const key = 'd:' + id;
  const value = useStore<T>(key, fallback);
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const cur = read<T>(key, fallback);
      write(key, typeof next === 'function' ? (next as (prev: T) => T)(cur) : next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, set];
}

/* ---------- theme: a tool floods the whole screen with its colour ---------- */
const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
let lastTheme: { hue: Hue | null; mode: 'auto' | 'light' | 'dark' } = { hue: null, mode: 'auto' };

export function applyTheme(hue: Hue | null = null, mode: 'auto' | 'light' | 'dark' = 'auto'): void {
  lastTheme = { hue, mode };
  const dark = mode === 'dark' || (mode === 'auto' && !!mq?.matches);
  const el = document.documentElement;
  if (dark) el.dataset.dark = '1';
  else delete el.dataset.dark;
  if (hue) el.dataset.hue = hue;
  else delete el.dataset.hue;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#0f1124' : '#f2f3f8'));
}
mq?.addEventListener?.('change', () => applyTheme(lastTheme.hue, lastTheme.mode));
