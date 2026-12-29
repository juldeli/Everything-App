// bigText (src/lib/native.ts) as a page can run it, for tests/laws.py large. Prints it.
import { readFileSync } from 'node:fs';
import { transformWithOxc } from 'vite';
const s = readFileSync('src/lib/native.ts', 'utf8');
const at = s.indexOf('export function bigText');
const end = s.indexOf('\n}\n', at) + 3;
if (at < 0 || end < 3) throw new Error('bigText is not in src/lib/native.ts');
console.log((await transformWithOxc(s.slice(at, end).replace('export ', ''), 'big.ts')).code);
