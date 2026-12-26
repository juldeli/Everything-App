// Faults Julian circled on his phone that are read off the kit's own text (25 December 2026; his TestFlight screenshots). In npm run check.
import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('..', import.meta.url);
const said = [];
const css = readFileSync(new URL('kit/v1/kit.css', root), 'utf8');
if (/\.ui-sethead::(before|after)/.test(css)) said.push('kit.css: something is drawn behind the app\'s icon in Settings again (a glow with hard edges)');
for (const f of readdirSync(new URL('kit/models/', root)).filter((x) => x.endsWith('.html')))
  if (/-srcb"[^>]*>Sources</.test(readFileSync(new URL('kit/models/' + f, root), 'utf8'))) said.push(`${f}: "Sources" by itself reads as a heading with nothing under it: "See the sources"`);
console.log(`kit looks: ${said.length} fault(s)`);
said.forEach((s) => console.log('  ' + s));
process.exit(said.length ? 1 : 0);
