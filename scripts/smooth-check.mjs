// What keeps the movement smooth (29 December 2026; Julian: "i want my app's animations to be the smoothest"). An iPhone draws what only changes place,
// size or see-through on its graphics chip, up to 120 times a second and while the page is busy. Three things quietly put a movement back on the
// page's own thread, 60 at the most and standing still whenever an app thinks: a curve written out point by point (linear() or steps() in a loop), a loop that
// paints (a shadow, a background's place, a border, a width), and a move worked out by a script frame by frame. This finds all three. Sources: lib/flight.ts.
import { readFileSync, readdirSync } from 'node:fs';
import { spring } from 'motion';

const root = new URL('../', import.meta.url).pathname;
const read = (f) => readFileSync(root + f, 'utf8');
const bad = [];
const self = process.argv.includes('self');

/* ---------- the curves lie on Motion's own springs ---------- */
const bezier = (s) => /(\d+)ms cubic-bezier\(([^)]*)\)/.exec(s);
function curve([x1, y1, x2, y2], x) {
  let [a, b] = [0, 1];
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (3 * x1 * m * (1 - m) ** 2 + 3 * x2 * m * m * (1 - m) + m ** 3 < x) a = m;
    else b = m;
  }
  return 3 * y1 * a * (1 - a) ** 2 + 3 * y2 * a * a * (1 - a) + a ** 3;
}
/** How far the curve is from the spring at its worst, of the whole way. */
export function off(css, how) {
  const m = bezier(css);
  if (!m) return Infinity;
  const [ms, p] = [+m[1], m[2].split(',').map(Number)];
  const s = spring({ keyframes: [0, 1000], restDelta: 0.001, restSpeed: 0.001, ...how });
  let worst = 0;
  for (let t = 0; t <= 1200; t += 4) worst = Math.max(worst, Math.abs((t < ms ? curve(p, t / ms) : 1) - s.next(t).value / 1000));
  return worst;
}
const named = (css, name) => new RegExp(`--${name}:\\s*([^;]+);`).exec(css)?.[1] || '';
const SMOOTH = { visualDuration: 0.5, bounce: 0 };
const BOUNCY = { visualDuration: 0.5, bounce: 0.3 };
const APPLE = (b) => ({ stiffness: (2 * Math.PI / 0.5) ** 2, damping: (4 * Math.PI * (1 - b)) / 0.5, mass: 1 });
// (The kit's two are Motion's visualDuration; the snappy one is by SwiftUI's own numbers.)
const kit = read('kit/v1/kit.css');
const ours = read('src/styles.css');
const near = (what, css, how, most = 0.02) => {
  const o = off(css, how);
  if (!(o <= most)) bad.push(`${what} is ${css || 'not there'}: ${(o * 100).toFixed(1)} hundredths from the spring it stands for`);
};
for (const [f, css] of [['kit/v1/kit.css', kit], ['src/styles.css', ours]]) {
  near(`${f} --m-smooth`, named(css, 'm-smooth'), SMOOTH);
  near(`${f} --m-bouncy`, named(css, 'm-bouncy'), BOUNCY);
}
near('kit/v1/kit.css --m-snappy', named(kit, 'm-snappy'), APPLE(0.15));
near('SNAPPY_CSS', /SNAPPY_CSS = '([^']+)'/.exec(read('src/lib/spring.ts'))?.[1] || '', APPLE(0.15));

/* ---------- the flight of an app is Motion's spring too ---------- */
{
  const w = (2 * Math.PI) / (0.5 * 1.2); // lib/flight.ts, OMEGA
  if (!/OMEGA = \(2 \* Math\.PI\) \/ \(0\.5 \* 1\.2\)/.test(read('src/lib/flight.ts'))) bad.push('lib/flight.ts has another spring than this file checks');
  const s = spring({ keyframes: [0, 1000], restDelta: 0.001, restSpeed: 0.001, ...SMOOTH });
  for (let t = 0; t <= 1; t += 0.02) {
    const x = 1 - (1 + w * t) * Math.exp(-w * t);
    if (Math.abs(x - s.next(t * 1000).value / 1000) > 0.002) { bad.push(`lib/flight.ts is not Motion's spring any more: at ${t.toFixed(2)} s it is ${x.toFixed(3)}, Motion's is ${(s.next(t * 1000).value / 1000).toFixed(3)}`); break; }
  }
}

/* ---------- nothing written out, and no loop that paints ---------- */
const css = [
  ...readdirSync(root + 'src').filter((f) => f.endsWith('.css')).map((f) => 'src/' + f),
  'kit/v1/kit.css',
  ...readdirSync(root + 'kit/models').filter((f) => /\.html$/.test(f) && !/-v1|-draw/.test(f)).map((f) => 'kit/models/' + f),
];
const FREE = /^(transform|translate|rotate|scale|opacity|filter|backdrop-filter|offset(-.*)?|animation-timing-function|visibility|--[\w-]+)$/;
// Loops that must paint, each with its reason. A new one is mended, not added here.
const MAY = {};
export function look(file, text) {
  const out = [];
  const t = text.replace(/\/\*[\s\S]*?\*\//g, '');
  if (/:\s*[^;{}]*\blinear\(\s*0[^)]*,[^)]*,/.test(t)) out.push(`${file}: a curve is written out point by point (linear(...)): give it the plain curve that lies on it, as --m-smooth has`);
  const frames = {};
  for (const m of t.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)) frames[m[1]] = [...new Set([...m[2].matchAll(/([\w-]+)\s*:/g)].map((x) => x[1]))].filter((p) => !FREE.test(p));
  for (const m of t.matchAll(/animation:\s*([^;}]*\binfinite\b[^;}]*)/g))
    for (const name of Object.keys(frames)) if (new RegExp(`(^|[\\s,])${name}($|[\\s,])`).test(m[1]) && frames[name].length && !MAY[`${file} ${name}`]) out.push(`${file}: "${name}" goes round for ever and paints every frame (${frames[name].join(', ')}): move or fade something instead`);
  return out;
}
for (const f of css) bad.push(...look(f, read(f)));

/* ---------- 120 on an iPhone, and the move that must not go back to a script ---------- */
if (!/<key>CADisableMinimumFrameDurationOnPhone<\/key>\s*<true\/>/.test(read('ios/App/App/Info.plist'))) bad.push('Info.plist does not ask for more than 60 frames a second (CADisableMinimumFrameDurationOnPhone, Apple: "Optimizing iPhone and iPad apps to support ProMotion displays")');
if (/<motion\.|layoutId|\blayout[ =]/.test(read('src/screens/Lib2.tsx').replace(/\/\/.*|\/\*[\s\S]*?\*\//g, ''))) bad.push('src/screens/Lib2.tsx: an app opens and closes by a script again, frame by frame (lib/flight.ts is what carries it)');

if (self || !bad.length) {
  // It sees what it is there for.
  const planted = look('planted', '@keyframes a { to { box-shadow: 0 0 9px red; } } .x { animation: a 1s infinite; } .y { transition: transform 1s linear(0, .1, .4, 1); } @keyframes b { to { transform: none; } } .z { animation: b 1s infinite; }');
  if (planted.length !== 2) bad.push(`the check itself: ${planted.length} of 2 planted faults were seen`);
  if (off('680ms cubic-bezier(.2, .8, .2, 1)', SMOOTH) < 0.05) bad.push('the check itself: another curve passes for the spring');
}
if (bad.length) {
  bad.forEach((b) => console.log('  ' + b));
  console.log(`smooth-check: ${bad.length} thing(s) that would not run on the phone's graphics chip`);
  process.exit(1);
}
console.log(`smooth-check: ${css.length} files, 5 curves on their springs, no loop that paints without a reason`);
