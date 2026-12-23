// What a request from the App Store version goes through before the writer is asked anything (22 December 2026, rows 2.2 and 4.2
// of tests/launch.md). One function for every step, so no step can forget it:
//
//   the first step reads the wish and gives a pass;
//   the steps that write a page must bring that pass, and what came with them (the answers, the app's name, a look in the
//     person's own words) is read once more;
//   a change is read with the app it changes; a repair without a pass has its wish read again. One change is not read: our own
//     words about what to put right in a finished app that was turned down, which come back signed.
//
// What comes out is what the writer may see: plain words with every name taken out, and what has to be left out.
import { leaveOut } from './rules.ts';
import { type Asker, type Read, type Rules, type Said, leftNote, makePass, oneChange, openPass, readWish, refused } from './wish.ts';
import { takeOut } from './door.ts';
import { wordsOf } from './check.ts';
import { planWords } from './finished.ts';

/** The pieces of a request, as the phone wrote them. */
export type Pieces = { wish: string; ask: string; app: string; look: string; answers: string; setup: string; must: string; imp: string; art: string };
export type Ready =
  /** `leave`: what the writer is told to leave out. `first`: sent to the phone before anything the writer writes. */
  | { go: true; pieces: Pieces; leave: string; first: string; read: Read | null }
  | { go: false; said: Said }
  /** pass: ask again with one. unread: nobody could read it, so nothing is built and nothing is used up. */
  | { go: false; why: 'pass' | 'unread' };
/** The words the phone shows when nobody could read a wish or a finished app. */
export const TRY_AGAIN = 'Try again';

/** Steps that write a page, or a whole description (plan.ts), and so need a pass. */
const WRITES = ['design', 'code', 'whole', 'draw', 'build', 'plan'];
/** The name of an app they have: in its page's title, or in its description. */
const titleOf = (app: string): string => (/<title>([^<]{1,60})<\/title>/i.exec(app)?.[1] || /^\{[^{}[\]]{0,400}?"name":"([^"\\]{1,60})"/.exec(app)?.[1] || '').trim();

/** What the app says now, in short, for the read of a change: two small steps may not add up to something nobody would make (22 December 2026). */
const nowSays = (app: string): string => ((app.trimStart().startsWith('{') && planWords(app)) || wordsOf(app, 1500)).text.slice(0, 1500);

/** `fix`: the words of a change, whole: what to put right in a finished app can be longer than a person's own change. */
export async function readStep(kind: string, p: Pieces, html: string, pass: string, o: { device: string; secret: string; ask: Asker; rules: Rules; fix?: string; err?: string }): Promise<Ready> {
  const stop = (r: Read): Ready | null => (r.result === 'UNREAD' ? { go: false, why: 'unread' } : r.result === 'REFUSE' ? { go: false, said: refused(r) } : null);
  const clean = (r: Read): Pieces => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, takeOut(v, r.names)])) as Pieces;
  if (kind === 'ask') {
    const r = await readWish({ wish: p.wish }, o.ask, o.rules);
    const no = stop(r);
    if (no) return no;
    const say = oneChange(r);
    const first = JSON.stringify({ t: 'pass', pass: await makePass(o.secret, o.device, p.wish, r), ...(say ? { row: r.row?.id, left: say } : {}) }) + '\n';
    return { go: true, pieces: { ...p, wish: r.job }, leave: say && r.row ? leaveOut(r.row, r.left) : '', first, read: r };
  }
  if (kind === 'change' || kind === 'edit' || kind === 'replan') {
    // Our own words about a finished app that was turned down, signed with the answer that turned it down.
    const ours = pass && o.fix ? await openPass(o.secret, pass, o.device, o.fix) : null;
    if (ours?.sort === 'fix') return { go: true, pieces: { ...p, wish: ours.job, ask: o.fix || '' }, leave: ours.row ? leaveOut(ours.row, ours.left) : '', first: '', read: null };
    const r = await readWish({ wish: p.wish, change: p.ask, app: titleOf(html), has: nowSays(html) }, o.ask, o.rules);
    const no = stop(r);
    if (no) return no;
    const say = oneChange(r);
    return { go: true, pieces: { ...clean(r), ask: r.job }, leave: say && r.row ? leaveOut(r.row, r.left) : '', first: say && r.row ? leftNote(r.row, say) : '', read: r };
  }
  const known = await openPass(o.secret, pass, o.device, p.wish);
  if (!known && WRITES.includes(kind)) return { go: false, why: 'pass' };
  if (kind === 'repair') {
    if (known) return { go: true, pieces: { ...p, wish: known.job }, leave: known.row ? leaveOut(known.row, known.left) : '', first: '', read: null };
    // No pass (an app from another day, or an older version of ours): what went wrong and what the app says are read as a change is.
    const r = await readWish({ wish: p.wish, change: `Put right what goes wrong in it: ${o.err || 'it shows a blank screen'}`, app: titleOf(html), has: nowSays(html) }, o.ask, { ...o.rules, closed: false });
    return stop(r) || { go: true, pieces: clean(r), leave: r.result === 'LIMITED' && r.row ? leaveOut(r.row, r.left) : '', first: '', read: r };
  }
  if (!known) return { go: false, why: 'pass' };
  const told = known.row ? leaveOut(known.row, known.left) : '';
  // What has not been read yet. The lists the writer made in the first step are in it too: they come back by way of the phone.
  const more = [
    p.app && `The app's name and what it is: ${p.app}`,
    p.look && `The look: ${p.look}`,
    p.answers && `Their answers:\n${p.answers}`,
    p.setup && `Questions they are answering now:\n${p.setup}`,
    p.must && `What it should do:\n${p.must}`,
    p.imp && `What they bring in: ${p.imp}`,
    p.art && `What is drawn: ${p.art}`,
  ]
    .filter(Boolean)
    .join('\n\n');
  if (!more) return { go: true, pieces: { ...p, wish: known.job }, leave: told, first: '', read: null };
  const r = await readWish({ wish: known.job, more }, o.ask, { ...o.rules, closed: false });
  const no = stop(r);
  if (no) return no;
  const say = oneChange(r);
  // The same row again is what they have been told already.
  const again = say && r.row && r.row.id !== known.row?.id ? r.row : null;
  return { go: true, pieces: { ...clean(r), wish: known.job }, leave: [told, again && leaveOut(again, r.left)].filter(Boolean).join('\n\n'), first: again && kind !== 'design' ? leftNote(again, say) : '', read: r };
}

/** An app as the writer is handed it for a change: without the line in its opening note that says, by name, which apps it was modelled on. */
export const nameless = (html: string): string => html.replace(/^(MODEL:).*?(\s*-->|\s*)$/m, '$1$2');

/** One line of the writer's first step, made fit for the App Store version; null for one that is not sent on. */
export function storeLine(line: string, names: Read['names']): string | null {
  let o: Record<string, unknown>;
  try {
    o = JSON.parse(line.trim()) as Record<string, unknown>;
  } catch {
    return line.trim() ? null : line;
  }
  if (!o || typeof o !== 'object') return null;
  // Lines only the server writes, and the look of an app they use now.
  if (o.t === 'named' || o.t === 'which' || o.t === 'scan' || o.t === 'pass') return null;
  if (o.t === 'look' && /familiar/i.test(String(o.name))) return null;
  if (o.t === 'no') return JSON.stringify({ t: 'no', ...refused({ row: null, care: o.care === true, young: false, closed: false, sort: 'other' }) });
  if (o.t === 'app') {
    delete o.copy;
    delete o.like;
    delete o.adult;
  }
  const swap = (v: unknown): unknown => (typeof v === 'string' ? takeOut(v, names) : Array.isArray(v) ? v.map(swap) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v);
  return JSON.stringify(swap(o));
}
