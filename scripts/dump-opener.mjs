// Prints the opener exactly as a person meets it, one screen at a time, as JSON.
// Used by the wish test (tests/wishes/) so a stand-in person can be shown the real screens.
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const { TOP, defById } = await server.ssrLoadModule('/src/recipe/catalog.ts');
  const opt = (o) => ({ id: o.id, emoji: o.emoji, label: o.label, eg: o.eg });
  const tool = (id) => {
    const d = defById(id);
    return { id: `tool:${id}`, emoji: d.emoji, label: d.label, eg: d.eg };
  };
  const screens = {};
  screens.top = {
    title: 'Make me a…',
    opts: [...TOP.map((t) => ({ ...opt(t), go: t.kids ? `group:${t.id}` : t.defs.length > 1 ? `leaf:${t.id}` : `tool:${t.defs[0]}` })), { id: 'other', emoji: '✨', label: 'something else', eg: 'Type a few words' }],
  };
  for (const t of TOP) {
    if (t.kids) {
      screens[`group:${t.id}`] = {
        title: t.q,
        opts: [...t.kids.map((k) => ({ ...opt(k), go: k.defs.length > 1 ? `leaf:${k.id}` : `tool:${k.defs[0]}` })), { id: 'other', emoji: '✨', label: 'Something else', eg: 'Type a few words' }],
      };
      for (const k of t.kids) if (k.defs.length > 1) screens[`leaf:${k.id}`] = { title: k.q, opts: [...k.defs.map((d) => ({ ...tool(d), go: `tool:${d}` })), { id: 'other', emoji: '✨', label: 'Something else', eg: 'Type a few words' }] };
    } else if (t.defs.length > 1) {
      screens[`leaf:${t.id}`] = { title: t.q, opts: [...t.defs.map((d) => ({ ...tool(d), go: `tool:${d}` })), { id: 'other', emoji: '✨', label: 'Something else', eg: 'Type a few words' }] };
    }
  }
  console.log(JSON.stringify(screens, null, 1));
} finally {
  await server.close();
}
