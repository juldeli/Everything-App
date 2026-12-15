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
// 8. A ring crowded: words reaching its edge, or a drawing inside it with the number.
var trs=[];var tw2=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(n=tw2.nextNode()){if(!n.nodeValue.trim())continue;var pe2=n.parentElement;if(!pe2||pe2.closest('script,style,noscript,svg')||!shown(pe2))continue;var rg2=document.createRange();rg2.selectNodeContents(n);[].forEach.call(rg2.getClientRects(),function(q){if(q.width>1&&q.height>1&&q.bottom>0&&q.top<H)trs.push({r:q,n:n})})}
var rings=[];[].forEach.call(document.querySelectorAll('circle'),function(c){if(!shown(c))return;var b=c.getBoundingClientRect();if(b.width<110||Math.abs(b.width-b.height)>4)return;var sw=parseFloat(getComputedStyle(c).strokeWidth)||0;var k=b.width/(2*(parseFloat(c.getAttribute('r'))||b.width/2));rings.push({x:b.left+b.width/2,y:b.top+b.height/2,r:b.width/2-(sw*k)/2-(sw*k)/2,svg:c.ownerSVGElement})});
[].forEach.call(all,function(el){if(!seen(el)||!shown(el))return;var b=el.getBoundingClientRect();if(b.width<110||Math.abs(b.width-b.height)>4)return;var st=getComputedStyle(el);if(parseFloat(st.borderTopLeftRadius)<b.width*0.45&&st.borderTopLeftRadius.indexOf('%')<0)return;rings.push({x:b.left+b.width/2,y:b.top+b.height/2,r:b.width/2-(parseFloat(st.borderTopWidth)||0),svg:null})});
var crowd=[],inner=0;rings.forEach(function(g){trs.forEach(function(t){var q=t.r,cx=q.left+q.width/2,cy=q.top+q.height/2;if(Math.hypot(cx-g.x,cy-g.y)>g.r)return;var out1=[[q.left,q.top],[q.right,q.top],[q.left,q.bottom],[q.right,q.bottom]].some(function(p){return Math.hypot(p[0]-g.x,p[1]-g.y)>g.r*0.97});if(out1&&crowd.length<3)crowd.push(t.n.nodeValue.trim().slice(0,30))});[].forEach.call(document.querySelectorAll('svg,img,canvas'),function(d){if(d===g.svg||(d.parentElement&&d.parentElement.closest('svg'))||!shown(d))return;var b=d.getBoundingClientRect();if(b.width<20||b.width>g.r*1.6)return;if(Math.hypot(b.left+b.width/2-g.x,b.top+b.height/2-g.y)<g.r*0.8)inner++})});
if(crowd.length)add('ring_crowd','Words inside a ring reach its edge ('+crowd.map(function(t){return'"'+t+'"'}).join(', ')+'). Inside a ring put only the big number, exactly centred, and at most a two-word label right under it; anything longer goes under the ring.');
if(inner)add('ring_drawing','A drawing sits inside a ring with the number, pushing the number off centre. Take the drawing out of the ring: the ring holds the number alone, exactly centred.');
// 9. Words on top of words.
function vis(t){var q=t.r,x=q.left+q.width/2,y=q.top+q.height/2;if(x<0||y<0||x>W||y>H)return false;var top=document.elementFromPoint(x,y),pe3=t.n.parentElement;if(!top||!(top===pe3||pe3.contains(top)||top.contains(pe3)))return false;for(var e=pe3;e&&e.nodeType===1;e=e.parentElement)if(parseFloat(getComputedStyle(e).opacity)<0.5)return false;for(var e2=pe3;e2&&e2.nodeType===1;e2=e2.parentElement){var ps=getComputedStyle(e2).position;if(ps==='fixed'||ps==='sticky')return false}return true}var vtr=trs.filter(vis);var hits=[];for(var a=0;a<vtr.length&&hits.length<3;a++)for(var c=a+1;c<vtr.length&&hits.length<3;c++){if(vtr[a].n===vtr[c].n)continue;var A=vtr[a].r,B=vtr[c].r;var ox=Math.min(A.right,B.right)-Math.max(A.left,B.left),oy=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(ox>3&&oy>Math.min(A.height,B.height)*0.3)hits.push(vtr[a].n.nodeValue.trim().slice(0,20)+'" and "'+vtr[c].n.nodeValue.trim().slice(0,20))}
if(hits.length)add('text_overlap','Text sits on top of other text ("'+hits[0]+'"). Give each its own space so nothing overlaps at 360 to 430 points wide.');
// 10. Something that grows with transform, which makes no room for itself.
var grow=[];try{[].forEach.call(document.styleSheets,function(sh){var rules;try{rules=sh.cssRules}catch(e){return}[].forEach.call(rules||[],function(r){if(!r.selectorText||!r.style||grow.length>=2)return;if(/:(hover|active|focus)/.test(r.selectorText))return;var m=/scale\\((\\d*\\.?\\d+)/.exec(r.style.transform||'');if(!m||parseFloat(m[1])<1.06)return;var els;try{els=document.querySelectorAll(r.selectorText.replace(/::?[a-z-]+(\\([^)]*\\))?/g,'').replace(/\\.(in|on|active|open|grow|big)\\b/g,''))}catch(e){return}[].some.call(els,function(el){var cs=getComputedStyle(el);var w=parseFloat(cs.width)||el.offsetWidth,h=parseFloat(cs.height)||el.offsetHeight;if(w>=80&&h>=80){grow.push(r.selectorText+' to '+m[1]+' times');return true}return false})})})}catch(e){}
if(grow.length)add('grow_overlap','Something grows with transform: scale ('+grow.join('; ')+'), which makes no room for itself, so at its largest it covers the text above and below. Give it a box as big as its largest size and grow it inside that box, so nothing around it moves or is covered.');
// 11. Corners that do not match: a filled box round at one end and square at the other (Julian, 15 December).
var mix='';[].forEach.call(all,function(el){if(mix||!seen(el)||!shown(el))return;var r=el.getBoundingClientRect();if(r.width<120||r.height<60||r.top<-1||r.bottom>H+1||r.left<-2||r.right>W+2)return;var s=getComputedStyle(el);if(s.position==='fixed')return;var bg=rgba(s.backgroundColor);if(!((bg&&bg.a>0.12)||(s.backgroundImage&&s.backgroundImage!=='none')||border(s).some(Boolean)))return;var rad=['borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius'].map(function(k){return Math.min(parseFloat(s[k])||0,r.height/2)});if(Math.max.apply(null,rad)>=8&&Math.min.apply(null,rad)<2)mix=(el.id?'#'+el.id:el.tagName.toLowerCase()+(el.className&&typeof el.className==='string'?'.'+el.className.split(' ')[0]:''))});
if(mix)add('mixed_corners','A box ('+mix+') is rounded at one end and square at the other, which looks unfinished. Give all four corners the same treatment: all rounded, or all square when it runs edge to edge.');
// 12. A page that scrolls only a little.
var tiny='';[document.scrollingElement].concat([].slice.call(all,0,600)).forEach(function(el){if(tiny||!el)return;var s=getComputedStyle(el);if(el!==document.scrollingElement){if(!/auto|scroll/.test(s.overflowY)||!seen(el)||!shown(el))return;var r=el.getBoundingClientRect();if(r.height<200||r.width<W*0.6)return}var x=el.scrollHeight-el.clientHeight;if(x>1&&x<60)tiny=String(x)});
if(tiny)add('tiny_scroll','The first screen scrolls by only '+tiny+' points, so it gives a little when dragged. Make it fit exactly (less space at its bottom, or slightly tighter spacing), so it does not scroll at all.');
// 13. The home bar (0.43): a capsule floats over the top right of every app inside Everything. The app says it leaves
// room for it (data-host on <html>) and keeps that corner clear: nothing to tap or read under it.
var R=document.documentElement;if(!R.hasAttribute('data-host'))add('host_room','Put data-host="1" on the <html> element, and keep the top right corner clear: inside Everything a capsule about 190 points wide floats over the top 52 points at the right (its size is in var(--host-cap) and var(--host-top), and <html> gets the class in-host). The top row holds the title on the left with any buttons right after the title, never at the right edge; a fixed top bar pads its right side by var(--host-cap).');
else{R.classList.add('in-host');R.style.setProperty('--host-cap','190px');R.style.setProperty('--host-top','52px');var under=[];[].forEach.call(all,function(el){if(under.length>=3||!seen(el)||!shown(el))return;var tap=el.matches('button,a,input,select,[role=button]');var txt=[].some.call(el.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()});if(!tap&&!txt)return;if(!tap&&el.closest('button,a,[role=button]'))return;var r=el.getBoundingClientRect();if(txt&&!tap){var g=document.createRange();g.selectNodeContents(el);r=g.getBoundingClientRect()}if(r.width<4||r.width>W*0.8||r.right<=W-190||r.top>=51||r.bottom<=1)return;under.push(label(el))});R.classList.remove('in-host');if(under.length)add('host_corner','These sit under the capsule that floats at the top right inside Everything: '+under.map(function(t){return'"'+t+'"'}).join(', ')+'. When <html> has the class in-host, move them out of the top 52 points at the right (var(--host-top), var(--host-cap)): put buttons right after the title, and give a fixed top bar padding-right: var(--host-cap).')}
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
