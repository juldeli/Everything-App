// The iPhone app without four of its ready-made apps: periods, pregnancy, sleep and quitting (22 December 2026). For the day Apple asks
// for it, and off until then: VITE_NO_HEALTH=1 beside VITE_NATIVE=1 makes that build, and nothing else does.
//
// Not a switch in the app, which would leave the four in it, asleep. As the app is built, whatever is about one of them is taken out of
// our own lists: its page, its card, its search words, its place in every group, list and suggestion, and its pictures. What is left is
// 28 ready-made apps for an adult, 25 at 13 to 17 and 24 under 13. Somebody who has one of the four already keeps it, and it opens as
// it did: src/lib/tour.ts (tips), brings.ts and ours-list.ts still know them, and none of the three is seen without the app.
//
// What it cannot do: stop somebody asking the AI for one. That is our server's to refuse (docs/notes/app-store.md says how).
// scripts/ios-check.mjs makes this build too and reads it; tests/shell.py opens it.
import { readdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const FOUR = ['periods', 'pregnancy', 'sleep', 'quit'];
const GONE = new Set([...FOUR, ...FOUR.map((x) => 'kit-' + x), 'sleepy']); // sleepy: the sleep tracker with animals in it
/** The files our lists are in. */
const LISTS = /\/src\/(?:lib\/(?:models|match|first-words|examples|example-tops|top-ten|ideas|rank|suggest|look|make)|screens\/(?:Ready|Make)|pieces\/Back)\.tsx?$/;
/** Words of ours that name one of them in passing: [the file, what it says, what it says in this build]. Each has to be found. */
const WORDS = [
  ['match', 'Mind and sleep', 'Mind'],
  ['ideas', 'Food, fitness, sleep and how you feel', 'Food, fitness and how you feel'],
];
// How a suggestion finishes "a tracker ..." (src/lib/suggest.ts), and an example that is one of them (src/screens/Make.tsx).
const ENDS = /^for my (?:periods?|sleep|pregnancy)$|^(?:period|sleep|pregnancy|quit) tracker\b/;
const LINE = /your period's due|your sleep each night/; // the short line of an old one (src/lib/make.ts)

const textOf = (n) => (n?.type === 'Literal' && typeof n.value === 'string' ? n.value : null);
const nameOf = (p) => (p.type === 'Property' && !p.computed ? (p.key.type === 'Identifier' ? p.key.name : textOf(p.key)) : null);
function goes(n) {
  if (!n) return false;
  const t = textOf(n);
  if (t !== null) return GONE.has(t) || ENDS.test(t);
  if (n.type === 'Property') return GONE.has(nameOf(n)) || LINE.test(textOf(n.value) || '');
  if (n.type !== 'ObjectExpression') return false;
  return n.properties.some((p) => {
    const k = nameOf(p);
    if (k === 'key' || k === 'kind' || k === 'model') return GONE.has(textOf(p.value));
    return k === 'words' && p.value.type === 'ArrayExpression' && p.value.elements.some((e) => ['period', 'sleep', 'pregnancy'].includes(textOf(e)));
  });
}
/** The same code without what is about the four. `cut` counts what went. */
export function without(code, ast, cut = { n: 0 }) {
  const out = [];
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    const list = n.type === 'ArrayExpression' ? n.elements : n.type === 'ObjectExpression' ? n.properties : null;
    if (list) {
      list.forEach((x, i) => {
        if (goes(x)) out.push([x.start, list[i + 1] ? list[i + 1].start : n.end - 1]);
        else walk(x);
      });
      return;
    }
    for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k]);
  };
  walk(ast);
  cut.n += out.length;
  return out.sort((a, b) => b[0] - a[0]).reduce((t, [from, to]) => t.slice(0, from) + t.slice(to), code);
}

export const withoutHealth = () => {
  let out = '';
  return {
    name: 'without-health',
    enforce: 'post', // it reads plain JavaScript, so after the types have gone
    configResolved: (c) => void (out = resolve(c.root, c.build.outDir)),
    transform(code, id) {
      const file = id.split('?')[0];
      if (!LISTS.test(file)) return;
      let text = without(code, this.parse(code));
      for (const [f, from, to] of WORDS) {
        if (!file.endsWith(`/${f}.ts`)) continue;
        if (!text.includes(from)) this.error(`scripts/without-health.mjs: "${from}" is no longer in ${f}.ts`);
        text = text.replaceAll(from, to);
      }
      return { code: text, map: null };
    },
    writeBundle() {
      for (const dir of ['gallery', 'posters'].map((d) => join(out, d))) for (const f of readdirSync(dir)) if (GONE.has(f.replace(/^(?:ex|s)-|\.\w+$/g, ''))) rmSync(join(dir, f), { force: true });
    },
  };
};
