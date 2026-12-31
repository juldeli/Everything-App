// The look check (0.35, Julian, 14 December 2026: "There should be nothing that is ever the default look. Ever. There
// has to be some kind of check for that."). Written rules are only words the AI reads; this measures the finished app.
// The app is opened unseen, in a sealed frame with a host that only reads (peekDoc), and a script measures its first
// screen for the faults that make an app look generated. Each fault comes back as one plain instruction, and the
// journey sends them as one edit before the app is opened. Nothing here costs anything unless a fault is found.

import { peekDoc, type Brought } from './make';
import { walkApp } from './walk';
import type { AppFont } from './fonts';
import { FUSSY_JS } from './fussy';
import { LAWS_JS } from './laws';
import { calmOf } from './things';

export type Fault = { id: string; say: string };

// Runs inside the app's frame. Kept as plain old JavaScript: it is pasted into the page as it is.
/** Words cut in two where no hyphen is. A function of its own: lib/many.ts asks it again with things in the app, when a narrow card first has words. */
export const TORN_JS = String.raw`function tornWords(){function seen(e){for(;e&&e.nodeType===1;e=e.parentElement){var c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||parseFloat(c.opacity)<0.05)return false}return true}
var torn=[],tw2=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),tn;while(torn.length<3&&(tn=tw2.nextNode())){var tp=tn.parentElement;if(!tp||tp.closest('svg,script,style,noscript,textarea')||!seen(tp)||/auto|manual/.test(getComputedStyle(tp).hyphens)&&tn.nodeValue.indexOf('\u00ad')>=0)continue;var re=/\p{L}{3,20}/gu,mm;while((mm=re.exec(tn.nodeValue))){var rg=document.createRange();rg.setStart(tn,mm.index);rg.setEnd(tn,mm.index+mm[0].length);var rl=[].filter.call(rg.getClientRects(),function(q){return q.width>0.5});if(rl.length>1&&rl[rl.length-1].top-rl[0].top>rl[0].height*0.6){torn.push(mm[0]);break}}}return torn}`;
export const tornSay = (words: string[]): string => `A word is cut in two at the end of a line: ${words.map((t) => `"${t}"`).join(', ')}. Its column is too narrow, often because a grid put the words in the place meant for the picture. Give the words the wide column, or put fewer things side by side.`;

const BASE = `<script>(function(){
var CV=document.createElement('canvas');CV.width=CV.height=1;var CX=null;try{CX=CV.getContext('2d',{willReadFrequently:true})}catch(e){}
var CRE=/(?:rgba?|color|oklab|oklch|lab|lch|hsla?|hwb)\\([^()]*\\)|#[0-9a-fA-F]{3,8}\\b|\\btransparent\\b/;
// A computed colour can be rgb() or, from color-mix(), color(srgb ...) or oklab(...): those are read by painting one pixel.
function rgba(c){var m=String(c||'').match(CRE);if(!m)return null;var t=m[0],k=t.match(/^rgba?\\(([^)]+)\\)$/);if(k){var p=k[1].split(/[ ,\\/]+/).filter(Boolean).map(parseFloat);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}if(!CX)return null;try{if(window.CSS&&CSS.supports&&!CSS.supports('color',t))return null;CX.clearRect(0,0,1,1);CX.fillStyle='#000';CX.fillStyle=t;CX.fillRect(0,0,1,1);var d=CX.getImageData(0,0,1,1).data;return{r:d[0],g:d[1],b:d[2],a:d[3]/255}}catch(e){return null}}
function seen(el){var s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden'||parseFloat(s.opacity)<0.05)return false;var r=el.getBoundingClientRect();return r.width>1&&r.height>1&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}
function shown(el){for(var e=el;e&&e.nodeType===1;e=e.parentElement){var s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||parseFloat(s.opacity)<0.05)return false}return true}
function border(s){var w=['Top','Right','Bottom','Left'].map(function(k){var c=rgba(s['border'+k+'Color']);return parseFloat(s['border'+k+'Width'])>0.4&&s['border'+k+'Style']!=='none'&&c&&c.a>0.12});return w}
function label(el){return String(el.getAttribute('aria-label')||el.textContent||'').replace(/\\s+/g,' ').trim().slice(0,30)}
${TORN_JS}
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
// 4b. A word cut in two where no hyphen is ("Rad / ish / es" in a narrow card, 30 December 2026).
var torn=tornWords();
if(torn.length)add('torn_word',${JSON.stringify(tornSay(['@']))}.replace('"@"',torn.map(function(t){return'"'+t+'"'}).join(', ')));
// 5. Something drawn sitting on a control.
var hid=[];[].forEach.call(document.querySelectorAll('button,[role=button],[role=tab],input,select,textarea'),function(el){if(!seen(el)||!shown(el)||hid.length>=3)return;var r=el.getBoundingClientRect();var x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>W||y>H)return;var top=document.elementFromPoint(x,y);if(!top||top===el||el.contains(top)||top.contains(el))return;if(top.closest('.ui-tabbar,.ui-fab'))return;if(top.closest('svg,canvas,img,picture')||/^(svg|canvas|img)$/i.test(top.tagName)){var t=label(el)||el.getAttribute('placeholder')||el.tagName.toLowerCase();hid.push(t)}});if(hid.length)add('drawing_covers','A drawing sits on top of controls and covers them ('+hid.map(function(t){return'"'+t+'"'}).join(', ')+'). Keep every drawing, and anything that moves, inside an area of its own that no button, field or text overlaps, and make it ignore taps (pointer-events: none).');
// 6. Wider than the screen.
if(document.documentElement.scrollWidth>W+2)add('too_wide','Something on the first screen is wider than the phone, so the page slides sideways. Make everything fit 360 to 430 points wide.');
// 7. Empty space on the first screen.
var rows=new Array(Math.ceil(H/8)).fill(0);function mark(r,any){if(r.width<2||r.height<2||r.bottom<=0||r.top>=H||r.right<=0||r.left>=W)return;if(!any&&r.width*r.height>W*H*0.85)return;for(var y=Math.max(0,Math.floor(r.top/8));y<Math.min(rows.length,Math.ceil(r.bottom/8));y++)rows[y]=1}
var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(n=tw.nextNode()){if(!n.nodeValue.trim())continue;var pe=n.parentElement;if(!pe||pe.closest('script,style,noscript')||!shown(pe))continue;var rg=document.createRange();rg.selectNodeContents(n);[].forEach.call(rg.getClientRects(),function(q){mark(q,true)})}
[].forEach.call(all,function(el){if(!seen(el)||!shown(el))return;var tag=el.tagName.toLowerCase();var s=getComputedStyle(el);var bg=rgba(s.backgroundColor);var own=(bg&&bg.a>0.12&&(!bodyBg||Math.abs(bg.r-bodyBg.r)+Math.abs(bg.g-bodyBg.g)+Math.abs(bg.b-bodyBg.b)>18))||(s.backgroundImage&&s.backgroundImage!=='none')||border(s).some(Boolean);if((tag==='svg'&&!el.parentElement.closest('svg'))||tag==='canvas'||tag==='img'||tag==='input'||tag==='textarea'||tag==='select'||own)mark(el.getBoundingClientRect(),/^(svg|canvas|img)$/.test(tag))});
var empty=0,run=0,longest=0;for(var k=0;k<rows.length;k++){if(!rows[k]){empty++;run++;if(run>longest)longest=run}else run=0}
var share=empty/rows.length;if(share>0.42||longest*8>H*0.3)add('empty_space','About '+Math.round(share*100)+'% of the first screen is empty, with one empty stretch of '+Math.round(longest*8)+' points. Fill the first screen the way the best apps of this kind do: the main thing large, and what they use every day in reach, with no big blank area. Add only what works when it is tapped, never the same thing twice.');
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
/*MORE*/return out}
function send(){var f=[];try{f=check()}catch(e){f=[{id:'error',say:''}]}try{parent.postMessage({__lint:1,faults:f},'*')}catch(e){}}
if(document.readyState==='complete')setTimeout(send,1400);else addEventListener('load',function(){setTimeout(send,1400)});
})();<\/script>`;

// 13 to 21. Borrowed parts (16 December 2026, from the unslop skills in a video Julian sent: Limora's unslop and
// heydamir's unslop): gradient text, coloured glows and blobs, loops on things that are not live, a gradient hero with
// nothing drawn in it, no picture at all, an empty part that is grey words alone, exclamation marks, a greeting for a
// heading, sales talk, and labels in capitals. Written with String.raw, so the backslashes here are the script's own.
// The peek stops every CSS animation (peekDoc), so loops are read from the style sheets, as check 10 reads growth.
const MORE = String.raw`function q(t){return '"'+t+'"'}
function hsl(c){var r=c.r/255,g=c.g/255,b=c.b/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return{h:0,s:0,l:l};var s=d/(1-Math.abs(2*l-1)),h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return{h:h*60,s:s,l:l}}
function cols(str){var o=[],re=/(?:rgba?|color|oklab|oklch|lab|lch|hsla?|hwb)\([^()]*\)/g,m;while((m=re.exec(str||'')))o.push(rgba(m[0]));return o.filter(Boolean)}
function nm(el){return el.id?'#'+el.id:el.tagName.toLowerCase()+(el.className&&typeof el.className==='string'&&el.className.trim()?'.'+el.className.trim().split(/\s+/)[0]:'')}
function art(el){return !!(el.closest&&el.closest('svg,canvas'))}
function sat(c){return Math.max(c.r,c.g,c.b)-Math.min(c.r,c.g,c.b)}
function own(el){return [].map.call(el.childNodes,function(x){return x.nodeType===3?x.nodeValue:''}).join('').replace(/\s+/g,' ').trim()}
function texts(fn){var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),x;while((x=tw.nextNode())){var t=x.nodeValue.replace(/\s+/g,' ').trim();if(!t)continue;var pe=x.parentElement;if(!pe||pe.closest('script,style,noscript,textarea,svg')||!shown(pe))continue;var r=pe.getBoundingClientRect();if(r.width<1||r.height<1||r.bottom<0||r.top>H)continue;if(fn(t,pe,r)===false)return}}
var gt=[];[].forEach.call(all,function(el){if(gt.length>=2||!seen(el)||!shown(el)||art(el))return;var s=getComputedStyle(el);if((s.webkitBackgroundClip==='text'||s.backgroundClip==='text')&&s.backgroundImage!=='none'){var t=label(el);if(t)gt.push(t)}});
if(gt.length)add('gradient_text','Some words are filled with a gradient ('+gt.map(q).join(', ')+'). Give them one solid colour: the ink, or the accent where they must stand out.');
function glows(str,min){if(!str||str==='none')return false;var ps=str.split(/,(?![^(]*\))/);for(var i=0;i<ps.length;i++){var p=ps[i];if(/inset/.test(p))continue;var c=cols(p)[0];if(!c||c.a<0.12||sat(c)<=60)continue;var ns=p.replace(/(?:rgba?|color|oklab|oklch|lab|lch|hsla?|hwb)\([^()]*\)/,'').match(/-?\d*\.?\d+px/g)||[];if(ns.length>=3&&parseFloat(ns[2])>=min)return true}return false}
var gl=[];[].forEach.call(all,function(el){if(gl.length>=3||!seen(el)||!shown(el)||art(el))return;var s=getComputedStyle(el),b=el.getBoundingClientRect();if(glows(s.boxShadow,6)||glows(s.textShadow,4)){gl.push(nm(el));return}var f=s.filter||'',m=/drop-shadow\((.*)\)/.exec(f);if(m&&glows(m[1],6)){gl.push(nm(el));return}var bl=/blur\((\d*\.?\d+)px\)/.exec(f);if(bl&&parseFloat(bl[1])>=12&&b.width>=60&&b.height>=60){var bg=rgba(s.backgroundColor);if((bg&&bg.a>0.2&&sat(bg)>50)||/gradient/.test(s.backgroundImage))gl.push(nm(el)+' (a blurred blob)')}});
if(gl.length)add('glow','Some parts glow with coloured light ('+gl.join(', ')+'): a coloured shadow, a coloured glow round text, or a blurred blob of colour, which is the look of a generated app. Take the glow off: depth from a lighter surface or a small soft neutral shadow, colour only from the drawing and the accent.');
var lp=[];function keep(el){if(el&&el.nodeType===1&&lp.indexOf(el)<0)lp.push(el)}
try{[].forEach.call(document.styleSheets,function(sh){var rs;try{rs=sh.cssRules}catch(e){return}(function walk(list){[].forEach.call(list||[],function(r){if(!r.selectorText){if(r.cssRules&&!(r.media&&!matchMedia(r.media.mediaText).matches))walk(r.cssRules);return}if(!r.style)return;var st=r.style,a=(st.animation||'')+' '+(st.animationIterationCount||'');if(!/infinite/.test(a)||/spin|rot|load|busy|progress/i.test(st.animationName||st.animation||''))return;var els;try{els=document.querySelectorAll(r.selectorText.replace(/::?[a-z-]+(\([^)]*\))?/gi,''))}catch(e){return}[].forEach.call(els,keep)})})(rs)})}catch(e){}
[].forEach.call(all,function(el){var a=el.getAttribute('style');if(a&&/infinite/.test(a)&&!/spin|rot/i.test(a))keep(el)});
try{(document.getAnimations?document.getAnimations():[]).forEach(function(an){try{if(an.effect.getTiming().iterations===Infinity)keep(an.effect.target)}catch(e){}})}catch(e){}
var CALM=document.documentElement.hasAttribute('data-calm');
var dots=[],moving=[];lp.forEach(function(el){if(!seen(el)||!shown(el)||el.closest('[role=progressbar],[role=status],[aria-busy=true]'))return;var tag=el.tagName.toLowerCase(),b=el.getBoundingClientRect(),s=getComputedStyle(el);if(art(el)&&tag!=='svg')return;if(b.width<=20&&b.height<=20&&b.width>=3&&(tag==='svg'||parseFloat(s.borderTopLeftRadius)>=Math.min(b.width,b.height)*0.4)){dots.push(nm(el));return}if(tag==='svg'||tag==='canvas'||tag==='img')return;var t=own(el);if(t.length>1||el.matches('button,a,[role=button],[role=tab],input,label')||el.closest('button,a,[role=button],[role=tab]')||el.querySelector('h1,h2,h3,p,button,input'))moving.push(nm(el)+(t.length>1?' '+q(t.slice(0,24)):''))});
if(dots.length)add('pulse_dot','A small dot pulses or blinks on a loop ('+dots.slice(0,3).join(', ')+'), which says something is live or recording, but nothing is running yet. Keep it still, and let it move only while something really runs (a timer counting, a recording).');
if(moving.length)add('loop_text','Words, buttons or a card move on a loop ('+moving.slice(0,3).join(', ')+'). Keep text, buttons and cards still: the one endless movement on the first screen is a small detail inside the main drawing.');
var gh='';[document.body].concat([].slice.call(all,0,400)).forEach(function(el){if(gh||!el||!seen(el)||!shown(el)||art(el))return;var b=el.getBoundingClientRect();if(b.top>H*0.5||b.width<W*0.85||b.height<110)return;var s=getComputedStyle(el);if(!/gradient/.test(s.backgroundImage))return;var hs=cols(s.backgroundImage).filter(function(c){return c.a>0.5}).map(hsl).filter(function(h){return h.s>0.3&&h.l>0.12&&h.l<0.92}),multi=false;for(var i=0;i<hs.length&&!multi;i++)for(var j=i+1;j<hs.length;j++){var dh=Math.abs(hs[i].h-hs[j].h);if(Math.min(dh,360-dh)>=25){multi=true;break}}if(!multi)return;var drawn=[].some.call(el.querySelectorAll('svg,img,canvas'),function(d){if(d.parentElement&&d.parentElement.closest('svg'))return false;var r=d.getBoundingClientRect();return r.width>=64&&r.height>=64&&shown(d)});if(!drawn)gh=nm(el)});
if(gh)add('gradient_hero','The top of the first screen ('+gh+') is a gradient from one colour to another with nothing drawn in it, the commonest generated hero. '+(CALM?'Use one flat colour from the look there, or the plain ground.':'Draw a scene from the app\'s own world there (its WORLD and DRAW lines), edge to edge with a calm open part for the words, or use one deep colour from the look with the picture on it.'));
function pic(min){return [].filter.call(document.querySelectorAll('svg,img,canvas,video,picture,[style*="url("]'),function(d){if(d.parentElement&&d.parentElement.closest('svg'))return false;if(!shown(d))return false;var r=d.getBoundingClientRect();return r.width>=min&&r.height>=min&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W})}
// The calm level (26 December 2026): the AI draws no picture. A chart, a ring or a board is a few shapes in the app's own colours; a drawn thing is many shapes in many colours, or a scene from side to side.
if(CALM){var art3=[];[].forEach.call(document.querySelectorAll('svg'),function(v){if(art3.length>=3||v.closest('.ui-i,.ui-ring,.ui-line,.ui-bars,.ui-cal,.ui-week,[data-game]')||(v.parentElement&&v.parentElement.closest('svg')))return;var r=v.getBoundingClientRect();if(!shown(v)||r.width<28||r.height<28)return;var f={},n=0,bent=0;[].forEach.call(v.querySelectorAll('path,circle,ellipse,polygon,rect'),function(x){var c=getComputedStyle(x),k=c.fill!=='none'?c.fill:c.stroke;if(!k||k==='none'||!parseFloat(c.opacity))return;f[k]=1;n++;if(x.tagName==='ellipse'||(x.tagName==='path'&&c.fill!=='none'&&/[cqsa]/i.test(x.getAttribute('d')||'')))bent++});if(!v.querySelector('text')&&n>=5&&(bent>=3&&Object.keys(f).length>=3||bent>=2&&Object.keys(f).length>=4))art3.push(nm(v)+' ('+Math.round(r.width)+' by '+Math.round(r.height)+')')});
if(art3.length)add('drew_it','The app shows a picture it drew itself ('+art3.join(', ')+'). Take each one out. Where the thing itself matters, put one object from the list in its place (<img class="ui-thing" src="thing:apple" alt="" width="40" height="40">, by its exact name); where the list has no such thing, put nothing there and close the gap. Charts, rings and dials stay.')}
var big=pic(64);if(!CALM&&!big.length)add('no_picture','There is no picture on the first screen. Draw the app\'s main scene or object from its own world (its WORLD and DRAW lines) where people look first, large and in colour, the way the best apps of its kind have one.');
var EMPTY=/^(no [a-z][^.]{0,40}(yet|here)\b|nothing (here|yet|logged|added|saved|to show)|you haven.?t [^.]{0,40}yet|your [^.]{1,30} will (appear|show) here)/i,small2=pic(36),bare=[];
texts(function(t,pe,r){if(!EMPTY.test(t)||pe.closest('button,a,[role=button]')||parseFloat(getComputedStyle(pe).fontSize)<16)return;var near=small2.some(function(d){var x=d.getBoundingClientRect(),dy=x.bottom<r.top?r.top-x.bottom:x.top>r.bottom?x.top-r.bottom:0;return dy<=140&&Math.min(x.right,r.right)-Math.max(x.left,r.left)>-24});if(!near)bare.push(t.slice(0,40));if(bare.length>=2)return false});
if(!CALM&&bare.length)add('bare_empty','An empty part says so in words alone ('+bare.map(q).join(', ')+'). Put a small drawing of what will go there beside the words, in the app\'s drawing style, with the button that adds the first one.');
// Nobody starts at nought (Julian, 22 December; checked on every new app since the 24th, tests/streaks.py had it for ours only): a big 0, £0 or 0% before
// the first entry. Left alone: a clock at 0:00, a score, a game, and a count that stands beside its own plus and minus.
var zero=[];if(!document.querySelector('[data-game]')&&!document.documentElement.hasAttribute('data-game')&&document.documentElement.getAttribute('data-calm')!=='game')texts(function(t,pe,r){if(zero.length>=2||pe.closest('button,a,[role=button]')||parseFloat(getComputedStyle(pe).fontSize)<20)return;if(!/^[^\d]{0,2}0([.,]0+)?\s*(%|[a-z]{0,8})?$/i.test(t)&&!/^0 (of|\/)/.test(t))return;if(r&&(r.top>=H||r.bottom<=0))return;
var box=pe.parentElement||pe,wrap=box.parentElement&&box.parentElement.getBoundingClientRect().height<160?box.parentElement:box,said=(wrap.textContent||'').replace(/\s+/g,' ').trim();if(/(^|[^a-z])(scores?|points?|lives|goals?|rounds?|level|wins?)(?![a-z])/i.test(said.slice(0,80)))return;
var step=[].some.call(wrap.querySelectorAll('button,[role=button]'),function(b){var l=((b.getAttribute('aria-label')||'')+' '+(b.textContent||'')).trim();return /^[+\u2212\u2013-]|\b(plus|minus|one more|one less|more|less|fewer|count)\b/i.test(l)});if(!step)zero.push((t+' '+said.replace(t,'').trim()).slice(0,40))});
if(zero.length)add('noughts','The first screen opens on a nought ('+zero.map(q).join(', ')+'), which reads as failing before they have begun. Until there is an entry, show in that same place what they are heading for or the first thing to do, in the same size and style, and let the figure take over with the first entry. Never a 0, £0 or 0%.');
// A drawing made of a part that is nowhere on the page draws nothing (25 December 2026: plants without pots). Hidden screens count too.
var lost=[];[].forEach.call(document.querySelectorAll('svg use'),function(u){var h=(u.getAttribute('href')||u.getAttribute('xlink:href')||'');if(h.charAt(0)!=='#'||h.length<2||lost.length>=4||lost.indexOf(h)>=0||u.closest('.ui-i')||document.getElementById(h.slice(1)))return;lost.push(h)});
if(lost.length)add('lost_drawing',CALM?'Some icons are not in the kit ('+lost.join(', ')+'), so nothing shows. Use one of the kit\'s own icon names in each place.':'Some drawings use a part that is nowhere on the page ('+lost.join(', ')+'), so that part is not drawn. Add each one as a symbol with that id to a hidden svg at the top of the body, drawn in the app\'s style.');
var sh=[],gr=[],hy=[],GREET=/^(welcome( back)?\b|let.?s (get started|go|begin|do this)|hey there|hi there|hello there|ready to (start|begin|go))/i,HYPE=/\b(supercharge|seamless(ly)?|unlock your|level up|next level|game[- ]chang|effortless(ly)?|skyrocket|unleash|revolutioni[sz]e|crush your goals)\b/i;
texts(function(t,pe){if(sh.length<3&&/[a-z0-9]!(\s|$|["'”’)])/i.test(t))sh.push(t.slice(0,40));if(!gr.length&&GREET.test(t)&&parseFloat(getComputedStyle(pe).fontSize)>=20)gr.push(t.slice(0,40));if(hy.length<2&&HYPE.test(t))hy.push(t.slice(0,40))});
if(sh.length)add('shouty','Some words end in an exclamation mark ('+sh.map(q).join(', ')+'). Say each thing calmly and plainly, with no exclamation marks anywhere in the app.');
if(gr.length)add('greeting','The heading greets them ('+q(gr[0])+') instead of naming the screen. Make it say what the screen is (the app\'s name, the day, or what is on it), with no greeting.');
if(hy.length)add('hype','Some words sell instead of saying what the app does ('+hy.map(q).join(', ')+'). Say plainly what each thing does for them.');
var cp=[];[].forEach.call(all,function(el){if(cp.length>=4||!seen(el)||!shown(el)||art(el))return;if(getComputedStyle(el).textTransform!=='uppercase')return;var t=own(el);if(t.replace(/[^a-z]/gi,'').length<4)return;cp.push(t.slice(0,24))});
if(cp.length>=2)add('caps_labels','Labels are set in capitals ('+cp.slice(0,3).map(q).join(', ')+'). Write them in sentence case at normal letter spacing, a little bolder or quieter in colour if they need to stand apart.');
function tbox(fn){var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),x;while((x=tw.nextNode())){var t=x.nodeValue.replace(/\s+/g,' ').trim();if(t.length<2)continue;var pe=x.parentElement;if(!pe||pe.closest('script,style,noscript,textarea,svg,canvas,.ui-toast')||!shown(pe))continue;var rg=document.createRange();rg.selectNodeContents(x);var rs=rg.getClientRects();for(var i=0;i<rs.length;i++){var r=rs[i];if(r.width<2||r.height<4||r.bottom<0||r.top>H)continue;if(fn(t,pe,r)===false)return}}}
function sideScroll(el){for(var e=el;e&&e!==document.body;e=e.parentElement){var s=getComputedStyle(e);if(/(auto|scroll)/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+2)return true}return false}
var ed=[];tbox(function(t,pe,r){if(ed.length>=3)return false;if(((r.left<12&&r.right>0)||(r.right>W-12&&r.left<W))&&!sideScroll(pe)&&ed.indexOf(t.slice(0,24))<0)ed.push(t.slice(0,24))});
if(ed.length)add('edge_text','Words run to the very edge of the screen ('+ed.map(q).join(', ')+'). Keep every word at least 16 points in from both sides, the page margin, even in a big title or in a band that runs edge to edge.');
var pst=document.createElement('style');pst.textContent='svg,svg *{pointer-events:visiblePainted!important}';document.head.appendChild(pst);
function op(el,svg){var o=1;for(var e=el;e&&e!==svg.parentElement;e=e.parentElement){var s=getComputedStyle(e);o*=parseFloat(s.opacity)||0;if(e===el)o*=Math.max(parseFloat(s.fillOpacity),s.stroke&&s.stroke!=='none'?parseFloat(s.strokeOpacity):0)}return o}
function drawn(x,y,ta){var st=document.elementsFromPoint(x,y);for(var i=0;i<st.length;i++){var e=st[i];if(!(e instanceof SVGGraphicsElement)||e.tagName.toLowerCase()==='svg')continue;var svg=e.ownerSVGElement;if(!svg||svg.closest('.ui-i,.ui-line,.ui-bars,.ui-ring,button,[role=button]'))continue;var a=svg.getBoundingClientRect(),b=e.getBoundingClientRect();if(a.width*a.height<900||b.width*b.height>=a.width*a.height*0.5||b.width*b.height>=ta*12)continue;if(op(e,svg)<0.3)continue;return e}return null}
var od=[];tbox(function(t,pe,r){if(od.length>=3)return false;if(r.height>60||r.width<8)return;var n=0,k=0,ta=r.width*r.height,one=undefined;for(var a=0;a<5;a++)for(var b=0;b<2;b++){var x=r.left+r.width*(0.1+0.2*a),y=r.top+r.height*(0.3+0.4*b);if(x<0||y<0||x>W||y>H)continue;n++;var e=drawn(x,y,ta);if(e)k++;one=one===undefined?e:one===e?one:null}if(one&&k===n){var bb=one.getBoundingClientRect();if(bb.width*bb.height>=ta*4)return}if(n&&k>=3&&k/n>=0.3&&od.indexOf(t.slice(0,24))<0)od.push(t.slice(0,24))});
pst.remove();
if(od.length)add('text_on_drawing','Words are written across a drawing ('+od.map(q).join(', ')+'), so they are hard to read and the drawing is spoiled. Give the words an open, calm part of the scene, or move them beside or under the drawing; never across its details.');
// 22 to 27. Small faults real apps never have (fussy.ts, shared with the tap check).
try{fussyCheck(null).forEach(function(f){add(f.id,f.say)})}catch(e){}
// The laws of layout (laws.ts, 21 December 2026): every element, measured from the page, whether or not anyone reported it.
try{lawsCheck(document.body).forEach(function(f){add('law_'+f.law,f.say)})}catch(e){}
`;
const SCRIPT = BASE.replace('/*MORE*/', () => FUSSY_JS + '\n' + LAWS_JS + '\n' + MORE);

/** The whole unseen copy of the app with the measuring script in it (also used by the look check's own tests). */
export function lintDoc(html: string, setup?: Record<string, unknown>, brought?: Brought[] | null, font?: AppFont | null, accent?: string | null): string {
  return peekDoc(calmOf(html) ? html.replace(/<html\b/i, `<html data-calm="${calmOf(html)}"`) : html, {}, setup, brought, font, accent).replace(/<\/body>(?![\s\S]*<\/body>)/i, () => SCRIPT + '</body>');
}

/**
 * Opens the app unseen and measures it. Resolves to the faults found (an empty list when it is clean, or when it cannot
 * be measured in time: the check never holds an app back).
 */
export async function lintApp(html: string, setup?: Record<string, unknown>, brought?: Brought[] | null, font?: AppFont | null, accent?: string | null, opts?: { walk?: boolean }): Promise<Fault[]> {
  // The first screen standing still, and (unless asked not to) every control tapped (walk.ts), side by side.
  const [still, taps] = await Promise.all([standApp(html, setup, brought, font, accent), opts?.walk === false ? Promise.resolve([] as Fault[]) : walkApp(html, setup, brought, font, accent)]);
  const theirs = theirWords(setup, brought);
  return [...still, ...taps.filter((t) => !still.some((x) => x.id === t.id))].map((f) => ({ ...f, say: plainFault(f.say, theirs) }));
}

/** What the person typed or brought in while the app was made: the hidden copy shows it, so a fault could quote it. */
export function theirWords(setup?: Record<string, unknown>, brought?: Brought[] | null): string[] {
  const out = new Set<string>();
  const eat = (v: unknown, deep: number): void => {
    if (out.size > 5000 || deep > 5) return;
    if (typeof v === 'string' || typeof v === 'number') {
      const s = String(v).replace(/\s+/g, ' ').trim().toLowerCase();
      if (s.length >= 3) out.add(s.slice(0, 90));
    } else if (Array.isArray(v)) v.forEach((x) => eat(x, deep + 1));
    else if (v && typeof v === 'object') Object.values(v).forEach((x) => eat(x, deep + 1));
  };
  eat(setup, 0);
  (brought || []).forEach((b) => eat(b.rows, 0));
  return [...out];
}

/**
 * A fault without anything of theirs in it (22 December 2026): the faults go to the AI as one request for a change, and the
 * screens where they type say their answers and rows are "not sent anywhere". Quotes may be cut short, so either way round.
 */
export function plainFault(say: string, theirs: string[]): string {
  if (!theirs.length) return say;
  return say.replace(/"([^"]{1,120})"/g, (all, q: string) => {
    const s = q.replace(/\s+/g, ' ').trim().toLowerCase();
    return theirs.some((t) => s.includes(t) || (s.length >= 3 && t.includes(s))) ? 'some words' : all;
  });
}

function standApp(html: string, setup?: Record<string, unknown>, brought?: Brought[] | null, font?: AppFont | null, accent?: string | null): Promise<Fault[]> {
  return new Promise((done) => {
    if (typeof document === 'undefined') return done([]);
    const doc = lintDoc(html, setup, brought, font, accent);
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
      done([...faults.filter((x) => x && typeof x.id === 'string' && x.say)]);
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
    'Fix exactly these faults in how the app looks and works, and change nothing else (keep every feature, word, colour meaning, saved key and behaviour):\n' +
    faults.map((f, i) => `${i + 1}. ${f.say}`).join('\n')
  );
}
