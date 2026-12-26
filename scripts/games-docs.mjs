// The finished games (scripts/games.py DIR) as a phone would open them: each DIR/<way>.html with the kit written in, beside it as <way>.app.html.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const dir = process.argv[2];
const server = await createServer({ configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { withKit } = await server.ssrLoadModule('/src/lib/kit.ts');
for (const f of readdirSync(dir)) if (/^[a-z]+\.html$/.test(f)) writeFileSync(`${dir}/${f.slice(0, -5)}.app.html`, withKit(readFileSync(`${dir}/${f}`, 'utf8')));
await server.close();
