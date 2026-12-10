// Asking the app writer (supabase/functions/make) for a whole mini app, and keeping what comes back.
//
// The answer arrives as it is written, so the screen can show the app taking shape. What comes back is a web page
// written by an AI, so it is never trusted: it only ever runs inside a sealed frame (see frameDoc) that cannot
// reach this app's data, the tools a person has made, or the network.
import { MAKE_URL } from '../config';
import { deviceId } from './ai';
import { read, write } from './store';
import { getSettings } from './track';

export type Ask = { kind: 'build'; wish: string } | { kind: 'change'; wish: string; html: string; ask: string } | { kind: 'repair'; wish: string; html: string; err: string };
export type Made = { ok: true; html: string } | { ok: false; why: string };

/** Strips the code fences a model sometimes wraps its answer in. */
export const tidy = (t: string): string =>
  t
    .replace(/^\s*```(?:html)?\s*/i, '')
    .replace(/```\s*$/, '')
    .trim();

/** Never throws. `onText` is called with everything written so far, each time more arrives. */
export async function writeApp(ask: Ask, onText: (soFar: string) => void, signal?: AbortSignal): Promise<Made> {
  try {
    // Sent as plain text, so the browser does not ask the server's permission first: one trip, not two.
    const r = await fetch(MAKE_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...ask, code: getSettings().invite, device: deviceId() }), signal });
    if (!r.ok) {
      const j = (await r.json().catch(() => null)) as { why?: unknown } | null;
      return { ok: false, why: typeof j?.why === 'string' ? j.why : 'network' };
    }
    let text = '';
    if (r.body && typeof TextDecoderStream === 'function') {
      const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        text += value;
        onText(text);
      }
    } else {
      text = await r.text(); // an older browser: no watching it form, but the app still arrives
      onText(text);
    }
    const html = tidy(text);
    if (/^<!--\s*declined/i.test(html)) return { ok: false, why: /declined:care/i.test(html) ? 'declined_care' : 'declined' };
    if (html.length < 800 || !/<\/html>\s*$/i.test(html) || !/<script[\s>]/i.test(html)) return { ok: false, why: 'cut' };
    return { ok: true, html };
  } catch {
    return { ok: false, why: signal?.aborted ? 'stopped' : 'network' };
  }
}

/** The name the AI gave the app: its <title>, or failing that the name in its opening comment. */
export function nameOf(html: string): string {
  const t = html.match(/<title>([^<]{1,80})<\/title>/i)?.[1] || html.match(/<!--[\s\S]{0,40}?(?:name|app)\s*[:=]\s*([^\n(]{1,60})/i)?.[1] || '';
  return t.replace(/\s+/g, ' ').trim().slice(0, 28);
}

// What the sealed frame may do: draw itself and run its own script. Nothing from outside may load and nothing may be
// sent out, so an AI-written app cannot fetch a thing or pass on what a person types into it.
const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; form-action 'none'; base-uri 'none'">`;
// window.host: the app's only way to save. It talks to the page around the frame, which keeps the values on the
// device under this tool. A script error is passed up too, so a broken app can be sent for repair.
const SHIM = `<script>(function(){var n=0,w={};addEventListener('message',function(e){var d=e.data;if(d&&d.__host===1&&w[d.id]){w[d.id](d.v);delete w[d.id]}});function call(op,k,v){return new Promise(function(r){var id=++n;w[id]=r;parent.postMessage({__host:1,id:id,op:op,k:k,v:v},'*')})}window.host={get:function(k){return call('get',String(k))},set:function(k,v){return call('set',String(k),v===undefined?null:v)}};function up(m){try{parent.postMessage({__host:1,op:'err',m:String(m).slice(0,300)},'*')}catch(e){}}addEventListener('error',function(e){up(e.message||'error')});addEventListener('unhandledrejection',function(e){up((e.reason&&e.reason.message)||e.reason||'error')})})();<\/script>`;

/**
 * The document handed to the frame. `live` adds the way to save and to report errors; without it (while the app is
 * still being written) the page is shown as a picture of itself: its script, unfinished, is cut off and never runs.
 */
export function frameDoc(html: string, live: boolean): string {
  let doc = tidy(html);
  if (!live) {
    const at = doc.search(/<script[\s>]/i);
    if (at >= 0) doc = doc.slice(0, at);
    doc = doc.replace(/<[^>]*$/, ''); // the writing stopped part-way through a tag: leave the half tag out
  }
  const head = CSP + (live ? SHIM : '');
  if (/<head[^>]*>/i.test(doc)) return doc.replace(/<head[^>]*>/i, (h) => h + head);
  if (/<html[^>]*>/i.test(doc)) return doc.replace(/<html[^>]*>/i, (h) => h + '<head>' + head + '</head>');
  return doc.replace(/^(\s*<!doctype html>)?/i, (d) => d + head);
}

export type Concept = { name: string; idea: string; colours: string[] };
/**
 * The note the AI opens with: the app's name, the idea behind it, and its colours. It arrives in the first second or
 * two, long before there is a screen to show, so it is the first thing the person sees. Read as it is written, so a
 * half-written line is shown as far as it has got.
 */
export function conceptOf(soFar: string): Concept {
  const open = soFar.indexOf('<!--');
  if (open < 0 || open > 200) return { name: '', idea: '', colours: [] };
  const shut = soFar.indexOf('-->', open);
  const note = soFar.slice(open + 4, shut < 0 ? open + 1500 : Math.min(shut, open + 1500));
  const line = (key: RegExp): string => (note.match(key)?.[1] || '').replace(/\s+/g, ' ').trim();
  const name = line(/(?:^|\n)\s*(?:NAME|APP)\s*[:=]\s*([^\n]*)/i)
    .split(/\s[—–-]\s|[.(]/)[0]
    .trim()
    .slice(0, 28);
  const idea = line(/(?:^|\n)\s*(?:IDEA|CONCEPT)\s*[:=]\s*([^\n]*)/i).slice(0, 220);
  const pal = note.match(/(?:^|\n)\s*PALETTE\s*[:=]\s*([^\n]*)/i)?.[1] || '';
  const colours = [...new Set((pal.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) || []).map((c) => c.toLowerCase()))].slice(0, 6);
  return { name, idea, colours };
}

/** Black or white, whichever reads on this colour. */
export function inkOn(hex: string): string {
  const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, (c) => c + c) : hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? '#111111' : '#ffffff';
}

/**
 * Is there a first screen to look at yet? The page so far is only worth showing once its body holds real words:
 * some apps are written with an empty body that the script fills in, and a blank frame is worse than none.
 */
export function hasScreen(soFar: string): boolean {
  const from = soFar.search(/<body[\s>]/i);
  if (from < 0) return false;
  const to = soFar.slice(from).search(/<script[\s>]/i);
  const body = to < 0 ? soFar.slice(from) : soFar.slice(from, from + to);
  const words = body
    .replace(/<svg[\s\S]*?(<\/svg>|$)/gi, ' ')
    .replace(/<[^>]*>?/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return words.length >= 40;
}

/** How far the writing has got, from what has arrived: used for the line under the picture. */
export function stageOf(soFar: string): 0 | 1 | 2 | 3 {
  if (/<script[\s>]/i.test(soFar)) return 3;
  if (/<body[\s>]/i.test(soFar)) return 2;
  if (/<style[\s>]/i.test(soFar)) return 1;
  return 0;
}

export const appHtml = (id: string): string => read<string>('app:' + id, '');
/** Saves a new version of an app and keeps the one before it, so a change can be undone. */
export function saveAppHtml(id: string, html: string): void {
  const was = appHtml(id);
  if (was && was !== html) write('app-prev:' + id, was);
  write('app:' + id, html);
}
export const prevHtml = (id: string): string => read<string>('app-prev:' + id, '');
/** Puts the version before back, and keeps the one it replaces in its place: undo, and undo again to redo. */
export function undoApp(id: string): boolean {
  const prev = prevHtml(id);
  if (!prev) return false;
  const now = appHtml(id);
  write('app:' + id, prev);
  write('app-prev:' + id, now);
  return true;
}

// The words an app is being changed with are handed from the tool to the writing screen in memory, never in the address.
let held: { id: string; ask: string } | null = null;
export const holdAsk = (id: string, ask: string): void => void (held = { id, ask });
export const takeAsk = (id: string): string => {
  const a = held && held.id === id ? held.ask : '';
  held = null;
  return a;
};
