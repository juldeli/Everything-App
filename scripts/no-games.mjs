// Does the App Store version speak of a game before somebody asks for one? Apple refused build 21 on 29 December 2026 (guideline 4.7: "HTML5
// games appears to be the primary purpose"), and Julian chose on 30 December: "Hide them, but make one if asked". No browser, a few seconds.
//
//   its first pictures, its top ten, its ideas and its starts hold no game, and nothing that can be typed one word at a time brings a button
//   that names one or plays like one ("against the clock", "with stars to win"). Once the typed words name one there is no button at all
//   what an empty box types by itself (src/lib/typed.ts), and what our server says and offers with a no (supabase/functions/make/rules.ts)
//   the first pictures are named here, in their order, so a change of order shows
//   a typed wish for a game is still a wish: nothing here refuses it
//   the description for the store page, when it is on this machine (DESCRIPTION=/a/file)
//
// What the screens show is walked in tests/nogames.py. This looks at the words before they reach one.
//
//   node scripts/no-games.mjs
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const GAMEY = /\b(?:games?|gaming|quiz(?:zes)?|puzzles?|sudoku|arcade|charades|high score)\b/i;
// What a button adds that makes a game of an app, without the word (30 December 2026: "math tutor", "against the clock").
const PLAY = /\b(?:against the clock|with levels|levels up|stars to win|dragon|zombies|two players|treasure hunt|board game|spelling bee|battle|patience|would you rather|dares?|made-up enemies|forfeits|chess|archery)\b/i;
const FIRST = ['shopping', 'savings', 'planner', 'flashcards', 'chores', 'countdown', 'books', 'knit'];
const problems = [];
const bad = (x) => problems.push(x);

async function look(store) {
  const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, define: store ? { 'import.meta.env.VITE_NATIVE': '"1"' } : {} });
  try {
    const at = (f) => server.ssrLoadModule(f);
    const { STORE } = await at('/src/config.ts');
    const { EXAMPLES, cardsFor } = await at('/src/lib/examples.ts');
    const { TOP_TEN } = await at('/src/lib/top-ten.ts');
    const { IDEAS, HELP } = await at('/src/lib/ideas.ts');
    const { STARTERS, suggest } = await at('/src/lib/suggest.ts');
    const { RISE_APPS } = await at('/src/lib/rise.ts');
    const { RULES } = await at('/src/pages/rules.ts');
    const { HINTS } = await at('/src/lib/typed.ts');
    const { ROWS, WORDS } = await at('/supabase/functions/make/rules.ts');
    const { write } = await at('/src/lib/store.ts');
    const found = [];
    const see = (where, words) => GAMEY.test(words) && found.push(`${where}: "${words}"`);
    for (const e of RISE_APPS) see('the first screen', e.words);
    for (const [where, list] of [['the first examples', EXAMPLES], ['the top ten', TOP_TEN], ['the ideas', IDEAS]])
      for (const e of list) (see(where, [e.words, ...Object.values(e.when || {}), ...Object.values(e.ends || {}).flat()].join(', ')), e.form === 'game' && found.push(`${where}: ${e.key} is a game`));
    for (const h of HELP) see('the question about help', h.line);
    for (const s of STARTERS) see('the starts', `${s.label} ${s.word}`);
    see('the content rules', JSON.stringify(RULES));
    for (const h of HINTS) see('what the empty box types', h), PLAY.test(h) && found.push(`what the empty box types: "${h}"`);
    // The server's words are the App Store version's alone, so they are read once.
    if (store) {
      for (const [k, w] of Object.entries(WORDS)) see(`our server's words ${k}`, w);
      for (const row of ROWS) for (const [k, o] of [['safe', row.safe], ['game', row.game]]) if (o && (GAMEY.test(`${o.tap} ${o.wish}`) || PLAY.test(`${o.tap} ${o.wish}`))) found.push(`our server offers with a no (${row.id}, ${k}): "${o.tap}"`);
      // A sentence that ends by offering something has a button under it, and one with no button never does. (R51 and the like: W4.)
      for (const row of ROWS) if (/something we can make instead/.test(WORDS[row.say]) && !row.safe) found.push(`${row.id} says "${WORDS[row.say]}" and offers nothing`);
      const bet = ROWS.find((x) => x.id === 'R1');
      if (/tracker/i.test(WORDS[bet.say])) found.push(`somebody who asks for a tracker of bets is told "${WORDS[bet.say]}"`);
    }
    // The typing help: from an empty box, every button and every first letter, three steps deep.
    for (const age of ['adult', 'teen']) {
      write('settings', { age });
      for (const c of cardsFor({ made: [], age }, 99)) see(`Ideas for you, ${age}`, c.words);
      const seen = new Set();
      const go = (text, deep) => {
        if (seen.has(text)) return;
        seen.add(text);
        for (const c of suggest(text)) {
          if (store || !GAMEY.test(text)) see(`the typing help after "${text}"`, c.label);
          if (PLAY.test(c.label)) found.push(`the typing help after "${text}": "${c.label}"`);
          if (deep) go(c.next, deep - 1);
        }
      };
      go('', 3);
      for (const a of 'abcdefghijklmnopqrstuvwxyz') for (const b of ' abcdefghijklmnopqrstuvwxyz') go((a + b).trim(), 2);
      const src = readFileSync(root + 'src/lib/suggest.ts', 'utf8');
      for (const m of src.matchAll(/words: \[([^\]]*)\]/g)) for (const w of m[1].match(/[a-z0-9-]+/g) || []) for (const end of ['', ' ', ' with a ', ' that ', ' like ', ' timer ', ' timer like ', ' tutor ', ' game ']) go(w + end, 1);
    }
    return { STORE, found, first: RISE_APPS.map((e) => e.key), asked: suggest('game ').length, start: suggest('gam').map((c) => c.label) };
  } finally {
    await server.close();
  }
}

const app = await look(true);
if (!app.STORE) bad('this did not look at the App Store version');
app.found.forEach(bad);
if (app.first.join() !== FIRST.join()) bad(`the first screen shows ${app.first.join(', ')}; this file says ${FIRST.join(', ')}. If the new order is right, change it here`);
if (app.asked) bad(`somebody who types "game" gets ${app.asked} buttons to carry it on: one is made for whoever asks, and none is helped along`);
const web = await look(false);
if (!web.found.some((x) => /van/.test(x)) || !web.found.some((x) => /typing help/.test(x))) bad('it does not find the games of the web link, so it would not find one here');
const D = process.env.DESCRIPTION;
if (D && existsSync(D) && GAMEY.test(readFileSync(D, 'utf8'))) bad('the description speaks of a game');
if (problems.length) {
  const all = [...new Set(problems)];
  console.error(`${all.length} faults:\n` + all.slice(0, 40).map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log(`no games: none in the App Store version's pictures, ideas, starts, rules, typing help, empty box or refusals (${web.found.length} places found on the web link, so it can see them)`);
process.exit(0);
