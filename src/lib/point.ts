// "Point at it" (31 December 2026, Julian: take what fits from @peterdev934; "Stop describing the button. Just point at it.",
// https://x.com/peterdev934/status/2137043296648335815): in Customise a tap on the app picks the part to change, and its name goes into the sentence.
// The first half runs in the app's own sealed page and says what was tapped; the second, ours, makes words of it.
//
// What people saved in an app never goes with a change, and the box says so. So a part is called by words that stand in the app's page itself (they
// go with every change as it is); a row of theirs, a number, a name they typed is "the row under “Today”" instead.

/** What the page says was tapped: what sort of thing, the words on it, and the headings over it, nearest first. */
export type Pointed = { what: string; says: string[]; near: string[]; at: string };

/** In the app's page, before its own script, so its buttons do nothing while somebody points. It hears one word from our page and gives one back. */
export const POINT = `<script>(function(){var P=parent,on=false,ring=null,el=null,x0=0,y0=0,C='button,a,[role=button],[role=tab],[role=switch],input,select,textarea,summary,label';
function say(e){return String((e.getAttribute&&e.getAttribute('aria-label'))||e.innerText||e.textContent||'').replace(/\\s+/g,' ').trim()}
function box(e){return e.getBoundingClientRect()}
function pick(t){if(!t||t.nodeType!==1)return null;t=t.closest('svg')||t;var c=t.closest(C),W=innerWidth,H=innerHeight;if(c&&box(c).width*box(c).height<W*H*.6)return c;
if(t===document.body||t===document.documentElement||box(t).width*box(t).height>W*H*.7)return document.body;
for(var e=t;e&&e!==document.body;e=e.parentElement){var r=box(e),s=getComputedStyle(e);if(r.width*r.height>W*H*.7)break;if(/^(H[1-6]|IMG|CANVAS|svg|LI|VIDEO)$/.test(e.tagName))return e;if(e===t&&[].some.call(e.childNodes,function(n){return n.nodeType===3&&n.data.trim()})&&r.height<90)return e;if(r.height>=36&&(s.boxShadow!=='none'||(s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='transparent')||parseFloat(s.borderTopWidth)>0))return e}return t}
function area(e){var r=box(e),g,q;if(e.children.length||e.matches(C)||!e.firstChild)return r;q=getComputedStyle(e);if(q.boxShadow!=='none'||(q.backgroundColor!=='rgba(0, 0, 0, 0)'&&q.backgroundColor!=='transparent'))return r;g=document.createRange();g.selectNodeContents(e);q=g.getBoundingClientRect();return q.width>8?q:r}
function show(){if(!ring||!el)return;var b0=box(el),r=el===document.body?b0:area(el),b=el===document.body,z=ring.style;z.left=(b?4:r.left-4)+'px';z.top=(b?4:r.top-4)+'px';z.width=(b?innerWidth-8:r.width+8)+'px';z.height=(b?innerHeight-8:r.height+8)+'px';z.borderRadius=b?'14px':(parseFloat(getComputedStyle(el).borderTopLeftRadius)||6)+4+'px';z.opacity='1'}
function off(){el=null;if(ring)ring.style.opacity='0'}
function what(e){var n=e.tagName,r=box(e);if(e===document.body)return 'background';if(e.closest('[role=tab],[role=tablist],nav'))return 'tab';if(/^(INPUT|TEXTAREA|SELECT)$/.test(n))return 'box';if(e.matches('button,a,[role=button],[role=switch],summary'))return r.height>110?'card':'button';if(/^H[1-6]$/.test(n))return 'heading';if(/^(svg|IMG|CANVAS|VIDEO)$/.test(n))return r.width<44?'icon':'picture';if(n==='LI')return 'row';if([].some.call(e.childNodes,function(c){return c.nodeType===3&&c.data.trim()}))return /^[^a-z]*\\d[\\d.,:%\\s]*[a-z%]{0,4}$/i.test(say(e))?'number':'words';return r.width>innerWidth*.6&&r.height<96?'row':'card'}
function near(e){var l=[],top=box(e).top;[].forEach.call(document.querySelectorAll('h1,h2,h3,h4,[role=heading]'),function(h){var r=box(h);if(h!==e&&!e.contains(h)&&r.height&&r.top<=top+2&&(h.compareDocumentPosition(e)&4))l.unshift(say(h).slice(0,40))});return l.slice(0,4)}
function one(e){return e.type==='click'||e.type==='pointerdown'||e.type==='touchstart'||e.type==='mousedown'}
function hear(e){if(!on)return;e.stopImmediatePropagation();if(e.type==='click')e.preventDefault();
if(e.type==='pointerdown'){x0=e.clientX;y0=e.clientY;el=pick(e.target);show()}
else if(e.type==='pointercancel'||(e.type==='pointermove'&&el&&Math.abs(e.clientX-x0)+Math.abs(e.clientY-y0)>12))off();
else if(e.type==='click'&&e.isTrusted){el=pick(e.target);if(!el)return;show();on=false;var r=box(el),s=[say(el)].concat([].slice.call(el.querySelectorAll('h1,h2,h3,h4,b,strong,span,p,div'),0,40).filter(function(c){return !c.children.length}).map(say));
P.postMessage({__host:1,op:'pointed',v:{what:what(el),says:s.filter(function(t){return t&&t.length<=40}).slice(0,12),near:near(el),at:r.top<innerHeight*.25?'at the top':r.bottom>innerHeight*.8?'at the bottom':'in the middle'}},'*')}}
['pointerdown','pointermove','pointerup','pointercancel','mousedown','mouseup','touchstart','touchmove','touchend','click','dblclick','contextmenu'].forEach(function(t){addEventListener(t,hear,{capture:true,passive:t!=='click'&&t!=='contextmenu'})});
addEventListener('scroll',show,{capture:true,passive:true});addEventListener('resize',show);
addEventListener('message',function(e){var d=e.data;if(e.source!==P||!d||d.__host!==1||d.op!=='point')return;on=!!(d.v&&d.v.on);if(!on&&!(d.v&&d.v.keep))off();
if(on&&!ring&&document.body){ring=document.createElement('div');ring.setAttribute('aria-hidden','true');ring.style.cssText='position:fixed;z-index:2147483647;pointer-events:none;box-sizing:border-box;border:3px solid;opacity:0;transition:left .18s cubic-bezier(.2,.8,.2,1),top .18s cubic-bezier(.2,.8,.2,1),width .18s cubic-bezier(.2,.8,.2,1),height .18s cubic-bezier(.2,.8,.2,1),opacity .15s';document.body.appendChild(ring)}
if(on){off();ring.style.borderColor=String(d.v.acc||'#0a84ff').slice(0,30)}})})()<\/script>`;

const flat = (s: string): string => s.replace(/&amp;/g, '&').replace(/&#39;|&rsquo;|’/g, '’').replace(/'/g, '’').replace(/\s+/g, ' ');
/** The words of the page itself that it may be called by. Two letters at least, and none that hold a number: those are counted, or theirs. */
const ours = (html: string, l: unknown): string => {
  const page = flat(html);
  const may = (Array.isArray(l) ? l : []).map((x) => flat(String(x)).trim()).filter((x) => x.length > 1 && x.length <= 40 && /\p{L}{2}/u.test(x) && !/[\d<>{}"“”]/.test(x));
  // As words of their own in the page, between marks or quotes: "Mum" in the middle of a script says nothing about who wrote it on the screen.
  return may.find((x) => [...page.matchAll(new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))].some((m) => /[>"’`]\s*$/.test(page.slice(Math.max(0, m.index - 2), m.index)) && /^\s*[<"’`]/.test(page.slice(m.index + x.length, m.index + x.length + 2)))) || '';
};
const NOUN = ['background', 'tab', 'box', 'button', 'card', 'heading', 'icon', 'picture', 'row', 'number', 'words'];
/** “Drink” button, or: button under “Today”, or: button at the bottom. Without "the". */
export function partOf(html: string, v: unknown): { name: string; what: string } | null {
  const p = v as Partial<Pointed> | null;
  const what = String(p?.what);
  if (!p || !NOUN.includes(what)) return null;
  if (what === 'background') return { name: what, what };
  const own = ours(html, p.says);
  if (own) return { name: what === 'words' ? `words “${own}”` : `“${own}” ${what}`, what };
  const over = ours(html, p.near);
  return { name: `${what} ${over ? `under “${over}”` : ['at the top', 'at the bottom'].includes(String(p.at)) ? p.at : 'in the middle'}`, what };
}
/** The part goes into what they have said so far; into an empty box it starts the sentence. */
export const withPart = (text: string, name: string): string => (text.trim() && !LEAD.test(text) ? `${text.trim()} the ${name} ` : `The ${name}: `);
/** Only the part so far, and nothing about it. */
export const LEAD = /^The [^:]{3,90}: ?$/;
/** What is most often wanted of a part, each a whole sentence. */
export const quick = (name: string, what: string): { l: string; say: string }[] =>
  what === 'background'
    ? [{ l: 'Lighter', say: 'Make the background lighter' }, { l: 'Darker', say: 'Make the background darker' }, { l: 'Another colour', say: 'Give the background another colour' }]
    : [
        { l: 'Bigger', say: `Make the ${name} bigger` },
        { l: 'Another colour', say: `Give the ${name} another colour` },
        { l: 'Higher up', say: `Move the ${name} higher up` },
        { l: 'Take it out', say: `Take the ${name} out` },
      ];
