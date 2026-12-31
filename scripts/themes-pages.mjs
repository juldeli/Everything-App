// Every app of ours that is offered in a design theme, dressed by the app's own code, for the eye and the laws of layout.
//   node scripts/themes-pages.mjs OUT     writes OUT/<app>-<theme>.html (its source, for kit/build.py) and prints the pairs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
const root = fileURLToPath(new URL('..', import.meta.url));
const out = resolve(process.argv[2] || '/tmp/themes-pages');
mkdirSync(out, { recursive: true });
const vite = await createServer({ root, configFile: false, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const [O, M, Make, T, F] = await Promise.all(['ours', 'models', 'make', 'themes', 'fonts'].map((f) => vite.ssrLoadModule(`/src/lib/${f}.ts`)));
const bad = [];
for (const id of O.OURS_KINDS) {
  const look = Make.readBrief(O.oursAsBrief(id), true).looks.find((l) => l.theme);
  if (!look) continue;
  const page = M.themeModel(await M.loadModel(id), look);
  if (!page.includes(`data-theme="${look.theme}"`) || M.themeModel(page, look) !== page) bad.push(id);
  const font = F.fontById(T.themeFont(look));
  if (!font) bad.push(id + ': no font');
  writeFileSync(join(out, `${id}-${look.theme}.html`), page.replace(/<\/head>/i, (m) => `<style>${F.fontCss(font, `file://${root}public/fonts/`)}</style>${m}`));
  console.log(`${id}-${look.theme}`);
}
await vite.close();
if (bad.length) { console.error('NOT DRESSED', bad); process.exit(1); }
