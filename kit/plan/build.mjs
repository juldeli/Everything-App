// Makes the pages tests/plan.py opens (22 December 2026), through the app's own code: planApp (src/lib/planapp.ts) turns each
// description into a page, frameDoc dresses it for the sealed frame, and walkDoc and lintDoc make the unseen copies the tap
// check and the look check measure.
//   node kit/plan/build.mjs OUT [key ...]        the descriptions in kit/plan/plans, empty and with their example content
//   PLAN_SET=unseen node kit/plan/build.mjs OUT  the six drawn at random after the format was made (kit/plan/unseen)
//   PLAN_SET=closed node kit/plan/build.mjs OUT  the thirteen the AI is shown, read as the App Store version reads them (kit/plan/closed)
//   node kit/plan/build.mjs OUT --bad FILE.json  a list of [name, description] pairs: what became of each, and a page of each
//                                                one that was let in
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url));
const at = (p) => join(root, p);
// The fonts come from the test's own server, the one address the frame's rules then allow them from.
globalThis.location = { origin: process.env.PLAN_ORIGIN || 'http://127.0.0.1:8814', pathname: '/', hash: '', search: '' };
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { planApp, PLAN_ICONS } = await server.ssrLoadModule('/src/lib/planapp.ts');
const { frameDoc } = await server.ssrLoadModule('/src/lib/make.ts');
const { walkDoc } = await server.ssrLoadModule('/src/lib/walk.ts');
const { lintDoc } = await server.ssrLoadModule('/src/lib/lint.ts');

const [plans, demos] = process.env.PLAN_SET === 'unseen' ? ['kit/plan/unseen', 'kit/plan/unseen/demo'] : process.env.PLAN_SET === 'closed' ? ['kit/plan/closed', 'kit/plan/demo'] : ['kit/plan/plans', 'kit/plan/demo'];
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
  const keys = rest.length ? rest : readdirSync(at(plans)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
  for (const k of keys) {
    const src = readFileSync(at(`${plans}/${k}.json`), 'utf8');
    const demo = JSON.parse(readFileSync(at(`${demos}/${k}.json`), 'utf8'));
    const r = planApp(src, how);
    report[k] = { chars: src.length, ok: r.ok, why: r.ok ? '' : r.why, notes: r.notes };
    if (!r.ok) continue;
    const d = planApp(src, { ...how, demo });
    report[k].font = r.font ? r.font.id : '';
    report[k].screens = r.plan.screens.map((s) => s.id);
    for (const [end, page] of [['', r], ['-demo', d]]) {
      writeFileSync(join(out, k + end + '.page.html'), page.html);
      writeFileSync(join(out, k + end + '.html'), frameDoc(page.html, true, {}, null, page.font, null, null));
      writeFileSync(join(out, k + end + '.walk.html'), walkDoc(page.html, {}, null, page.font, null));
      writeFileSync(join(out, k + end + '.lint.html'), lintDoc(page.html, {}, null, page.font, null));
    }
  }
  report._icons = PLAN_ICONS;
}
writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 1));
await server.close();
