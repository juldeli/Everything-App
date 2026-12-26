// What a card in the library shows of each app (?lib=1, 23 December 2026; LIB in src/config.ts). Julian, of the library: "It really needs to be
// reworked. It doesn't look clean at all."
//
// A card's picture is wide and low, and an app's page is tall and narrow. A piece cut out of the page starts in the middle of a line or ends
// through a drawing, whatever the piece, and is another piece on every size of phone. So nothing is cut out: the app's own best thing, with
// what somebody has put in it, is taken off its page whole and stood in the middle of a picture of its own colour. It is the app's own ring,
// glass or card, drawn by the app itself from what is saved: nothing is made up, and nothing is drawn by us.
//
// Each row says which part of the page that is, best first, the first that is there being the one: with entries in it, then new and empty.
// `on` is what stays (the first of each that can be seen; "x*3" is the first three), everything else goes. `full`: the part is a card with a
// colour of its own, which then fills the picture to its edges. `css` is for the wide picture (402 by 188.5 of the app's own points, a card's
// 354 by 166), `small` for the little one of a long library (264 by 180, a card's 120 by 82).
//
// lib/still.ts asks for it (pick() runs in the app's own sealed page, as ASK there does) and keeps it. tests/lib2.py takes all of them, empty and
// full, at three widths, and fails on a word or a drawing that is not whole.
import type { ModelId } from './models';

export type Cut = { on: readonly string[]; full?: 1; css?: string; small?: string };
/** The picture's own size in points, and the small one's. */
export const CUT = { w: 402, h: 188.5 } as const;
export const CUT_S = { w: 264, h: 180.4 } as const;

const zoom = (sel: string, z: number, s = z): Pick<Cut, 'css' | 'small'> => ({ css: `${sel}{zoom:${z}}`, small: `${sel}{zoom:${s}}` });
const W = 'width:370px!important;';

// (A function, and so is the script below: what nothing calls is then left out of the iPhone app, words and all.)
export const cuts = (): Record<ModelId, readonly Cut[]> => ({
  // The calm looks (25 December 2026) have one plain main thing at the top, which the page's own measuring finds by itself: only those it does not suit have a row.
  baby: [{ on: ['.bb-tile*2'], css: 'body{flex-direction:row!important;gap:12px}.bb-tile{width:172px!important;height:160px!important;margin:0!important}', small: '.bb-tile+.bb-tile{display:none!important}.bb-tile{width:190px!important}' }],
  books: [{ on: ['#now .bk-cv'], css: '.bk-cv,.bk-cv svg{width:112px!important;height:162px!important;margin:0!important}' }, { on: ['#shelf .none'], css: '.none{width:340px!important;margin:0!important}', small: '.none{width:230px!important}' }],
  brief: [
    { on: ['.mb-now'], full: 1, css: '.mb-now{padding:0 24px!important;display:flex!important;align-items:center;zoom:1.05}', small: '.mb-now{padding:0!important;justify-content:center!important}.mb-now>:nth-child(n+2){display:none!important}' },
    { on: ['.mb-where svg'], ...zoom('.mb-where svg', 1.9, 1.8) },
  ],
  budget: [{ on: ['#wallet.new'], css: `#wallet{${W}margin:0!important}#wallet [data-add]{display:none!important}`, small: '#wallet{width:230px!important}#wallet b{font-size:40px!important}' }],
  chores: [
    { on: ['.ch-me*2'], css: 'body{flex-direction:row!important;gap:12px}.ch-me{width:172px!important;height:159px!important;margin:0!important}', small: '.ch-two>*~* .ch-me{display:none!important}' },
    { on: ['.ch-all>div'], css: '.ch-all>div{width:auto!important;margin:0!important;zoom:1.36;display:flex;gap:6px}', small: '.ch-all>div>span:nth-child(n+3){display:none!important}.ch-all>div{zoom:1.6}' },
  ],
  calories: [],
  countdown: [],
  fasting: [],
  flashcards: [{ on: ['#hero-stk'], css: '#hero-stk{width:350px!important;margin:0!important;zoom:.64}', small: '#hero-stk{zoom:.6}' }],
  focus: [],
  golf: [],
  habits: [{ on: ['.hb-it*1'], css: `.hb-it{${W}margin:0!important}`, small: '.hb-tr{display:none!important}.hb-it{width:auto!important;background:none!important;box-shadow:none!important;padding:0!important;display:grid!important;place-items:center}body{justify-content:center!important}.hb-act{position:static!important;margin:0 auto!important;width:120px!important;height:120px!important}.hb-act svg{width:60px!important;height:60px!important}' }],
  intervals: [],
  journal: [
    { on: ['#ask .jn-faces'], css: `.jn-faces{${W}margin:0!important;zoom:1.02}.jn-fbtn b{font-size:14px}`, small: '.jn-fbtn b,.jn-fbtn:nth-child(n+4){display:none!important}.jn-faces{width:230px!important;grid-template-columns:repeat(3,1fr)!important}' },
  ],
  meals: [],
  meditate: [{ on: ['.md-hero'], full: 1, css: '.md-top,.md-hero .ui-btn{display:none!important}.md-hero{padding:0!important;min-height:0!important;display:flex!important;align-items:center}.md-course{padding:0 26px!important;min-height:0!important}', small: '.md-course p,.md-cbar{display:none!important}.md-course h1{font-size:30px!important;line-height:34px!important}' }],
  periods: [],
  planner: [
    { on: ['.pl-now'], css: '.pl-now{width:362px!important;margin:0!important;padding:16px 18px!important}.pl-now .op{display:none!important}.pl-now h2{font-size:22px!important}.pl-now button{pointer-events:none}', small: '.pl-now{width:236px!important}.pl-now footer,.pl-now small span+span{display:none!important}' },
    { on: ['.pl-empty svg'], ...zoom('.pl-empty svg', 1.4, 1.35) },
  ],
  pregnancy: [{ on: ['.pg-first .art'], css: '.pg-first .art{width:164px!important;height:164px!important;margin:0!important}', small: '.pg-first .art{width:156px!important;height:156px!important}' }],
  quit: [],
  revision: [{ on: ['.rv-ex>**2'], css: 'body{flex-direction:row!important;gap:10px}[data-lb-on]{width:170px!important;height:152px!important;flex:none!important}', small: '[data-lb-on]+[data-lb-on],[data-lb-on]~[data-lb-on]{display:none!important}' }],
  running: [{ on: ['.rn-badge*3'], css: 'body{flex-direction:row!important;gap:26px}.rn-badge{width:90px!important;height:100px!important}', small: '.rn-plan~.rn-plan .rn-badge{display:none!important}' }],
  savings: [{ on: ['.sv-thing', '.sv-thing~b.n'], css: 'body{flex-direction:row!important;gap:16px}.sv-thing,.sv-thing>*{width:150px!important;height:150px!important;margin:0!important;flex:none}b.n{width:auto!important;margin:0!important;font-size:42px!important}', small: 'b.n{display:none!important}' }],
  shopping: [
    { on: ['.sp-rows .sp-row*2'], css: '.sp-row{width:350px!important}', small: 'body{flex-direction:row!important;gap:14px}.sp-row{width:auto!important;padding:0!important;min-height:0!important;border:0!important;background:none!important}.sp-row>:not(img){display:none!important}.sp-row img{width:104px!important;height:104px!important;margin:0!important}' },
    { on: ['.sp-empty svg'], ...zoom('.sp-empty svg', 1.38, 1.3) },
  ],
  skincare: [{ on: ['.sk-step .bt*4'], css: 'body{flex-direction:row!important;gap:10px}.bt{width:82px!important;height:112px!important}', small: '.sk-step~.sk-step .bt{display:none!important}.bt{width:104px!important;height:132px!important}' }],
  sleep: [{ on: ['.sl-ask svg.moon'], ...zoom('.sl-ask svg.moon', 1.9, 1.8) }],
  split: [],
  subs: [],
  todo: [
    { on: ['.td-row:not(.done)*2'], css: '.td-row{width:352px!important}.td-star{display:none!important}', small: '.td-row{width:236px!important}.td-meta{display:none!important}.td-row .bd b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' },
    { on: ['.td-empty svg'], ...zoom('.td-empty svg', 1.36, 1.3) },
  ],
  water: [],
  weight: [{ on: ['.wt-empty .ic'], ...zoom('.wt-empty .ic', 1.8, 1.7) }],
  workouts: [],
});

/** The rows for one of our own, or none, and then the page is measured. */
let table: Record<string, readonly Cut[]> | null = null;
export const cutsFor = (id: string): readonly Cut[] => ((table ||= cuts()), Object.hasOwn(table, id) ? table[id] : []);

// ---------- what runs in the app's page ----------
// Asked with {__pic: 1, rows}, under our strip, before anybody sees the page (askStill in lib/still.ts): answers with the picture, a page of its
// own with nothing in it that runs. What was left out leaves its empty box behind, so a rule that counts ("the second of its kind") still does.
// An app the AI wrote has no row. For one of those the page is measured: the largest drawing or number under its title, the card it stands in if
// that is small enough, and how much it has to shrink or may grow. When there is neither, the answer says so, and the card draws the app's mark.
export const pick = (): string => String.raw`(function(){var P=parent,R=document.documentElement;
function box(e){return e.getBoundingClientRect()}
function seen(e){var r=box(e),s=getComputedStyle(e);return r.width>1&&r.height>1&&r.left<innerWidth&&r.right>0&&s.visibility!=='hidden'&&+s.opacity>.05}
function all(q){var m=/^(.*)\*(\d+)$/.exec(q),n=m?+m[2]:1,a=document.querySelectorAll(m?m[1]:q),o=[],i;for(i=0;i<a.length&&o.length<n;i++)if(seen(a[i]))o.push(a[i]);return o}
function solid(c){return c&&c!=='transparent'&&!/rgba\(.*,\s*0(\.\d+)?\)$/.test(c)}
function under(e){for(;e;e=e.parentElement){var c=getComputedStyle(e);if(/gradient/.test(c.backgroundImage)&&!/url/.test(c.backgroundImage)&&box(e).width>=innerWidth*.7)return c.backgroundImage;if(solid(c.backgroundColor))return c.backgroundColor}return '#ffffff'}
function tint(c){if(/gradient/.test(c)){var f=/rgb\((\d+), (\d+), (\d+)\)/.exec(c);if(!f||+f[1]*.3+ +f[2]*.59+ +f[3]*.11<150)return c;c=f[0]}var m=/(\d+)[, ]+(\d+)[, ]+(\d+)/.exec(c),d=R.getAttribute('data-seed')||'';if(!m)return c;if(!/^#[0-9a-f]{6}$/i.test(d))d='#6b7280';var l=(+m[1]*.3+ +m[2]*.59+ +m[3]*.11),w=+m[1]>249&&+m[2]>249&&+m[3]>249;
return l>150?'linear-gradient(155deg,color-mix(in srgb,'+d+(w?' 6%,':' 2%,')+c+'),color-mix(in srgb,'+d+(w?' 20%,':' 17%,')+c+'))':'linear-gradient(155deg,color-mix(in srgb,#fff 11%,'+c+'),'+c+' 75%)'}
function auto(){var i,e,r,s,W=innerWidth,best=null,top=0,t=document.querySelector('h1,h2,header');if(t&&seen(t)&&box(t).top<120)top=box(t).bottom-4;
var a=document.querySelectorAll('svg,canvas,img');for(i=0;i<a.length&&i<200;i++){e=a[i];if(!seen(e))continue;r=box(e);if(r.top<top||r.top>640||r.width<88||r.height<66||r.height>430||r.width>W+2)continue;if(e.parentElement&&e.parentElement.closest('svg'))continue;s=Math.min(r.width,300)*Math.min(r.height,260)*(1-r.top/2200);if(!best||s>best.s)best={e:e,s:s}}
var w=document.createTreeWalker(document.body,4),n=0,k;while((k=w.nextNode())&&n<700){if(!/\d/.test(k.nodeValue))continue;n++;e=k.parentElement;if(!e||/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName)||!seen(e))continue;r=box(e);var f=parseFloat(getComputedStyle(e).fontSize);if(f<34||r.top<top||r.top>560)continue;s=f*f*13*(1-r.top/2200);if(!best||s>best.s)best={e:e,s:s,n:1}}
if(!best)return null;e=best.e;var on=e,full=0,p,c;for(p=e.parentElement;p&&p!==document.body;p=p.parentElement){r=box(p);if(r.height>345||r.height>r.width*1.05||(t&&p.contains(t))||r.top<top-6)break;c=getComputedStyle(p);on=p;if(r.width>=W*.8&&(solid(c.backgroundColor)||/gradient|url/.test(c.backgroundImage))&&(parseFloat(c.borderTopLeftRadius)>5||under(p)!==under(p.parentElement))){full=r.height>104&&r.top>=0?1:0;break}}
r=box(on);var z=Math.min(1.5,160/r.height,364/r.width),b=box(e),y=Math.min(1.9,148/b.height,236/b.width);
if(full){z=Math.max(.5,Math.min(1.06,188/r.height));return{on:[on],row:{full:1,css:'[data-lb-on]{zoom:'+z.toFixed(3)+'!important}',small:'[data-lb-on]{zoom:'+(z*.71).toFixed(3)+'!important}'}}}
if(!best.n&&on!==e&&!/\d/.test(on.textContent)){on=e;r=box(e);z=Math.min(1.5,160/r.height,364/r.width)}
return{on:[on],row:{css:'[data-lb-on]{width:'+Math.ceil(r.width)+'px!important;zoom:'+z.toFixed(3)+'}',small:'[data-lb-on]{width:'+Math.ceil(r.width)+'px!important;zoom:'+Math.min(y,164/r.height,248/r.width).toFixed(3)+'}'}}}
function split(t){var o=[],i=0,s=0,d=0,n=t.length,c,q;for(;i<n;i++){c=t[i];if(c==='/'&&t[i+1]==='*'){q=t.indexOf('*/',i+2);if(q<0)break;if(!d&&!t.slice(s,i).trim())s=q+2;i=q+1}else if(c==='"'||c==="'"){for(i++;i<n&&t[i]!==c;i++)if(t[i]==='\\')i++}else if(c==='{'){d++}else if(c==='}'){if(!--d){o.push(t.slice(s,i+1));s=i+1}}else if(c===';'&&!d)s=i+1}return o}
function rules(t,N){var o='';split(t).forEach(function(r){var i=r.indexOf('{'),h=r.slice(0,i).replace(/\/\*[^]*?\*\//g,'').trim(),k=true;if(/^@media/i.test(h)){h=h.slice(6).trim();if(!/reduced-motion/.test(h)&&matchMedia(h).matches)o+=rules(r.slice(i+1,r.lastIndexOf('}')),N);return}if(/^@(-\w+-)?keyframes/i.test(h))return;if(h[0]!=='@'){h=h.replace(/::[\w-]+(\([^)]*\))?|:(before|after)\b/g,'');try{k=!h.trim()||[].some.call(N.querySelectorAll(h),function(e){return!e.hasAttribute('data-lb-off')})}catch(x){}}if(k)o+=r.trim()+'\n'});return o}
function pic(rows){var got=null,row=null,i,j,e;for(i=0;i<rows.length&&!got;i++){var g=[];for(j=0;j<rows[i].on.length;j++)g=g.concat(all(rows[i].on[j]));if(g.length){got=g;row=rows[i]}}
if(!got){var a=auto();if(!a)return{v:''};got=a.on;row=a.row}
var y0=1e9,y1=0;got.forEach(function(x){var r=box(x);y0=Math.min(y0,r.top);y1=Math.max(y1,r.bottom)});var marks=[],bg=tint(under(row.full?got[0]:got[0].parentElement||got[0]));got.forEach(function(x){x.setAttribute('data-lb-on','');marks.push(x);for(e=x.parentElement;e&&e!==R;e=e.parentElement)if(!e.hasAttribute('data-lb-way')){e.setAttribute('data-lb-way','');marks.push(e)}});
var C=R.cloneNode(true),b1=document.body.querySelectorAll('canvas'),b2=C.querySelector('body').querySelectorAll('canvas');for(i=0;i<b1.length;i++){try{var m=document.createElement('img'),q=getComputedStyle(b1[i]);m.src=b1[i].toDataURL();m.className=b1[i].className;m.id=b1[i].id;m.setAttribute('style',b1[i].getAttribute('style')||'');m.style.width=q.width;m.style.height=q.height;if(b1[i].hasAttribute('data-lb-on'))m.setAttribute('data-lb-on','');b2[i].replaceWith(m)}catch(x){}}
var f1=document.body.querySelectorAll('input,textarea'),f2=C.querySelector('body').querySelectorAll('input,textarea');for(i=0;i<f1.length;i++)if(f1[i].type!=='password')f2[i].setAttribute('value',f1[i].value);
marks.forEach(function(x){x.removeAttribute('data-lb-on');x.removeAttribute('data-lb-way')});
C.querySelectorAll('[data-lb-way]').forEach(function(w){[].slice.call(w.children).forEach(function(k){if(k.hasAttribute('data-lb-way')||k.hasAttribute('data-lb-on'))return;if(/^(SCRIPT|STYLE|TEMPLATE|LINK)$/.test(k.tagName))return k.remove();var h=k.cloneNode(false);h.setAttribute('data-lb-off','');h.removeAttribute('src');k.replaceWith(h)});[].slice.call(w.childNodes).forEach(function(k){if(k.nodeType===3)k.remove()})});
C.querySelectorAll('script,template,link,noscript,iframe').forEach(function(s){s.remove()});C.querySelector('head').querySelectorAll('style').forEach(function(s){s.remove()});
var N=document.implementation.createHTMLDocument('');N.replaceChild(N.importNode(C,true),N.documentElement);var css='',L=document.querySelectorAll('style');for(i=0;i<L.length;i++)css+=rules(L[i].textContent,N);
var want={},far=[],m2=/(?:href="|url\((?:&quot;|"|')?)#([\w-]+)/g,h2=C.outerHTML+css;while((e=m2.exec(h2)))if(!want[e[1]]){want[e[1]]=1;if(!C.querySelector('#'+CSS.escape(e[1]))){m=document.getElementById(e[1]);if(m)far.push(m.outerHTML)}}if(far.length){m=document.createElement('div');m.innerHTML='<svg style="position:absolute!important;width:0!important;height:0!important">'+far.join('')+'</svg>';C.querySelector('body').appendChild(m.firstChild)}
var own='html,body{margin:0!important;padding:0;width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;overflow:hidden!important}html,body{background:'+bg+'!important}html{font-size:'+getComputedStyle(R).fontSize+'}body{position:relative!important;box-sizing:border-box!important;display:flex!important;flex-direction:column;align-items:center!important;justify-content:center!important;transform:none!important}body::before,body::after,[data-lb-way]:not(body)::before,[data-lb-way]:not(body)::after{content:none!important}[data-lb-off]{display:none!important}[data-lb-way]:not(body){display:contents!important}[data-lb-on]{flex:none;margin:0;opacity:1;transform:none;max-width:none!important}'+(row.full?'[data-lb-on]{overflow:hidden!important;position:fixed!important;inset:0!important;width:auto!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;border-radius:0!important;border:0!important;box-shadow:none!important;box-sizing:border-box!important;zoom:1!important}svg[data-lb-on],img[data-lb-on]{width:100%!important;height:100%!important}':'')+(row.css||'')+(row.small?'@media (max-width:300px){'+row.small+'}':'');
var st=C.ownerDocument.createElement('style');st.textContent=css+own;C.querySelector('head').appendChild(st);return{v:'<!doctype html>'+C.outerHTML,bg:bg,mid:Math.round((y0+y1)/2)}}
addEventListener('message',function(e){var d=e.data;if(e.source!==P||!d||!d.__pic)return;R.classList.add('in-strip');setTimeout(function(){var a={v:''};try{a=pic(d.rows||[])}catch(x){a.no=String(x)}P.postMessage({__pic:1,v:a.v,bg:a.bg||'',mid:a.mid||0,no:a.no||''},'*')},130)});window.__lbpic=pic})();`;
