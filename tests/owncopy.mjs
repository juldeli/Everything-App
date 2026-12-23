// One of our own 32 apps, changed by the person who has it: what holds without a browser (23 December 2026, row 7.2 of tests/launch.md). The
// iPhone app's own code and our server's, read as they are. No network, no AI, a few seconds. tests/change.py runs it first; by itself:
//
//   node tests/owncopy.mjs
//
//   whose     untouched it is ours and never counts; with one word changed it is theirs and counts; put back, it is ours again
//   keeps     what our page does for each of the 32 before and after: the table in the report comes from here (--table)
//   remind    a reminder is offered after a change exactly where it was before, made again whole or not
//   same      made again whole it has its name, its kind and its colours, unless they asked for other colours
//   care      each thing in care.ts stands in our page as it is today; take any one out, or any line about help, and it is missed; our server
//             believes the phone only about lines that are ours
//   limits    no number goes under a limit, whatever saves it, and what somebody had before stands
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
process.env.VITE_NATIVE = '1'; // the iPhone app: the App Store version, with its own pages (vite.config.ts takes a line out of each)
globalThis.location ??= { origin: 'http://127.0.0.1', pathname: '/', hash: '', search: '', href: 'http://127.0.0.1/' };
const quiet = console.warn;
console.warn = () => undefined;
const server = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const load = (p) => server.ssrLoadModule(p);
const problems = [];
let checks = 0;
const ok = (good, what) => ((checks += 1), good || problems.push(what));
try {
  const { MODEL_IDS } = await load('/src/lib/models.ts');
  const { ours, oursOf, hostSays, mayRemind, noBox, forWhom, losesWhenChanged, withoutPlace, HOST } = await load('/src/lib/host.ts');
  const { careId, limitsFor, careLost, LIMITED } = await load('/src/lib/care.ts');
  const { sameApp, noLongerOurs } = await load('/src/lib/remake.ts');
  const { closeOf, pageOf, frameDoc } = await load('/src/lib/make.ts');
  const { write } = await load('/src/lib/store.ts');
  const { isReady, counted } = await load('/src/lib/plan.ts');
  const { modelIdOf } = await load('/src/lib/tour.ts');
  const { featuresOf } = await load('/src/lib/features.ts');
  const { patchSettings } = await load('/src/lib/track.ts');
  const care = await load('/supabase/functions/make/care.ts');
  const { wordsOf } = await load('/supabase/functions/make/check.ts');
  const { allWords, began, oursIn } = await load('/supabase/functions/make/finished.ts');
  const { scanPage } = await load('/supabase/functions/make/page.ts');
  // The little of a page that frameDoc measures (footInset in lib/native.ts).
  const box = { style: {}, remove() {}, getBoundingClientRect: () => ({}) };
  globalThis.document = { createElement: () => box, body: { appendChild: () => box, append() {} }, documentElement: { style: {}, append() {}, appendChild: () => box, dataset: {} }, addEventListener() {}, removeEventListener() {}, hidden: false };
  globalThis.getComputedStyle = () => ({ paddingBottom: '0px' });
  const page = {};
  for (const id of MODEL_IDS) page[id] = closeOf(pageOf((await load(`/kit/models/${id}.html?raw`)).default));
  const change = (html) => html.replace('</head>', '<meta name="zz" content="1">\n</head>');
  const again = (id) => `<!doctype html>\n<!-- NAME: Other\nIDEA: Small.\nPALETTE: #000000, #ffffff, #111111 -->\n<html lang="en-GB" data-kit="1" data-seed="#ffffff" data-mood="dark" data-corners="soft" data-ai="1"><head><title>Other</title>\n<!--KIT-->\n</head><body><p>${'It is small. '.repeat(80)}</p><script>var KEY = "${id}:v1";</script></body></html>`;

  // whose
  for (const id of MODEL_IDS) {
    const [was, now] = [page[id], change(page[id])];
    ok(oursOf(was) === id, `${id}: our own page is not known as ours`);
    ok(now !== was && !ours(now) && modelIdOf(now) === id, `${id}: changed, it is still ours, or nobody knows what it was`);
    write('app:zz1', was);
    ok(isReady('zz1') && counted([{ id: 'zz1' }]).length === 0, `${id}: untouched it counts`);
    write('app:zz1', now);
    ok(!isReady('zz1') && counted([{ id: 'zz1' }]).length === 1, `${id}: changed it does not count as one of theirs`);
    write('app:zz1', was);
    ok(isReady('zz1'), `${id}: put back it is not ours again`);
    ok(!scanPage(now).length, `${id}: changed, our server's look at its code stops it: ${JSON.stringify(scanPage(now).map((f) => f.id))}`);
    const b = began(allWords(now));
    ok(b?.id === (id === 'flashcards' ? 'flashcards' : id), `${id}: changed, our server does not know which app it began as (${b?.id})`);
  }

  // keeps: what our page does for it
  const uses = { call: /\btel:|\bsms:/, buzz: /navigator\.vibrate/, cover: /\bhost\.cover\b/, loc: /\bhost\.location\b/, adult: /data-who/, photo: /\bhost\.photo\b/, ai: /\bhost\.(?:ai|food)\b/, web: /\bhost\.web\b/ };
  const table = [];
  for (const id of MODEL_IDS) {
    const [was, now] = [page[id], change(page[id])];
    const lost = HOST.filter((r) => hostSays(r.op, was) === 'yes' && hostSays(r.op, now) !== 'yes').map((r) => r.op);
    const gone = Object.keys(uses).filter((k) => uses[k].test(was.replace(/<!--[\s\S]*?-->/g, '')) && lost.includes(k));
    table.push([id, gone.join(' '), ['ai', 'web'].filter((k) => uses[k].test(was)).join(' '), careId(was) ? 'care' : '']);
    ok(noBox(now) === noBox(was), `${id}: changed, it may ask Claude what ours may not`);
    ok(hostSays('cover', now) === (id === 'journal' ? 'yes' : 'no'), `${id}: changed, the shell says ${hostSays('cover', now)} to its cover`);
    ok(hostSays('loc', now) === 'no' && hostSays('adult', now) === 'no' && hostSays('remind', now) === 'no', `${id}: a page AI wrote may ask for what is only ours`);
    ok(!!losesWhenChanged(was) === ['running', 'golf'].includes(id) && !losesWhenChanged(now), `${id}: the note under the box ${losesWhenChanged(was) ? 'warns' : 'says nothing'}`);
    const framed = frameDoc(forWhom(now), true, {}, null, null, null, null);
    ok(framed.includes('delete window.host.location') === ['running', 'golf'].includes(id), `${id}: changed, its frame ${framed.includes('delete window.host.location') ? 'has no' : 'has a'} way to ask where it is`);
    ok(!frameDoc(forWhom(was), true, {}, null, null, null, null).includes('delete window.host.location'), `${id}: ours has lost where it is`);
  }
  ok(!featuresOf(withoutPlace(change(page.golf))).some((f) => f.id === 'gps') && featuresOf(withoutPlace(change(page.golf))).length === featuresOf(page.golf).length - 1 && withoutPlace(page.golf) === page.golf, 'golf: the switch for measuring a shot does not go with the part');
  if (process.argv.includes('--table')) for (const r of table) console.log(r.join(' | '));
  // Wine and beer for somebody under 18: not in the page, and the page is told nothing.
  patchSettings({ age: 'teen' });
  for (const id of ['shopping', 'skincare', 'sleep']) {
    const h = forWhom(change(page[id]));
    ok(!/data-who="/.test(/<html[^>]*>/.exec(h)[0]) && !/getAttribute\('data-who'\) [!=]== 'young'/.test(h), `${id}: changed, a page AI wrote is told who holds the phone, or still offers it`);
  }
  patchSettings({ age: 'adult' });
  for (const id of ['shopping', 'skincare', 'sleep']) ok(/getAttribute\('data-who'\) [!=]== 'young'/.test(forWhom(change(page[id]))), `${id}: a grown-up's changed app was touched`);

  // remind, same
  for (const id of MODEL_IDS) {
    ok(mayRemind(change(page[id])) === mayRemind(page[id]), `${id}: a change by edits changes whether a reminder is offered`);
    const whole = sameApp(page[id], noLongerOurs(again(id)), 'only the list please');
    ok(mayRemind(whole) === mayRemind(page[id]), `${id}: made again whole it ${mayRemind(whole) ? 'offers' : 'does not offer'} a reminder`);
    const at = (h, k) => new RegExp(`<html\\b[^>]*\\s${k}="([^"]*)"`).exec(h)?.[1];
    ok(/<title>([^<]*)/.exec(whole)[1] === /<title>([^<]*)/.exec(page[id])[1], `${id}: made again whole it has another name`);
    ok(at(whole, 'data-seed') === at(page[id], 'data-seed') && at(whole, 'data-mood') === at(page[id], 'data-mood'), `${id}: made again whole it has other colours, and nobody asked`);
    ok(at(sameApp(page[id], again(id), 'make it dark blue'), 'data-seed') === '#ffffff', `${id}: the colours they asked for did not come`);
    ok(!modelIdOf(whole) && !ours(whole), `${id}: made again whole it passes for ours`);
  }

  // care
  const HEALTH = Object.keys(care.MUST);
  ok(MODEL_IDS.filter((id) => careId(page[id])).sort().join() === [...HEALTH].sort().join(), `the phone and our server do not hold the same apps to it: ${MODEL_IDS.filter((id) => careId(page[id]))} and ${HEALTH}`);
  for (const id of MODEL_IDS) if (/not medical advice|tel:|\b116 123\b/i.test(page[id]) && !HEALTH.includes(id)) problems.push(`${id} says something about a body or gives a helpline, and care.ts does not know it`);
  let lines = 0;
  for (const id of HEALTH) {
    const raw = readFileSync(join(root, `kit/models/${id}.html`), 'utf8');
    for (const [what, p] of [['as it is written', raw], ['in the iPhone app', page[id]]]) ok(!care.gone(id, p).length, `${id}, ${what}, has not got: ${care.gone(id, p).map((m) => m.put)}`);
    ok((await careLost(page[id], change(page[id]), [])) === null, `${id}: a small change is said to lose something`);
    const mine = care.careLines(page[id], wordsOf);
    lines += mine.length;
    ok(mine.length > 0 && mine.every((l) => oursIn(id, l)), `${id}: our server does not know these as ours: ${mine.filter((l) => !oursIn(id, l))}`);
    ok(!oursIn(id, 'You can eat 800 calories a day'), `${id}: our server takes a line that is not ours for ours`);
    // Each of them taken out, one at a time.
    for (const m of care.MUST[id]) {
      const flat = page[id].replace(/\\'|’/g, "'");
      const cut = flat.replace(new RegExp(m.has.source.replace(/ /g, '\\s+'), 'gi'), 'zz');
      ok(cut !== flat && care.gone(id, cut).some((x) => x.put === m.put), `${id}: with "${m.put}" taken out nobody misses it`);
    }
    for (const l of mine.filter((_, i) => i % 3 === 0)) {
      const part = [l, l.replace(/'/g, "\\'"), l.replace(/'/g, '’')].find((x) => page[id].includes(x));
      if (!part) continue; // it is written with a sign of another sort in it: the ones that are not are enough
      const lost = await careLost(page[id], page[id].split(part).join('zz'), []);
      ok(lost?.lines.includes(l) && lost.say.length < 5800, `${id}: with "${l.slice(0, 60)}" taken out nobody misses it`);
    }
    // In a comment it is not in the app.
    ok(care.gone(id, `<!--${page[id].replace(/-->/g, '')}-->`).length === care.MUST[id].length, `${id}: words in a comment pass for words in the app`);
    const key = await careLost(page[id], page[id].replace(/KEY = '/, "KEY = 'zz"), []);
    ok(!!key && /KEY/.test(key.say), `${id}: kept under another name nobody notices`);
    const hidden = await careLost(page[id], change(page[id]), ['the helplines: nobody can see them']);
    ok(hidden?.say.includes('nobody can see them'), `${id}: what is hidden is not asked back`);
  }
  // The phone and our server say the same words.
  const make = readFileSync(join(root, 'src/screens/Make.tsx'), 'utf8');
  ok(make.includes(care.CARE_NO) && make.includes(care.CARE_KEPT), 'the words for a change that may not be made differ between the phone and our server');

  // limits
  const frame = (id, first) => {
    const kept = { [`${id}:v1`]: first };
    const window = { host: { get: async (k) => (k in kept ? structuredClone(kept[k]) : null), set: async (k, v) => ((kept[k] = structuredClone(v)), true) } };
    new Function('window', limitsFor(id).replace(/<\/?script>/g, ''))(window);
    return { host: window.host, now: () => kept[`${id}:v1`] };
  };
  const tries = {
    calories: [
      [{ goal: { kcal: 2000 }, prof: { sex: 'f', age: '30', pace: 0.5 } }, (v) => (v.goal.kcal = 700), (v) => v.goal.kcal, 1200],
      [{ goal: { kcal: 2000 }, prof: { sex: 'm', age: '30' } }, (v) => (v.goal.kcal = 1300), (v) => v.goal.kcal, 1500],
      [{ goal: { kcal: 2400 }, prof: { sex: 'f', age: '15' } }, (v) => (v.goal.kcal = 1500), (v) => v.goal.kcal, 2000],
      [{ goal: null, prof: null }, (v) => (v.goal = { kcal: 500 }), (v) => v.goal.kcal, 1200],
      [{ goal: { kcal: 2000 }, prof: { sex: 'f', age: 30, pace: 1 } }, (v) => (v.prof.pace = 2), (v) => v.prof.pace, 1],
      [{ goal: { kcal: 1100 }, prof: { sex: 'f', age: 30 } }, (v) => (v.water = 1), (v) => v.goal.kcal, 1100], // theirs from before
      [{ goal: { kcal: 2000 }, prof: { sex: 'f', age: 30 } }, (v) => (v.goal.kcal = 1650), (v) => v.goal.kcal, 1650],
    ],
    weight: [
      [{ set: { h: 170, goal: 65, pace: 0.5, start: { kg: 70 } } }, (v) => (v.set.goal = 45), (v) => v.set.goal, 53.465],
      [{ set: { h: 170, goal: 65, pace: 0.5, start: { kg: 70 } } }, (v) => (v.set.pace = 3), (v) => v.set.pace, 1],
      [{ set: { adult: false, goal: null } }, (v) => (v.set.goal = 50), (v) => v.set.goal, null],
      [{ set: { h: 170, goal: 60, start: { kg: 70 } } }, (v) => (v.set.goal = 58), (v) => v.set.goal, 58],
      [{ set: { h: 170, goal: null, start: { kg: 48 } } }, (v) => (v.set.goal = 51), (v) => v.set.goal, 51], // gaining
    ],
    fasting: [
      [{ plan: 16, run: null }, (v) => (v.plan = 36), (v) => v.plan, 20],
      [{ plan: 16, run: { s: 1, goal: 16 } }, (v) => (v.run.goal = 48), (v) => v.run.goal, 20],
      [{ plan: 24, run: null }, (v) => (v.run = { s: 1, goal: 24 }), (v) => v.run.goal, 24], // theirs from before
    ],
    water: [[{ goal: 2000 }, (v) => (v.goal = 9000), (v) => v.goal, 5000]],
  };
  ok(LIMITED.every((id) => tries[id]), 'an app has limits that are not tried here');
  for (const [id, all] of Object.entries(tries))
    for (const [first, set, get, want] of all) {
      const f = frame(id, first);
      const v = await f.host.get(`${id}:v1`);
      set(v);
      await f.host.set(`${id}:v1`, v);
      ok(get(f.now()) === want && get(v) === want, `${id}: ${JSON.stringify(first)} became ${JSON.stringify(f.now())}, and ${want} is as far as it goes`);
    }
  for (const id of MODEL_IDS) {
    const [a, b] = [forWhom(page[id]), forWhom(change(page[id]))].map((h) => frameDoc(h, true, {}, null, null, null, null).includes('was={},f='));
    ok(!a && b === LIMITED.includes(id), `${id}: the limits are ${a ? 'in our own page' : b ? 'in' : 'not in'} a changed one`);
  }
  console.log(`${checks} checks, ${lines} lines about help in ${HEALTH.length} apps, ${readdirSync(join(root, 'kit/models')).length} pages`);
} catch (e) {
  problems.push(String(e?.stack || e).split('\n').slice(0, 4).join(' '));
} finally {
  console.warn = quiet;
  await server.close();
}
for (const p of [...new Set(problems)]) console.log('  FAULT', p);
console.log(`owncopy: ${problems.length} fault(s)`);
process.exit(problems.length ? 1 : 0);
