// How each app looked the last time it was seen (23 December 2026, Julian on going to the library: "it doesn't look clean, it doesn't look
// smooth. Something happens where it looks kind of glitchy"). Every card came with an empty phone, and the apps in them, each a whole page
// that has to start, popped in one after another once the screen had stopped moving. Opening an app showed an empty page for as long.
//
// So a preview that has drawn itself is asked, once, for what it drew: its page as it stands, with none of its scripts. That is kept, and it
// is there from the first moment the next time, in the card and under the app as it opens, until the app itself is up and fades in over it.
//
// It holds what somebody put in the app, so it is treated as the app is: it stays on this phone, in a drawer of its own; it is only ever
// shown in a frame that may do nothing at all (sandbox=""), under the same page rules; and it goes when the app goes (keepStills). A look
// link keeps none. It is a picture and nothing is ever read from it: with no picture there is the app's own colour, as before.
import { createStore, del, entries, set } from 'idb-keyval';
import { useSyncExternalStore } from 'react';
import { LOOK } from '../config';
import { type Cut, pick } from './cuts';
import { STRIP, sealStill } from './make';
import { kitOf } from './kit';
import { read } from './store';

/** `card` is how it stands in a drawn phone, `strip` how it stands on this phone, under our strip, where its own name and its gear are left
 *  out. `of` is the page it is a picture of, `dark` how the phone was, `tint` the colour at its very top, `top` how far down the app starts in a drawn phone (AppPeek). */
export type Still = { card: string; strip: string; of: string; dark: boolean; top: number; over?: number; tint?: string; at?: At; pic?: string; bg?: string; mid?: number; sig?: string };
// `pic`: its best thing for a card of the library's other looks (lib/cuts.ts), '' when it has none, `bg` the colour that stands on, `mid` how far down its page it is, and `sig` what it had
// saved, and on which day, when it was taken. `at`: where the page's main thing stands, on `strip` and on `card`. The app grows out of its card with that
// thing kept in one place (Stage in screens/Lib2.tsx), because the two pages are not laid out the same.
// `over`: how far down the picture under our strip starts on a card of the library, whose phone has round corners (`top` is the same for `card`).
/** Its left edge, its top, and its size (a drawing's width, or a number's letters), on this phone under our strip and in a drawn phone. */
export type At = [number, number, number, number, number, number];
const MOST = 700_000; // letters: an app full of photographs is not kept twice
const all = new Map<string, Still>();
const subs = new Set<() => void>();
const say = () => subs.forEach((f) => f());
const drawer = LOOK || typeof indexedDB === 'undefined' ? null : createStore('everything-stills', 'stills');

let wanted: string[] | null = null; // the apps there are, when that was said before the drawer had been read
const isStill = (v: unknown): v is Still => !!v && typeof v === 'object' && typeof (v as Still).card === 'string' && typeof (v as Still).strip === 'string' && typeof (v as Still).of === 'string' && typeof (v as Still).top === 'number';
if (drawer)
  void entries<string, unknown>(drawer)
    .then((had) => {
      for (const [k, v] of had) if (typeof k === 'string' && !all.has(k) && isStill(v)) all.set(k, v);
      if (wanted) keepStills(wanted);
      say();
    })
    .catch(() => undefined);

const isDark = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches; // what the app itself goes by
/** An app that can be locked has no picture kept of it (23 December 2026, the review of 0.89.0): one from before the PIN was put on showed the
 *  diary's page in the library, and over the whole screen as it opened, until the app itself was up. Its mark is '', and nothing is kept, or
 *  shown, under that. */
const LOCKS = /\bhost\.cover\b|\bPINs?\b|\bpasscode\b/;
/** Which page a picture is of, in a few letters: its length and a sum over it, and the font and colour picked for it. */
export function markOf(html: string, font: string | null, accent: string | null): string {
  return LOCKS.test(html) ? '' : sumOf(html, font, accent);
}
/** The same for its moves, and for its preview on a card: one that can be locked has a picture too, for as long as Everything is open and never written down, and
 *  only while nothing in it has changed since (a PIN put on is such a change). Its preview shows as much. Without one, My Mind's phone was black each time the
 *  library came back, and the app went in and out of its card see-through (Julian's recording, 1 January 2027). */
export const moveMark = (html: string, font: string | null, accent: string | null): string => markOf(html, font, accent) || (html ? HELD + sumOf(html, font, accent) : '');
const HELD = 'held:';
const fresh2 = (id: string, s: Still): boolean => !s.of.startsWith(HELD) || s.sig === sigOf(read('d:' + id, null));
function sumOf(html: string, font: string | null, accent: string | null): string {
  let h = 0;
  for (let i = 0; i < html.length; i += 7) h = (Math.imul(h, 31) + html.charCodeAt(i)) | 0;
  return [html.length, (h >>> 0).toString(36), font || '', accent || ''].join(':');
}

/** The last picture of an app, or none: not one of another version of it, nor one taken in the dark when it is light. */
export function useStill(id: string, of: string): Still | null {
  const s = useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => all.get(id),
  );
  return s && of && s.of === of && s.dark === isDark() && fresh2(id, s) ? s : null;
}
/** The same, once, for whoever is about to move it. */
export const stillNow = (id: string, of: string): Still | null => (hasStill(id, of) ? all.get(id)! : null);
export const hasStill = (id: string, of: string): boolean => !!of && all.get(id)?.of === of && all.get(id)?.dark === isDark() && fresh2(id, all.get(id)!);

/** How far down an app starts in its drawn phone, in its own points (23 December 2026, Julian on the empty band there was at the top, as tall
 *  as the round corner: "It just looks weird"). Right at the top: the page has room of its own over its first words, so they are clear of the
 *  corner, and one that has not says how much it needs (`top` in ASK, above). Never a few points for all: over an app whose top is a block of
 *  colour (Flashcards, Golf) they were a white line. PayV.tsx and Back.tsx lay theirs out the same. */
export const PEEK_TOP = 0;

function forget(id: string): void {
  if (!all.delete(id)) return;
  if (drawer) void del(id, drawer).catch(() => undefined);
  say();
}
/** Forgets the pictures of apps that are gone. Said by Home, where everybody is as soon as one has been removed, or everything reset. */
export function keepStills(ids: string[]): void {
  wanted = ids;
  for (const id of [...all.keys()]) {
    if (ids.includes(id)) continue;
    all.delete(id);
    if (drawer) void del(id, drawer).catch(() => undefined);
  }
}

// What is put in a preview's page (peekDoc's `head`). It is asked twice, before anybody sees it: as wide and as tall as the app is when it is
// open and under our strip, and then as it stands in the drawn phone. Apps work some of their sizes out from the room they have.
// `top`: the fewest points the page has to start below the drawn screen's top so that the round corners (r points) cut into no word or
// small picture. A preview used to start below the whole corner, which left an empty band (Julian, 23 December: "It just looks weird").
const ASK = String.raw`(function(){var P=parent,R=document.documentElement,W=window;R.classList.add('in-strip');
function round(b,r,w){if(b.height<1||b.width<1||b.top>=r||b.bottom<=0)return 0;var x=Math.max(0,Math.min(b.left,w-b.right));if(x>=r)return 0;return r-Math.sqrt(Math.max(0,r*r-(r-x)*(r-x)))+3-b.top}
function top(r){var w=W.innerWidth,m=0,n=0,t=document.createTreeWalker(document.body,4),g=document.createRange(),e;while((e=t.nextNode())&&n<600){if(!e.nodeValue.trim())continue;n++;var p=e.parentElement;if(!p||/^(SCRIPT|STYLE|TEMPLATE)$/.test(p.tagName)||getComputedStyle(p).visibility==='hidden')continue;g.selectNodeContents(e);var c=g.getClientRects();for(var i=0;i<c.length&&i<3;i++)m=Math.max(m,round(c[i],r,w))}
var s=document.querySelectorAll('svg,img');for(var j=0;j<s.length&&j<80;j++){var b=s[j].getBoundingClientRect();if(b.width<=64)m=Math.max(m,round(b,r,w))}return Math.ceil(m)}
var A=null;function shows(e){var s=getComputedStyle(e),b=e.getBoundingClientRect();return b.width>1&&b.height>1&&s.visibility!=='hidden'&&+s.opacity>.05}
function main(){var m=null,a=document.querySelectorAll('svg,canvas,img'),i,b,z,f,e,n=0,t,g;for(i=0;i<a.length&&i<120;i++){e=a[i];if(e.parentElement&&e.parentElement.closest('svg')||!shows(e))continue;b=e.getBoundingClientRect();if(b.width<88||b.height<60||b.top<0||b.top>300||b.width>W.innerWidth+2)continue;z=Math.min(b.width,280)*Math.min(b.height,240)*(1-b.top/700);if(!m||z>m.z)m={e:e,z:z}}
t=document.createTreeWalker(document.body,4);while((g=t.nextNode())&&n<500){e=g.parentElement;if(!g.nodeValue.trim()||!e||/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName)||!shows(e))continue;n++;f=parseFloat(getComputedStyle(e).fontSize);b=e.getBoundingClientRect();if(b.top<0||b.top>300||f<15)continue;z=f*f*(/\d/.test(g.nodeValue)?13:4)*(1-b.top/700);if(!m||z>m.z)m={e:e,z:z,n:g}}return m}
function at(){try{if(!A||!A.e.isConnected||A.n&&!A.n.isConnected||!shows(A.e))A=main();if(!A)return null;var b=A.e.getBoundingClientRect(),g;if(A.n){g=document.createRange();g.selectNodeContents(A.n);b=g.getBoundingClientRect()}return[b.left,b.top,A.n?parseFloat(getComputedStyle(A.e).fontSize):b.width]}catch(x){return null}}
function flat(c){if(/^rgb\(/.test(c))return c;if(!c||/^rgba|transparent/.test(c))return'';var x=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),d;x.fillStyle=c;x.fillRect(0,0,1,1);d=x.getImageData(0,0,1,1).data;return d[3]<250?'':'rgb('+d[0]+', '+d[1]+', '+d[2]+')'}
function tint(){var a=document.elementsFromPoint(W.innerWidth/2,3),i,e,s,m;for(i=0;i<a.length;i++){e=a[i];if(e.ownerSVGElement||e.tagName==='svg'||e.offsetWidth<W.innerWidth*.98&&!e.hasAttribute('data-top'))continue;s=getComputedStyle(e);if(!e.hasAttribute('data-top')&&/gradient/.test(s.backgroundImage)&&(m=s.backgroundImage.match(/rgba?\([^)]*\)/)))return m[0];if(m=flat(s.backgroundColor))return m}return''}
function less(t){var o='',i=0,n=t.length,j,c,p,q,h,s;while(i<n){for(j=i,p=-1,q=0;j<n;j++){c=t[j];if(c==='"'||c==="'"){for(j++;j<n&&t[j]!==c;j++)if(t[j]==='\\')j++}else if(c==='{'){if(!q)p=j;q++}else if(c==='}'){if(--q<1)break}else if(c===';'&&!q)break}
s=t.slice(i,j+1);i=j+1;if(p<0){o+=s;continue}h=t.slice(i-s.length,p).trim();if(/^@media/i.test(h)){if(matchMedia(h.slice(6).trim()).matches)o+=h+'{'+less(s.slice(s.indexOf('{')+1,-1))+'}'}
else if(h[0]==='@')o+=s;else{h=h.replace(/::[\w-]+(\([^)]*\))?|:(before|after)\b/g,'');c=true;try{c=!h||!!document.querySelector(h)}catch(x){}if(c)o+=s}}return o}
function page(){var C=R.cloneNode(true),i,a=R.querySelectorAll('body *'),b=C.querySelectorAll('body *'),x,y;for(i=0;i<a.length&&i<4000;i++){x=a[i].scrollLeft;y=a[i].clientHeight<W.innerHeight*.6?a[i].scrollTop:0;if(!x&&!y)continue;[].forEach.call(b[i].children,function(k){if(k.style)k.style.translate=-x+'px '+-y+'px'})}
a=document.querySelectorAll('canvas'),b=C.querySelectorAll('canvas');for(i=0;i<a.length;i++){var m=document.createElement('img'),k=getComputedStyle(a[i]);m.src=a[i].toDataURL();m.className=a[i].className;m.id=a[i].id;m.setAttribute('style',a[i].getAttribute('style')||'');m.style.width=k.width;m.style.height=k.height;m.style.display=k.display;b[i].replaceWith(m)}
a=document.querySelectorAll('input,textarea,select');b=C.querySelectorAll('input,textarea,select');for(i=0;i<a.length;i++){var f=a[i],o=b[i];if(f.tagName==='TEXTAREA')o.textContent=f.value;else if(f.tagName==='SELECT')[].forEach.call(o.options,function(q,z){q.toggleAttribute('selected',z===f.selectedIndex)});else if(f.type==='checkbox'||f.type==='radio')o.toggleAttribute('checked',f.checked);else if(f.type!=='password')o.setAttribute('value',f.value)}
a=document.querySelectorAll('style');b=C.querySelectorAll('style');for(i=0;i<a.length;i++)try{b[i].textContent=less(a[i].textContent.replace(/\/\*[\s\S]*?\*\//g,''))}catch(x){}
C.querySelectorAll('script').forEach(function(s){s.replaceWith(document.createElement('template'))});return C.outerHTML}
addEventListener('message',function(e){var d=e.data;if(e.source!==P||!d||!d.__still)return;R.classList.toggle('in-strip',d.__still===1);setTimeout(function(){var v='',t=0;try{t=top(+d.r||0)}catch(x){}try{v=d.keep?page():''}catch(x){}P.postMessage({__still:d.__still,v:v,top:t,tint:/^rgb\(/.test(W.__lbg||'')?W.__lbg:tint(),at:d.keep?at():null},'*')},130)})})();`;
// (A row, a ruler or a wheel that the app had rolled is drawn where it stood: a picture without scripts starts each at its beginning, and Weight's ruler said 64 on
// its card and 79 in the app, 31 December 2026.)
// (Of the style sheets only the rules that something on the page goes by are kept, less() above: the picture is a fifth of the size, and is up
// in a fraction of the time, while the old screen stands and waits for it.)
export const stillHead = (html: string): string => `<script>${ASK}</` + 'script>' + `<script>${pick()}</` + 'script>' + (kitOf(html) ? '' : STRIP);

/** How much room an app has when it is open: the phone, less the clock and our strip (.ap-wrap). */
let had: { of: string; w: number; h: number } | null = null;
export function room(): { w: number; h: number } {
  const of = innerWidth + 'x' + innerHeight;
  if (had?.of === of) return had;
  const app = document.getElementById('app');
  const clock = document.createElement('i');
  clock.style.cssText = 'position:absolute;visibility:hidden;width:1px;height:var(--st)';
  app?.append(clock);
  const st = clock.offsetHeight;
  clock.remove();
  const now = { of, w: app?.clientWidth || innerWidth, h: (app?.clientHeight || innerHeight) - st - 60 };
  if (app?.clientWidth && !document.documentElement.hasAttribute('data-kb')) had = now; // (a keyboard makes it shorter for a while)
  return now;
}

/** The app's best thing, taken off its page and stood by itself (pick in lib/cuts.ts). Null when the app never answered. */
const askPic = (frame: HTMLIFrameElement, rows: readonly Cut[]): Promise<{ v: string; bg: string; mid: number } | null> =>
  new Promise((ok) => {
    const win = frame.contentWindow;
    const end = (got: { v: string; bg: string; mid: number } | null) => {
      window.clearTimeout(late);
      window.removeEventListener('message', on);
      ok(got);
    };
    const on = (e: MessageEvent) => {
      const d = e.data as { __pic?: number; v?: unknown; bg?: unknown; mid?: unknown } | null;
      if (win && e.source === win && d && d.__pic) end({ v: typeof d.v === 'string' && d.v.length <= MOST ? d.v : '', bg: typeof d.bg === 'string' && /^(#|rgba?\(|color|linear-gradient\()[^;{}<>"]{0,240}$/.test(d.bg) && !/url/i.test(d.bg) ? d.bg : '', mid: Math.max(0, Math.min(2000, Number(d.mid) || 0)) });
    };
    const late = window.setTimeout(() => end(null), 3000);
    window.addEventListener('message', on);
    win?.postMessage({ __pic: 1, rows }, '*');
  });

/** What an app has saved, in a few letters, and the day: a picture of it stands until either changes. */
const sums = new WeakMap<object, string>();
export function sigOf(data: unknown): string {
  const day = new Date().toDateString();
  if (!data || typeof data !== 'object') return day;
  let s = sums.get(data);
  if (s === undefined) {
    let t = '';
    try {
      t = JSON.stringify(data);
    } catch {
      /* nothing to add up */
    }
    let h = 0;
    const by = Math.max(1, Math.floor(t.length / 40_000)) | 1;
    for (let i = 0; i < t.length; i += by) h = (Math.imul(h, 31) + t.charCodeAt(i)) | 0;
    sums.set(data, (s = t.length + ':' + (h >>> 0).toString(36)));
  }
  return s + ' ' + day;
}

/** Asks a preview that has started, and that nobody can see yet, how it looks. Always answers, within a second and a half whatever the page
 *  does: with how far down it starts, or -1 when the page never said. `keep`: its picture is wanted as well. `bare`: it stands as it does under our strip, and goes on so (the library). */
export async function askStill(frame: HTMLIFrameElement, id: string, of: string, corner: number, keep: boolean, bare: boolean, lib?: { sig: string; rows: readonly Cut[] }): Promise<{ top: number; tint: string }> {
  if (!of) {
    forget(id); // one from before it could be locked goes too
    keep = false;
  }
  const ask = (n: 1 | 2): Promise<{ v: string; top: number; tint: string; at: number[] | null }> =>
    new Promise((ok) => {
      const win = frame.contentWindow;
      const end = (v: string, top: number, tint = '', at: number[] | null = null) => {
        window.clearTimeout(late);
        window.removeEventListener('message', on);
        ok({ v, top, tint, at });
      };
      const on = (e: MessageEvent) => {
        const d = e.data as { __still?: number; v?: unknown; top?: unknown; tint?: unknown; at?: unknown } | null;
        if (win && e.source === win && d && d.__still === n) end(typeof d.v === 'string' && d.v.length <= MOST ? d.v : '', Math.max(0, Math.min(80, Number(d.top) || 0)), /^rgb\(\d{1,3}, \d{1,3}, \d{1,3}\)$/.test(String(d.tint)) ? String(d.tint) : '', Array.isArray(d.at) && d.at.length === 3 && d.at.every((x) => typeof x === 'number' && Math.abs(x) < 3000) && d.at[2] > 4 ? (d.at as number[]) : null);
      };
      const late = window.setTimeout(() => end('', -1), lib ? 3000 : 700); // (nobody is waiting: a slow phone gets its time)
      window.addEventListener('message', on);
      win?.postMessage({ __still: n, r: corner, keep }, '*');
    });
  let strip = '';
  let from: number[] | null = null;
  let over: { top: number; tint: string } | null = null;
  let pic: { v: string; bg: string; mid: number } | null = null;
  if (keep || bare) {
    const { w, h } = room();
    frame.style.width = w + 'px';
    frame.style.height = h + 'px';
    const one = await ask(1);
    strip = one.v;
    from = one.at;
    over = { top: one.top, tint: one.tint };
    if (lib && keep) pic = await askPic(frame, lib.rows);
    if (!bare) frame.style.width = frame.style.height = '';
  }
  const { v, top, tint, at } = !bare || keep ? await ask(2) : { v: '', top: 0, tint: '', at: null };
  if (v && strip) {
    const s: Still = { card: sealStill(v), strip: sealStill(strip), of, dark: isDark(), top, over: over?.top || 0, tint: over?.tint || tint, ...(from && at ? { at: [...from, ...at] as At } : {}), ...(pic && lib ? { pic: pic.v && sealStill(pic.v), bg: pic.bg, mid: pic.mid, sig: lib.sig } : {}) };
    all.set(id, s);
    if (drawer && of.startsWith(HELD)) void del(id, drawer).catch(() => undefined); // one from before it could be locked goes
    else if (drawer) void set(id, s, drawer).catch(() => undefined);
    say();
  }
  if (bare && keep) await ask(1); // it goes on as it was asked first
  return bare && over ? over : { top, tint };
}
