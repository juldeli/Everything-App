// The frame opens only a page that was in the build (22 December 2026, row 7.4 of tests/launch.md), in the iPhone app that makes its new apps
// from descriptions (VITE_DESIGN=plan). About twenty seconds, no network. tests/onlyours.py tries the same in the built app itself.
//
//   node tests/onlyours.mjs
//
//   ours     each of the 32 opens, as it came and as somebody dressed it: another name, their colours, parts switched off
//   letter   one character changed, put in or taken out, anywhere in one of them: it does not open, from what the phone kept
//   server   the same page sent by our server in place of a description, or beside one: it does not open and is not kept
//   drawn    what is drawn from a description is our own page with data in it, the same page letter for letter for every description
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = process.env.CODE || fileURLToPath(new URL('..', import.meta.url));
Object.assign(process.env, { VITE_NATIVE: '1', VITE_DESIGN: 'plan' }); // read by vite.config.ts as it starts
globalThis.location ||= { origin: 'http://127.0.0.1', pathname: '/', hash: '', search: '' };
globalThis.window ||= globalThis;
globalThis.document ||= { addEventListener() {}, removeEventListener() {}, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} } } };
const server = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { CODE_WAY, PLAN_WAY } = await server.ssrLoadModule('/src/config.ts');
const { MODEL_IDS, loadModel, retitle, themeModel } = await server.ssrLoadModule('/src/lib/models.ts');
const { ours } = await server.ssrLoadModule('/src/lib/host.ts');
const { read, write } = await server.ssrLoadModule('/src/lib/store.ts');
const { patchSettings } = await server.ssrLoadModule('/src/lib/track.ts');
const { featuresOf, withOff } = await server.ssrLoadModule('/src/lib/features.ts');
const plans = await server.ssrLoadModule('/src/lib/plans.ts');
await plans.needPlans();

let checks = 0;
const problems = [];
const ok = (what, good, got = '') => { checks += 1; if (!good) problems.push(`${what}${got === '' ? '' : ': ' + String(got).slice(0, 200)}`); };
const part = (name, from) => console.log(`${problems.length > from ? 'FAIL' : 'ok  '} ${name}`);
ok('this is the build that makes no app as a page', !CODE_WAY && PLAN_WAY);

const pages = {};
for (const id of MODEL_IDS) pages[id] = await loadModel(id);
const look = { id: 'l', name: 'Mint', line: '', bg: '#e9f7f0', card: '#ffffff', ink: '#12302a', acc: '#0b7a55', acc2: '#e2662f', font: 'serif', corner: 'soft' };

/* ours */
let from = problems.length;
const opens = (page) => { write('app:x1', page); return plans.pageFor('x1') !== ''; };
const dressed = {};
for (const [id, page] of Object.entries(pages)) {
  ok(`${id} opens as it came`, page.length > 2000 && opens(page));
  const f = featuresOf(page);
  dressed[id] = themeModel(retitle(page, 'Mum & me'), look, true);
  if (f.length) dressed[id] = withOff(dressed[id], [f[0].id]);
  ok(`${id} opens in their name and colours`, dressed[id] !== page && opens(dressed[id]));
}
part(`ours: ${Object.keys(pages).length} pages, each as it came and dressed`, from);

/* letter */
from = problems.length;
let seed = 20261222;
const rnd = (n) => ((seed = (seed * 1103515245 + 12345) % 2147483648), Math.floor((seed / 2147483648) * n));
let tried = 0;
/** Where our own screens write: a letter there is the name, a colour or a switched-off part, and what may not stand there is tried below. */
const free = (page) => [/<html\b[^>]*>/i, /<!--\s*NAME\s*:[^\n]*/i, /\n[ \t]*PALETTE[ \t]*:[^\n]*/i, /<meta\s+name="theme-color"[^>]*>/i, /<title>[^<]*<\/title>/i].map((re) => re.exec(page)).filter(Boolean).map((m) => [m.index, m.index + m[0].length]);
for (const [id, whole] of Object.entries(pages))
  for (const page of [whole.trim(), dressed[id].trim()]) {
    const skip = free(page);
    for (let i = 0; i < 45; i += 1) {
      const at = 1 + rnd(page.length - 2), c = page[at];
      if (skip.some(([a, z]) => at >= a - 1 && at <= z)) continue;
      const how = i % 3, put = c === 'x' ? 'y' : 'x';
      const now = how === 0 ? page.slice(0, at) + put + page.slice(at + 1) : how === 1 ? page.slice(0, at) + put + page.slice(at) : page.slice(0, at) + page.slice(at + 1);
      tried += 1;
      ok(`${id}, letter ${at} ${['changed', 'put in', 'taken out'][how]}`, !opens(now), page.slice(Math.max(0, at - 30), at + 30));
    }
  }
ok('enough of them were tried', tried > 2500, tried);
// Where a name, a colour or a part goes nothing else may: a tag, a way out of the note or of the quotes.
for (const [id, page] of Object.entries(pages)) {
  const into = { 'a tag in its name': page.replace(/<title>[^<]*/i, (m) => m + '<script>go()</script>'), 'the end of its note': page.replace(/(<!--\s*NAME\s*:[^\n]*)/i, '$1 --><script>go()</script><!--'), 'a handler on its first tag': page.replace(/<html\b/i, '<html onload="go()"'), 'a tag in a colour': page.replace(/<html\b/i, '<html data-seed="#fff><script>go()</script>"'), 'a script at its end': page + '<script>go()</script>', 'words before it': 'x' + page };
  for (const [what, now] of Object.entries(into)) if (now !== page) ok(`${id} with ${what}`, !opens(now));
}
part(`letter: ${tried} pages with one character changed, put in or taken out`, from);

/* server */
from = problems.length;
patchSettings({ age: 'adult', invite: 'app-ios', track: false });
const { acceptTerms } = await server.ssrLoadModule('/src/lib/terms.ts');
const { answerAi } = await server.ssrLoadModule('/src/lib/consent.ts');
acceptTerms();
answerAi(true); // they have agreed, so what is asked really goes
const good = readFileSync(new URL('../kit/plan/closed/christmas.json', import.meta.url), 'utf8');
const one = pages.habits.replace('function', 'functiom');
ok('the page that is sent is one character out', one !== pages.habits && !ours(one));
const asked = [];
const answers = { now: one };
globalThis.fetch = async (url, init) => { asked.push(JSON.parse(init.body).kind); return new Response(answers.now, { status: 200, headers: { 'Content-Type': 'text/plain' } }); };
const said = await plans.writePlan({ wish: 'a log' }, [], () => undefined);
ok('a page in place of a description makes no app', !said.ok, JSON.stringify(said).slice(0, 80));
plans.savePlan('x2', one);
ok('nor when it is kept where descriptions are', plans.pageFor('x2') === '');
plans.savePlan('x3', JSON.stringify({ ...JSON.parse(good), html: one, page: one }));
ok('nor inside one, as its html: the whole of it is refused', plans.pageFor('x3') === '');
plans.savePlan('x5', JSON.stringify({ ...JSON.parse(good), extra: one.slice(Math.max(0, one.indexOf('functiom') - 900), one.indexOf('functiom') + 900) }));
ok('nor inside one under a word that means nothing: it is in nothing that is drawn', plans.pageFor('x5').length > 1000 && !plans.pageFor('x5').includes('functiom'));
ok('our server was asked for the app', asked[0] === 'plan', asked.join());
part(`server: ${asked.length} answers that were a page`, from);

/* drawn */
from = problems.length;
const shell = (page) => page.replace(/<!--\n[\s\S]*?\n-->/, '').replace(/<html [^>]*>/, '').replace(/<title>[^<]*<\/title>/, '').replace(/<script type="application\/json" id="plan">[^<]*<\/script>/, '');
const shells = new Set();
for (const f of readdirSync(new URL('../kit/plan/closed/', import.meta.url))) {
  plans.savePlan('x4', readFileSync(new URL('../kit/plan/closed/' + f, import.meta.url), 'utf8'));
  const page = plans.pageFor('x4');
  ok(`${f} is drawn`, page.length > 1000);
  ok(`${f} has one way in for what the AI wrote, and it is data`, (page.match(/<script/g) || []).length === 2 && !/ on[a-z]+=/i.test(/<html [^>]*>/.exec(page)?.[0] || ''));
  shells.add(shell(page));
}
ok('all of them are the same page with other data in it', shells.size === 1, shells.size);
part('drawn: the engine is ours, and the same for every description', from);
void read;

await server.close();
if (problems.length) console.log('\n' + problems.slice(0, 30).map((p) => '  - ' + p).join('\n') + (problems.length > 30 ? `\n  and ${problems.length - 30} more` : ''));
console.log(`\nonly ours: ${checks} checks, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
