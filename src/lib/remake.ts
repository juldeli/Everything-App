// A change too big for edits (23 December 2026). Julian asked for his reminders app to be "much more simpler, with just this priority
// matrix and dates" and was told "That is too big a change for this app in one go". No change is turned away for its size any more: when
// edits do not fit, the app is made again as a whole page. One of our ready-made apps, or a long page of the AI's, is far too long to be
// sent and written again letter for letter, so what goes is what the new page has to know (stubOf): what was asked for, what is saved in it
// and in what shape, its first look, its words on the screen, and the code that reads and writes what is saved.
//
// NOTHING SOMEBODY SAVED IS EVER SENT. The shape says "a list of things, each with a name (text) and a day": never a word, a number, a day,
// or how many there are. A name inside the saved data goes only when the app's own code uses it as a name; any other is one they may have
// typed (a habit, a shop), and is said as "<text>".
//
// Before a page made again takes the old one's place it is opened unseen with what is really saved (opensWith), here on the phone, and
// what was saved is kept beside the version before, so that Undo has both (pastOf, undone).
import { isTheme, wearTheme } from './themes';
import { fontById } from './fonts';
import { htmlAttr, kitOf, setAttr } from './kit';
import { peekDoc, type Brought } from './make';
import { plainErr } from './plain-err';
import { read, write } from './store';
import { modelIdOf } from './tour';

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v);

/* ---------- what is saved, as a shape ---------- */

/** The kinds seen in one place, and what is inside it. `n`: how many things were seen there. */
type Tree = { kinds: Set<string>; n: number; item?: Tree; keys?: Map<string, Tree>; rest?: Tree; named?: Set<string> };
const leaf = (): Tree => ({ kinds: new Set(), n: 0 });
const kindOf = (s: string): string =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) ? 'day YYYY-MM-DD' : /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s) ? 'day and time, ISO' : /^\d{4}-\d{2}$/.test(s) ? 'month YYYY-MM' : /^\d{1,2}:\d{2}$/.test(s) ? 'time HH:MM' : /^data:image\//.test(s) ? 'picture as a data: address' : /^#[0-9a-f]{3,8}$/i.test(s) ? 'colour #rrggbb' : 'text';

/** The names an app's own code uses for what it keeps: said as .name or as name: in its scripts. */
export function namesIn(html: string): (k: string) => boolean {
  const code = [...html.matchAll(/<script\b(?![^>]*json)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n');
  const all = new Set<string>();
  // (No looking behind in the pattern: an iPhone on iOS 16.3 or older cannot read one, and then nothing here would run.)
  for (const m of code.matchAll(/\.([A-Za-z_$][\w$]*)/g)) all.add(m[1]);
  for (const m of code.matchAll(/([A-Za-z_$][\w$]*)\s*:/g)) all.add(m[1]);
  return (k) => all.has(k);
}

function grow(t: Tree, v: unknown, known: (k: string) => boolean, deep = 0): Tree {
  t.n += 1;
  if (v === null || v === undefined) t.kinds.add('null');
  else if (typeof v === 'string') t.kinds.add(v ? kindOf(v) : 'empty');
  else if (typeof v !== 'object') t.kinds.add(typeof v === 'boolean' ? 'true or false' : 'number');
  else if (deep > 7) t.kinds.add('more inside');
  else if (Array.isArray(v)) {
    t.kinds.add('list');
    t.item ||= leaf();
    for (const x of v.slice(0, 3000)) grow(t.item, x, known, deep + 1);
  } else {
    t.kinds.add('object');
    t.keys ||= new Map();
    for (const [k, x] of Object.entries(v).slice(0, 3000)) {
      if (known(k)) {
        const at = t.keys.get(k) || leaf();
        t.keys.set(k, at);
        grow(at, x, known, deep + 1);
      } else {
        t.rest ||= leaf();
        (t.named ||= new Set()).add(kindOf(k));
        grow(t.rest, x, known, deep + 1);
      }
    }
  }
  return t;
}

function say(t: Tree | undefined): string {
  if (!t || !t.n) return 'nothing yet';
  const out = [...t.kinds].filter((k) => k !== 'list' && k !== 'object' && k !== 'empty' && (k !== 'null' || t.kinds.size > 1));
  if (t.kinds.has('empty') && !out.some((k) => k !== 'null')) out.push('text');
  if (t.kinds.has('list')) out.unshift(t.item?.n ? `[ ${say(t.item)} ]` : '[] (an empty list now)');
  if (t.kinds.has('object')) {
    const objects = t.n;
    const own = [...(t.keys || [])].map(([k, x]) => `${k}${x.n < objects ? '?' : ''}: ${say(x)}`);
    if (t.rest) own.push(`<${[...(t.named || [])].join(' or ')}>: ${say(t.rest)}`);
    out.unshift(own.length ? `{ ${own.join(', ')} }` : '{}');
  }
  return out.join(' or ') || 'null';
}

/** What an app keeps on this phone, in words for the writer: one line for each name it is kept under. */
export function shapeOf(data: Json, html: string): string {
  const known = namesIn(html);
  const lines = new Map<string, Tree>();
  for (const [k, v] of Object.entries(data)) {
    let name = html.includes(k) ? JSON.stringify(k) : '';
    if (!name) {
      // A name the app puts together itself, such as 'day:' and a day: only the part its own code spells out is said.
      const cut = Math.max(...[':', '/', '_', '-', '|', '#'].map((c) => k.indexOf(c))) + 1;
      const pre = cut > 1 && html.includes(k.slice(0, cut)) ? k.slice(0, cut) : '';
      name = pre ? `one for each <${kindOf(k.slice(cut))}>, its name beginning ${JSON.stringify(pre)}` : 'names the app makes itself';
    }
    lines.set(name, grow(lines.get(name) || leaf(), v, known));
  }
  return [...lines].map(([name, t]) => `${name}: ${say(t)}`).join('\n');
}

/* ---------- what the writer is sent in place of the whole page ---------- */

const bytes = (t: string): number => new TextEncoder().encode(t).length;
/** The longest page that is sent and written again whole, in bytes. Our server takes no longer one while "change_max" is 28,000 tokens
 *  (supabase/functions/_shared/limits.ts), and says "rewrite" to it: that is answered here with the short form too. */
export const WHOLE = 51000;
export const tooLong = (html: string): boolean => bytes(html) > WHOLE;
/** Under what the server takes, with room for the note at the top. */
const ROOM = 45000;
const MARKUP = 11000;
/** The start of a text, in so many bytes: a letter of Japanese is three, and a page of it filled all the room there was and more (23 December 2026:
 *  what was left for the code came out below nothing, and the page stood still for good). */
const within = (t: string, most: number): string => {
  let out = t.slice(0, most);
  while (out && bytes(out) > most) out = out.slice(0, Math.floor(out.length * Math.max(0.3, (most / bytes(out)) * 0.98)));
  return out;
};

/** The code cut into its statements: at the first level inside its wrapper where there are enough of them. By lines, and by counting
 *  brackets outside quotes: rough, but a piece that is cut badly is only read, never run. */
function pieces(js: string): string[] {
  const lines = js.split('\n');
  const depth: number[] = [];
  let d = 0;
  for (const l of lines) {
    depth.push(d);
    const bare = l.replace(/\\./g, '').replace(/'[^']*'|"[^"]*"|`[^`]*`/g, '').replace(/\/\/.*$/, '');
    d = Math.max(0, d + (bare.match(/[([{]/g) || []).length - (bare.match(/[)\]}]/g) || []).length);
  }
  let best: string[] = [js];
  // By how far in a line stands, too: in our own apps' code that says it better than the brackets do (a bracket inside a pattern is none).
  const into = lines.map((l) => (l.trim() ? l.length - l.trimStart().length : 99));
  for (const [at, base] of [[into, 0], [into, 2], [depth, 0], [depth, 1], [depth, 2], [depth, 3]] as [number[], number][]) {
    const out: string[] = [];
    let now: string[] = [];
    lines.forEach((l, i) => {
      if (at[i] <= base && now.length && !/^\s*[)\]}]/.test(l)) (out.push(now.join('\n')), (now = []));
      now.push(l);
    });
    if (now.length) out.push(now.join('\n'));
    if (out.length > best.length) best = out;
    if (best.length > 25) break;
  }
  return best;
}

/** Words of a change that say nothing about which part of the app is meant. */
const COMMON = /^(simpl|please|would|could|should|there|their|these|those|really|again|other|every|where|which|without|instead|change|version|remove|things?$|about|better|easier|screen|button|function|return)/;
/** The parts of an app's code that have to do with what it saves and with what they ask for, in the order of the page, in so many letters. */
function codeFor(js: string, words: string[], ask: string, room: number): string {
  if (js.length <= room) return js;
  const all = pieces(js).map((t, i) => ({ t: t.trim(), i })).filter((p) => p.t);
  const uses = words.filter((w) => w.length > 1).map((w) => new RegExp(`\\.${w.replace(/\$/g, '\\$')}\\b`));
  const wanted = [...new Set(ask.toLowerCase().match(/\p{L}{5,}/gu) || [])].filter((w) => !COMMON.test(w)).map((w) => w.replace(/s$/, ''));
  const score = (t: string): number => (/\b(?:store|host)\s*\.\s*(?:get|set)\s*\(|\bKEY\b|\bhost\s*\.\s*(?:setup|imported)/.test(t) ? 100 : 0) + (uses.filter((r) => r.test(t)).length * 40) / Math.sqrt(t.length + 60) + wanted.filter((w) => t.toLowerCase().includes(w)).length * 6;
  const ranked = all.map((p) => ({ ...p, s: score(p.t) })).filter((p) => p.s > 0).sort((a, b) => b.s - a.s);
  const taken: typeof ranked = [];
  let left = room;
  for (const p of ranked) {
    if (p.t.length + 4 > left) {
      // One very long line that holds what is saved: the part round it.
      const at = p.s >= 100 && left > 3000 ? p.t.search(/\b(?:store|host)\s*\.\s*(?:get|set)\s*\(/) : -1;
      if (at < 0) continue;
      p.t = p.t.slice(Math.max(0, at - 1200), at + 1800);
    }
    taken.push(p);
    left -= p.t.length + 4;
  }
  return taken.sort((a, b) => a.i - b.i).map((p) => p.t).join('\n…\n');
}

/** The names of what is kept inside, to find the code that uses them. */
function fieldsOf(data: Json, known: (k: string) => boolean): string[] {
  const out = new Set<string>();
  const eat = (v: unknown, deep: number): void => {
    if (deep > 6 || out.size > 200) return;
    if (Array.isArray(v)) v.slice(0, 200).forEach((x) => eat(x, deep + 1));
    else if (isObj(v)) for (const [k, x] of Object.entries(v).slice(0, 300)) (known(k) && out.add(k), eat(x, deep + 1));
  };
  eat(data, 0);
  return [...out];
}

/**
 * The app in short, as a page that is not whole. It keeps its opening note, its <html> and its <title>, so our server treats it as the page
 * it stands for, the one that is live now included, which knows nothing of any of this. `ask`: what they want, so that the code it is about comes along. `shorter`: the last try was cut off by its length.
 */
export function stubOf(html: string, data: Json, setup: Json, brought: Brought[], ask: string, shorter = false): string {
  const kit = !!kitOf(html);
  const tag = /<html\b[^>]*>/i.exec(html)?.[0] || '<html lang="en-GB">';
  const title = /<title>[^<]*<\/title>/i.exec(html)?.[0] || '';
  // Its opening note without the names of the apps it was modelled on: those stay with us.
  const first = /^[\s\S]{0,200}?(<!--(?!KIT)[\s\S]{0,3000}?-->)/i.exec(html)?.[1] || '';
  const note = (bytes(first) > 4000 ? `${within(first.replace(/-->$/, ''), 3900)} -->` : first).replace(/^\s*MODEL:.*?(\s*-->|\s*)$/m, '$1');
  const css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  const vars = within((css.match(/:root[^{]*\{[^}]*\}/g) || []).join('\n'), 3000);
  const js = [...html.matchAll(/<script\b(?![^>]*json)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n');
  const body = (/<body\b[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] || '')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/(<svg\b[^>]*>)[\s\S]*?<\/svg>/gi, (all, open: string) => (/<use\b/.test(all) && all.length < 200 ? all : `${open}…</svg>`))
    .replace(/\n\s*\n+/g, '\n');
  const most = within(body, MARKUP);
  const markup = most.length < body.length ? body.slice(0, Math.max(0, body.lastIndexOf('<', most.length))) + '…' : body;
  const saved = shapeOf(data, html);
  const given = [Object.keys(setup).length ? `window.host.setup: ${say(grow(leaf(), setup, () => true))}` : '', brought.length && !Object.keys(data).length ? `window.host.imported, on the first run: ${say(grow(leaf(), brought, () => true))}` : ''].filter(Boolean).join('\n');
  const top = `${note}\n${tag}
<!-- THIS IS THE APP IN SHORT, NOT THE WHOLE PAGE: … stands for what was left out. Write a complete new page in its place, small and finished${kit ? ', built on the kit as the rules say' : ''}: at most ${shorter ? '24,000' : '40,000'} letters in all. Do not try to write everything the old one had.${shorter ? ' The last try was too long and was cut off before its end, so make fewer screens and a shorter page this time.' : ''}

WHAT THEY HAVE SAVED IN IT (on their phone, with real things in it that you never see: the shape only; ? marks what is not always there)
${within(saved || 'nothing yet', 9000).replace(/-->/g, '')}
${within(given, 4000).replace(/-->/g, '')}
The new page reads it with await window.host.get("the name") and must open with it as it is. Keep every name and the same shape. Change only what somebody changes: whatever the new page does not use, a field, a list or a whole name, stays in what is saved, so load the whole object, alter your part and save all of it back. Save nothing as the page opens, unless something is missing. -->
<head>
${title}
${kit ? '<!--KIT-->' : ''}
<style>
${vars}
</style>
</head>
<body>
`;
  const words = fieldsOf(data, namesIn(html));
  const end = '\n</script>\n</body>\n</html>';
  const room = ROOM - bytes(top) - bytes(markup) - 60;
  let code = codeFor(js, words, ask, room);
  while (code && bytes(code) > room) code = code.slice(0, Math.floor(code.length * 0.9));
  return `${top}${markup}\n<script>\n${code}${end}`;
}

/** The first wish with everything asked for since, the newest whatever is left out: as much as our server reads. */
export function wishSince(wish: string, asks: string[]): string {
  let out = '';
  for (const a of [...asks].reverse()) {
    const line = `\n- ${a.replace(/\s+/g, ' ').trim().slice(0, 300)}`;
    if (out.length + line.length > 700) break;
    out = line + out;
  }
  return out ? `${wish.slice(0, 760)}\n\nAsked for since, in this order:${out}` : wish;
}

/** A page made again is an app of the AI's: our own app's name for what it keeps would have it taken for one of ours (modelIdOf in tour.ts). */
export const noLongerOurs = (html: string): string => html.replace(/\bKEY(\s*=\s*)'([a-z]+:v\d+)'/g, 'KEY$1"$2"');

const titleOf = (html: string): string => /<title>([^<]*)<\/title>/i.exec(html)?.[1] || '';
/** The app under the name it had: to whoever has it, it is one app that changed. (They give it another in the library.) */
export function sameName(was: string, now: string): string {
  const title = titleOf(was);
  if (!title || title === titleOf(now)) return now;
  const note = /<!--\s*NAME\s*:\s*([^\n]*)/i.exec(was)?.[1];
  const out = /<title>[^<]*<\/title>/i.test(now) ? now.replace(/<title>[^<]*<\/title>/i, () => `<title>${title}</title>`) : now.replace(/<\/head>/i, () => `<title>${title}</title></head>`);
  return note ? out.replace(/(<!--\s*NAME\s*:\s*)[^\n]*/i, (_m, pre: string) => pre + note) : out;
}
/** Words that say they want it to look otherwise. */
const LOOKS = /\b(?:colou?r\w*|dark\w*|light\w*|bright\w*|black|white|gr[ae]y|red|orange|yellow|green|teal|blue|purple|violet|pink|brown|gold\w*|pastel\w*|neon|look\w*|theme\w*|style\w*|styling|design\w*|pretty|prettier|cute\w*|font\w*|background\w*|like an?)\b/i;
/** One made again whole: under its name, of its kind (what may bring somebody back to it goes by that: mayRemind in host.ts), and in its colours
 *  unless they asked for others. */
export function sameApp(was: string, now: string, ask: string): string {
  let out = sameName(was, now);
  const kind = /\n\s*KIND\s*:\s*([a-z]+)/i.exec(was.slice(0, 2500))?.[1] || modelIdOf(was);
  if (kind) out = /\n\s*KIND\s*:/i.test(out.slice(0, 2500)) ? out.replace(/(\n\s*KIND\s*:\s*)[a-z]+/i, (_m, pre: string) => pre + kind) : out.replace(/(<!--\s*NAME\s*:[^\n]*\n)/i, (all) => `${all}KIND: ${kind}\n`);
  if (LOOKS.test(ask) || !kitOf(was) || !kitOf(out)) return out;
  const theme = htmlAttr(was, 'data-theme');
  if (isTheme(theme)) out = wearTheme(out, theme);
  out = out.replace(/<html\b[^>]*>/i, (tag) => ['data-seed', 'data-mood', 'data-corners', 'data-pin', 'data-pin-dark'].reduce((t, k) => setAttr(t, k, htmlAttr(was, k) || null), tag));
  const colours = /\n([ \t]*PALETTE[ \t]*:[^\n]*?)(?=\s*(?:-->|\n))/i.exec(was.slice(0, 2500))?.[1];
  return colours ? out.replace(/\n[ \t]*PALETTE[ \t]*:[^\n]*?(?=\s*(?:-->|\n))/i, () => '\n' + colours) : out;
}

/* ---------- does it open with what is saved ---------- */

type Opened = { reads: string[]; writes: Json; errs: string[]; looks: string; seen: string[] };
/** What looks after somebody in one of our health apps, and has to be there to be seen: its words, and what the writer is told when it is not. */
const SEEN: Record<string, readonly [words: string, put: string]> = {
  advice: ['medical advice', 'the line that it is not medical advice: it is in the page and nobody can see it now'],
  sources: ['^sources$', 'the row or the button that opens Sources: nobody can see one now'],
  helpline: ['samaritans|childline|drinkline|helplines?$|0808 801', 'the helplines and the row that opens them: nobody can see them now'],
  urgent: ['call 999|call 111|maternity unit|see a gp|talk to your gp|ask your gp|or gp$', 'the words on when to call for help or see a GP: nobody can see them now'],
};
// Told from inside the unseen copy: what it asked for, what it saved by itself, whether it stopped, and how it looks.
// `deep`: its settings are opened too, because that is where a health app says most of what has to be seen (SEEN). The Sources sheet itself is left
// out: its heading stands there closed whether or not a row that opens it can be seen.
const ear = (deep: boolean): string => `<script>(function(){var h=window.host,g=h.get,R={},W={},E=[],C=${deep ? JSON.stringify(Object.fromEntries(Object.entries(SEEN).map(([k, [re]]) => [k, re]))) : '{}'};
h.get=function(k){k=String(k);R[k]=1;return Object.prototype.hasOwnProperty.call(W,k)?Promise.resolve(W[k]):g(k)};h.set=function(k,v){try{W[String(k)]=JSON.parse(JSON.stringify(v===undefined?null:v))}catch(e){}return Promise.resolve(true)};
addEventListener('error',function(e){if(e.message)E.push(String(e.message).slice(0,300))});addEventListener('unhandledrejection',function(e){E.push(String((e.reason&&e.reason.message)||e.reason||'error').slice(0,300))});
function drawn(){var b=document.body?document.body.cloneNode(true):null;if(!b)return '';[].forEach.call(b.querySelectorAll('script,style'),function(x){x.remove()});return b.innerHTML.replace(/\\s(?:id|for|aria-[a-z]+|data-hostid)="[^"]*"/g,'')}
function shown(e){for(;e&&e.nodeType===1&&e!==document.body;e=e.parentElement){if(e.hidden)continue;var s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.05||parseFloat(s.fontSize)<5)return false}return true}
function care(out){var all=document.body?document.body.querySelectorAll('*'):[];for(var i=0;i<all.length;i++){var e=all[i],t='';if(/^(SCRIPT|STYLE)$/.test(e.tagName)||e.closest('#sh-src'))continue;for(var n=e.firstChild;n;n=n.nextSibling)if(n.nodeType===3)t+=n.nodeValue;t=t.replace(/[\\s\\u00a0]+/g,' ').replace(/\\u2019/g,"'").trim();if(!t)continue;for(var k in C)if(!out[k]&&new RegExp(C[k],'i').test(t)&&shown(e))out[k]=1}return out}
function tell(looks,seen){parent.postMessage({__opens:1,reads:Object.keys(R),writes:W,errs:E.slice(0,4),looks:looks,seen:Object.keys(seen)},'*')}
addEventListener('load',function(){setTimeout(function(){var looks=drawn(),seen={};if(!${deep})return tell(looks,seen);care(seen);
var b=[].filter.call(document.querySelectorAll('[data-settings],#open-set,[data-tab=set],[aria-label=Settings]'),function(x){return x.offsetParent})[0];if(b)try{b.click()}catch(e){}setTimeout(function(){tell(looks,care(seen))},700)},1500)})})();</` + 'script>';

function openIt(html: string, id: string, data: Json, setup: Json, brought: Brought[], deep = false): Promise<Opened | null> {
  return new Promise((done) => {
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.dataset.opens = '1';
    f.style.cssText = 'position:fixed;left:-10000px;top:0;width:390px;height:720px;border:0;opacity:0;pointer-events:none';
    const end = (r: Opened | null): void => {
      removeEventListener('message', on);
      clearTimeout(t);
      f.remove();
      done(r);
    };
    const on = (e: MessageEvent): void => {
      if (e.source !== f.contentWindow || !e.data || e.data.__opens !== 1) return;
      const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
      end({ reads: list(e.data.reads), writes: isObj(e.data.writes) ? e.data.writes : {}, errs: list(e.data.errs), looks: String(e.data.looks || ''), seen: list(e.data.seen) });
    };
    addEventListener('message', on);
    const t = setTimeout(() => end(null), 12000);
    f.srcdoc = peekDoc(html, data, setup, brought, fontById(read<string | null>('app-font:' + id, null)), null, { moving: true, head: ear(deep) });
    document.body.appendChild(f);
  });
}

/** What of that could be seen in the page as it was, with what is saved in it, and cannot in the new one: what to put back, or none. A screen or
 *  a sheet that is only closed counts as seen; one that a style hides does not. */
export async function unseen(id: string, was: string, now: string, setup: Json, brought: Brought[]): Promise<string[]> {
  const data = read<Json>('d:' + id, {});
  const [a, b] = await Promise.all([openIt(was, id, data, setup, brought, true), openIt(now, id, data, setup, brought, true)]);
  return a && b ? a.seen.filter((k) => !b.seen.includes(k)).map((k) => SEEN[k][1]) : [];
}

/* ---------- what is saved, weighed ---------- */

/** Whether there is anything in it: a word, a number other than nought, a yes. (Until 23 December 2026 numbers did not count, and an app that
 *  keeps only those, cups for each day or a best score, was never looked at: the review of 0.89.0.) */
const some = (v: unknown): boolean => (typeof v === 'string' ? v.trim() !== '' : typeof v === 'number' ? v !== 0 && !Number.isNaN(v) : v === true);
/** How many things are saved in it. */
const weight = (v: unknown): number => (Array.isArray(v) ? v.reduce<number>((n, x) => n + weight(x), 0) : isObj(v) ? Object.values(v).reduce<number>((n, x) => n + weight(x), 0) : some(v) ? 1 : 0);
/** The sort of thing it is, for a page that reads it: a list, a set of names with something under each, or one value. */
const sort = (v: unknown): 'list' | 'object' | 'one' | '' => (Array.isArray(v) ? 'list' : isObj(v) ? 'object' : v === null || v === undefined || v === '' ? '' : 'one');
/** What tells one thing in a list from the others, or '' when nothing does. */
const nameOf = (v: unknown): string => {
  const id = isObj(v) ? (v.id ?? v.key ?? v.uid) : undefined;
  return typeof id === 'string' || typeof id === 'number' ? String(id) : '';
};
/** A list by the names of what is in it, or null when they have none. */
const byName = (l: unknown[]): Map<string, unknown> | null => (l.length && l.every((x) => nameOf(x)) ? new Map(l.map((x) => [nameOf(x), x])) : null);
/** Whether a thing could stand in this list: of the same sort, and with something in it by a name that the others have as well. */
function alike(list: unknown[]): (v: unknown) => boolean {
  const sorts = new Set(list.map(sort).filter(Boolean));
  const keys = new Set(list.flatMap((x) => (isObj(x) ? Object.keys(x) : [])));
  return (v) => !sorts.size || (sorts.has(sort(v)) && (!isObj(v) || !keys.size || Object.keys(v).some((k) => keys.has(k))));
}

/** Walks everything in `was`, with what stands in its place in `now`: the same name, the same thing of a list. */
function beside(was: unknown, now: unknown, see: (was: unknown, now: unknown, name: string) => void, name = ''): void {
  see(was, now, name);
  if (Array.isArray(was)) {
    const names = byName(was);
    const there = Array.isArray(now) ? now : [];
    const by = names ? new Map(there.filter((x) => nameOf(x)).map((x) => [nameOf(x), x])) : null;
    was.forEach((x, i) => beside(x, by ? by.get(nameOf(x)) : there[i], see));
  } else if (isObj(was)) for (const [k, x] of Object.entries(was)) beside(x, isObj(now) ? now[k] : undefined, see, k);
}

/** The words somebody has written down in an app: not its own (they stand in its page), not a day, a picture or a made-up name. */
function theirs(v: unknown, html: string): Set<string> {
  const out = new Set<string>();
  const one = (s: string): void => {
    const w = s.trim();
    if (w.length < 2 || !/\p{L}/u.test(w) || kindOf(w) !== 'text' || (/^[\w-]+$/.test(w) && /\d/.test(w)) || /^[a-z0-9]{8,}$/.test(w) || html.includes(`'${w}'`) || html.includes(`"${w}"`)) return;
    out.add(w);
  };
  const eat = (x: unknown): void => {
    if (typeof x === 'string') one(x);
    else if (Array.isArray(x)) x.forEach(eat);
    else if (isObj(x)) for (const [k, y] of Object.entries(x)) (/\s/.test(k) && one(k), eat(y));
  };
  eat(v);
  return out;
}
const flat = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => flat(x, out));
  else if (isObj(v)) for (const [k, x] of Object.entries(v)) (out.push(k), flat(x, out));
  return out;
};
const numbers = (v: unknown, out = new Set<unknown>()): Set<unknown> => {
  if (Array.isArray(v)) v.forEach((x) => numbers(x, out));
  else if (isObj(v)) Object.values(v).forEach((x) => numbers(x, out));
  else if (typeof v !== 'string') out.add(v);
  return out;
};

/** Whether a page that has saved something as it opened, with nobody touching it, has lost any of what was there. `left`: what the page before
 *  leaves behind when it is opened in the same way; what that one changes by itself (a day that is over, a run) is no fault of the new one. */
function lostAsItOpened(data: Json, after: Json, left: Json, was: string): boolean {
  const now = flat(after);
  const has = new Set(now.map((x) => x.trim()));
  let all = '';
  for (const w of theirs(data, was)) if (!has.has(w) && !(all ||= now.join('\n')).includes(w)) return true;
  if (weight(after) < weight(left) * 0.7) return true;
  // A number that was there is another one now, or gone: 1,250 in a savings pot that says 0 (the same review).
  const kept = numbers(after);
  let bad = false;
  const look = (a: unknown, b: unknown, c: unknown): void => {
    if (bad) return;
    if (Array.isArray(a)) {
      const names = byName(a);
      // With no names to go by the list may only have been put in another order: then every number in it has to be somewhere in it still.
      if (!names) return void (JSON.stringify(a) === JSON.stringify(b) && (bad = [...numbers(a)].some((n) => some(n) && !(Array.isArray(c) ? numbers(c) : kept).has(n))));
      const at = (l: unknown, x: unknown): unknown => (Array.isArray(l) ? l.find((y) => nameOf(y) === nameOf(x)) : undefined);
      a.forEach((x) => look(x, at(b, x), at(c, x)));
    } else if (isObj(a)) for (const [k, x] of Object.entries(a)) look(x, isObj(b) ? b[k] : undefined, isObj(c) ? c[k] : undefined);
    else if (typeof a !== 'string' && some(a) && b === a && c !== a) bad = c !== undefined ? true : !kept.has(a); // somewhere else in it: it was moved
  };
  look(data, left, after);
  return bad;
}

/**
 * Opens the new page unseen with what is really saved in the app. '' when all is well, else what is wrong, in words for the AI that hold
 * nothing of theirs. `was`: the page it takes the place of, which is opened the same way beside it: the new one is only held to what that one does
 * (23 December 2026: an app that keeps each day under a name of its own, and a game drawn on a canvas, were turned down after they were paid for).
 */
export async function opensWith(id: string, html: string, was: string, setup: Json, brought: Brought[]): Promise<string> {
  const data = read<Json>('d:' + id, {});
  const held = Object.entries(data).filter(([, v]) => weight(v) > 0);
  const bring = held.length ? [] : brought;
  const [a, old] = await Promise.all([openIt(html, id, data, setup, bring), openIt(was, id, data, setup, bring)]);
  if (!a) return old ? 'It does not open at all: nothing came up in twelve seconds.' : ''; // a phone too busy for either says nothing about the new one
  const errs = a.errs.map((m) => plainErr(m, html)).filter((m) => !old?.errs.some((x) => plainErr(x, was) === m));
  if (errs.length) return `It stops with an error as it opens with what they have saved: ${errs[0].slice(0, 200)}`;
  if (!held.length) return '';
  const names = held.sort((x, y) => weight(y[1]) - weight(x[1])).map(([k]) => k);
  const main = old ? names.find((k) => old.reads.includes(k)) || '' : '';
  const called = !main || !was.includes(main) ? 'the names its data is kept under' : JSON.stringify(main);
  if (main && !a.reads.includes(main)) return `It never reads what they have saved: it must call window.host.get with ${called} as it starts, and show what is there.`;
  if (Object.keys(a.writes).some((k) => k in data) && lostAsItOpened(data, { ...data, ...a.writes }, { ...data, ...(old?.writes || {}) }, was))
    return `As it opens it saves over ${called} without everything that was in it. It must keep every entry, every number and every field, also those it does not use, and save nothing until somebody changes something.`;
  if (!old || !main) return '';
  // What is saved is to be seen in it, where it was to be seen before. A page that looks different each time it opens (a clock, a throw of dice)
  // says nothing either way, so the one before is opened twice with nothing in it.
  const [none, x, y] = await Promise.all([openIt(html, id, {}, setup, []), openIt(was, id, {}, setup, []), openIt(was, id, {}, setup, [])]);
  if (none && x && y && x.looks === y.looks && x.looks !== old.looks && none.looks === a.looks)
    return `It reads ${called} but opens just as it does with nothing saved: what they have must be there to be seen, read in the shape it is saved in.`;
  return '';
}

/* ---------- the version before: its page, its data, what had been asked for ---------- */

/**
 * Beside an app: what has been asked for since it was made, and, for Undo, what had been asked for and what was saved before the last change.
 * `whole`: the page was made again whole, so it may have turned what is saved into something else. `safe`: an older copy with more in it than there
 * was when the next change came, kept until what it holds is back: the one good copy is never thrown away while there is doubt.
 */
type Past = { asks: string[]; was?: { asks: string[]; data: Json; whole?: boolean }; safe?: Json };
const KEY = (id: string): string => 'app-past:' + id;
export const pastOf = (id: string): Past => {
  const p = read<Past | null>(KEY(id), null);
  return p && Array.isArray(p.asks) ? p : { asks: [] };
};
/** Kept before the new page takes the old one's place. With no `ask` it is no change of theirs (a part switched off, a fault put right): what
 *  is saved is then what it was. */
export function keepPast(id: string, ask?: string, whole = false): void {
  const p = pastOf(id);
  const now = read<Json>('d:' + id, {});
  const doubt = [p.was?.data, p.safe].filter((x): x is Json => !!x && !!amiss(x, now, true));
  const safe = doubt.sort((x, y) => weight(y) - weight(x))[0];
  if (ask === undefined) {
    if (read<Past | null>(KEY(id), null)) write(KEY(id), { asks: p.asks, ...(safe ? { safe } : {}) });
    return;
  }
  write(KEY(id), { asks: [...p.asks, ask.slice(0, 600)].slice(-12), was: { asks: p.asks, data: now, whole }, ...(safe ? { safe } : {}) });
}

/**
 * What stands in the way of the version before reading what is saved now, or '' when nothing does. A thing taken out of a list, a star or a day
 * that is gone with the last thing that had one, words and numbers that are others now: that is somebody using their app, and none of it counts
 * (the review of 0.89.0: one starred task deleted, and Undo of a larger title took twelve new ones with it).
 *   kind   a list is no list any more, or the like: the page would stop, or start empty
 *   gone   hardly any of it is there now
 *   less   the things that are still there have lost what the app's own code keeps of them (only looked for when it was made again whole)
 */
function amiss(was: Json, now: Json, whole: boolean, html = ''): '' | 'kind' | 'gone' | 'less' {
  let kind = false;
  beside(was, now, (a, b) => {
    const [x, y] = [sort(a), sort(b)];
    if (x && y && x !== y) kind = true;
    // The same list with things of another sort in it, whatever they are called.
    if (Array.isArray(a) && Array.isArray(b) && a.length && b.length && !b.some(alike(a))) kind = true;
  });
  if (kind) return 'kind';
  const had = weight(was);
  if (had && weight(now) < had * (whole ? 0.5 : 0.2)) return 'gone';
  if (!whole) return '';
  const known = html ? namesIn(html) : () => true;
  let all = 0;
  let lost = 0;
  beside(was, now, (a, b) => {
    if (!isObj(a) || !isObj(b)) return;
    for (const [k, x] of Object.entries(a)) if (weight(x) && known(k)) (all += 1), (lost += k in b ? 0 : 1);
  });
  return lost >= 2 && lost >= all * 0.3 ? 'less' : '';
}

/**
 * What was saved before, and what is saved now, as one. Nothing that is there now goes: what somebody wrote after the change stays, and what the
 * change lost comes back beside it. Only where the two are different sorts of thing does the older one stand, because the page that is coming back
 * reads no other. `back`: hardly anything was left, so things missing from a list come back too, and a nought does not stand for a number.
 */
function joined(was: unknown, now: unknown, back: boolean): unknown {
  const [x, y] = [sort(was), sort(now)];
  if (!x) return now;
  if (!y) return now === undefined || back ? was : now;
  if (x !== y) return was;
  if (Array.isArray(was) && Array.isArray(now)) {
    const fits = now.filter(alike(was));
    const all = back || fits.length < now.length; // something in it is of another sort, so the list was made anew: what was in it comes back
    const p = byName(was);
    if (p) {
      const mine = new Map(fits.filter((v) => nameOf(v)).map((v) => [nameOf(v), v]));
      const one = (v: unknown): unknown => (p.has(nameOf(v)) ? joined(p.get(nameOf(v)), v, back) : v);
      return all ? [...was.map((v) => (mine.has(nameOf(v)) ? one(mine.get(nameOf(v))) : v)), ...fits.filter((v) => !p.has(nameOf(v)))] : fits.map(one);
    }
    if (!all) return now;
    const there = new Set(was.map((v) => JSON.stringify(v)));
    return [...was, ...fits.filter((v) => !there.has(JSON.stringify(v)))];
  }
  if (isObj(was) && isObj(now)) {
    const out: Json = { ...now };
    for (const [k, v] of Object.entries(was)) out[k] = k in now ? joined(v, now[k], back) : v;
    return out;
  }
  return back && !some(now) ? was : now;
}

/**
 * The data's half of Undo. As a rule nothing is touched: what somebody saved, changed or threw away since the change stays as it is. Only when the
 * version coming back could not read it, or when what was there is gone, is what was saved before the change brought back, beside what is there
 * now. What there is now is kept in its place, so undoing again has it. True when something was brought back.
 */
export function undone(id: string, html: string): boolean {
  const p = pastOf(id);
  if (!p.was) return false;
  const { now, next, safe } = backTo(id, html, p);
  write(KEY(id), { asks: p.was.asks, was: { asks: p.asks, data: now, whole: p.was.whole }, ...(safe ? { safe } : {}) });
  if (next === now) return false;
  write('d:' + id, next);
  return true;
}
/** What would stand in it after Undo, without doing it: for the picture of it (pieces/Versions.tsx). */
export const asBack = (id: string, html: string): Json => backTo(id, html, pastOf(id)).next;
function backTo(id: string, html: string, p: Past): { now: Json; next: Json; safe?: Json } {
  const now = read<Json>('d:' + id, {});
  if (!p.was) return { now, next: now };
  let next = now;
  let safe = p.safe;
  const why = amiss(p.was.data, next, !!p.was.whole, html);
  if (why) next = joined(p.was.data, next, why === 'gone') as Json;
  // The older copy may be in the shape of another version, so it only helps where hardly anything is left.
  if (safe && amiss(safe, next, true, html) === 'gone') next = joined(safe, next, true) as Json;
  if (safe && !amiss(safe, next, true, html)) safe = undefined; // all of it is back
  return { now, next, safe };
}
