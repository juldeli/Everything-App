// Joins a design step's page and a code step's answer the way the journey does (joinApp), then dresses an app on the kit
// in its picked look (aiKitPage), for checking test builds locally.
// Usage: node tools/walk/join.mjs DIR KEY...   (reads DIR/design/KEY.html, DIR/code/KEY.html, DIR/looks.json; writes DIR/after/KEY.html)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from '/home/claude/everything-app/node_modules/vite/dist/node/index.js';
const root = '/home/claude/everything-app';
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { joinApp, designOf } = await server.ssrLoadModule('/src/lib/make.ts');
const { aiKitPage } = await server.ssrLoadModule('/src/lib/models.ts');
const [dir, ...keys] = process.argv.slice(2);
const looks = existsSync(`${dir}/looks.json`) ? JSON.parse(readFileSync(`${dir}/looks.json`, 'utf8')) : {};
// The look as the journey describes it (lookLine), read back into a Look.
const lookOf = (line) => {
  const m = /^(.*?): (.*?)\. Colours: background (#[0-9a-f]{6}), raised surfaces (#[0-9a-f]{6}), text (#[0-9a-f]{6}), main accent (#[0-9a-f]{6}), second accent (#[0-9a-f]{6})\. Type: (\w+)\. Corners: (\w+)\./i.exec(line || '');
  return m ? { id: 'l', name: m[1], line: m[2], bg: m[3], card: m[4], ink: m[5], acc: m[6], acc2: m[7], font: m[8], corner: m[9] } : null;
};
for (const k of keys) {
  const made = joinApp(designOf(readFileSync(`${dir}/design/${k}.html`, 'utf8')).html, readFileSync(`${dir}/code/${k}.html`, 'utf8'));
  if (!made.ok) { console.log(k, 'NOT JOINED:', made.why); continue; }
  const html = aiKitPage(made.html, lookOf(looks[k]));
  writeFileSync(`${dir}/after/${k}.html`, html);
  console.log(k, 'joined', html.length, /data-kit="1"/.test(html) ? 'kit' : 'no kit', /data-ai="1"/.test(html) ? 'ai' : '');
}
await server.close();
