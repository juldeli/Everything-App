// Do the cards under "Make another" keep Julian's rules of 23 December 2026? No browser, a few seconds.
//
//   two of every five come from what the person has already made, three are the most popular and the best we can show off
//   every one of the best three is an app we make well: a ready-made one, or an idea with a picture of the real thing
//   ten at least for everybody who can see a row, no idea and no kind of app twice, and nothing they have already
//   every idea that fits them, not the first twenty: the row goes on to the last of them before it begins again
//   nothing about calories, weight or fasting under 18, whatever their apps are called
//   in the App Store version nothing about health until their own words or an app of theirs are about that very thing (row 9.5)
//
// The people are the made-up ones of scripts/rank-check.mjs, read out of that file, so that both are held to the same ones.
//
//   node scripts/another-check.mjs        (--say prints every list)
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const SAY = process.argv.includes('--say');
const problems = [];
const bad = (x) => problems.push(x);
// Only their lists: everything above the first import of that file's own checks. Running all of it would do its work twice.
const text = readFileSync(root + 'scripts/rank-check.mjs', 'utf8');
const people = await import('data:text/javascript,' + encodeURIComponent(text.slice(text.indexOf('export const FIRST_TEN'), text.indexOf('// ---------- the check ----------'))));
const sims = JSON.parse(readFileSync(root + 'tests/sim/people.json', 'utf8'));
const app = (t) => ({ name: t.split(': ')[0], wish: t.split(': ')[1] || '' });
const ALL = [
  ...[...people.FIRST_TEN, ...people.SECOND_TEN, ...people.OTHERS_TEN, ...people.REST].map((p) => ({ who: p.who, age: p.age, made: p.made.map(app) })),
  ...people.LAST_TEN.map((p) => ({ who: p.who, age: p.age, made: [{ name: p.name, wish: sims.find((x) => x.key === p.sim).typed }] })),
];
const HEAVY = /calor|macro|\bfast(?:ing|s)?\b|weight|diet/i;
// Row 9.5: what an idea is about, and the words of theirs that may bring it.
const HEALTH = [[/calor|weight|fast(?:ing)?\b|water/i, /calor|macro|diet|weight|fasting|water/i], [/period/i, /period|cycle/i], [/pregnan/i, /pregnan/i], [/quit/i, /quit|vap|smok|sober|drinking/i], [/sleep/i, /sleep/i], [/meditat|mood/i, /meditat|mood/i], [/skin/i, /skin/i], [/symptom/i, /symptom|headache|medicine|blood/i]];

let split = { theirs: 0, all: 0 };
for (const store of [false, true]) {
  const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, ...(store ? { define: { 'import.meta.env.VITE_NATIVE': '"1"' } } : {}) });
  try {
    const { cardsFor } = await server.ssrLoadModule('/src/lib/examples.ts');
    const { has } = await server.ssrLoadModule('/src/lib/rank.ts');
    const { IDEAS } = await server.ssrLoadModule('/src/lib/ideas.ts');
    const { write } = await server.ssrLoadModule('/src/lib/store.ts');
    const at = store ? 'App Store version' : 'web link';
    const look = (p, list, goes) => {
      const say = `${at}, ${p.who}`;
      const words = list.map((c) => c.words).join(', ');
      if (SAY) console.log(`${say}\n   ${list.map((c) => (c.from === 'theirs' ? '* ' : '') + c.words).join(', ')}`);
      if (list.length < 10) bad(`${say}: only ${list.length} cards: ${words}`);
      if (new Set(list.map((c) => c.kind)).size !== list.length || new Set(list.map((c) => c.words)).size !== list.length) bad(`${say}: an idea twice: ${words}`);
      for (const k of has(p.made)) if (list.some((c) => c.kind === k)) bad(`${say}: they have ${k} already`);
      for (const c of list) {
        const picture = root + `public/posters/${c.key}.webp`;
        if (!existsSync(picture)) bad(`${say}: "${c.words}" has no picture (${picture})`);
        if (c.from === 'best' && !c.model && !c.pic) bad(`${say}: "${c.words}" is neither ready-made nor an idea with a picture`);
        if (c.model && !IDEAS.some((i) => i.model === c.model && i.key === c.key)) bad(`${say}: "${c.words}" would open the wrong app`);
      }
      if (list.slice(0, 6).some((c) => ['habits', 'periods', 'meditate'].includes(c.kind))) bad(`${say}: habits, periods or meditation among the first six: ${words}`);
      if (p.age === 'teen') for (const c of list) if (HEAVY.test(c.words)) bad(`${say}: "${c.words}" for somebody under 18`);
      if (store) {
        const own = p.made.map((m) => `${m.name} ${m.wish}`).join(' ');
        for (const c of list) for (const [ours, theirs] of HEALTH) if (ours.test(c.words) && !theirs.test(own)) bad(`${say}: "${c.words}", and nothing of theirs is about it (row 9.5)`);
      }
      // Two in five, in every five, for as long as there is something left that goes with theirs.
      const five = list.slice(0, 10).filter((c) => c.from === 'theirs').length;
      // (In the App Store version, which offers no game since 30 December 2026, a rare hobby may have three that go with it.)
      if (goes && five !== 4 && !(store && five === 3 && p.made.length === 1)) bad(`${say}: ${five} of the first ten come from what they have made, not 4: ${words}`);
      if (!goes && five) bad(`${say}: "${list.find((c) => c.from === 'theirs').words}" is said to come from apps they do not have`);
      return five;
    };
    for (const p of ALL) {
      write('settings', { age: p.age });
      const list = cardsFor({ made: p.made, age: p.age }, 99);
      const goes = has(p.made).length > 0;
      // Somebody whose app the phone cannot read may still get what sits nearest to it, or nothing: both are right.
      const n = look(p, list, goes || list.some((c) => c.from === 'theirs'));
      if (goes) split = { theirs: split.theirs + n, all: split.all + 10 };
      if (JSON.stringify(cardsFor({ made: p.made, age: p.age }, 99)) !== JSON.stringify(list)) bad(`${at}, ${p.who}: two different lists for the same person`);
    }
    // Every ready-made app and every idea by itself, and every two of the ready-made ones: ten cards for each, at both ages. (With four
    // apps there is no room for a row on any phone.)
    const ready = IDEAS.filter((i) => i.model);
    for (const age of ['adult', 'teen']) {
      write('settings', { age });
      for (const i of IDEAS) look({ who: `${age} with "${i.words}"`, age, made: [{ name: 'Mine', wish: i.words }] }, cardsFor({ made: [{ name: 'Mine', wish: i.words }], age }, 20), true);
      for (const [n, i] of ready.entries()) for (const j of ready.slice(n + 1)) {
        const made = [i, j].map((x) => ({ name: 'Mine', wish: x.words, model: x.model }));
        look({ who: `${age} with "${i.words}" and "${j.words}"`, age, made }, cardsFor({ made, age }, 20), true);
      }
      // Three apps, the fullest library a row still fits under.
      for (let n = 0; n < 400; n++) {
        const made = [n, n * 7 + 3, n * 13 + 11].map((x) => ready[x % ready.length]).filter((x, k, l) => l.indexOf(x) === k).map((x) => ({ name: 'Mine', wish: x.words, model: x.model }));
        look({ who: `${age} with ${made.map((m) => m.model).join(', ')}`, age, made }, cardsFor({ made, age }, 20), true);
      }
    }
    // The review of 23 December 2026: an app's NAME that holds one of the words lifts nothing for somebody of 15.
    write('settings', { age: 'teen' });
    for (const name of ['Weight training', 'Fast fives', 'Diet Coke cans', 'Macros keyboard', 'Fasting']) {
      const got = cardsFor({ made: [{ name, wish: name }], age: 'teen' }, 30).filter((c) => HEAVY.test(c.words));
      if (got.length) bad(`${at}: somebody of 13 to 17 whose app is called "${name}" is offered ${got.map((c) => c.words).join(', ')}`);
    }
    write('settings', { age: 'adult' });
    // One health word opens its own subject and no other.
    if (store) {
      for (const [name, may] of [['Sleep log', ['sleep']], ['Period tracker', ['periods']], ['Quit vaping', ['quit']], ['Weight training log', []]]) {
        const got = cardsFor({ made: [{ name, wish: name }], age: 'adult' }, 30).filter((c) => HEALTH.some(([ours]) => ours.test(c.words)) && !may.includes(c.kind));
        if (got.length) bad(`${at}: "${name}" brings ${got.map((c) => c.words).join(', ')}`);
      }
      const fast = cardsFor({ made: [{ name: 'Fasting', wish: 'fasting timer' }], age: 'adult' }, 30);
      if (!fast.some((c) => ['water', 'weight', 'calories'].includes(c.kind))) bad(`${at}: somebody with a fasting app is offered nothing that goes with it (row 9.5 is for somebody new)`);
    }
    // One switched off for everyone is not offered.
    if (cardsFor({ made: [app('Gym: gym workout log')], age: 'adult' }, 20, (id) => id === 'budget').some((c) => c.model === 'budget')) bad(`${at}: a ready-made app that is switched off is offered`);
    // The buttons under the box, now that the ranker orders them for everybody: a full row for each sort of app. (None after "game" in the App
    // Store version, scripts/no-games.mjs.)
    const { suggest } = await server.ssrLoadModule('/src/lib/suggest.ts');
    for (const age of ['adult', 'teen']) {
      write('settings', { age });
      for (const k of ['tracker', 'planner', 'timer', 'game', 'journal', 'flashcards', 'list', 'coach']) {
        const got = suggest(k + ' ').map((c) => c.label);
        if (got.length !== (store && k === 'game' ? 0 : 4)) bad(`${at}, ${age}: "${k}" is followed by ${got.length} buttons: ${got.join(', ')}`);
        if (age === 'teen' && got.some((x) => HEAVY.test(x))) bad(`${at}: under 18, "${k}" is followed by ${got.join(', ')}`);
        if (store && got.some((x) => HEALTH.some(([ours]) => ours.test(x)))) bad(`${at}: "${k}" is followed by ${got.join(', ')} (row 9.5)`);
      }
    }
  } finally {
    await server.close();
  }
}
console.log(`${ALL.length} made-up people, twice: ${split.theirs} of ${split.all} cards come from what they have made (${Math.round((split.theirs / split.all) * 100)}%, wanted 40)`);
if (Math.abs(split.theirs / split.all - 0.4) > 0.03) bad(`${split.theirs} of ${split.all} is not two in five`);
if (problems.length) {
  const all = [...new Set(problems)];
  console.error(`\n${all.length} faults:\n` + all.slice(0, 40).map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log('Make another: every card has its picture, no idea twice, nothing they have, nothing held back');
process.exit(0);
