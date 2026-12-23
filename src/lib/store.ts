// Local-first storage. Everything a person makes lives on their device and is
// held in memory while the app runs, so screens never wait on a load.
// Keys: 'tools' (the recipes), 'settings', 'd:<toolId>' (each tool's data), 'tools-held'
// (saved tools this version could not read, kept until one can: see cleanTools), and 'last-here'
// (when Everything was last open, for the return after some days: pieces/Back.tsx, only with ?feel=back).
import { entries, set, del, delMany, keys } from 'idb-keyval';
import { useSyncExternalStore } from 'react';
import { lateKeys, loadFiles, removeFile, removeFilesExcept, saveFile } from './files';
import { LOOK } from '../config';

type Listener = () => void;

const mem = new Map<string, unknown>();
const subs = new Map<string, Set<Listener>>();
const LS_PREFIX = 'ea:';
let backend: 'idb' | 'ls' | 'mem' = 'mem';

export async function boot(): Promise<void> {
  // The iPhone app keeps a copy of everything in files of its own (see files.ts), which iOS never clears: that copy
  // wins. Whatever only the web view has (from before the copy existed) is copied over to files on the way in.
  const files = await loadFiles();
  try {
    // A page that froze can still be holding this store when the phone puts a new page in its place (ios/App/App/SignOfLife.swift), and then it
    // never answers: Everything stood on its first picture for good (23 December 2026, a simulated iPhone). The files hold it all as well.
    const all = await (files ? Promise.race([entries(), new Promise<null>((r) => window.setTimeout(() => r(null), 4000))]) : entries());
    for (const [k, v] of all || []) if (typeof k === 'string') mem.set(k, v);
    backend = 'idb';
  } catch {
    /* IndexedDB can be blocked (private tabs, some embeds): fall through */
  }
  if (backend !== 'idb') {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(LS_PREFIX)) mem.set(k.slice(LS_PREFIX.length), JSON.parse(localStorage.getItem(k) || 'null'));
      }
      backend = 'ls';
    } catch {
      backend = 'mem';
    }
  }
  if (files) {
    const late = mem.size ? lateKeys() : new Set<string>(); // the page was stopped before these reached their files: its own copy is the newer one
    const had = new Set(mem.keys());
    for (const [k, v] of mem) if (!files.has(k) || late.has(k)) saveFile(k, v);
    for (const [k, v] of files) {
      if (!late.has(k)) mem.set(k, v);
      else if (!had.has(k)) removeFile(k);
    }
  }
  // A look link (config.ts) reads what is on the device, so its settings carry over (the AI question already answered,
  // the maker's mark), but keeps nothing on it: from here on everything stays in memory, for this visit only.
  if (LOOK) backend = 'mem';
}

function persist(key: string, value: unknown): void {
  saveFile(key, value); // the iPhone app's safe copy; nothing on the web link
  try {
    if (backend === 'idb') void set(key, value).catch(() => undefined);
    else if (backend === 'ls') localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the in-memory copy still works for this visit */
  }
}

export function read<T>(key: string, fallback: T): T {
  if (!mem.has(key)) mem.set(key, fallback);
  return mem.get(key) as T;
}

export function write<T>(key: string, value: T): void {
  mem.set(key, value);
  persist(key, value);
  subs.get(key)?.forEach((fn) => fn());
}

/**
 * Removes everything stored except the keys named, and only comes back once it is gone from the
 * device, so the page can be loaded afresh straight after. For "Reset the app".
 */
export async function wipe(keep: string[]): Promise<void> {
  const gone = [...mem.keys()].filter((k) => !keep.includes(k));
  for (const k of gone) mem.delete(k);
  await removeFilesExcept(keep);
  try {
    if (backend === 'idb') await delMany((await keys()).filter((k) => typeof k !== 'string' || !keep.includes(k)));
    else if (backend === 'ls') for (const k of Object.keys(localStorage)) if (k.startsWith(LS_PREFIX) && !keep.includes(k.slice(LS_PREFIX.length))) localStorage.removeItem(k);
  } catch {
    /* storage blocked: the in-memory copy is already empty for this visit */
  }
  for (const k of gone) subs.get(k)?.forEach((fn) => fn());
}

export function remove(key: string): void {
  mem.delete(key);
  removeFile(key);
  try {
    if (backend === 'idb') void del(key).catch(() => undefined);
    else if (backend === 'ls') localStorage.removeItem(LS_PREFIX + key);
  } catch {
    /* nothing to do */
  }
  subs.get(key)?.forEach((fn) => fn());
}

function subscribe(key: string, fn: Listener): () => void {
  let set = subs.get(key);
  if (!set) subs.set(key, (set = new Set()));
  set.add(fn);
  return () => set.delete(fn);
}

/** Read a stored value and re-render when it changes. `fallback` must be a stable value. */
export function useStore<T>(key: string, fallback: T): T {
  return useSyncExternalStore(
    (fn) => subscribe(key, fn),
    () => read(key, fallback),
  );
}

export const storageKind = (): string => backend;
