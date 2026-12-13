// A look link (?look=<id>,<id>…, see LOOK in config.ts): the test apps it names, fetched from the server (the table
// spike_apps, as public/try.html shows them one at a time) and put in this visit's library, first id at the top. Runs
// once at start-up, before anything is drawn, in place of the person's own apps for this visit. The store keeps nothing
// on the device for a look link, so they are gone when the page closes and the person's own library is never touched.
import { checkTool, type Tool } from '../recipe/types';
import { write } from './store';
import { closeOf, conceptOf, nameOf, nearestHue, pageOf } from './make';

const SPIKE = 'https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/app-spike?id=';

/** The ids a look link names: up to eight, each a row id of spike_apps. */
export function lookIds(search: string): string[] {
  const raw = new URLSearchParams(search).get('look') || '';
  const ids = raw.split(',').map((s) => s.trim().toLowerCase()).filter((s) => /^[0-9a-f-]{36}$/.test(s));
  return [...new Set(ids)].slice(0, 8);
}

export async function bootLook(): Promise<number> {
  const ids = lookIds(location.search);
  const got = await Promise.all(
    ids.map(async (id, i): Promise<Tool | null> => {
      try {
        const r = await fetch(SPIKE + id);
        const j = (await r.json()) as { ok?: boolean; html?: unknown; wish?: unknown };
        if (!j || j.ok !== true || typeof j.html !== 'string' || j.html.length < 200) return null;
        const html = closeOf(pageOf(j.html));
        const tid = 'lk' + id.replace(/-/g, '').slice(0, 10);
        const t = checkTool({
          v: 1,
          id: tid,
          def: 'app',
          name: nameOf(html) || 'Test app',
          look: { hue: nearestHue(conceptOf(html).colours.slice(1)), mode: 'auto', emoji: '✨', shape: i % 8 },
          made: Date.now() - (ids.length - i) * 1000,
          a: {},
          o: {},
          cfg: { kind: 'app', wish: String(j.wish || '').slice(0, 1500) || 'A test app' },
        });
        if (!t.ok) return null;
        write('app:' + tid, html);
        return t.tool;
      } catch {
        return null; // not there, or offline: the others still come
      }
    }),
  );
  // The library shows the newest first, so the first id named goes last.
  const tools = got.filter((t): t is Tool => !!t).reverse();
  write('tools', tools);
  return tools.length;
}
