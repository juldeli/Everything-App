// A part of a ready-made app whose class has no style anywhere: Savings' picture signs stood in one tiny column because `.sv-things` had none
// (26 December 2026). A name that is only a hook, with nothing in it to lay out, goes in HOOKS.
import { readFileSync, readdirSync } from 'node:fs';
const HOOKS = new Set('bk-ltab mb-sunarc bg-band ch-goalw cd-hint hb-note hb-pct ml-band pd-band pl-note qt-after-more qt-whealth qt-wmoney rn-link sk-pdan td-day td-steps wo-floor wo-room'.split(' '));
const dir = new URL('../kit/models/', import.meta.url);
let bad = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.html'))) {
  const s = readFileSync(new URL(f, dir), 'utf8');
  const all = (re) => [...s.matchAll(re)].map((m) => m[1]);
  const css = all(/<style[^>]*>([\s\S]*?)<\/style>/g).join('\n');
  const js = all(/<script[^>]*>([\s\S]*?)<\/script>/g).join('\n');
  for (const c of new Set(all(/class="([a-z]+-[a-z0-9-]*[a-z0-9])(?=[ "])/g))) {
    if (c.startsWith('ui-') || HOOKS.has(c)) continue;
    const named = new RegExp(`\\.${c}(?![\\w-])`);
    if (!named.test(css) && !named.test(js)) { bad++; console.log(`${f}: "${c}" has no style`); }
  }
}
console.log(bad ? `${bad} parts with no style` : 'every part of the ready-made apps has a style');
process.exit(bad ? 1 : 0);
