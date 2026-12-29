// One ladder of text sizes for our ready-made apps (29 December 2026, item 72 of the next round: "too many nearly equal sizes" is the
// commonest sign that nobody chose them; golf's first screen had fifteen). The ladder is Apple's own, the one the kit's classes and
// the AI's rules use, without the steps that sit one point from another.
//   node scripts/type-scale.mjs         tells which sizes are off it (in npm run check)
//   node scripts/type-scale.mjs --fix   puts each on its nearest step, and its line height with it
// Big numbers (36 and over) are free: they are fitted to their place. Drawn text (SVG) is not text on the page.
// A size that must be off the ladder says why on its own line: /* size: why */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const TO = { 9.5: 11, 10: 11, 10.5: 11, 11.5: 11, 12: 13, 12.5: 13, 14: 15, 14.5: 15, 15.5: 15, 16: 17, 18: 17, 19: 20, 21: 20, 23: 22, 24: 22, 25: 28, 26: 28, 27: 28, 29: 28, 30: 28, 32: 34 };
const dir = new URL('../kit/models/', import.meta.url), fix = process.argv.includes('--fix'), only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
let off = 0;
const told = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.html') && !x.includes('-v1')).filter((x) => !only.length || only.includes(x.slice(0, -5)))) {
  const was = readFileSync(new URL(f, dir), 'utf8');
  let here = 0;
  const now = was.split('\n').map((line) => {
    if (/\/\* size: /.test(line)) return line;
    return line.replace(/(font(?:-size)?: ?(?:(?:normal|italic|bold|[1-9]00) )*)(\d+(?:\.\d+)?)px(?:\/(\d+(?:\.\d+)?)(px)?)?/g, (all, a, size, lh, px, at) => {
      const to = TO[size];
      if (!to) return all;
      // the rule it stands in: drawn text says fill or text-anchor
      const open = line.lastIndexOf('{', at), end = line.indexOf('}', at);
      const rule = line.slice(open < 0 ? 0 : line.lastIndexOf('}', open) + 1, end < 0 ? undefined : end);
      if (/[ ;{]fill:|text-anchor|\btext\b[ .{,]|tspan/.test(rule) || /<text[^>]*$/.test(line.slice(0, at))) return all;
      here++;
      return `${a}${to}px${lh ? '/' + (px ? Math.round(+lh + (to - size)) : lh) + (px || '') : ''}`;
    });
  }).join('\n');
  if (here) { off += here; told.push(`${f}: ${here} text sizes off the ladder (11, 13, 15, 17, 20, 22, 28, 34)`); if (fix) writeFileSync(new URL(f, dir), now); }
}
console.log(`type scale: ${off} ${fix ? 'put on the ladder' : 'fault(s)'}`);
if (!fix) { told.slice(0, 40).forEach((t) => console.log('  ' + t)); process.exit(off ? 1 : 0); }
