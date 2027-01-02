// The iPhone app's safe copy of everything stored. iOS can clear a web view's own storage when the phone is short of
// space, so in the iPhone build every key is also written to a file in the app's own storage (backed up with the phone),
// and read back from there first when the app starts. On the web link this does nothing.
//
// One file per key, named after the key. Writes are gathered for a moment and then done together, and done at once when
// the app goes into the background, so a burst of changes is one write each and nothing waits on the disk.
import { LOOK, NATIVE } from '../config';

type Fs = typeof import('@capacitor/filesystem');
let fs: Fs | null = null;
const DIR = 'ea';
const GONE = Symbol('gone');
const pending = new Map<string, unknown>();
let timer = 0;
// What has been changed and is not in a file yet, noted at once where a page that stops cannot lose it. Without it the older file won at the
// next start, and an app made in the last third of a second before the page was stopped was gone from the library (22 December 2026).
const LATE = 'ea-late';
const writing = new Set<string>();
function noteLate(): void {
  try {
    const all = [...new Set([...writing, ...pending.keys()])];
    if (all.length) localStorage.setItem(LATE, JSON.stringify(all));
    else localStorage.removeItem(LATE);
  } catch {
    /* no such storage: the files are at most a moment behind */
  }
}
/** The keys whose file may be older than what the web view kept itself. */
export function lateKeys(): Set<string> {
  try {
    const l: unknown = JSON.parse(localStorage.getItem(LATE) || '[]');
    return new Set(Array.isArray(l) ? l.filter((k): k is string => typeof k === 'string') : []);
  } catch {
    return new Set();
  }
}
const fileOf = (key: string): string => `${DIR}/${encodeURIComponent(key)}.json`;
// The list of the apps, written twice (2 January 2027): that one file unreadable, with the web view's own copy cleared by iOS as well, was an empty
// library with every app still in its own file beside it, and the next app made wrote a new list over the old one.
const LIST = 'tools';
const TWIN = 'tools-twin';
const keyOf = (name: string): string => decodeURIComponent(name.replace(/\.json$/, ''));

const lists: Record<string, string> = {};
/** One of the two is missing, damaged or behind the other: written again once it is known which list counts (store.ts). */
export const listApart = (): boolean => lists[LIST] !== lists[TWIN];
function keep(out: Map<string, unknown>, name: string, text: string): void {
  try {
    const key = keyOf(name);
    out.set(key, JSON.parse(text));
    if (key === LIST || key === TWIN) lists[key] = text;
  } catch {
    /* a damaged file is left out; the web view's copy (if any) fills in */
  }
}
/** Every file in one answer (Feel.swift, `kept`): asked for one by one, each was a question to the phone and an answer back, and the first screen
 *  waited for them all (30 December 2026). null: an older shell, or a folder that is not there yet, and then each is asked for as before. */
async function atOnce(): Promise<[string, string][] | null> {
  try {
    const { registerPlugin } = await import('@capacitor/core');
    const r = await registerPlugin<{ kept(o: { dir: string }): Promise<{ names: string[]; texts: string[] }> }>('EverythingAllows').kept({ dir: DIR });
    return Array.isArray(r?.names) && r.names.length === r.texts?.length ? r.names.map((n, i) => [n, r.texts[i]]) : null;
  } catch {
    return null;
  }
}

/** Everything kept in files, or null on the web link (or if files cannot be used, when the web view's storage is all there is). */
export async function loadFiles(): Promise<Map<string, unknown> | null> {
  if (!NATIVE) return null;
  try {
    fs = await import('@capacitor/filesystem');
    const { Filesystem, Directory, Encoding } = fs;
    const out = new Map<string, unknown>();
    const some = await atOnce();
    if (some) for (const [name, text] of some) keep(out, name, text);
    const list = some ? null : await Filesystem.readdir({ path: DIR, directory: Directory.Data }).catch(() => null);
    // All at once (22 December 2026): one after another, the wait at every start grew with each app made.
    await Promise.all(
      (list?.files || []).map(async (f) => {
        if (f.type !== 'file' || !f.name.endsWith('.json')) return;
        try {
          const r = await Filesystem.readFile({ path: `${DIR}/${f.name}`, directory: Directory.Data, encoding: Encoding.UTF8 });
          keep(out, f.name, String(r.data));
        } catch {
          /* a damaged file is left out; the web view's copy (if any) fills in */
        }
      }),
    );
    const twin = out.get(TWIN);
    out.delete(TWIN);
    if (!out.has(LIST) && Array.isArray(twin)) out.set(LIST, twin);
    try {
      const { App } = await import('@capacitor/app');
      void App.addListener('pause', () => void flushFiles());
    } catch {
      /* the writes still happen a moment after each change */
    }
    return out;
  } catch {
    fs = null;
    return null;
  }
}

// A visit (LOOK: the TestFlight build's "New designs") reads the files and touches none of them. 25 December 2026: without this, trying one design put
// the example library in place of the person's own.
export const hasFiles = (): boolean => !!fs;
/** `lost`: the phone would not write it, as when it has no space left. */
let onLost: (() => void) | undefined;
export function saveFile(key: string, value: unknown, lost?: () => void): void {
  if (!fs || LOOK) return;
  onLost = lost || onLost;
  pending.set(key, value === undefined ? GONE : value);
  noteLate();
  soon();
}

/** At once, and whether it is there now. A value that cannot be made into text stops nothing else from being written. */
export async function writeNow(key: string, value: unknown): Promise<boolean> {
  if (!fs || LOOK) return false;
  try {
    await fs.Filesystem.writeFile({ path: fileOf(key), directory: fs.Directory.Data, encoding: fs.Encoding.UTF8, data: JSON.stringify(value), recursive: true });
    return true;
  } catch {
    return false;
  }
}

export function removeFile(key: string): void {
  if (!fs || LOOK) return;
  pending.set(key, GONE);
  noteLate();
  soon();
}

function soon(): void {
  if (timer) return;
  timer = window.setTimeout(() => {
    timer = 0;
    void flushFiles();
  }, 300);
}

export async function flushFiles(): Promise<void> {
  if (!fs || !pending.size) return;
  const { Filesystem, Directory } = fs;
  const batch = [...pending.entries()];
  pending.clear();
  for (const [key] of batch) writing.add(key);
  await Promise.all(
    batch.map(([key, value]): Promise<unknown> =>
      value === GONE
        ? Promise.all((key === LIST ? [LIST, TWIN] : [key]).map((k) => Filesystem.deleteFile({ path: fileOf(k), directory: Directory.Data }).catch(() => undefined)))
        : writeNow(key, value).then(async (ok) => {
            if (!ok) onLost?.();
            else if (key === LIST) await writeNow(TWIN, value);
          }), // the copy after the list: never both half written
    ),
  );
  for (const [key] of batch) writing.delete(key);
  noteLate();
}

/** For "Reset the app": every file goes but the ones named. */
export async function removeFilesExcept(keep: string[]): Promise<void> {
  if (!fs || LOOK) return;
  pending.clear();
  noteLate();
  const { Filesystem, Directory } = fs;
  const list = await Filesystem.readdir({ path: DIR, directory: Directory.Data }).catch(() => null);
  await Promise.all(
    (list?.files || []).filter((f) => !keep.includes(keyOf(f.name))).map((f) => Filesystem.deleteFile({ path: `${DIR}/${f.name}`, directory: Directory.Data }).catch(() => undefined)),
  );
}
