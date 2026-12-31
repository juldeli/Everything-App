// Writes src/page-move.css: one screen taking the place of the next, as steps a phone's graphics chip runs by itself (31 December 2026).
// The spring is Apple's (critically damped, "a spring with bounce 0", WWDC 2023, 10158; lib/glide.ts has the same one), 0.45 seconds long: it begins at no
// speed at all, where the curve before it (.32, .72, 0, 1) had gone a tenth of the way in its first picture. Before it the pages stand still for HOLD ms: an iPhone
// starts the clock of a move 60 to 100 ms before it has drawn the next screen (his recording, 31 December 2026), and what is lost of it is now lost of the wait.
//   node scripts/page-move.mjs          writes it        node scripts/page-move.mjs check    says whether it is as written (npm run check)
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const num = (name) => +new RegExp(`export const ${name} = ([\\d.]+)`).exec(readFileSync(root + 'src/lib/pagemove.ts', 'utf8'))[1];
const [HOLD, LONG, SPRING] = [num('HOLD'), num('LONG'), num('SPRING')];
const w = (2 * Math.PI) / SPRING;
const gone = (ms) => (ms <= 0 ? 0 : 1 - (1 + (w * ms) / 1000) * Math.exp((-w * ms) / 1000));
const all = HOLD + LONG;
const steps = (at) => {
  const out = [`0%, ${((HOLD / all) * 100).toFixed(2)}% { transform: ${at(0)}; }`];
  for (let t = 1000 / 60; t < LONG - 5; t += t < 400 ? 1000 / 60 : 1000 / 30) out.push(`${(((HOLD + t) / all) * 100).toFixed(2)}% { transform: ${at(gone(t))}; }`);
  return [...out, `100% { transform: ${at(1)}; }`].join(' ');
};
const x = (from, to) => (p) => `translateX(${(from + (to - from) * p).toFixed(3)}%)`;
const css = `/* Written by scripts/page-move.mjs, which says why. Not by hand. */
html:is([data-vt='push'], [data-vt='pop'])::view-transition-old(root), html:is([data-vt='push'], [data-vt='pop'])::view-transition-new(root) { animation-duration: ${all}ms; animation-timing-function: linear; animation-fill-mode: both; }
@keyframes vt-in-right { ${steps(x(100, 0))} }
@keyframes vt-out-left { ${steps(x(0, -28))} }
@keyframes vt-in-left { ${steps(x(-28, 0))} }
@keyframes vt-out-right { ${steps(x(0, 100))} }
`;
const file = root + 'src/page-move.css';
if (process.argv[2] === 'check') {
  if (readFileSync(file, 'utf8') !== css) (console.log('page-move: src/page-move.css is not what scripts/page-move.mjs writes: run it'), process.exit(1));
  console.log('page-move: as written');
} else writeFileSync(file, css);
