// Every move in one table: what moves, where, how long, and how often a person sees it (Next round 71, 29 December 2026; Linear's rule, by a former maker of its
// animations: what is seen many times a day takes less than 0.3 seconds, a sheet up to half a second, and nothing plays again each time a page opens).
//   node scripts/moves-list.mjs            writes docs/notes/moves.md
//   node scripts/moves-list.mjs check      fails when a move seen many times a day is too long and is not on ALLOWED (part of npm run check)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const postcss = createRequire(import.meta.url)('postcss');
const root = new URL('../', import.meta.url).pathname;
const read = (f) => readFileSync(root + f, 'utf8');

/* ---------- how often ---------- */
// The first line that fits a name in the rule decides; then what its file is for. "many" is many times a day.
const BY_NAME = [
  [/tour|coach|\btp-|spot/, 'rare', 'a tip'],
  [/^\.?(jn|q|aq|un|mk|lg|ev|bo)-/, 'rare', 'making an app'],
  [/^\.?(pw|pv|py)-/, 'rare', 'the pay screens'],
  [/confetti|party|burst|cheer|done-big|trophy|won\b|finish/, 'rare', 'a goal reached'],
  [/k-sheet|ui-sheet|ui-backdrop|cu-sheet/, 'many', 'a sheet'],
  [/ui-screen|ui-pane/, 'many', 'a screen'],
  [/h-hold/, 'daily', 'the menu under a held card'],
  [/is-pressing/, 'daily', 'a card being held'],
];
const BY_FILE = [
  [/feel|first|land|uncover|askpics|bored|ready|signature|designs|pay2/, 'rare', 'first time, making and paying'],
  [/customise|change|sheets|menus|you/, 'daily', 'menus and You'],
  [/lib2|moves/, 'many', 'the library, opening and closing an app'],
  [/kit\/v1/, 'many', 'every mini app'],
  [/kit\/models/, 'many', 'its app'],
  [/.*/, 'daily', 'our screens'],
];
/* ---------- too long on purpose, each with its reason ---------- */
const BREATH = 'it is a breath, in and out';
const CLOCK = 'one second of a clock that runs, so it never stands still';
const CALM = 'the words of a wind-down or a meditation, slow on purpose';
const SHAKE = 'a wrong answer: the usual shake (animate.css), seen when something is not right';
export const ALLOWED = [
  ['kit/v1/kit.css', '[data-hold].is-held::before', 'held on purpose, so that nothing is deleted by a slip; let go of, it drains in 0.26 seconds'],
  ['kit/v1/kit.css', '.ui-unveil', 'a picture that took seconds to find is uncovered; it can be seen and tapped from the start'],
  ['kit.css', '.ui-tile.miss', SHAKE], ['kit.css', '.ui-shake', SHAKE], ['workouts.html', '.wo-num.shake', SHAKE],
  ['meditate.html', '.md-orb', BREATH], ['quit.html', '.qt-breath i', BREATH], ['sleep.html', '.sl-breath .orb', BREATH],
  ['meditate.html', '.md-orbbox .ring .bar', CLOCK], ['focus.html', '.fo-dial > svg.ring .b', CLOCK], ['revision.html', '.rv-dial .bar', CLOCK], ['running.html', '.rn-dial .marker', CLOCK],
  ['meditate.html', '.md-cap', CALM], ['sleep.html', '.sl-pline', CALM],
];

const VARS = {};
const ms = (s) => (/^-?[\d.]+m?s$/.test(s) ? parseFloat(s) * (s.endsWith('ms') ? 1 : 1000) : NaN);
const full = (v, vars) => { for (let i = 0; i < 5 && v.includes('var('); i++) v = v.replace(/var\((--[\w-]+)(?:,\s*([^()]*))?\)/g, (_, n, d) => vars[n] ?? VARS[n] ?? d ?? ''); return v; };
const cut = (v) => { const out = ['']; let deep = 0; for (const c of v) { deep += c === '(' ? 1 : c === ')' ? -1 : 0; if (c === ',' && !deep) out.push(''); else out[out.length - 1] += c; } return out.map((x) => x.trim()); };
const words = (v) => { const out = ['']; let deep = 0; for (const c of v) { deep += c === '(' ? 1 : c === ')' ? -1 : 0; if (/\s/.test(c) && !deep) out.push(''); else out[out.length - 1] += c; } return out.filter(Boolean); };

export function rows() {
  const out = [];
  const files = [...readdirSync(root + 'src').filter((f) => f.endsWith('.css')).sort().map((f) => 'src/' + f), 'kit/v1/kit.css', ...readdirSync(root + 'kit/models').filter((f) => f.endsWith('.html')).sort().map((f) => 'kit/models/' + f)];
  const css = (f) => (f.endsWith('.css') ? read(f) : [...read(f).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n'));
  for (const f of ['src/styles.css', 'kit/v1/kit.css']) postcss.parse(css(f)).walkDecls(/^--/, (d) => void (VARS[d.prop] ??= d.value));
  for (const f of files) {
    const tree = postcss.parse(css(f));
    const vars = {};
    tree.walkDecls(/^--/, (d) => void (vars[d.prop] ??= d.value));
    tree.walkDecls(/^(transition|animation)$/, (d) => {
      const calm = (() => { for (let p = d.parent; p; p = p.parent) if (p.type === 'atrule' && /reduced-motion/.test(p.params)) return true; return false; })();
      if (calm || d.value === 'none' || /ui-still/.test(d.parent.selector || '')) return;
      const said = [];
      for (const one of cut(full(d.value, vars))) {
        const w = words(one);
        const times = w.map(ms).filter((x) => !isNaN(x));
        if (!times.length) continue;
        const name = w.find((x) => /^[a-z-]+$/i.test(x) && !/^(ease|linear|ease-in|ease-out|ease-in-out|both|forwards|backwards|infinite|alternate|normal|reverse|paused|running|step-end|step-start)$/.test(x)) || 'all';
        const curve = w.find((x) => /^cubic-bezier|^(linear|ease|ease-in|ease-out|ease-in-out)$/.test(x)) || 'ease';
        said.push({ name, there: there(times[0], curve), ms: Math.round(times[0]), wait: Math.round(times[1] || 0), loop: w.includes('infinite') });
      }
      if (!said.length) return;
      const sel = d.parent.selector.replace(/\s+/g, ' ');
      const last = sel.split(',')[0].trim();
      const [, often, where] = BY_NAME.find(([re]) => re.test(last) || re.test(last.split(' ').pop())) || BY_FILE.find(([re]) => re.test(f));
      out.push({ what: sel, file: f, kind: d.prop, moves: said, ms: Math.max(...said.filter((s) => !s.loop).map((s) => s.ms), 0), loop: said.some((s) => s.loop), there: Math.max(...said.filter((s) => !s.loop).map((s) => s.there), 0), often, where: where === 'its app' ? f.split('/').pop().replace('.html', '') : where });
    });
  }
  return out;
}
/* ---------- the moves a script starts ---------- */
const BY_SCRIPT = [
  [/ToolHost|Lib2|flight|glide|router/, 'many', 'opening and closing an app'],
  [/kit\/v1/, 'many', 'every mini app'],
  [/pull/, 'many', 'a sheet'],
  [/Home/, 'rare', 'an app removed'],
  [/You2|Swap/, 'daily', 'menus and You'],
  [/.*/, 'rare', 'first time, making and paying'],
];
const walkDir = (d) => readdirSync(root + d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkDir(d + '/' + e.name) : /\.(tsx?|js)$/.test(e.name) ? [d + '/' + e.name] : []));
export function scripted() {
  const out = [];
  for (const f of [...walkDir('src'), 'kit/v1/kit.js']) {
    const text = read(f);
    const value = (e) => { const t = e.trim(); if (/^[\d.]+$/.test(t)) return +t; const m = /\?\?\s*(\w+)$/.exec(t) || /^(\w+)$/.exec(t); const c = m && new RegExp(`(?:const|var|let) ${m[1]}\\s*(?::[^=]+)?=\\s*([\\d.]+)`).exec(text); return c ? +c[1] : NaN; };
    for (const m of text.matchAll(/([\w.\])!?]+)\.animate\(/g)) {
      let deep = 0, i = m.index + m[0].length - 1;
      const from = i;
      for (; i < text.length; i++) { deep += '({['.includes(text[i]) ? 1 : ')}]'.includes(text[i]) ? -1 : 0; if (!deep) break; }
      const said = text.slice(from, i + 1);
      const d = /duration:\s*([^,}]+)/.exec(said)?.[1] || /,\s*(\d+)\s*\)$/.exec(said)?.[1] || '';
      const [, often, where] = BY_SCRIPT.find(([re]) => re.test(f));
      out.push({ what: `${m[1]}, line ${text.slice(0, m.index).split('\n').length}`, file: f, ms: value(d), often, where });
    }
  }
  return out;
}

/* ---------- when it is as good as there: 95 hundredths of the way ---------- */
const NAMED = { linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
export function there(ms, curve) {
  const p = NAMED[curve] || /cubic-bezier\(([^)]*)\)/.exec(curve)?.[1].split(',').map(Number) || NAMED.ease;
  for (let u = 0; u <= 1; u += 0.001) if (3 * p[1] * u * (1 - u) ** 2 + 3 * p[3] * u * u * (1 - u) + u ** 3 >= 0.95) return Math.round(ms * (3 * p[0] * u * (1 - u) ** 2 + 3 * p[2] * u * u * (1 - u) + u ** 3));
  return ms;
}

const QUICK = 305, // 0.3 seconds, and SwiftUI's snappy, which is there after 303
  SHEET = 500;
const isScreen = (r) => /^the library, opening/.test(r.where) || r.where === 'a sheet' || r.where === 'a screen' || r.where === 'opening and closing an app';
export const long = (r) => r.often === 'many' && !r.loop && r.there > (isScreen(r) ? SHEET : QUICK);

if (process.argv[1]?.endsWith('moves-list.mjs')) {
  const all = rows();
  const flagged = all.filter(long);
  const why = (r) => ALLOWED.find(([f, sel]) => r.file.endsWith(f) && r.what.split(',').some((x) => x.trim() === sel))?.[2];
  const open = flagged.filter((r) => !why(r));
  if (process.argv[2] === 'check') {
    for (const r of open) console.log(`${r.file}: ${r.what.slice(0, 90)} takes ${r.there} ms and is seen many times a day: shorten it, or say why in scripts/moves-list.mjs`);
    for (const [f, sel] of ALLOWED) if (!flagged.some((r) => r.file.endsWith(f) && r.what.split(',').some((x) => x.trim() === sel))) open.push(console.log(`ALLOWED names ${f} ${sel}, which is not there or is quick by now`));
    console.log(`moves: ${all.length} in the styles, ${open.length} fault(s)`);
    process.exit(open.length ? 1 : 0);
  }
  const line = (r) => `| \`${r.what.replace(/\|/g, '/').slice(0, 90)}\` | ${r.moves.map((m) => m.name + (m.loop ? ' (goes on)' : '')).join(', ').slice(0, 60)} | ${r.ms || '-'} | ${r.ms ? r.there : '-'} | ${long(r) ? why(r) || 'TOO LONG' : ''} |`;
  const groups = {};
  for (const r of all) ((groups[r.often] ??= {})[r.file] ??= []).push(r);
  let md = `# Every move: how often it is seen and how long it takes

Written by \`node scripts/moves-list.mjs\` from the code itself (Next round 71, 29 December 2026); never by hand. \`npm run check\` fails when a move that is seen many times
a day takes longer than 0.3 seconds, or a sheet or a screen longer than half a second, with no reason in that file. "There by" is when it has gone 95 hundredths of its
way: a spring's last hundredths are not seen. ${all.length} in the styles, ${scripted().length} started by a script.
`;
  for (const [k, t] of [['many', 'Many times a day'], ['daily', 'About once a day'], ['rare', 'Rare: first times, making, paying, a goal']]) {
    md += `\n## ${t}\n`;
    for (const f of Object.keys(groups[k] || {})) md += `\n**${f}** (${[...new Set(groups[k][f].map((r) => r.where))].join('; ')})\n\n| What | Its | Takes, ms | There by | Longer because |\n|---|---|---|---|---|\n${groups[k][f].map(line).join('\n')}\n`;
  }
  md += `\n## Started by a script\n\n| What | Where | Seen | Takes, ms |\n|---|---|---|---|\n${scripted().map((r) => `| \`${r.what}\` | ${r.file}, ${r.where} | ${r.often} | ${isNaN(r.ms) ? 'worked out on the way' : r.ms} |`).join('\n')}\n`;
  writeFileSync(root + 'docs/notes/moves.md', md);
  console.log(`docs/notes/moves.md: ${all.length} moves in the styles, ${scripted().length} in scripts; ${flagged.length} seen many times a day are long, ${open.length} of them with no reason`);
  if (process.argv[2] === 'see') for (const r of open) console.log(r.there, r.ms, r.file.split('/').pop(), '|', r.what.slice(0, 80), '|', r.moves.map((m) => m.name).join(', '));
}
