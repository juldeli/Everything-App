// A wish that is plainly one of our own apps, answered by the phone (src/lib/ours.ts). A few seconds, no network, no browser.
//
//   node scripts/ours-check.mjs
//
// It never takes a wish that says anything more, or that means another app; the first look of each is its page as it was made; every colour is read
// by the phone as it is written, so text and accents read; and no two kinds have the same words.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
let checks = 0;
const problems = [];
const ok = (what, good, got = '') => { checks += 1; if (!good) problems.push(`${what}${got === '' ? '' : ': ' + JSON.stringify(got).slice(0, 300)}`); };
const vite = await createServer({ root, configFile: false, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const [O, M, Make] = await Promise.all(['/src/lib/ours.ts', '/src/lib/models.ts', '/src/lib/make.ts'].map((f) => vite.ssrLoadModule(f)));

// A price typed 12,50 was saved as 1,250 (29 December 2026): one reader of numbers, the same in the kit (UI.num) and in our own code (src/lib/num.ts).
{
  const { numOf } = await vite.ssrLoadModule('/src/lib/num.ts');
  const kit = readFileSync(join(root, 'kit/v1/kit.js'), 'utf8');
  const uiNum = new Function(kit.slice(kit.indexOf('  function num(v, measured) {'), kit.indexOf('\n  }\n', kit.indexOf('  function num(v, measured) {')) + 4) + ';return num')();
  const said = [['12.50', 12.5], ['12,50', 12.5], ['12,5', 12.5], ['1,250', 1250], ['1.250,00', 1250], ['1,250.00', 1250], ['1 250,50', 1250.5], ['1\u202f250,50', 1250.5], ['1,234,567', 1234567], ['0,250', 0.25], ['£9.99', 9.99], ['9,99 €', 9.99], ['-3,20', -3.2], ['(3.20)', -3.2], [',5', 0.5], ['1.250', 1.25], ['12,', 12], ['', null], ['none', null], [7, 7], ['3,250', 3.25, true],
    // Arabic, Persian, Hindi and Japanese keyboards (30 December 2026: refused, or lost without a word)
    ['١٢٥٫٥٠', 125.5], ['٧٢٫٥', 72.5, true], ['۷۲٫۵', 72.5], ['७२.५', 72.5], ['１２．５'.replace('．', '.'), 12.5], ['١٬٢٥٠', 1250], ['٣٬٢٥٠', 3250, true]];
  for (const [v, want, measured] of said) ok(`a number typed ${JSON.stringify(v)}`, numOf(v, measured) === want && uiNum(v, measured) === want, [numOf(v, measured), uiNum(v, measured), want]);
  for (const f of readdirSync(join(root, 'kit/models')).filter((x) => x.endsWith('.html') && !/-(v1|draw)\.html$/.test(x))) {
    const t = readFileSync(join(root, 'kit/models', f), 'utf8');
    // two things of one name at the top of a page: the second takes the first away without a word (31 December 2026: Morning Brief's icons were its money)
    for (const [, js] of t.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
      const names = [...js.matchAll(/^ {2}(?:var|let|const|function) ([\w$]+)/gm)].map((m) => m[1]);
      ok(`${f}: every name at its top is used once`, new Set(names).size === names.length, names.filter((n, i) => names.indexOf(n) !== i));
    }
    ok(`${f}: no reader of numbers of its own that takes commas out`, !/replace\(\/(?:,|\[[^\]]*,[^\]]*\])\/g?, *''\)(?!\.length)/.test(t));
    ok(`${f}: a box for a number with a point takes a comma too`, !/type="number"[^>]*step="(?:any|0?\.\d+)"|step="(?:any|0?\.\d+)"[^>]*type="number"/.test(t));
  }
}

for (const id of O.OURS_KINDS) {
  const b = Make.readBrief(O.oursAsBrief(id), true);
  ok(`${id}: read as itself, with a name and others to pick`, b.model === id && b.name && b.alt.length >= 2, [b.model, b.name, b.alt]);
  ok(`${id}: four looks, each by a name of its own`, b.looks.length === 4 && new Set(b.looks.map((l) => l.name)).size === 4);
  const said = O.oursAsBrief(id).split('\n').filter((l) => l.includes('"t":"look"')).map((l) => JSON.parse(l));
  for (const [i, l] of b.looks.entries()) {
    // The first is the app's own page, whatever its colours are: it has passed its own checks. The others had to be written so that they read.
    if (i) ok(`${id}, ${l.name}: every colour reads as it was written`, ['bg', 'card', 'ink', 'acc', 'acc2'].every((k) => l[k] === said[i][k]), [said[i], l]);
    ok(`${id}, ${l.name}: its line is short and plain`, said[i].line.split(' ').length <= 8 && !/[!—]/.test(said[i].line + l.name), said[i].line);
  }
  const page = await M.loadModel(id);
  ok(`${id}: the first look is the app as it was made`, M.themeModel(page, b.looks[0]) === page, b.looks[0]);
  for (const l of b.looks.slice(1)) ok(`${id}, ${l.name}: another look changes it`, M.themeModel(page, l) !== page);
  ok(`${id}: its own words find it`, O.plainly(M.MODEL_CARD[id].ask) === id && O.plainly('make me ' + M.MODEL_CARD[id].ask + ' app') === id, O.plainly(M.MODEL_CARD[id].ask));
}
ok('all but quitting, which has to know what', O.OURS_KINDS.length === 31 && !O.OURS_KINDS.includes('quit') && O.plainly('an app to help me quit something') === null, O.OURS_KINDS.length);

// Every search the shelf is tried with, and the app that should come first: whatever is taken here has to be that one.
const py = readFileSync(join(root, 'tests/ready.py'), 'utf8');
const pairs = [...py.matchAll(/\('([^'\n]+)', (?:'([a-z]+)'|None)\)/g)].map((m) => [m[1], m[2] || null]);
const taken = pairs.filter(([w]) => O.plainly(w));
ok('there are hundreds of searches to hold it against', pairs.length > 250, pairs.length);
ok('it takes none for another app', taken.every(([w, id]) => O.plainly(w) === id), taken.filter(([w, id]) => O.plainly(w) !== id).map(([w, id]) => [w, O.plainly(w), id]));
for (const w of ['a sleep tracker for night shifts', 'make me a quizlet', 'a habit tracker like Streaks', 'a water tracker for my plants', 'meal planner for two on a budget', 'french flashcards', 'a gym log in club colours', 'a list', 'a journal\nIn my own words: I am a nurse', 'a fishing journal', 'a timer', 'tracker', '', 'a budget wedding', 'days without eating', 'golf swing', 'a running total'])
  ok(`"${w}" is asked about as ever`, O.plainly(w) === null, O.plainly(w));
// The everyday ways to say it, and near ones that mean something else (26 December 2026).
for (const [w, id] of [['keep an eye on my subscriptions', 'subs'], ['Help me keep track of what I eat', 'calories'], ['log my runs', 'running'], ['somewhere to write my thoughts', 'journal'], ['an app that helps me manage my money', 'budget'], ['help me build better habits', 'habits'], ['remind me to drink enough water.', 'water'], ['who owes what', 'split'], ['How well am I sleeping?', 'sleep'], ['a chore chart for the kids', 'chores'], ['star chart for my boyfriend', 'chores'], ['make me a chore chart for me and my flatmates', 'chores'], ['chores for couples', 'chores'], ['how many weeks pregnant am I', 'pregnancy'],
  // The wishes typed in our own films, letter for letter: whoever types one gets the app that the film shows (28 December 2026).
  ['who still owes me money', 'split'], ['a list so i only buy milk', 'shopping'], ['what am i still paying for', 'subs'], ['Who owes me money?', 'split'], ['What am I still paying for?', 'subs'],
  ['my 2027 resolutions', 'todo'], ['a timer for my 12 grapes at midnight', 'intervals'], ['plan my days until new year', 'planner'], ["My New Year's resolutions", 'todo']])
  ok(`"${w}" opens ours`, O.plainly(w) === id, O.plainly(w));
for (const w of ['log my babys weight', 'track my spending on my car', 'count calories for my dog', 'keep an eye on my nan', 'log my blood sugar', 'track my sleep and my migraines', 'a record of my fishing trips', 'keep track of who has my books', 'remember to water my plants', 'count my steps', 'manage my shifts', 'help me stop smoking', 'track my cats weight', 'my money box game', 'see my friends more', 'write down my recipes from nan', 'list of baby names', 'plan my wedding', 'track my running shoes', 'keep a record of my bets', 'who owes me a pint', 'who still owes me money for the holiday', 'a list of who only buys milk', 'only buy milk from farms', 'what am i still paying for my car', 'resolutions for my football team', 'a timer for my grapes in the oven', 'plan my days until the baby comes', 'days until new year with my nan'])
  ok(`"${w}" is asked about as ever`, O.plainly(w) === null, O.plainly(w));
// The grapes film: a timer that is already set, and only for that wish (29 December 2026).
const grapes = O.filledFor('a timer for my 12 grapes at midnight', 'intervals')?.['intervals:v1'];
ok('the grapes wish opens a timer that is set', grapes?.timers[0].prep === 10 && grapes.timers[0].secs[0].steps.length === 12 && grapes.timers[0].secs[0].steps.every((x) => x.secs === 5) && grapes.quick.work === 5 && grapes.quick.rounds === 12 && grapes.quick.prep === 10 && !grapes.quick.rest, grapes);
ok('no other wish has anything in it', ['an interval timer', 'hiit timer', 'my 2027 resolutions'].every((w) => O.filledFor(w, O.plainly(w) || '') === null) && O.filledFor('a timer for my 12 grapes at midnight', 'todo') === null);
await vite.close();
for (const p of problems) console.log('  - ' + p);
console.log(`ours, with no AI: ${checks} checks, ${problems.length} problems. ${taken.length} of ${pairs.length} searches are taken`);
process.exit(problems.length ? 1 : 0);
