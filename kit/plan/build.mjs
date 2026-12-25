// Makes the pages tests/plan.py opens (22 December 2026), through the app's own code: planApp (src/lib/planapp.ts) turns each
// description into a page, frameDoc dresses it for the sealed frame, and walkDoc and lintDoc make the unseen copies the tap
// check and the look check measure.
//   node kit/plan/build.mjs OUT [key ...]        the descriptions in kit/plan/plans, empty and with their example content
//   PLAN_SET=unseen node kit/plan/build.mjs OUT  the six drawn at random after the format was made (kit/plan/unseen)
//   PLAN_SET=closed node kit/plan/build.mjs OUT  the thirteen the AI is shown, read as the App Store version reads them (kit/plan/closed)
//   PLAN_SET=designs node kit/plan/build.mjs OUT  the finished designs (kit/plan/designs, src/lib/designs.ts)
//   node kit/plan/build.mjs OUT --bad FILE.json  a list of [name, description] pairs: what became of each, and a page of each
//                                                one that was let in
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

// No PLAN_AT: also asks each design for a colour its model has, and a heading it says (25 December 2026: "nobody may mistake it for the app it follows").
const HERE = process.env.PLAN_AT; // a folder of finished designs of its own, to look at some the AI has just filled in
const root = fileURLToPath(new URL('../..', import.meta.url));
const at = (p) => join(root, p);
// The fonts come from the test's own server, the one address the frame's rules then allow them from.
globalThis.location = { origin: process.env.PLAN_ORIGIN || 'http://127.0.0.1:8814', pathname: '/', hash: '', search: '' };
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { planApp, PLAN_ICONS } = await server.ssrLoadModule('/src/lib/planapp.ts');
const { frameDoc } = await server.ssrLoadModule('/src/lib/make.ts');
const { walkDoc } = await server.ssrLoadModule('/src/lib/walk.ts');
const { lintDoc } = await server.ssrLoadModule('/src/lib/lint.ts');

const [plans, demos] = process.env.PLAN_SET === 'unseen' ? ['kit/plan/unseen', 'kit/plan/unseen/demo'] : process.env.PLAN_SET === 'closed' ? ['kit/plan/closed', 'kit/plan/demo'] : process.env.PLAN_SET === 'designs' ? ['kit/plan/designs', 'kit/plan/designs'] : ['kit/plan/plans', 'kit/plan/demo'];
const finished = process.env.PLAN_SET === 'designs'; // the finished designs, with their photographs (public/designs)
const photos = (s) => s.replace(/"photo:([\w-]+)"/g, (_m, n) => JSON.stringify('data:image/jpeg;base64,' + readFileSync(at(`public/designs/${n}.jpg`)).toString('base64')));
const how = { strict: process.env.PLAN_SET === 'closed' };
const [out, ...rest] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const report = {};
if (rest[0] === '--bad') {
  JSON.parse(readFileSync(rest[1], 'utf8')).forEach(([name, src], i) => {
    let r;
    try {
      r = planApp(src);
    } catch (e) {
      report[i] = { name, crashed: String(e && e.stack).slice(0, 300) };
      return;
    }
    report[i] = { name, ok: r.ok, why: r.ok ? '' : r.why, notes: r.notes.length };
    if (r.ok) {
      writeFileSync(join(out, i + '.html'), frameDoc(r.html, true, {}, null, r.font, null, null));
      writeFileSync(join(out, i + '.json'), JSON.stringify(r.plan));
    }
  });
} else {
  const keys = rest.length ? rest : readdirSync(HERE || at(plans)).filter((f) => f.endsWith('.json') && !f.endsWith('.demo.json')).map((f) => f.slice(0, -5));
  for (const k of keys) {
    const src = readFileSync(HERE ? join(HERE, k + '.json') : at(`${plans}/${k}.json`), 'utf8');
    const demo = JSON.parse(photos(readFileSync(HERE ? join(HERE, k + '.demo.json') : at(`${demos}/${k}${finished ? '.demo' : ''}.json`), 'utf8')));
    const r = planApp(src, how);
    report[k] = { chars: src.length, ok: r.ok, why: r.ok ? '' : r.why, notes: r.notes };
    if (!r.ok) continue;
    const d = planApp(src, { ...how, demo });
    report[k].font = r.font ? r.font.id : '';
    report[k].screens = r.plan.screens.map((s) => s.id);
    // The same with names nobody plans for, and photos that are missing (25 December 2026: they ran over the tag and out of the covers).
    const long = (o) => ({ ...o, e: Object.fromEntries(Object.entries(o.e).map(([c, l]) => [c, l.map((x, i) => ({ ...x, ...(x.name && i < 2 ? { name: i ? 'Donaudampfschifffahrtsgesellschaftskapitän' : "Grandmother Wilhelmina's variegated string of hearts" } : {}), ...(x.place && !i ? { place: 'The upstairs bathroom by the window' } : {}), ...(x.photo && i === 1 ? { photo: '' } : {}) }))])) });
    for (const [end, page] of [['', r], ['-demo', d], ...(finished && demo.e ? [['-long', planApp(src, { ...how, demo: long(demo) })]] : [])]) {
      writeFileSync(join(out, k + end + '.page.html'), page.html);
      writeFileSync(join(out, k + end + '.html'), frameDoc(page.html, true, {}, null, page.font, null, null));
      writeFileSync(join(out, k + end + '.walk.html'), walkDoc(page.html, {}, null, page.font, null));
      writeFileSync(join(out, k + end + '.lint.html'), lintDoc(page.html, {}, null, page.font, null));
    }
  }
  report._icons = PLAN_ICONS;
  if (finished) {
    const barred = { rooms: ['green', 'grass', 'jade', 'teal'], today: ['green', 'grass', 'jade', 'teal'], shelf: ['teal', 'cyan', 'jade', 'crimson'], cards: ['crimson'], number: ['crimson', 'tomato'], habits: ['crimson'], list: ['blue', 'indigo', 'jade', 'green'], entries: ['teal', 'jade', 'green', 'grass'], results: ['blue', 'cyan', 'indigo'], bigring: ['cyan', 'blue'] };
    const said = { rooms: 'My plants', today: 'My plants', shelf: 'Shelf', cards: 'Trips', number: 'Net worth', habits: 'Habit Tracker', list: 'My Day', entries: 'Entries', results: 'Schedule', bigring: 'Steps' };
    report._apart = [];
    for (const id of Object.keys(barred))
      for (const colour of barred[id]) {
        const r = planApp(JSON.stringify({ ...JSON.parse(readFileSync(at(`kit/plan/designs/${id}.json`), 'utf8')), colour, title: said[id] }), how);
        if (!r.ok || r.plan.design.colour === colour || r.plan.design.words.title === said[id]) report._apart.push(`${id} came out ${colour} or saying ${said[id]}, as the app it follows`);
      }
  }
}
writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 1));
await server.close();
