// The number that says how far along an app is while it is made (src/lib/percent.ts, 23 December 2026): true, never back, never stuck. No
// network, one second. It is given the pages the AI really wrote (tests/kit/builds), a few letters at a time, and made-up lengths.
import { readFileSync, readdirSync } from 'node:fs';
import { Percent, codeShare, scriptAt } from '../src/lib/percent.ts';

const problems = [];
let checks = 0;
const ok = (what, good, got = '') => { checks += 1; if (!good) problems.push(`${what}: ${got}`); };
const at = 'tests/kit/builds/';
const pages = readdirSync(at).filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(at + f, 'utf8')]);
for (const n of [31000, 52000, 62764, 72000, 95000]) pages.push([`${n} letters, made up`, '<html><body>' + 'x'.repeat(Math.round(n * 0.43) - 12) + '<script>' + 'y'.repeat(n - Math.round(n * 0.43) - 8)]);
for (const [name, page] of pages) {
  const p = new Percent();
  let was = p.at({ design: 1 });
  ok(`${name}: the code begins at 27`, was === 27, was);
  let still = 0;
  let most = 0;
  for (let i = 400; i < page.length + 400; i += 400) {
    const now = p.at({ code: page.slice(0, i) });
    ok(`${name}: never back`, now >= was, `${was} to ${now}`);
    still = now === was ? still + 400 : 0;
    most = Math.max(most, still);
    was = now;
    const real = 27 + 68 * Math.min(1, i / page.length);
    ok(`${name}: never far from the truth`, Math.abs(now - real) <= 22, `${now} shown at ${Math.round(real)}`);
  }
  // 350 letters a second come in, so 7,000 letters are 20 seconds.
  if (page.length < 80000) ok(`${name}: it never stands still for 20 seconds while letters come`, most <= 7000, `${most} letters`);
  ok(`${name}: writing alone ends between 70 and 94`, was >= 70 && was <= 94, was);
  ok(`${name}: then the checks, then open`, p.at({ done: true }) === 97 && p.at({ done: true, checked: true }) === 100, '');
}
// Cut off and written again: from where it was, not back to 27.
{
  const page = pages[0][1];
  const p = new Percent();
  for (let i = 0; i < page.length * 0.7; i += 500) p.at({ code: page.slice(0, i) });
  const was = p.at({ code: page.slice(0, Math.round(page.length * 0.7)) });
  const again = [0, 0.3, 0.6, 1].map((x) => p.at({ code: page.slice(0, Math.round(page.length * x)) }));
  ok('written again: it goes on from where it stood', again[0] === was && again.every((x, i) => !i || x >= again[i - 1]) && again[3] > was && again[3] < 95, [was, ...again]);
}
ok('a script of data is not the app\'s own', scriptAt('<body><script type="application/json">{}</script>') === -1 && scriptAt('<body>ab<script>') === 8, scriptAt('<body>ab<script>'));
ok('nothing written yet', codeShare(0) === 27, codeShare(0));
console.log(problems.length ? problems.slice(0, 12).map((x) => ' - ' + x).join('\n') + `\npercent: ${problems.length} problems` : `percent: ${checks} checks, 0 problems`);
process.exit(problems.length ? 1 : 0);
