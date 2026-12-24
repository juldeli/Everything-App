// A look link (?look=…, see LOOK in config.ts): a library made only of the apps it names, for this visit, first named at
// the top. Each name is one of:
//   - a row id of spike_apps: a test app, fetched from the server (as public/try.html shows them one at a time);
//   - the id of a ready-made app that ships inside the app (kit/models: calories, quit, habits…), loaded from the app
//     itself, so it is always this version's;
//   - hoops: the first game on the game kit;
//   - all: every ready-made app, in the order each was brought up to the calorie standard.
// Ready-made apps open with their example content (data-demo, as kit/build.py --demo does), unless the link has demo=0:
// then they open as a new person sees them. Runs once at start-up, before anything is drawn, in place of the person's own
// apps for this visit. The store keeps nothing on the device for a look link, so the apps are gone when the page closes
// and the person's own library is never touched.
import { LINK } from '../config';
import { checkTool, type Tool } from '../recipe/types';
import { write } from './store';
import { closeOf, conceptOf, nameOf, nearestHue, pageOf } from './make';
import { loadModel, MODEL_IDS, type ModelId } from './models';
import { drawn, isPlan, needPlans, savePlan } from './plans';

const SPIKE = 'https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/app-spike?id=';

/** The order each ready-made app was brought up to the calorie standard (the calorie app set it, 17 and 18 December). */
const ORDER: readonly ModelId[] = ['calories', 'quit', 'habits', 'periods', 'sleep', 'water', 'fasting', 'meditate', 'focus', 'journal', 'flashcards', 'workouts', 'budget', 'weight', 'baby', 'pregnancy', 'running', 'books', 'todo', 'planner', 'meals', 'revision', 'subs', 'savings', 'shopping', 'intervals', 'chores', 'split', 'countdown', 'brief', 'golf', 'skincare'];
/** Every ready-made app for look=all: in that order, with any added since at the end. (Marked as having no effect of its
 *  own, so the iPhone app, which has no look links, does not carry the list.) */
export const ALL_MODELS: readonly ModelId[] = /* @__PURE__ */ (() => [...ORDER.filter((id) => MODEL_IDS.includes(id)), ...MODEL_IDS.filter((id) => !ORDER.includes(id))])();

export type LookItem = { spike: string } | { model: ModelId } | { game: 'hoops' };

/** What a look link names (the part after look=), in order and once each: up to forty test apps and ready-made apps. */
export function lookItems(raw: string): LookItem[] {
  const out: LookItem[] = [];
  const seen = new Set<string>();
  const add = (key: string, item: LookItem) => {
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };
  for (const tok of raw.split(',').map((s) => s.trim().toLowerCase())) {
    if (/^[0-9a-f-]{36}$/.test(tok)) add(tok, { spike: tok });
    else if (tok === 'hoops') add(tok, { game: 'hoops' });
    else if (tok === 'all') for (const id of ALL_MODELS) add(id, { model: id });
    else if ((MODEL_IDS as readonly string[]).includes(tok)) add(tok, { model: tok as ModelId });
  }
  return out.slice(0, 40);
}

/** A ready-made app's page with its example content on, the way kit/build.py --demo marks it. */
export const withDemo = (html: string): string => html.replace(/<html\b([^>]*)>/i, (m, a: string) => (/\bdata-demo=/i.test(a) ? m : `<html${a} data-demo="1">`));

// The first game on the game kit (23 December 2026; kit/games, kit/v1/game.js, Matter.js under MIT): only on a look link until Julian has played
// it. The kit's game half goes in after the kit itself, which the phone writes in as the page opens. Asked in full, so the iPhone build never
// goes looking for the files.
async function gamePage(id: 'hoops'): Promise<string> {
  if (import.meta.env.VITE_NATIVE === '1') return '';
  const [page, engine, kit] = await Promise.all([
    import('../../kit/games/hoops.html?raw').then((m) => m.default),
    import('../../kit/v1/vendor/matter-0.20.0.min.js?raw').then((m) => m.default),
    import('../../kit/v1/game.js?raw').then((m) => m.default),
  ]);
  return id === 'hoops' ? page.replace('<!--KIT-->', () => `<!--KIT-->\n<script data-kit-game>\n${engine}\n${kit}\n</script>`) : '';
}

async function pageFor(item: LookItem, demo: boolean): Promise<{ html: string; wish: string } | null> {
  if ('game' in item) {
    const page = await gamePage(item.game);
    return page ? { html: page, wish: conceptOf(page).idea } : null;
  }
  if ('model' in item) {
    const page = await loadModel(item.model);
    if (!page) return null;
    return { html: demo ? withDemo(page) : page, wish: conceptOf(page).idea || nameOf(page) };
  }
  const r = await fetch(SPIKE + item.spike);
  const j = (await r.json()) as { ok?: boolean; html?: unknown; wish?: unknown };
  if (!j || j.ok !== true || typeof j.html !== 'string' || j.html.length < 200) return null;
  return { html: j.html, wish: String(j.wish || '') };
}

export async function bootLook(): Promise<number> {
  const items = lookItems(LINK?.says('look') || '');
  const demo = LINK?.says('demo') !== '0';
  const got = await Promise.all(
    items.map(async (item, i): Promise<Tool | null> => {
      try {
        const p = await pageFor(item, demo);
        if (!p) return null;
        // A test app may be a description too (lib/plans.ts): it is kept as one and drawn here like any other.
        const kept = p.html.trim();
        if (isPlan(kept)) await needPlans();
        const html = isPlan(kept) ? drawn(kept) : closeOf(pageOf(p.html));
        if (!html) return null;
        const tid = 'game' in item ? 'lk' + item.game : 'model' in item ? 'lk' + item.model : 'lk' + item.spike.replace(/-/g, '').slice(0, 10);
        const t = checkTool({
          v: 1,
          id: tid,
          def: 'app',
          name: nameOf(html) || 'Test app',
          look: { hue: nearestHue(conceptOf(html).colours.slice(1)), mode: 'auto', emoji: '✨', shape: i % 8 },
          made: Date.now() - (items.length - i) * 1000,
          a: {},
          o: {},
          cfg: { kind: 'app', wish: p.wish.slice(0, 1500) || 'A test app' },
        });
        if (!t.ok) return null;
        if (isPlan(kept)) savePlan(tid, kept);
        else write('app:' + tid, html);
        return t.tool;
      } catch {
        return null; // not there, or offline: the others still come
      }
    }),
  );
  // The library shows the newest first, so the first named goes last.
  const tools = got.filter((t): t is Tool => !!t).reverse();
  write('tools', tools);
  return tools.length;
}
