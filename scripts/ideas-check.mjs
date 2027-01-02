#!/usr/bin/env node
// The buttons under the box, in the App Store version (31 December 2026, Julian: "the whole point is we are making it easy for our users to get
// exaatly what they want"). Fifty things people really write (none is a button of ours), each written the way it is said: every one gets at
// least three parts an app about that very thing could have, none gets a kind of app after a sentence, no part promises what an app here can't
// do, and what a tap writes still reads as their own sentence. "My nan takes four tablets a day" was offered "planner".
//   node scripts/ideas-check.mjs [--show]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const SAID = `My nan takes four tablets a day and forgets one
I want to know who owes me what after the pub
something to help me stop biting my nails
a place to write down what my baby eats
remember which plants I watered
an app for my dog
track my car's fuel and services
help me revise for biology
my flatmates never clean the kitchen
split the bills with my housemates
countdown to my wedding
what to cook with what's in the fridge
log my migraines
an app where I can rate coffee shops
workout log for the gym
wedding guest list
learn the capitals of the world
a chore chart for my kids
track my freelance hours
how many beers did I drink
timer for my HIIT class
gift ideas for people I love
my vinyl collection
train for a half marathon
bird spotting
a tip calculator
kids reading log
save money for a holiday in Portugal
write a novel
keep track of my football team's scores
my mum's doctor appointments
an app to plan my garden
quit vaping
knitting rows
when did I last call my friends
planner for school
I keep forgetting when I changed the bed sheets
which friend has my drill
I'm redecorating the bathroom on a budget
job applications I've sent
an allotment diary
my daughter's swimming lessons
I sell candles at a market stall
practise guitar every day
a packing list for camping
what we need from the supermarket
remember people's names from work
stop scrolling at night
a morning routine for my son
films my girlfriend wants to see
skincare for my daughter
my periods are all over the place`.split('\n');
const HALF = [
  ['Tracker of who takes out the', 'bins'], ['tracker of who takes out the ', 'bins'], ['a list of who', 'owes me money'], ['remember when I', 'last fed the dog'], ['how much I', 'spend'], ['something for my', 'kids'],
  ['remind me to feed the', 'dog'], ['an app that', 'plans my week'], ['a log of my', 'money'], ['help me', 'learn Spanish'], ['a diary of the', 'plants'], ['tracker for my', 'for my books'], ['who painted the', ''], ['my sister and', ''], ['I want to know what', 'I spend'],
];
const CANNOT = /remind|notif|\balarm|shared? with|sync|widget|bank\b|scanner|\bAI\b|GPS|\bmap\b|call for|text them|email/i;
const KINDS = /^(tracker|planner|timer|study timer|list|journal|coach|flashcards|tutor|collection|game)$/i;

const problems = [];
const server = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, define: { 'import.meta.env.VITE_NATIVE': '"1"' } });
try {
  const { suggest } = await server.ssrLoadModule('/src/lib/suggest.ts');
  const { EVERY_PART, partsOurs, featureFor } = await server.ssrLoadModule('/src/lib/wants.ts');
  const { write } = await server.ssrLoadModule('/src/lib/store.ts');
  write('settings', { age: 'adult' });
  for (const said of SAID)
    for (const text of [said, said + ' ', said + '.']) {
      const got = suggest(text);
      if (process.argv.includes('--show') && text === said) console.log(said.padEnd(50), '|', got.map((c) => c.label).join(' · '));
      if (got.filter((c) => c.part).length < 3) problems.push(`"${text}" gets ${got.map((c) => c.label).join(', ') || 'nothing'}`);
      for (const c of got) {
        if (KINDS.test(c.label)) problems.push(`"${text}" is offered "${c.label}"`);
        if (!c.next.startsWith(said)) problems.push(`"${c.label}" changes what they wrote: "${c.next}"`);
        // Tapped one after another it stays one sentence, says nothing twice and there is always more to tap.
        let t = c.next;
        for (let i = 0; i < 2; i++) {
          const n = suggest(t);
          if (n.length < 2) problems.push(`after "${t}" there are ${n.length} left`);
          if (n.some((x) => t.includes(x.label))) problems.push(`after "${t}" one is offered again`);
          if (n[0]) t = n[0].next;
        }
        if ((t.match(/, plus /g) || []).length !== 1) problems.push(`it no longer reads as one sentence: "${t}"`);
      }
    }
  // A plain wish for one of ours is offered what ours has, and still opens ours once two are tapped; a part that ours has not makes it their own app.
  const { plainly, OURS_KINDS } = await server.ssrLoadModule('/src/lib/ours.ts');
  const { MODEL_CARD } = await server.ssrLoadModule('/src/lib/models.ts');
  const { askedParts } = await server.ssrLoadModule('/src/lib/first.ts');
  const ownParts = [];
  for (const id of OURS_KINDS) {
    const { ask } = MODEL_CARD[id];
    const html = readFileSync(new URL(`../kit/models/${id}.html`, import.meta.url), 'utf8');
    const features = JSON.parse(/id="ui-features">([\s\S]*?)<\/script>/.exec(html)[1]);
    const has = partsOurs(id);
    if (has.length < 5) problems.push(`${id} has only ${has.length} parts to offer`);
    for (const part of has) {
      ownParts.push(part);
      const f = featureFor(id, part);
      if (f && !features.some((x) => x.id === f)) problems.push(`${id}: "${part}" stands for "${f}", which its page does not have`);
      const wish = `${ask}, plus ${part}`;
      if (plainly(wish) !== id) problems.push(`"${wish}" no longer opens ours`);
      if (f && !askedParts(wish, features, id).includes(features.find((x) => x.id === f)?.label)) problems.push(`"${wish}" does not switch on ${f}`);
    }
    const first = suggest(ask);
    if (process.argv.includes('--show')) console.log(ask.padEnd(50), '|', first.map((c) => c.label).join(' · '));
    if (first.length < 4 || first.some((c) => !has.includes(c.label))) problems.push(`"${ask}" is offered ${first.map((c) => c.label).join(', ')}`);
    const two = suggest(first[0]?.next || '')[0]?.next || '';
    if (plainly(two) !== id) problems.push(`"${two}" no longer opens ours`);
    if (plainly(`${ask}, plus a dragon that breathes fire`) || plainly(`${ask}, plus ${has[0]}, a dragon`)) problems.push(`${id}: ours opens without the dragon they asked for`);
  }
  for (const p of [...EVERY_PART, ...ownParts]) {
    if (p.length > 34) problems.push(`"${p}" does not fit its button`);
    if (/\btap(s|ped)?\b/.test(p)) problems.push(`"${p}" says how a button works, not what the app does`);
    if (CANNOT.test(p)) problems.push(`"${p}" is not something an app here can do`);
    if (/[A-Z]/.test(p.replace(/\bI\b/g, '').replace(/\bCV\b/g, '')) || /[.!]/.test(p)) problems.push(`"${p}" does not read on from "plus"`);
  }
  // A sentence that stops half way (Julian's recording, 1 January 2027: "Tracker of who takes out the", a tap, "the, plus one tap to add") gets its end, or nothing.
  for (const [text, want] of HALF) {
    const got = suggest(text);
    if (process.argv.includes('--show')) console.log(text.padEnd(50), '|', got.map((c) => c.next.slice(text.length).trim()).join(' · '));
    if (want ? !got.some((c) => c.label === want) : got.length) problems.push(`"${text}" gets ${got.map((c) => c.label).join(', ') || 'nothing'}`);
    for (const c of got) {
      if (c.part || /, plus/.test(c.next) || !c.next.toLowerCase().startsWith(text.trim().toLowerCase())) problems.push(`"${text}" becomes "${c.next}"`);
      if (!/^(for|with|to) /.test(c.label) && suggest(c.next).filter((x) => x.part).length < 2) problems.push(`"${c.next}" is finished and gets nothing more`);
    }
  }
  for (const [text, n] of [['My nan takes', 0], ['zxq blorp fnord', 0], ['', 4], ['tracker ', 4], ['tim', 1]]) if ((n === 0) !== (suggest(text).length === 0)) problems.push(`"${text}" gets ${suggest(text).length} buttons`);
} finally {
  await server.close();
}
if (problems.length) {
  console.error([...new Set(problems)].slice(0, 40).join('\n'));
  process.exit(1);
}
console.log(`ideas under the box: ${SAID.length} things people write, each with parts of its own`);
process.exit(0);
