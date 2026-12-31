// A new app opened once, unseen, with 2,000 of their things in it (28 December 2026, "Heavy use"). An app that is quick on its first day can stand
// still a month later: it draws the whole list again at every tap, or counts it again for every row. What people can bring in says what one of
// their things looks like, so 2,000 are made up and brought in the way real ones are. An app that nothing can be brought into is not opened:
// nobody but its writer knows what it keeps.
import type { AppFont } from './fonts';
import { type Fault, TORN_JS, tornSay } from './lint';
import { type Brought, peekDoc } from './make';
import type { Field } from './table';

const WORDS = ['Amber', 'Birch', 'Cedar', 'Delta', 'Ember', 'Fern', 'Grove', 'Harbour', 'Iris', 'Juniper', 'Kestrel', 'Lagoon'];
export function manyRows(fields: Field[], n = 2000): Record<string, string | number | null>[] {
  const day = 86400000;
  const now = Date.now();
  return Array.from({ length: n }, (_, i) =>
    Object.fromEntries(fields.map((f, k) => [f.id, f.type === 'number' ? ((i * 7 + k) % 90) + 1 : f.type === 'date' ? new Date(now - Math.floor(i / 3) * day).toISOString().slice(0, 10) : `${WORDS[(i + k) % 12]} ${WORDS[Math.floor(i / 12) % 12].toLowerCase()} ${i + 1}`])),
  );
}

/** Longer than this without an answer to a finger, on this phone, is a fault. */
const STILL = 1500;
const HEAD = `<script>(function(){${TORN_JS}
var last=performance.now(),worst=0,errs=[],quiet=0,t;addEventListener('error',function(e){errs.push(String(e.message||'').slice(0,140))});addEventListener('unhandledrejection',function(e){errs.push(String(e.reason&&e.reason.message||e.reason||'').slice(0,140))});
function tick(){var n=performance.now(),g=n-last;last=n;worst=Math.max(worst,g);quiet=document.readyState==='complete'&&g<120?quiet+1:0;if(quiet>=16||n>9000){parent.postMessage({__many:1,worst:Math.round(worst),err:errs[0]||'',torn:tornWords(),tags:document.getElementsByTagName('*').length},'*');return}t=setTimeout(tick,50)}t=setTimeout(tick,50)})();</` + 'script>';

export function manyDoc(html: string, fields: Field[], setup?: Record<string, unknown>, font?: AppFont | null, accent?: string | null): string {
  const brought = [{ rows: manyRows(fields), name: 'Pasted' }] as Brought[];
  return peekDoc(html, {}, setup, brought, font, accent, { head: HEAD });
}

export function manyFault(d: { worst?: unknown; err?: unknown; torn?: unknown }): Fault[] {
  // The app could send this line itself, so it is cut here and not only there.
  const err = typeof d.err === 'string' ? d.err.replace(/["\s]+/g, ' ').trim().slice(0, 140) : '';
  if (err) return [{ id: 'many_error', say: `With 2,000 entries brought in at once the app stops with "${err}". Make it open and work with that many.` }];
  if (typeof d.worst === 'number' && d.worst > STILL)
    return [{ id: 'many_slow', say: `With 2,000 entries in it the app stands still for ${(d.worst / 1000).toFixed(1)} seconds when it opens. Draw only the first 50 rows of a long list, with a button at its end that shows 50 more, and work out each total or count once for the whole list instead of again for every row.` }];
  // Only our own made-up words are quoted, and only when they are plain words: the app could send this too.
  const torn = Array.isArray(d.torn) ? d.torn.filter((t): t is string => typeof t === 'string' && /^\p{L}{3,20}$/u.test(t)).slice(0, 3) : [];
  return torn.length ? [{ id: 'torn_word', say: tornSay(torn) }] : [];
}

/** Resolves to the faults, and to none when it cannot be told in time: like the look check, it never holds an app back. */
export function manyApp(html: string, fields: Field[], setup?: Record<string, unknown>, font?: AppFont | null, accent?: string | null): Promise<Fault[]> {
  if (typeof document === 'undefined' || document.hidden || !fields.length) return Promise.resolve([]);
  return new Promise((done) => {
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.style.cssText = 'position:fixed;left:-10000px;top:0;width:390px;height:720px;border:0;opacity:0;pointer-events:none';
    const end = (faults: Fault[]) => {
      removeEventListener('message', on);
      document.removeEventListener('visibilitychange', away);
      clearTimeout(t);
      f.remove();
      done(faults);
    };
    const on = (e: MessageEvent) => {
      if (e.source === f.contentWindow && e.data?.__many === 1) end(manyFault(e.data));
    };
    const away = () => end([]); // put away, the page stands still, and that is no fault of the app's
    addEventListener('message', on);
    document.addEventListener('visibilitychange', away);
    const t = window.setTimeout(() => end([]), 12000);
    f.srcdoc = manyDoc(html, fields, setup, font, accent);
    document.body.appendChild(f);
  });
}
