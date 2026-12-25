// The finished designs as working apps, for ?designs=1 (screens/Designs.tsx; 25 December 2026). Each is one of kit/plan/designs: the content somebody's
// app would have, and example things in it, saved as if they had put them in. The photographs are ours to show (public/designs/CREDITS.txt, all CC0).
import { SCENES, SHOW_DESIGNS } from '../config';
import { checkTool, type Tool } from '../recipe/types';
import { nearestHue } from './make';
import { withDemo } from './look';
import { needPlans, planMade, savePlan } from './plans';
import { write } from './store';

type Json = Record<string, unknown>;
const FILES = import.meta.glob<string>(['../../kit/plan/designs/*.json', '../../kit/plan/filled/*.json'], { query: '?raw', import: 'default' });
const file = async (name: string): Promise<Json> => JSON.parse(await FILES[`../../kit/plan/${SHOW_DESIGNS === 2 ? 'filled' : 'designs'}/${name}.json`]()) as Json;

/** In the order they stand on the screen: the file, and what the look is called there. The last two are looks again with other content. */
const OURS: readonly (readonly [string, string])[] = [
  ['rooms', 'Rooms'],
  ['today', 'Today'],
  ['cards', 'Big photos'],
  ['shelf', 'Shelf'],
  ['number', 'One number'],
  ['habits', 'Every day'],
  ['list', 'Tick list'],
  ['entries', 'How it was'],
  ['results', 'Results'],
  ['bigring', 'Big ring'],
  ['birds', 'Rooms, for birds'],
  ['practice', 'One number, for piano'],
];
/** Ten filled in by the AI on 25 December 2026, each from one line ("my neighbours keep borrowing my tools"): 2 cents and five seconds an app. */
const FILLED: typeof OURS = [
  ['tools', 'Borrowed Tools'],
  ['hives', 'Hive Notes'],
  ['cleaning', 'Cleaning Rota'],
  ['eating', 'Places to Eat'],
  ['allotment', 'Allotment Beds'],
  ['migraine', 'Migraine Log'],
  ['dog', 'Dog Care'],
  ['records', 'Record Shelves'],
  ['car', 'Car Savings'],
  ['runs', 'Run Log'],
];
/** Four of our own apps with a new first screen (kit/next): each opens with its example content, as a look link's ready-made app does. */
const NEXT: typeof OURS = [
  ['countdown', 'Countdown'],
  ['shopping', 'Shopping'],
  ['savings', 'Savings'],
  ['focus', 'Focus'],
];
const PAGES = import.meta.glob<string>('../../kit/next/*.html', { query: '?raw', import: 'default' });
/** Ours with depth, for Julian to try on his phone before anybody else gets them (kit/depth; `today` is the plant app at its lit table). */
const DEPTH: typeof OURS = [['today', 'Plants']];
export const SHOWN = SHOW_DESIGNS === 4 ? DEPTH : SHOW_DESIGNS === 3 ? NEXT : SHOW_DESIGNS === 2 ? FILLED : OURS;
export const idOf = (name: string): string => 'lk' + name;

async function photo(name: string): Promise<string> {
  const blob = await (await fetch(`${import.meta.env.BASE_URL}designs/${name}.jpg`)).blob();
  return new Promise((done) => {
    const r = new FileReader();
    r.onload = () => done(String(r.result));
    r.onerror = () => done('');
    r.readAsDataURL(blob);
  });
}

const two = (n: number): string => String(n).padStart(2, '0');
/** "@-2" is two days ago and "@-2 07:15" a moment on it, as the engine reads its own example content; "photo:fern2" is that photograph. */
async function real(v: unknown, pics: Map<string, Promise<string>>): Promise<unknown> {
  if (Array.isArray(v)) return Promise.all(v.map((x) => real(x, pics)));
  if (v && typeof v === 'object') return Object.fromEntries(await Promise.all(Object.entries(v).map(async ([k, x]) => [k, await real(x, pics)] as const)));
  if (typeof v !== 'string') return v;
  if (v.startsWith('photo:')) {
    const n = v.slice(6);
    if (!pics.has(n)) pics.set(n, photo(n).catch(() => ''));
    return pics.get(n);
  }
  const m = /^@(-?\d+)(?: (\d\d):(\d\d))?$/.exec(v);
  if (!m) return v;
  const d = new Date();
  d.setHours(+(m[2] || 0), +(m[3] || 0), 0, 0);
  d.setDate(d.getDate() + +m[1]);
  return m[2] ? d.getTime() : `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

async function bootNext(): Promise<void> {
  const got = await Promise.all(
    NEXT.map(async ([name, say], i): Promise<Tool | null> => {
      try {
        const html = withDemo(await PAGES[`../../kit/next/${name}.html`]());
        const id = idOf(name);
        const t = checkTool({ v: 1, id, def: 'app', name: say, look: { hue: nearestHue([/data-seed="([^"]*)"/.exec(html)?.[1] || '']), mode: 'auto', emoji: '✨', shape: i }, made: Date.now() - i * 1000, a: {}, o: {}, cfg: { kind: 'app', wish: say } });
        if (!t.ok) return null;
        write('app:' + id, html);
        return t.tool;
      } catch {
        return null;
      }
    }),
  );
  write('tools', got.filter((t): t is Tool => !!t));
}

export async function bootDesigns(): Promise<void> {
  if (SHOW_DESIGNS === 3) return bootNext();
  await needPlans();
  const pics = new Map<string, Promise<string>>();
  const got = await Promise.all(
    SHOWN.map(async ([name], i): Promise<Tool | null> => {
      try {
        const text = JSON.stringify(await file(name));
        const demo = (await real(await file((SCENES && name === 'today' ? 'plants' : name) + '.demo'), pics)) as { e?: Record<string, Json[]>; set?: Json; born?: string };
        const made = planMade(text);
        if (!made.ok) return null;
        const id = idOf(name);
        const t = checkTool({ v: 1, id, def: 'app', name: made.plan.name, look: { hue: nearestHue([String(made.plan.look.seed)]), mode: 'auto', emoji: '✨', shape: i % 8 }, made: Date.now() - i * 1000, a: {}, o: {}, cfg: { kind: 'app', wish: made.plan.name } });
        if (!t.ok) return null;
        const e = Object.fromEntries(Object.entries(demo.e || {}).map(([c, l]) => [c, l.map((x, n) => ({ id: c + n, t: Date.now() - (l.length - n) * 1000, ...x }))]));
        savePlan(id, text);
        write('d:' + id, { plan: { v: 1, ...(demo.born ? { born: demo.born } : {}), set: demo.set || {}, e, picks: {}, own: {}, asked: true } });
        return t.tool;
      } catch {
        return null; // a photograph or a file that did not come: the others still do
      }
    }),
  );
  write('tools', got.filter((t): t is Tool => !!t));
}
