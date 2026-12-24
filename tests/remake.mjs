// An app made again whole, and Undo: what must never happen to what somebody saved (the review of 0.89.0, 23 December 2026). The phone's real
// code (src/lib/remake.ts, make.ts, hold.ts, still.ts, host.ts), with a stand-in for the unseen frame that answers as a page would. No browser, no
// network, a few seconds; in npm run check. The same in a browser: tests/change.py.
//
//   node tests/remake.mjs                    every part (their names stand below)
//   node tests/remake.mjs --src=DIR          another copy of the code, to see these fail on it
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = resolve((process.argv.find((a) => a.startsWith('--src=')) || '').slice(6) || fileURLToPath(new URL('..', import.meta.url)));
const native = process.argv.includes('--native');
if (native) process.env.VITE_NATIVE = '1';
globalThis.window = globalThis;
globalThis.location ??= { origin: 'http://127.0.0.1', pathname: '/', hash: '', search: '', href: 'http://127.0.0.1/', protocol: 'http:', hostname: '127.0.0.1' };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
const hears = new Set();
const real = [globalThis.addEventListener, globalThis.removeEventListener];
globalThis.addEventListener = (k, f) => k === 'message' && hears.add(f);
globalThis.removeEventListener = (k, f) => k === 'message' && hears.delete(f);
// The unseen frame. `pages`: by a page's title, what it does with what is saved: { reads, writes, errs, looks }.
let pages = {};
globalThis.document = {
  hidden: false, documentElement: { dataset: {}, style: {}, classList: { add() {} } }, querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, removeEventListener() {}, getElementById: () => null,
  createElement: () => ({ setAttribute() {}, dataset: {}, style: {}, remove() {}, contentWindow: {} }),
  body: {
    appendChild(f) {
      const saved = JSON.parse((/var D=([\s\S]*?),none=function/.exec(f.srcdoc) || [])[1]?.replace(/\\u003c/g, '<') || '{}');
      const does = pages[(/<title>([^<]*)/.exec(f.srcdoc) || [])[1]];
      setTimeout(() => does && [...hears].forEach((h) => h({ source: f.contentWindow, data: { __opens: 1, reads: [], writes: {}, errs: [], looks: '', ...does(structuredClone(saved)) } })), 1);
      return f;
    },
  },
};
const warn = console.warn;
console.warn = () => undefined;
const server = await createServer({ root, ...(native ? {} : { configFile: false }), logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const load = (p) => server.ssrLoadModule(p);
const problems = [];
let checks = 0;
let part = '';
const ok = (good, what) => ((checks += 1), good || problems.push(`${part}: ${what}`));
const show = (v) => JSON.stringify(v)?.slice(0, 260);
const within = (p, ms, what) => Promise.race([p, new Promise((r) => setTimeout(() => (ok(false, what), r(null)), ms))]);
try {
  const R = await load('/src/lib/remake.ts');
  const M = await load('/src/lib/make.ts');
  const { read, write } = await load('/src/lib/store.ts');
  const page = (title, code = "var S; host.get('app:v1'); S.tasks; S.id; S.t; S.due; S.star; S.notes; S.done; S.days; S.best; S.pots; S.name; S.amount; S.set; S.goal; S.items; S.words;") =>
    `<!doctype html>\n<!-- NAME: ${title} -->\n<html lang="en-GB" data-kit="1"><head><title>${title}</title></head><body><p>${'It has a few words of its own. '.repeat(40)}</p><script>${code}</script></body></html>`;
  const task = (n, more = {}) => ({ id: 'k' + n, t: 'Job ' + n, due: null, notes: '', done: null, ...more });
  let n = 0;
  /** An app, changed (`whole`: made again whole), used, and undone. What is saved after each. */
  const undo = (was, use, whole = false, then = 'data after') => {
    const id = 'u' + (n += 1);
    write('app:' + id, page('Old'));
    write('d:' + id, structuredClone(was));
    M.saveAppHtml(id, page('New'), 'a larger title', whole);
    write('d:' + id, use(structuredClone(was)));
    M.undoApp(id);
    return { id, now: () => read('d:' + id), page: () => read('app:' + id), again: () => (M.undoApp(id), read('d:' + id)), then };
  };

  part = '1, Undo takes nothing away';
  for (const whole of [false, true]) {
    const how = whole ? 'made again whole' : 'changed by edits';
    const starred = { 'app:v1': { tasks: [task(1), task(2, { star: true, due: '2026-12-24', notes: 'By post' })], set: { goal: 5 } } };
    let r = undo(starred, (d) => (d['app:v1'].tasks.splice(1, 1), d['app:v1'].tasks.push(...Array.from({ length: 12 }, (_, i) => task(10 + i))), d), whole);
    ok(r.page() === page('Old'), `${how}: Undo does not bring the page back`);
    ok(r.now()['app:v1'].tasks.length === 13 && r.now()['app:v1'].tasks.every((t) => t.id !== 'k2'), `${how}: one starred task deleted and twelve added, and Undo left ${show(r.now()['app:v1'].tasks.map((t) => t.t))}`);
    r = undo({ 'app:v1': { tasks: [task(1, { due: '2026-12-24' })], set: { goal: 5, name: 'Sam' } } }, (d) => ({ 'app:v1': { tasks: [{ ...d['app:v1'].tasks[0], due: null, t: 'Other words' }, task(2)], set: { goal: 7, name: '' } } }), whole);
    ok(show(r.now()) === show({ 'app:v1': { tasks: [{ ...task(1), t: 'Other words' }, task(2)], set: { goal: 7, name: '' } } }), `${how}: what they changed was put back: ${show(r.now())}`);
    r = undo({ 'app:v1': { days: { '2026-12-01': 3, '2026-12-02': 4 } } }, (d) => ((d['app:v1'].days['2026-12-03'] = 5), delete d['app:v1'].days['2026-12-01'], d), whole);
    ok(show(r.now()) === show({ 'app:v1': { days: { '2026-12-02': 4, '2026-12-03': 5 } } }), `${how}: days were taken away or brought back: ${show(r.now())}`);
    // Anything at all, made at random: what is saved after the change is there after Undo, whatever was thrown away.
    let seed = 7;
    const dice = (m) => (seed = (seed * 1103515245 + 12345) % 2147483648) % m;
    for (let i = 0; i < 300; i += 1) {
      const list = Array.from({ length: 2 + dice(12) }, (_, k) => task(k, { ...(dice(3) ? {} : { star: true }), ...(dice(2) ? { due: '2026-12-2' + dice(9) } : {}) }));
      const mine = `Wrote ${i} after`;
      const x = undo({ 'app:v1': { tasks: list, set: { goal: 1 + dice(9) } } }, (d) => {
        const v = d['app:v1'];
        for (let k = dice(v.tasks.length); k > 0; k -= 1) v.tasks.splice(dice(v.tasks.length), 1);
        v.tasks.push(task(100 + i, { t: mine }));
        if (dice(2)) v.set.goal = 20 + dice(9);
        return d;
      }, whole);
      const after = x.now()['app:v1'];
      ok(after.tasks.some((t) => t.t === mine), `${how}: Undo took away what was written after the change (${i})`);
      if (after.set.goal > 19) ok(after.set.goal === read('d:' + x.id)['app:v1'].set.goal, `${how}: a number changed after was put back`);
    }
  }

  part = '2, Undo brings back what was lost';
  const days = Object.fromEntries(Array.from({ length: 28 }, (_, i) => ['2026-12-' + String(i + 1).padStart(2, '0'), 5 + (i % 4)]));
  {
    const r = undo({ 'app:v1': { days, best: 8 } }, () => ({ 'app:v1': { days: { '2026-12-29': 3 }, best: 0 } }), true);
    ok(show(r.now()) === show({ 'app:v1': { days: { '2026-12-29': 3, ...days }, best: 8 } }) || (r.now()['app:v1'].best === 8 && Object.keys(r.now()['app:v1'].days).length === 29), `28 days of numbers lost by the new page are not back, or what came after went: ${show(r.now())}`);
    const back = r.again();
    ok(Object.keys(back['app:v1'].days).length === 29 && back['app:v1'].best === 8, `undoing the Undo lost them again: ${show(back)}`);
    // The same things under names of another sort, once it is used: the old page could not read them.
    const list = [task(1, { notes: 'Ask Ana' }), task(2, { due: '2026-12-24' })];
    const other = undo({ 'app:v1': { tasks: list } }, () => ({ 'app:v1': { tasks: [{ words: 'Job 1', day: null }, { words: 'Job 2', day: '2026-12-24' }, { words: 'Written after', day: null }] } }), true);
    ok(show(other.now()['app:v1'].tasks) === show(list), `turned into things of another sort, Undo leaves ${show(other.now())}`);
    ok(other.again()['app:v1'].tasks.some((t) => t.words === 'Written after'), 'undoing that Undo does not have what was written after');
    const map = undo({ 'app:v1': { tasks: list } }, () => ({ 'app:v1': { tasks: { k1: 'Job 1', k2: 'Job 2' } } }), true);
    ok(Array.isArray(map.now()['app:v1'].tasks) && map.now()['app:v1'].tasks.length === 2, `a list turned into names: ${show(map.now())}`);
    const less = undo({ 'app:v1': { tasks: Array.from({ length: 6 }, (_, i) => task(i, { notes: 'Note ' + i, due: '2026-12-24' })) } }, (d) => ({ 'app:v1': { tasks: [...d['app:v1'].tasks.map((t) => ({ id: t.id, t: t.t + ' now' })), { id: 'z', t: 'Written after' }] } }), true);
    const got = less.now()['app:v1'].tasks;
    ok(got.length === 7 && got[0].notes === 'Note 0' && got[0].t === 'Job 0 now' && got.some((t) => t.t === 'Written after'), `fields the new page dropped are not back beside what they wrote: ${show(got)}`);
    // The one good copy is not thrown away with the next change while what it holds is gone.
    const id = 'keep1';
    write('app:' + id, page('Old'));
    write('d:' + id, { 'app:v1': { days, best: 8 } });
    M.saveAppHtml(id, page('New'), 'simpler', true);
    write('d:' + id, { 'app:v1': { days: {}, best: 0 } });
    M.saveAppHtml(id, page('Newer'), 'where did my days go', true);
    M.undoApp(id);
    ok(read('d:' + id)['app:v1'].best === 8, `lost by one change and asked for one more, the days are gone for good: ${show(read('d:' + id))} beside ${show(read('app-past:' + id))}`);
  }

  part = '2, the check before it takes over';
  const opens = async (data, was, now, old = page('Old')) => {
    pages = { Old: was, New: now };
    const id = 'o' + (n += 1);
    write('d:' + id, data);
    return within(R.opensWith(id, page('New'), old, {}, []), 5000, 'the check never ends');
  };
  const sees = (v) => ({ reads: ['app:v1'], looks: `<p>${JSON.stringify(v['app:v1'] ?? null)}</p>` });
  const cups = { 'app:v1': { days, best: 8 } };
  ok((await opens(cups, sees, sees)) === '', 'a page that does as the old one did is turned down');
  ok(/saves over/.test(await opens(cups, sees, () => ({ ...sees({}), writes: { 'app:v1': { days: {}, best: 0 } } }))), 'a page that saves nothing over 28 days of numbers is let through');
  ok(/never reads/.test(await opens(cups, sees, () => ({ looks: '<p>0</p>' }))), 'a page that never reads 28 days of numbers is let through');
  const pot = { 'app:v1': { pots: [{ id: 'p1', name: 'Lisbon', amount: 1250 }, { id: 'p2', name: 'Bike', amount: 80 }] } };
  ok(/saves over/.test(await opens(pot, sees, (v) => ({ ...sees(v), writes: v['app:v1'] ? { 'app:v1': { pots: v['app:v1'].pots.map((p) => (p.id === 'p1' ? { ...p, amount: 0 } : p)) } } : {} }))), 'a savings pot set to 0 as it opens is let through');
  ok((await opens(pot, sees, (v) => ({ ...sees(v), writes: v['app:v1'] ? { 'app:v1': { pots: [...v['app:v1'].pots].reverse(), set: { goal: 1 } } } : {} }))) === '', 'a list put in another order, with a setting added, is turned down');
  const tick = (v) => ({ ...sees(v), writes: v['app:v1'] ? { 'app:v1': { ...v['app:v1'], best: v['app:v1'].best + 1 } } : {} });
  ok((await opens(cups, tick, (v) => ({ ...tick(v), writes: { 'app:v1': { ...v['app:v1'], best: 3 } } }))) === '', 'a number the old page changes by itself as it opens is held against the new one');

  part = '3, good apps are not turned down';
  const perDay = { 'day:2026-12-10': { tasks: [{ t: '08:00' }, { t: '09:00' }, { t: '10:00' }], notes: 'hot day' }, 'day:2026-12-23': { tasks: [{ t: '08:00' }], notes: 'x' } };
  const today = (v) => ({ reads: ['day:2026-12-23'], looks: v['day:2026-12-23'] ? '<p>1 cup</p>' : '<p>0 cups</p>' });
  ok((await opens(perDay, today, today)) === '', `an app that saves under one name for each day: "${await opens(perDay, today, today)}"`);
  const canvas = () => ({ reads: ['app:v1'], looks: '<canvas></canvas>' });
  ok((await opens({ 'app:v1': { best: 31, name: 'classic ball' } }, canvas, canvas)) === '', 'a game drawn on a canvas is turned down');
  let t = 0;
  const clock = () => ({ reads: ['app:v1'], looks: `<p>${(t += 1)}</p>` });
  ok((await opens(cups, clock, () => ({ reads: ['app:v1'], looks: '<p>same</p>' }))) === '', 'beside a page that never looks the same twice the new one is turned down');
  ok(/nothing saved/.test(await opens(cups, sees, () => ({ reads: ['app:v1'], looks: '<p>empty</p>' }))), 'a page that shows nothing of theirs, where the old one did, is let through');
  ok((await opens(cups, () => ({ ...sees({}), errs: ['x is not defined'] }), (v) => ({ ...sees(v), errs: ['x is not defined'] }))) === '', 'an error the old page has too is held against the new one');
  ok(/stops with an error/.test(await opens(cups, sees, (v) => ({ ...sees(v), errs: ['x is not defined'] }))), 'a page that stops with an error is let through');

  part = '4, nothing of theirs in an error';
  for (const w of ["Mum's pills for her heart", 'Say "yes" to Ana', "It's `odd` and 'new'", 'plain words of mine'])
    for (const m of [`Unexpected token '${w[0]}', "${w}" is not valid JSON`, `Unexpected token ${w[0]} in JSON at position 0 "${w}"`, `Cannot read '${w}'`]) {
      const said = await opens({ 'app:v1': { tasks: [{ id: 'a', t: w }] } }, sees, (v) => ({ ...sees(v), errs: v['app:v1'] ? [m] : [] }));
      const theirs = w.split(/[^A-Za-z]+/).filter((x) => x.length > 3 && !/token|JSON|valid|position|Cannot|read|Unexpected/i.test(x));
      ok(/stops with an error/.test(said) && !theirs.some((x) => said.includes(x)), `"${said}"`);
    }

  part = '5, no picture of an app that locks';
  {
    const S = await load('/src/lib/still.ts');
    const read1 = (f) => readFileSync(join(root, 'kit/models', f), 'utf8');
    const mark = (h) => S.markOf(h, null, null);
    ok(mark(read1('journal.html')) === '', `the journal's picture is kept under "${mark(read1('journal.html'))}"`);
    ok(mark(page('Diary', "var PIN = 'four numbers'")) === '', 'an app made with AI that has a PIN keeps a picture');
    const others = readdirSync(join(root, 'kit/models')).filter((f) => f.endsWith('.html') && !/journal/.test(f) && !mark(read1(f)));
    ok(!others.length, `these have no picture any more, and no lock: ${others}`);
    ok(!S.hasStill('nobody', ''), 'an app with no mark has a picture');
    let asked = null;
    const el = { contentWindow: { postMessage: (m) => (asked = asked === null ? m.keep : asked || m.keep) }, style: {} };
    await S.askStill(el, 'j1', mark(read1('journal.html')), 10, true).catch(() => (asked = asked ?? true));
    ok(asked === false, `the preview of a journal was asked for its picture: ${asked}`);
  }

  part = '6, no box that asks Claude';
  if (native) {
    const { noBox, forWhom } = await load('/src/lib/host.ts');
    for (const id of ['quit', 'sleep', 'skincare']) {
      const ours = (await load(`/kit/models/${id}.html?raw`)).default;
      const again = R.noLongerOurs(page('Quit', `var KEY = '${id}:v1'`));
      ok(noBox(ours) && noBox(again), `${id}: ours ${noBox(ours)}, made again whole ${noBox(again)}`);
      ok(/data-store="1"/.test(forWhom(again)), `${id}: made again whole, its page is not told that this is the App Store version`);
    }
    ok(!noBox(page('Plants', "var KEY = 'plants:v1'")), 'an app about plants may not ask');
  }

  part = '8, a step lost three times is not a page cut short';
  {
    // Our server answers each time, and the line breaks half way: three such in an hour, and no more is asked for without a tap.
    globalThis.fetch = async (_u, o) => {
      const b = JSON.parse(o.body);
      if (b.kind === 'pick-up' || b.kind === 'drop') return new Response(JSON.stringify({ ok: true, state: 'failed', why: 'lost' }), { status: 200 });
      let k = 0;
      return new Response(new ReadableStream({ pull(c) { (k += 1) < 3 ? c.enqueue(new TextEncoder().encode('<!doctype html>')) : c.error(new Error('the line broke')); } }), { status: 200, headers: { 'X-Job': '1' } });
    };
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: true, userAgent: 'test' }, configurable: true });
    for (const [k, v] of [['settings', { invite: 'x', age: 'adult', help: 'no' }], ['ai-ok-2', true], ['ai-ok-3', true], ['terms-ok', { v: /TERMS_VERSION = '([^']+)'/.exec(readFileSync(join(root, 'src/lib/terms.ts'), 'utf8'))[1], at: 1 }]]) write(k, v);
    const H = await load('/src/lib/hold.ts');
    const ask = async () => ({ ok: false, why: 'network' });
    const whys = [];
    for (let i = 0; i < 4; i += 1) {
      const r = await within(H.seeThrough({ kind: 'code', wish: 'w' + i }, () => undefined, undefined, async (_m, got) => (got('<!doctype html>'), ask())), 9000, 'a lost step never answers');
      whys.push(r?.why);
    }
    ok(whys.slice(0, 2).every((w) => w === 'network') && whys[3] === 'lost', `lost four times it says ${whys}`);
    const { passes } = await load('/src/lib/ai.ts');
    ok(!passes('lost'), 'a step lost three times is tried again by itself');
  }

  part = '9, edits that did not fit are not paid for twice';
  {
    const kinds = [];
    const hand = readFileSync(join(root, 'kit/models/todo.html'), 'utf8');
    globalThis.fetch = async (_u, o) => {
      const b = JSON.parse(o.body);
      if (['pick-up', 'drop'].includes(b.kind)) return new Response(JSON.stringify({ ok: true, state: 'failed', why: 'none' }), { status: 200 });
      kinds.push(b.kind);
      return b.kind === 'edit' ? new Response('<!--rewrite-->', { status: 200 }) : new Response(JSON.stringify({ ok: false, why: 'busy' }), { status: 429 });
    };
    let fits = true;
    const kept = () => ({ data: {}, setup: {}, brought: [], asks: [], noEdits: !fits, unfit: () => (fits = false) });
    const whys = [];
    for (let i = 0; i < 3; i += 1) whys.push((await within(M.writeApp({ kind: 'change', wish: 'a list', html: hand, ask: 'much simpler' }, () => undefined, undefined, kept()), 9000, 'a change never answers'))?.why);
    ok(whys.every((w) => w === 'busy') && kinds.join() === 'edit,change,change,change', `with Claude busy it asked for ${kinds} and said ${whys}`);
    // And a remake whose step was lost is not asked for again as one that was too long.
    kinds.length = 0;
    globalThis.fetch = async (_u, o) => (kinds.push(JSON.parse(o.body).kind), new Response(JSON.stringify({ ok: false, why: 'lost' }), { status: 500 }));
    const r = await within(M.writeApp({ kind: 'change', wish: 'a list', html: hand, ask: 'much simpler' }, () => undefined, undefined, { ...kept(), noEdits: true }), 9000, 'a lost change never answers');
    ok(r?.why === 'lost' && kinds.join() === 'change', `a lost page was asked for again as ${kinds}, and said ${r?.why}`);
    // One line quoted a little wrong (a renamed button, on the live server, 23 December): asked for once more, told why, and never the whole app again.
    const said = [];
    const edit = (find) => `<<<<<<< SEARCH\n${find}\n=======\n<title>Lend something</title>\n>>>>>>> REPLACE`;
    const title = /<title>[^<]*<\/title>/.exec(hand)[0];
    globalThis.fetch = async (_u, o) => {
      const b = JSON.parse(o.body);
      if (['pick-up', 'drop'].includes(b.kind)) return new Response(JSON.stringify({ ok: true, state: 'failed', why: 'none' }), { status: 200 });
      said.push(b.kind + (b.again ? ':' + b.again : ''));
      return new Response(edit(said.length === 1 ? 'words that stand nowhere in it' : title), { status: 200 });
    };
    const small = await within(M.writeApp({ kind: 'change', wish: 'a list', html: hand, ask: 'rename it' }, () => undefined, undefined, { ...kept(), noEdits: false }), 9000, 'a small change never answers');
    ok(small?.ok && said.join() === 'edit,edit:edits', `an edit quoted wrong once: asked for ${said}, and ${show(small?.why)}`);
    const code = readFileSync(join(root, 'src/screens/Make.tsx'), 'utf8');
    ok(/noEdits: tooBig\.current === wish/.test(code) && /tooBig\.current = wish/.test(code), 'the screen does not remember that edits did not fit');
  }

  part = '10, the short form always comes back';
  {
    const bytes = (x) => new TextEncoder().encode(x).length;
    const big = (a, b, c) => `<!doctype html><!--${a}-->\n<html lang="ja"><head><title>x</title><style>:root{--a:"${b}"}</style></head><body>${c}<script>${'function draw() { return host.get("app:v1").then((v) => v.days); }\n'.repeat(1400)}</script></body></html>`;
    const wide = '\u3042'.repeat(2900);
    // The old code never comes back from these, so there its loop is only read.
    if (/while \(bytes\(code\) > room\)/.test(readFileSync(join(root, 'src/lib/remake.ts'), 'utf8'))) ok(false, 'a page nearly all in Japanese stops the app for good (its loop never ends)');
    else
      for (const [what, h] of [['long notes', big(wide, wide, '<p>x</p>')], ['long words', big('', '', `<p>${'\u6f22\u5b57'.repeat(400)}</p>`.repeat(40))], ['both', big(wide, wide, `<p>${'\u6f22\u5b57'.repeat(400)}</p>`.repeat(40))], ['a drawing sign each', big('', '', `<p>${'\u{1F9FF}'.repeat(9000)}</p>`)]]) {
        const s = R.stubOf(h, { 'app:v1': Object.fromEntries(Array.from({ length: 400 }, (_, i) => ['\u6f22' + i, { days }])) }, {}, [], 'simpler');
        ok(bytes(s) < 50500 && s.includes('host.get("app:v1")') && s.endsWith('</html>'), `${what}: ${bytes(s)} bytes, with${s.includes('host.get("app:v1")') ? '' : 'out'} its code`);
      }
  }

  part = '12, opened again after the last edit';
  {
    const code = readFileSync(join(root, 'src/screens/Make.tsx'), 'utf8');
    ok(/html === r\.html \|\| !\(await opensWith\(/.test(code) && /await opensWith\(id0, last, before/.test(code), 'an app made again and then edited takes the old one\u2019s place without being opened with what is saved (tests/change.py --only=wrong tries it)');
  }
} catch (e) {
  problems.push(`${part}: stopped, ${String(e?.stack || e).split('\n').slice(0, 3).join(' ')}`);
} finally {
  console.warn = warn;
  [globalThis.addEventListener, globalThis.removeEventListener] = real;
  await server.close();
}
const by = new Map();
for (const p of problems) by.set(p.split(':')[0], [...(by.get(p.split(':')[0]) || []), p]);
for (const all of by.values()) console.log(all.slice(0, 4).map((p) => '  FAULT ' + p.slice(0, 420)).join('\n') + (all.length > 4 ? `\n  and ${all.length - 4} more like it` : ''));
console.log(`remake${native ? ' (the iPhone app)' : ''}: ${checks} checks, ${problems.length} fault(s)`);
process.exit(problems.length ? 1 : 0);
