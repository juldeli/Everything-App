// Local-first storage. Everything a person makes lives on their device and is
// held in memory while the app runs, so screens never wait on a load.
// Keys: 'tools' (the recipes), 'settings', 'd:<toolId>' (each tool's data), 'tools-held'
// (saved tools this version could not read, kept until one can: see cleanTools), and 'last-here'
// (when Everything was last open, for the return after some days: pieces/Back.tsx, only with ?feel=back), and 'dp:<toolId>:<box>', the photos of an app
// that has many (pics.ts: nothing else reads those).
import { entries, set, del, delMany, keys } from 'idb-keyval';
import { useSyncExternalStore } from 'react';
import { hasFiles, lateKeys, listApart, loadFiles, removeFile, removeFilesExcept, saveFile, writeNow } from './files';
import { apart, boxesOf, forgetPics, together } from './pics';
import { LOOK } from '../config';

type Listener = () => void;

const mem = new Map<string, unknown>();
const subs = new Map<string, Set<Listener>>();
const LS_PREFIX = 'ea:';
let backend: 'idb' | 'ls' | 'mem' = 'mem';

export async function boot(): Promise<void> {
  // The iPhone app keeps a copy of everything in files of its own (see files.ts), which iOS never clears: that copy
  // wins. Whatever only the web view has (from before the copy existed) is copied over to files on the way in.
  const own = entries(); // asked for beside the files, not after them
  own.catch(() => undefined);
  const files = await loadFiles();
  try {
    // A page that froze can still be holding this store when the phone puts a new page in its place (ios/App/App/SignOfLife.swift), and then it
    // never answers: Everything stood on its first picture for good (23 December 2026, a simulated iPhone). The files hold it all as well.
    const all = await (files ? Promise.race([own, new Promise<null>((r) => window.setTimeout(() => r(null), 4000))]) : own);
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
    if (listApart() && mem.has('tools')) saveFile('tools', mem.get('tools'));
  }
  // An app's photos are written down beside it (pics.ts): from here on every value is whole.
  const unused = together(mem);
  // A look link (config.ts) reads what is on the device, so its settings carry over (the AI question already answered,
  // the maker's mark), but keeps nothing on it: from here on everything stays in memory, for this visit only.
  if (LOOK) backend = 'mem';
  if (unused.length && backend === 'idb') void alone().then((yes) => yes && unused.forEach(([k, v]) => (v === undefined ? drop(k) : put(k, v)))).then(here);
  else here();
}
/** Whether this is the only page of ours that is open, as it always is in the iPhone app. Each page says that it is there for as long as it is. */
async function alone(): Promise<boolean> {
  if (hasFiles()) return true;
  const locks = navigator.locks as LockManager | undefined;
  if (!locks) return false;
  const others = ((await locks.query().catch(() => null))?.held || []).filter((l) => l.name === 'ea-page').length;
  return !others;
}
function here(): void {
  if (!hasFiles()) void (navigator.locks as LockManager | undefined)?.request('ea-page', { mode: 'shared' }, () => new Promise<void>(() => undefined)).catch(() => undefined);
}

function persist(key: string, value: unknown): void {
  if (backend === 'ls') return void inLocal(key, value);
  if (backend !== 'idb') return saveFile(key, value, lost);
  const { value: now, fresh } = apart(key, value);
  put(key, now);
  if (!fresh) return;
  // A box of photos: written first, and only once it is there is the value written again with marks in the photos' place (lib/pics.ts).
  void Promise.all(fresh.boxes.map(([k, box]) => kept(k, box))).then((ok) => {
    const here = fresh.done(ok); // or the app went meanwhile, and its photos go too
    fresh.boxes.forEach(([k], i) => (ok[i] && here) || drop(k));
    if (here && ok.includes(true)) persist(key, mem.get(key));
  });
}
function put(key: string, value: unknown): void {
  saveFile(key, value, lost); // the iPhone app's safe copy; nothing on the web link
  // Where there are files, they are the copy that counts, and only they say that something was lost.
  void set(key, value).catch(() => hasFiles() || lost());
}
/** Whether something is safely on the phone: in its file where there are files, and in the browser's own store where there are none. */
async function kept(key: string, value: unknown): Promise<boolean> {
  const inStore = await set(key, value).then(
    () => true,
    () => false,
  );
  return hasFiles() ? writeNow(key, value) : inStore;
}
function inLocal(key: string, value: unknown): void {
  saveFile(key, value, lost);
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  } catch {
    if (!hasFiles()) lost(); // storage full or blocked: the in-memory copy still works for this visit
  }
}
let onLost: () => void = () => undefined;
/** What to do when the phone itself would not keep something (it is full, as a rule). Before 28 December 2026 nobody was told. */
export const whenLost = (f: () => void): void => void (onLost = f);
const lost = (): void => onLost();
function drop(key: string): void {
  removeFile(key);
  try {
    if (backend === 'idb') void del(key).catch(() => undefined);
    else if (backend === 'ls') localStorage.removeItem(LS_PREFIX + key);
  } catch {
    /* nothing to do */
  }
}

export function read<T>(key: string, fallback: T): T {
  if (!mem.has(key)) mem.set(key, fallback);
  return mem.get(key) as T;
}

/** Whether there is anything under it, and every key there is. */
export const has = (key: string): boolean => mem.has(key);
export const storedKeys = (): string[] => [...mem.keys()];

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
  forgetPics(keep);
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
  for (const k of [key, ...boxesOf(key)]) drop(k);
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
