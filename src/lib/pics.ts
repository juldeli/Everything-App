// Photos in a place of their own (28 December 2026, "Heavy use"). A photo is some 10,000 letters inside what an app saves, and every tap saved all
// of them again, so an app with 200 meals in it wrote three million letters to say that one was eaten. Now an app's photos are stored beside it, in
// boxes ("dp:<id>:<box>"), and what it saves holds a short mark in each one's place. A photo that is there twice is stored once.
//
// Only what is written down is different. In memory every value is whole, so nothing that reads one knows of this. An app with few photos is stored
// as it always was, and what was stored before opens as it did: it has no marks in it.
//
// How no photo is lost (the review of the first way, which could lose them all on a full phone):
//   1. New photos stay in the value until there are 400,000 letters of them. Then they go into a box of their own, and until the phone has said that
//      the box is written the value is still written whole. Only then does a mark take their place.
//   2. A box is never written again while an app is in use: not added to, not emptied. Two pages open at once cannot spoil each other's.
//   3. What nobody has any more is cleared out at the next start, by what is stored then, and only when no other page of ours is open.
import { PIC_MIN, ROOM_PICS } from './space';

type Box = Record<string, string>;
/** False writes every value whole again, and still reads what is in boxes: the way back, if there ever has to be one. */
const APART = true;
const MARK = '\u0001pic:';
const BOX = 600_000;
/** Below this many letters of new photos they stay where they are. */
const FROM = 400_000;
/** For each app: which mark each photo that is safely in a box has, its boxes, how much is in them, and whether one is being written now. */
type Kept = { at: Map<string, string>; boxes: Set<string>; size: number; busy: boolean };
const kept = new Map<string, Kept>();

export const isPic = (v: unknown): v is string => typeof v === 'string' && v.length >= PIC_MIN && v.startsWith('data:image/');
/** The value with each text changed as `f` says. What has none to change is the very same object, so nothing is copied for nothing. */
function swap(v: unknown, f: (s: string) => string, deep = 0): unknown {
  if (typeof v === 'string') return f(v);
  if (!v || typeof v !== 'object' || deep > 70) return v;
  if (Array.isArray(v)) {
    let out: unknown[] | null = null;
    for (let i = 0; i < v.length; i += 1) {
      const n = swap(v[i], f, deep + 1);
      if (n !== v[i] && !Number.isNaN(n)) (out ||= v.slice())[i] = n;
    }
    return out || v;
  }
  if (Object.getPrototypeOf(v) !== Object.prototype && Object.getPrototypeOf(v) !== null) return v;
  let out: Record<string, unknown> | null = null;
  for (const k of Object.keys(v)) {
    const was = (v as Record<string, unknown>)[k];
    const n = swap(was, f, deep + 1);
    if (n !== was && !Number.isNaN(n)) (out ||= { ...(v as Record<string, unknown>) })[k] = n;
  }
  return out || v;
}

/** What an app saved, and the copy from before its last change (lib/remake.ts), share its boxes. */
const idOf = (key: string): string | null => /^(?:d|app-past):(.+)$/.exec(key)?.[1] ?? null;
const keptOf = (id: string): Kept => {
  let k = kept.get(id);
  if (!k) kept.set(id, (k = { at: new Map(), boxes: new Set(), size: 0, busy: false }));
  return k;
};

/** Boxes that are to be written before anything may point into them. `done` is told which are safely there, and says whether the app still is. */
export type Fresh = { boxes: [key: string, box: Box][]; done: (ok: boolean[]) => boolean };
/** What to write down for this key now, and the boxes to write beside it when there is enough for one. */
export function apart(key: string, value: unknown): { value: unknown; fresh?: Fresh } {
  const id = idOf(key);
  if (id === null || !APART) return { value };
  const at = kept.get(id)?.at;
  const seen = new Set<string>();
  let loose = 0; // every copy counts: it is written each time it is there
  const slim = swap(value, (s) => {
    if (!isPic(s)) return s;
    const mark = at?.get(s);
    if (mark) return MARK + mark;
    loose += s.length;
    seen.add(s);
    return s;
  });
  const k = keptOf(id);
  // What is taken out stays in its box until the next start, so there is an end to how much boxes may hold.
  if (loose < FROM || k.busy || k.size > 2 * ROOM_PICS) return { value: slim };
  k.busy = true;
  const some = (): string => Math.random().toString(36).slice(2, 12);
  const boxes: { name: string; box: Box; size: number }[] = [];
  for (const s of seen) {
    let last = boxes[boxes.length - 1];
    if (!last || last.size + s.length > BOX) boxes.push((last = { name: some(), box: {}, size: 0 }));
    last.box[some()] = s;
    last.size += s.length;
  }
  const done = (ok: boolean[]): boolean => {
    k.busy = false;
    if (kept.get(id) !== k) return false; // removed meanwhile
    boxes.forEach(({ name, box, size }, i) => {
      if (!ok[i]) return;
      k.boxes.add(name);
      k.size += size;
      for (const [mark, pic] of Object.entries(box)) k.at.set(pic, name + '.' + mark);
    });
    return true;
  };
  return { value: slim, fresh: { boxes: boxes.map((b) => [`dp:${id}:${b.name}`, b.box]), done } };
}

export type Step = [key: string, value: unknown]; // undefined: it goes
/** Everything that was read at the start, made whole again: the boxes are taken out of it, and each mark is its photo. Gives what can be cleared out. */
export function together(all: Map<string, unknown>): Step[] {
  kept.clear();
  const boxes = new Map<string, [id: string, name: string, box: Box]>();
  const of = new Map<string, Map<string, string>>(); // for each app: mark, photo
  for (const [key, box] of [...all]) {
    const m = /^dp:(.+):(\w+)$/.exec(key);
    if (!m) continue;
    all.delete(key);
    if (!box || typeof box !== 'object') continue;
    boxes.set(key, [m[1], m[2], box as Box]);
    if (!of.has(m[1])) of.set(m[1], new Map());
    for (const [mark, pic] of Object.entries(box as Box)) of.get(m[1])?.set(m[2] + '.' + mark, pic);
  }
  const used = new Set<string>();
  for (const [key, value] of [...all]) {
    const id = idOf(key);
    if (id === null) continue;
    // A mark with no photo is a photo that is lost: nothing at all, which every app can draw.
    const whole = swap(value, (s) => {
      if (!s.startsWith(MARK)) return s;
      const mark = s.slice(MARK.length);
      const pic = of.get(id)?.get(mark);
      if (!pic) return '';
      used.add(id + ' ' + mark);
      keptOf(id).at.set(pic, mark);
      return pic;
    });
    if (whole !== value) all.set(key, whole);
  }
  const tools = all.get('tools');
  const steps: Step[] = [];
  for (const [key, [id, name, box]] of boxes) {
    const live = Object.entries(box).filter(([mark]) => used.has(id + ' ' + name + '.' + mark));
    // A value that could not be read this time is no reason to throw an app's photos away: only when the app itself is gone.
    const sure = all.has('d:' + id) || (Array.isArray(tools) && !tools.some((x) => (x as { id?: unknown } | null)?.id === id));
    if (live.length || !sure) {
      keptOf(id).boxes.add(name);
      keptOf(id).size += Object.values(box).reduce((n, pic) => n + pic.length, 0); // all of it: on the web it may not be cleared out this time
    }
    if (sure && live.length < Object.keys(box).length) steps.push([key, live.length ? Object.fromEntries(live) : undefined]);
  }
  return steps;
}

/** The boxes of an app that goes. */
export function boxesOf(key: string): string[] {
  if (!key.startsWith('d:')) return [];
  const id = key.slice(2);
  const names = [...(kept.get(id)?.boxes || [])];
  kept.delete(id);
  return names.map((n) => `dp:${id}:${n}`);
}
export const forgetPics = (keep: string[]): void => [...kept.keys()].forEach((id) => keep.includes('d:' + id) || kept.delete(id));
