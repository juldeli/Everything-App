// The look check (0.35, Julian, 14 December 2026: "There should be nothing that is ever the default look. Ever. There
// has to be some kind of check for that."). Written rules are only words the AI reads; this measures the finished app.
// The app is opened unseen, in a sealed frame with a host that only reads (peekDoc), and a script measures its first
// screen for the faults that make an app look generated. Each fault comes back as one plain instruction, and the
// journey sends them as one edit before the app is opened. Nothing here costs anything unless a fault is found.

import { peekDoc, conceptOf, type Brought } from './make';
import type { AppFont } from './fonts';

export type Fault = { id: string; say: string };

// Runs inside the app's frame. Kept as plain old JavaScript: it is pasted into the page as it is.
const SCRIPT = `<script>(function(){
function rgba(c){var m=String(c||'').match(/rgba?\\(([^)]+)\\)/);if(!m)return null;var p=m[1].split(/[ ,\\/]+/).filter(Boolean).map(parseFloat);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
function seen(el){var s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden'||parseFloat(s.opacity)<0.05)return false;var r=el.getBoundingClientRect();return r.width>1&&r.height>1&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}
function shown(el){for(var e=el;e&&e.nodeType===1;e=e.parentElement){var s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||parseFloat(s.opacity)<0.05)return false}return true}
function border(s){var w=['Top','Right','Bottom','Left'].map(function(k){var c=rgba(s['border'+k+'Color']);return parseFloat(s['border'+k+'Width'])>0.4&&s['border'+k+'Style']!=='none'&&c&&c.a>0.12});return w}
function label(el){return String(el.getAttribute('aria-label')||el.textContent||'').replace(/\\s+/g,' ').trim().slice(0,30)}
function check(){
var W=innerWidth,H=innerHeight,out=[],all=document.body?document.body.getElementsByTagName('*'):[];
var bodyBg=rgba(getComputedStyle(document.body).backgroundColor);if(!bodyBg||bodyBg.a<0.1)bodyBg=rgba(getComputedStyle(document.documentElement).backgroundColor);
function add(id,say){for(var i=0;i<out.length;i++)if(out[i].id===id)return;out.push({id:id,say:say})}
// 1. The page itself with a frame: lines or round corners at the screen's edges.
[document.documentElement,document.body].concat([].slice.call(all,0,400)).forEach(function(el){if(!el||!seen(el))return;var r=el.getBoundingClientRect();if(r.width<W*0.95||r.height<H*0.85)return;var s=getComputedStyle(el),b=border(s),rad=parseFloat(s.borderTopLeftRadius)+parseFloat(s.borderBottomRightRadius);var sh=s.boxShadow&&s.boxShadow!=='none';var out2=s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0.4;if(b.some(Boolean)||out2||(rad>2&&(sh||b.some(Boolean)||r.left>2||r.right<W-2)))add('page_frame','The page, or a wrapper filling the screen ('+(el.id?'#'+el.id:el.tagName.toLowerCase()+(el.className&&typeof el.className==='string'?'.'+el.className.split(' ')[0]:''))+'), has its own border, outline, shadow or rounded corners, which show as stray lines in the screen\\'s corners. Remove them: the page runs edge to edge with no frame of its own.')});
// 2. Bars along the bottom: a rectangle with gaps at the sides, or lines in its corners.
for(var i=0;i<all.length;i++){var el=all[i],s=getComputedStyle(el);if(s.position!=='fixed'&&s.position!=='sticky'&&s.position!=='absolute')continue;if(!seen(el))continue;var r=el.getBoundingClientRect();if(r.bottom<H-48||r.width<W*0.5||r.height<36||r.height>140)continue;var bg=rgba(s.backgroundColor),filled=(bg&&bg.a>0.2)||(s.backdropFilter&&s.backdropFilter!=='none');var rad=Math.max(parseFloat(s.borderTopLeftRadius),parseFloat(s.borderBottomLeftRadius));var pill=rad>=r.height/2-3;var gaps=r.left>1.5||r.right<W-1.5;var b=border(s);
if(filled&&gaps&&!pill&&!(r.left>=10&&r.right<=W-10&&r.bottom<=H-8&&rad>=14))add('bar_gaps','The bar along the bottom is a rectangle with gaps at its sides. Make it reach both edges and the bottom of the screen with square corners, or make it a fully rounded floating capsule clearly inset from the edges and the bottom.');
if(!gaps&&rad>1&&(b.some(Boolean)||(s.boxShadow&&s.boxShadow!=='none')))add('bar_corners','The bar along the bottom touches both edges but has rounded corners with a border or shadow, which shows as little lines in the bottom corners. Give it square corners and at most one hairline along its top.');}
// 3. Words in a box: a text button with an outline and no fill.
var boxed=[];[].forEach.call(document.querySelectorAll('button,a,[role=button]'),function(el){if(!seen(el)||!shown(el))return;var t=label(el);if(!t||t.length>18||!/[a-z]/i.test(t)||el.querySelector('svg,img'))return;var s=getComputedStyle(el),b=border(s),bg=rgba(s.backgroundColor);if(b.filter(Boolean).length>=3&&(!bg||bg.a<0.15))boxed.push(t)});if(boxed.length)add('boxed_words','These buttons or chips are words inside an outlined box: '+boxed.slice(0,5).map(function(t){return'"'+t+'"'}).join(', ')+'. Make each either plain text in the accent colour (in a header) a filled button, or a chip filled with a soft tint, never an outline around words.');
// 4. Type sizes, the smallest text, emoji as icons.
var sizes={},small=[],emo=[];var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;while(n=walker.nextNode()){var t=n.nodeValue.trim();if(!t)continue;var p=n.parentElement;if(!p||p.closest('svg,script,style,noscript')||!shown(p))continue;var rr=p.getBoundingClientRect();if(rr.width<1||rr.height<1)continue;var fs=Math.round(parseFloat(getComputedStyle(p).fontSize));sizes[fs]=1;if(fs<10&&small.length<3)small.push(t.slice(0,20));if(/\\p{Extended_Pictographic}/u.test(t)&&emo.length<4&&p.closest('button,a,nav,h1,h2,h3,[role=tab],[role=button]'))emo.push(t.slice(0,12))}
var ns=Object.keys(sizes).length;if(ns>9)add('type_sizes','The app uses '+ns+' different text sizes ('+Object.keys(sizes).sort(function(a,b){return a-b}).join(', ')+'px). Use seven at most, all from one scale.');
if(small.length)add('tiny_text','Some text is smaller than 10px (for example "'+small[0]+'"). Nothing smaller than 11px, except labels under tab icons at 10px.');
if(emo.length)add('emoji_icons','Emoji are used as icons on buttons, tabs or titles ('+emo.join(' ')+'). Replace each with a drawn line icon in the app\\'s own style.');
// 5. Something drawn sitting on a control.
var hid=[];[].forEach.call(document.querySelectorAll('button,[role=button],[role=tab],input,select,textarea'),function(el){if(!seen(el)||!shown(el)||hid.length>=3)return;var r=el.getBoundingClientRect();var x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>W||y>H)return;var top=document.elementFromPoint(x,y);if(!top||top===el||el.contains(top)||top.contains(el))return;if(top.closest('svg,canvas,img,picture')||/^(svg|canvas|img)$/i.test(top.tagName)){var t=label(el)||el.getAttribute('placeholder')||el.tagName.toLowerCase();hid.push(t)}});if(hid.length)add('drawing_covers','A drawing sits on top of controls and covers them ('+hid.map(function(t){return'"'+t+'"'}).join(', ')+'). Keep every drawing, and anything that moves, inside an area of its own that no button, field or text overlaps, and make it ignore taps (pointer-events: none).');
// 6. Wider than the screen.
if(document.documentElement.scrollWidth>W+2)add('too_wide','Something on the first screen is wider than the phone, so the page slides sideways. Make everything fit 360 to 430 points wide.');
// 7. Empty space on the first screen.
var rows=new Array(Math.ceil(H/8)).fill(0);function mark(r,any){if(r.width<2||r.height<2||r.bottom<=0||r.top>=H||r.right<=0||r.left>=W)return;if(!any&&r.width*r.height>W*H*0.85)return;for(var y=Math.max(0,Math.floor(r.top/8));y<Math.min(rows.length,Math.ceil(r.bottom/8));y++)rows[y]=1}
var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(n=tw.nextNode()){if(!n.nodeValue.trim())continue;var pe=n.parentElement;if(!pe||pe.closest('script,style,noscript')||!shown(pe))continue;var rg=document.createRange();rg.selectNodeContents(n);[].forEach.call(rg.getClientRects(),function(q){mark(q,true)})}
[].forEach.call(all,function(el){if(!seen(el)||!shown(el))return;var tag=el.tagName.toLowerCase();var s=getComputedStyle(el);var bg=rgba(s.backgroundColor);var own=(bg&&bg.a>0.12&&(!bodyBg||Math.abs(bg.r-bodyBg.r)+Math.abs(bg.g-bodyBg.g)+Math.abs(bg.b-bodyBg.b)>18))||(s.backgroundImage&&s.backgroundImage!=='none')||border(s).some(Boolean);if((tag==='svg'&&!el.parentElement.closest('svg'))||tag==='canvas'||tag==='img'||tag==='input'||tag==='textarea'||tag==='select'||own)mark(el.getBoundingClientRect(),/^(svg|canvas|img)$/.test(tag))});
var empty=0,run=0,longest=0;for(var k=0;k<rows.length;k++){if(!rows[k]){empty++;run++;if(run>longest)longest=run}else run=0}
var share=empty/rows.length;if(share>0.42||longest*8>H*0.3)add('empty_space','About '+Math.round(share*100)+'% of the first screen is empty, with one empty stretch of '+Math.round(longest*8)+' points. Fill the first screen the way the best apps of this kind do: the main thing large, and what they use every day in reach, with no big blank area.');
return out}
function send(){var f=[];try{f=check()}catch(e){f=[{id:'error',say:''}]}try{parent.postMessage({__lint:1,faults:f},'*')}catch(e){}}
if(document.readyState==='complete')setTimeout(send,1400);else addEventListener('load',function(){setTimeout(send,1400)});
})();<\/script>`;

/** The colours every generated app falls back to: a deep navy page with an orange or gold accent. */
export function defaultPalette(html: string): Fault | null {
  const cs = conceptOf(html).colours;
  const hsl = (hex: string) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return null;
    const v = parseInt(m[1], 16);
    const r = (v >> 16) / 255, g = ((v >> 8) & 255) / 255, b = (v & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return { h: 0, s: 0, l };
    const s = d / (1 - Math.abs(2 * l - 1));
    const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: h * 60, s, l };
  };
  const bg = cs[0] ? hsl(cs[0]) : null;
  const acc = cs[1] ? hsl(cs[1]) : null;
  if (!bg || !acc) return null;
  const navy = bg.l < 0.25 && bg.h >= 200 && bg.h <= 250 && bg.s > 0.15;
  const orange = acc.h >= 15 && acc.h <= 50 && acc.s > 0.5;
  return navy && orange
    ? { id: 'navy_orange', say: 'The colours are the dark navy with an orange or gold accent that nearly every generated app uses. Change the page, surfaces and accent to colours taken from the subject\'s own world (keep the meaning of each colour), so it looks like no other app.' }
    : null;
}

/**
 * Opens the app unseen and measures it. Resolves to the faults found (an empty list when it is clean, or when it cannot
 * be measured in time: the check never holds an app back).
 */
export function lintApp(html: string, setup?: Record<string, unknown>, brought?: Brought[] | null, font?: AppFont | null, accent?: string | null): Promise<Fault[]> {
  return new Promise((done) => {
    if (typeof document === 'undefined') return done([]);
    const doc = peekDoc(html, {}, setup, brought, font, accent).replace(/<\/body>(?![\s\S]*<\/body>)/i, SCRIPT + '</body>');
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.style.cssText = 'position:fixed;left:-10000px;top:0;width:390px;height:720px;border:0;opacity:0;pointer-events:none';
    let over = false;
    const end = (faults: Fault[]) => {
      if (over) return;
      over = true;
      removeEventListener('message', on);
      clearTimeout(t);
      f.remove();
      const pal = defaultPalette(html);
      done([...faults.filter((x) => x && typeof x.id === 'string' && x.say), ...(pal ? [pal] : [])]);
    };
    const on = (e: MessageEvent) => {
      if (e.source !== f.contentWindow || !e.data || e.data.__lint !== 1) return;
      end(Array.isArray(e.data.faults) ? e.data.faults.slice(0, 10) : []);
    };
    addEventListener('message', on);
    const t = setTimeout(() => end([]), 6000);
    f.srcdoc = doc;
    document.body.appendChild(f);
  });
}

/** The faults as one request for a change, made as edits. */
export function lintAsk(faults: Fault[]): string {
  return (
    'Fix exactly these faults in how the app looks, and change nothing else (keep every feature, word, colour meaning, saved key and behaviour):\n' +
    faults.map((f, i) => `${i + 1}. ${f.say}`).join('\n')
  );
}
