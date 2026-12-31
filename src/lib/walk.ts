// The tap check (17 December 2026, Julian: "there needs to be more effort put into every single button, every single
// animation, every single pixel"). The look check (lint.ts) measures an app's first screen standing still; this one uses
// it. Before an app the AI wrote opens, it is opened unseen in a sealed frame with a host that only reads, and a script
// inside it taps every control on the first screen, and every control in the first sheets and screens those open, the way
// tests/apps.py walks the hand-made apps. It finds what testers kept finding by hand: a button that does nothing, a label
// squeezed onto two or three lines (his Christmas app's "Still to buy" chip became a circle), a control cut off by the box
// it sits in (its "All" chip), a tap that swaps the whole screen with no movement (its Gifts and Plans), a tap that throws,
// words spilling out of their box, and a second settings button beside the strip's. Each comes back as one plain
// instruction, sent with the look check's as one edit.

import { peekDoc, STRIP, type Brought } from './make';
import { gameOf } from './kit';
import type { AppFont } from './fonts';
import type { Fault } from './lint';
import { FUSSY_JS } from './fussy';
import { LAWS_JS, SAME_JS } from './laws';

// Runs inside the app's frame, as it is: plain JavaScript (async functions and promises, nothing newer).
export const WALK = String.raw`<script>(function(){
var W=innerWidth,H=innerHeight,T0=Date.now(),LIMIT=9000,RM=false;try{RM=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
var early=(window.__early||[]).slice(0,1);var errs=[];addEventListener('error',function(e){errs.push(String(e.message||'error').slice(0,140))});
addEventListener('unhandledrejection',function(e){var r=e.reason;errs.push(String((r&&r.message)||r||'error').slice(0,140))});
var calls=0;function wrapHost(){var h=window.host;if(!h||h.__w)return;h.__w=1;Object.keys(h).forEach(function(k){var f=h[k];if(typeof f==='function')h[k]=function(){calls++;return f.apply(h,arguments)}});if(h.location)['start','stop'].forEach(function(k){var f=h.location[k];if(typeof f==='function')h.location[k]=function(){calls++;return f.apply(h.location,arguments)}})}
wrapHost();
// Taps that answer with sound, speech, a buzz or a copy change nothing on screen: they count as doing something.
try{if(window.speechSynthesis){var SP=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=function(u){calls++;try{return SP(u)}catch(e){}}}}catch(e){}
try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText=function(){calls++;return Promise.resolve()}}}catch(e){}
try{if(navigator.vibrate){navigator.vibrate=function(){calls++;return true}}}catch(e){}
try{['AudioContext','webkitAudioContext'].forEach(function(k){var A=window[k];if(!A)return;var P=A.prototype;['createOscillator','createBufferSource','resume'].forEach(function(m){var f=P[m];if(typeof f==='function')P[m]=function(){calls++;return f.apply(this,arguments)}})})}catch(e){}
addEventListener('hashchange',function(){calls++});
var muts=0;try{new MutationObserver(function(l){muts+=l.length}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true})}catch(e){}
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(a&&!/^#/.test(a.getAttribute('href')||'')){e.preventDefault();calls++}},true);
document.addEventListener('submit',function(e){e.preventDefault();calls++},true);
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function cs(el){return getComputedStyle(el)}
function shown(el){for(var e=el;e&&e.nodeType===1;e=e.parentElement){var s=cs(e);if(s.display==='none'||s.visibility==='hidden'||parseFloat(s.opacity)<0.05)return false}return true}
function onScreen(r){return r.width>=12&&r.height>=12&&r.bottom>2&&r.top<H-2&&r.right>2&&r.left<W-2}
function label(el){return String(el.getAttribute('aria-label')||el.textContent||el.getAttribute('title')||'').replace(/\s+/g,' ').trim().slice(0,28)}
function hit(el){var r=el.getBoundingClientRect(),x=Math.min(W-2,Math.max(1,r.left+r.width/2)),y=Math.min(H-2,Math.max(1,r.top+r.height/2)),t=document.elementFromPoint(x,y);return !!t&&(t===el||el.contains(t)||t.contains(el)||!!(t.closest&&t.closest('.ui-toast,[class*="toast"],[class*="snack"]')))}
var SEL='button,[role=button],[role=tab],[role=switch],[role=checkbox],a[href],summary,[onclick],[data-tab],[data-act]';
var CHOSEN='.on,.active,.is-on,.is-active,.selected,.is-selected,[aria-selected=true],[aria-current],[aria-pressed=true]';
var RISKY=/\b(delete|remove|reset|clear|erase|wipe|start again|start over)\b/i;
function controls(scope){var out=[];[].forEach.call((scope||document).querySelectorAll(SEL),function(el){if(el.closest('[aria-hidden=true],.ui-toast,.host-hide,.ui-host-hide,.ui-backdrop,[data-hostop]'))return;if(el.disabled||el.getAttribute('aria-disabled')==='true')return;var tag=el.tagName.toLowerCase();if(tag==='input'||tag==='select'||tag==='textarea'||tag==='label')return;var r=el.getBoundingClientRect();if(!onScreen(r)||!shown(el)||!hit(el))return;out.push(el)});return out}
function texts(el,fn){var tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n;while((n=tw.nextNode())){var t=n.nodeValue.replace(/\s+/g,' ').trim();if(!t)continue;var p=n.parentElement;if(!p||p.closest('svg,script,style')||!shown(p))continue;fn(n,t,p)}}
function rectsOf(n){var rg=document.createRange();rg.selectNodeContents(n);return [].filter.call(rg.getClientRects(),function(q){return q.width>1&&q.height>3})}
function sig(x,y){var t=document.elementFromPoint(x,y);if(!t)return '';var r=t.getBoundingClientRect();return t.tagName+'|'+String(t.textContent||'').replace(/\s+/g,' ').trim().slice(0,24)+'|'+Math.round(r.top/8)+'|'+Math.round(r.left/8)+'|'+Math.round(r.width/8)}
function sigs(){var out=[];for(var i=0;i<4;i++)for(var j=0;j<6;j++)out.push(sig(W*(i+0.5)/4,H*(j+0.5)/6));return out}
function diff(a,b){var n=0;for(var i=0;i<a.length;i++)if(a[i]!==b[i])n++;return n}
function present(el){for(var e=el;e&&e.nodeType===1;e=e.parentElement){var s=cs(e);if(s.display==='none'||s.visibility==='hidden')return false}return true}
function vtext(){var out={},n=0;var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nd;while((nd=tw.nextNode())){var t=nd.nodeValue.replace(/\s+/g,' ').trim(),p=nd.parentElement;if(!t||!p||p.closest('svg,script,style')||!present(p))continue;if(t.length>40)continue;var r=p.getBoundingClientRect();if(r.bottom<0||r.top>H||r.right<0||r.left>W)continue;if(!out[t]){out[t]=1;n++}}out.__n=n;return out}
function back(){var now=vtext(),kept=0;for(var k in base.vt)if(k!=='__n'&&now[k])kept++;return base.vt.__n<4||kept/base.vt.__n>=0.7}
function swapped(a,b){if(a.__n<4)return false;var kept=0;for(var k in a)if(k!=='__n'&&b[k])kept++;return kept/a.__n<0.4}
function anims(){try{return document.getAnimations?document.getAnimations():[]}catch(e){return []}}
function fresh(before){return anims().filter(function(a){if(before.indexOf(a)>=0)return false;try{if(a.effect.getTiming().iterations===Infinity)return false;var t=a.effect.target;if(!t||!t.getBoundingClientRect)return false;var r=t.getBoundingClientRect();return (r.width>=W*0.4&&(r.height>=100||t.classList.contains('ui-pane')))||r.width*r.height>=W*H*0.25}catch(e){return false}})}
function scrolls(){var s=(document.scrollingElement||document.documentElement).scrollTop;[].forEach.call(document.querySelectorAll('.ui-scroll,main,[class*="scroll"]'),function(e){s+=e.scrollTop||0});return s}
function sheetsOpen(){return document.querySelectorAll('.ui-sheet.is-open').length}
// A sheet that opens and cannot be tapped (22 December 2026): the kit's cover lay over every sheet the AI had put inside ui-app, and the tap
// check, which leaves out what it cannot hit, said nothing.
function shutIn(s){var l=[].filter.call(s.querySelectorAll(SEL+',input,select,textarea'),function(el){return !el.disabled&&shown(el)&&onScreen(el.getBoundingClientRect())});return l.length>0&&!l.some(hit)}
function depth(){try{return window.UI&&UI.stack?UI.stack().length:0}catch(e){return 0}}
var still=document.createElement('style');still.textContent='*,*::before,*::after{transition:none!important;animation:none!important}';
function flush(){void document.documentElement.offsetWidth;try{document.getAnimations()}catch(e){}}
function instant(on){if(on){(document.head||document.documentElement).appendChild(still);flush()}else if(still.parentNode){flush();still.parentNode.removeChild(still);flush()}}
var base={tabs:[],top:null,fp:null,vt:{__n:0}};
function recordBase(){base.tabs=[].filter.call(document.querySelectorAll('.ui-tabbar .ui-tab.on,.ui-seg > button.on,[role=tab][aria-selected=true]'),shown);try{base.top=window.UI&&UI.top?UI.top():null}catch(e){}base.fp=sigs();base.vt=vtext()}
function restore(){instant(true);try{[].forEach.call(document.querySelectorAll('.ui-toast.is-open'),function(t){t.classList.remove('is-open')});if(window.UI&&UI.close){var n=0;while(sheetsOpen()&&n++<6)UI.close();n=0;while(depth()>1&&n++<6)UI.pop();if(base.top&&UI.top()!==base.top)UI.show(base.top)}else{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))}base.tabs.forEach(function(b){if(b.isConnected&&!b.matches(CHOSEN))try{b.click()}catch(e){}})}catch(e){}instant(false)}
function tap(el){try{var r=el.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:9,pointerType:'touch',isPrimary:true};if(window.PointerEvent){el.dispatchEvent(new PointerEvent('pointerdown',o));el.dispatchEvent(new PointerEvent('pointerup',o))}if(!el.disabled)el.dispatchEvent(new MouseEvent('click',o))}catch(e){errs.push(String((e&&e.message)||e).slice(0,140))}}
var F={shut:[],dead:[],wrap:[],clip:[],snap:[],err:[],spill:[],gear:[],own:[],band:[],tbar:[]},DBG=[];
// The small faults real apps never have (fussy.ts), on every screen and sheet a tap opens, measured once movement has
// settled (a sheet half way in would read as faint words or a covered button).
var FZ={};function settle(){instant(true);try{anims().forEach(function(a){try{if(a.effect.getTiming().iterations!==Infinity)a.finish()}catch(e){}})}catch(e){}}
function fussy(sc){if(!sc)return;settle();var fs=[];try{fs=fussyCheck(sc)}catch(e){}try{lawsCheck(sc).forEach(function(f){fs.push({id:'law_'+f.law,say:f.say})})}catch(e){}instant(false);fs.forEach(function(f){if(!FZ[f.id])FZ[f.id]=f.say})}
function add(k,t){if(t&&F[k].indexOf(t)<0&&F[k].length<6)F[k].push(t)}
function own(s){var b=cs(s);var bg=b.backgroundColor;return (bg&&!/rgba\([^)]*,\s*0\)|transparent/.test(bg))||parseFloat(b.borderTopWidth)>0.4||parseFloat(b.borderLeftWidth)>0.4}
function look(scope){
 controls(scope).forEach(function(el){var L=label(el),r=el.getBoundingClientRect();
  var vt=String(el.textContent||'').replace(/\s+/g,' ').trim(),es=cs(el),pill=parseFloat(es.borderTopLeftRadius)>=Math.min(r.height,r.width)*0.35||r.height<=50;
  if(vt&&vt.length<=24&&vt.split(' ').length<=3&&pill)texts(el,function(n,t){var tops={},k=0;rectsOf(n).forEach(function(q){var y=Math.round(q.top/6);if(!tops[y]){tops[y]=1;k++}});if(k>1)add('wrap',t)});
  if(r.right>W+1.5||r.left<-1.5){var sc=false;for(var a=el.parentElement;a&&a!==document.body;a=a.parentElement){var ox=cs(a).overflowX;if(ox==='auto'||ox==='scroll'){sc=true;break}}if(!sc)add('clip',L)}
  var hx=false,vy=false;
  for(var p=el.parentElement;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement){var s=cs(p);if(s.overflowX==='visible'&&s.overflowY==='visible')continue;var pr=p.getBoundingClientRect(),cl=p.clientLeft||0,ct=p.clientTop||0,L0=pr.left+cl,T0b=pr.top+ct,R0=L0+p.clientWidth,B0=T0b+p.clientHeight;if(pr.width<20||pr.height<16)continue;
   var sx=(s.overflowX==='auto'||s.overflowX==='scroll')&&p.scrollWidth>p.clientWidth+1,sy=(s.overflowY==='auto'||s.overflowY==='scroll')&&p.scrollHeight>p.clientHeight+1;
   var away=r.right<L0||r.left>R0||r.bottom<T0b||r.top>B0;
   var cut=!away&&((!hx&&r.left<L0-1.5&&p.scrollLeft<=0)||(!vy&&r.top<T0b-1.5&&p.scrollTop<=0)||(!hx&&r.right>R0+1.5&&p.scrollLeft+p.clientWidth>=p.scrollWidth-1)||(!vy&&r.bottom>B0+1.5&&p.scrollTop+p.clientHeight>=p.scrollHeight-1));
   if(cut){add('clip',L);DBG.push('clip '+L+' by '+(p.id||p.className||p.tagName)+' '+[Math.round(r.left-L0),Math.round(r.top-T0b),Math.round(R0-r.right),Math.round(B0-r.bottom)].join(','));break}
   if(sx)hx=true;if(sy)vy=true}
  if(own(el)){var spill=false;texts(el,function(n,t,pe){for(var a=pe;a&&a!==el.parentElement;a=a.parentElement){var sa=cs(a);if(sa.textOverflow==='ellipsis'||sa.overflow==='hidden'||sa.overflowX==='hidden'||sa.overflow==='clip'||sa.webkitLineClamp&&sa.webkitLineClamp!=='none')return}rectsOf(n).forEach(function(q){if(q.left<r.left-2||q.right>r.right+2||q.top<r.top-2||q.bottom>r.bottom+2)spill=true})});if(spill)add('spill',L)}
 });
}
function ownParts(){var R=document.documentElement;if(R.getAttribute('data-kit')===null||R.getAttribute('data-ai')!=='1')return;var KIND={chip:'chips',chips:'chips',pill:'chips',pills:'chips',sheet:'a sheet',modal:'a sheet',drawer:'a sheet',toast:'a toast',snackbar:'a toast',tabbar:'a tab bar','tab-bar':'a tab bar',tabs:'a tab bar',seg:'a segmented control',segmented:'a segmented control',switch:'a switch',toggle:'a switch'};[].forEach.call(document.querySelectorAll('[class]'),function(el){var cl=String(el.className&&el.className.baseVal!==undefined?el.className.baseVal:el.className).split(/\s+/);if(cl.some(function(c){return /^ui-/.test(c)}))return;cl.forEach(function(c){var m=/^[a-z]{1,4}-(chip|chips|pill|pills|sheet|modal|drawer|toast|snackbar|tabbar|tab-bar|tabs|seg|segmented|switch|toggle)$/.exec(c)||/^(chip|chips|pill|pills|sheet|modal|drawer|toast|snackbar|tabbar|tab-bar|tabs|seg|segmented|switch|toggle)$/.exec(c);if(m&&(/sheet|modal|drawer|toast|snackbar/.test(m[1])||((el.matches(SEL)||el.querySelector(SEL))&&!el.querySelector('.ui-chip,.ui-seg,.ui-tab,.ui-switch'))))add('own','.'+c+' ('+KIND[m[1]]+')')})})}
function gears(){if(!document.documentElement.classList.contains('in-strip'))return;controls(document).forEach(function(el){var L=label(el);var g=false;var u=el.querySelector('use'),h=u&&(u.getAttribute('href')||u.getAttribute('xlink:href')||'');if(h&&/gear|cog|setting/i.test(h))g=true;var p=el.querySelector('svg path');if(p&&/^M9\.9 4\.6/.test(String(p.getAttribute('d')||'').trim()))g=true;if(/^(app )?settings$|^options$|^preferences$/i.test(L)||g){if(el.closest('.ui-tabbar,[role=tablist],nav'))return;add('gear',L||'a gear')}})}
// What stands in the boxes: a chip that writes its word into one has done something, though no part of the page is new (a knitting app, 26 December 2026).
function typed(){return [].map.call(document.querySelectorAll('input,textarea,select'),function(i){return i.type==='checkbox'||i.type==='radio'?i.checked:i.value}).join('|')}
async function probe(el,L,deep){var v0=typed(),m0=muts,c0=calls,f0=document.activeElement,e0=errs.length,s0=scrolls(),before=anims(),t0=vtext(),o0=sheetsOpen(),d0=depth();
 tap(el);await sleep(40);var nw=fresh(before);await sleep(190);nw=nw.concat(fresh(before));
 var changed=muts!==m0||calls!==c0||document.activeElement!==f0||typed()!==v0||Math.abs(scrolls()-s0)>2;
 if(errs.length>e0)add('err',L+'" ('+errs[errs.length-1]+')');
 if(!changed&&!el.matches(CHOSEN))add('dead',L);
 var sw=changed&&swapped(t0,vtext());
 if(sw&&!RM&&!nw.length&&!deep)add('snap',L);
 DBG.push((changed?'+':'0')+(sw?'S':'')+(nw.length?'m':'')+' '+L);
 return sheetsOpen()>o0||depth()>d0}
function over(){return Date.now()-T0>LIMIT}
function keyed(scope){var seen={},out=[];controls(scope).forEach(function(el){if(RISKY.test(label(el))||el.matches(CHOSEN))return;var L=label(el)||el.tagName.toLowerCase();seen[L]=(seen[L]||0)+1;out.push({el:el,L:L,k:L+'#'+seen[L]})});return out}
function find(k,scope){var l=keyed(scope);for(var i=0;i<l.length;i++)if(l[i].k===k)return l[i].el;return null}
// Under the strip (17 December 2026, Julian on the urge log): no empty band of colour at the very top, and no bar with
// only a title that appears there once the page is scrolled. The strip above already says where they are.
async function topBars(){if(!document.documentElement.classList.contains('in-strip'))return;var W=innerWidth;
 function vis(el){var r=el.getBoundingClientRect();if(r.width<2||r.height<2)return null;var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)return null;for(var a=el.parentElement;a&&a!==document.body;a=a.parentElement)if(+getComputedStyle(a).opacity<.05)return null;return r}
 function paint(el){var cs=getComputedStyle(el),m=/rgba?\(([^)]*)\)/.exec(cs.backgroundColor||''),p=m?m[1].split(','):[],al=p.length>3?+p[3]:p.length?1:0;return al>.4||(cs.backdropFilter&&cs.backdropFilter!=='none')||(cs.webkitBackdropFilter&&cs.webkitBackdropFilter!=='none')}
 function bars(){var o=[];[].forEach.call(document.querySelectorAll('header,nav,div,section'),function(el){if(el.closest('svg,canvas,.ui-sheet,[role=dialog],.ui-tabbar,[class*="tabbar"],[role=tablist]'))return;var r=vis(el);if(!r||r.top>3||r.bottom<20||r.width<W*.9||r.height<20||r.height>100)return;if(paint(el))o.push(el)});return o}
 function ctl(el){return [].some.call(el.querySelectorAll('button,a,[role=button],input,select,textarea'),function(c){return !!vis(c)})}
 function words(el){return (el.innerText||'').replace(/\s+/g,' ').trim()}
 bars().forEach(function(el){if(!ctl(el)&&!words(el)&&!el.querySelector('img,svg,canvas,video'))add('band','a '+Math.round(el.getBoundingClientRect().height)+' point band')});
 var before=bars(),sc=null,best=0;[document.scrollingElement].concat([].slice.call(document.querySelectorAll('*'))).forEach(function(e){if(!e||e.closest('.ui-sheet'))return;var cs=e===document.scrollingElement?null:getComputedStyle(e);if(cs&&!/(auto|scroll)/.test(cs.overflowY))return;if(e.scrollHeight-e.clientHeight<160)return;var r=e.getBoundingClientRect(),a=(e===document.scrollingElement?innerWidth*innerHeight:r.width*r.height);if(a>best&&(e===document.scrollingElement||vis(e))){best=a;sc=e}});
 if(!sc)return;var y=sc.scrollTop;sc.scrollTop=Math.min(sc.scrollHeight,y+420);try{sc.dispatchEvent(new Event('scroll'))}catch(e){}await sleep(200);
 bars().forEach(function(el){if(before.indexOf(el)>=0&&!/float|fixed|sticky/.test(getComputedStyle(el).position))return;var w=words(el);if(w&&!ctl(el)&&w.split(' ').length<=4)add('tbar',w)});
 sc.scrollTop=y;try{sc.dispatchEvent(new Event('scroll'))}catch(e){}await sleep(80)}
// The same place on every tab (24 December 2026; Julian on the 21st): a title that starts elsewhere on the next tab jumps under the eye. Our own apps
// were held to it (SAME_JS in laws.ts, tests/laws.py same) and a new one never was: 1 of 8 moved. Only where the title stands and its button, not type.
var SAME=[];
async function sameTabs(){if(document.documentElement.getAttribute('data-ai')!=='1'||!(window.UI&&UI.top))return;
 var bar=function(){var s=document.getElementById(UI.top());return s?[].filter.call(s.querySelectorAll('.ui-tabbar .ui-tab'),shown):[]};var n=bar().length;if(n<2||n>6)return;var home=UI.top(),all=[];
 for(var i=0;i<n&&!over();i++){var t=bar()[i];if(!t)break;var L=label(t);if(!t.matches(CHOSEN)){tap(t);await sleep(420)}all.push({tab:L,m:sameMeasure()})}
 if(UI.top()!==home){UI.show(home);await sleep(300)}
 SAME=sameJudge(all,999).faults.filter(function(f){return f.law!=='text_styles'})}
// A thumb on a game, before anybody opens it (24 December 2026; Julian on the 19th: "simulate a drag; the ball moves; the score changes"). Its field is
// touched as a hand would: held and pulled back, tapped, swiped both ways. It must answer with more than
// it does by itself (a plane that bobs is no answer), and a game where everything moves anyway is never blamed; and one whose own drawing takes longer than a phone has for it.
var PLAY='',ONFIELD=[];
// Words over what a game draws (24 December 2026, the pancake game: its score stood on the ruler). The look check sees no drawing on a canvas, so here the
// picture itself is read behind each line of words: sharp edges there, three times over, and nothing solid of its own between them.
function behind(cv){var r=cv.getBoundingClientRect(),k=cv.width/r.width,out=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
 while((n=w.nextNode())){var t=(n.nodeValue||'').replace(/\s+/g,' ').trim(),el=n.parentElement;if(t.length<1||!el||el.closest('script,style,button,.ui-toast,[aria-hidden=true]')||!shown(el))continue;
  var own=false,o=1;for(var a=el;a&&!a.contains(cv);a=a.parentElement){var cs=getComputedStyle(a),m=/rgba?\(([^)]*)\)/.exec(cs.backgroundColor||''),p=m?m[1].split(','):[];o*=+cs.opacity;if((p.length===3||(p.length>3&&+p[3]>.5))||cs.backgroundImage!=='none')own=true}if(own||o<.6)continue;
  var g=document.createRange();g.selectNodeContents(n);var q=[].filter.call(g.getClientRects(),function(b){return b.width>6&&b.height>8&&b.height<90&&b.left>=r.left&&b.right<=r.right+1&&b.top>=r.top&&b.bottom<=r.bottom+1})[0];if(!q)continue;
  var W=Math.round(q.width),H=Math.round(q.height),c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d',{willReadFrequently:true}),e=0;try{x.drawImage(cv,(q.left-r.left)*k,(q.top-r.top)*k,q.width*k,q.height*k,0,0,W,H);var d=x.getImageData(0,0,W,H).data}catch(z){continue}
  var L=function(i){return d[i]*.3+d[i+1]*.59+d[i+2]*.11};for(var y=0;y<H-1;y++)for(var u=0;u<W-1;u++){var i=(y*W+u)*4,l=L(i);if(Math.abs(l-L(i+4))>34||Math.abs(l-L(i+W*4))>34)e++}
  out.push({t:t.slice(0,24),v:e/(W*H)})}return out}
async function play(){var cv=null,most=0;[].forEach.call(document.querySelectorAll('canvas'),function(c){if(!shown(c))return;var r=c.getBoundingClientRect(),a=r.width*r.height;if(a>most){most=a;cv=c}});
 if(!cv||most<innerWidth*innerHeight*.35)return;var err='',bad=function(e){err=err||String(e.message||'').slice(0,90)};addEventListener('error',bad);
 var s=document.createElement('canvas');s.width=48;s.height=72;var cx=s.getContext('2d',{willReadFrequently:true});
 function pic(){cx.clearRect(0,0,48,72);try{cx.drawImage(cv,0,0,48,72);return cx.getImageData(0,0,48,72).data}catch(e){return null}}
 function off(a,b){if(!a||!b)return 1;var n=0;for(var i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])+Math.abs(a[i+3]-b[i+3])>36)n++;return n/(a.length/4)}
 function words(){return (document.body.innerText||'').replace(/\s+/g,' ').slice(0,2000)}
 function clocks(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,o=[];while((n=w.nextNode())){var t=(n.nodeValue||'').replace(/\s+/g,' ').trim(),el=n.parentElement;if(!/(^|\s)\d{1,2}:\d\d$|(^|\s)\d{1,3} ?(s|sec|seconds)( left)?$/i.test(t)||!el||el.closest('script,style,button,.ui-seg,.ui-sheet,.ui-list')||!shown(el)||/best|record|fastest|last/i.test(el.parentElement?el.parentElement.textContent.slice(0,60):t))continue;o.push(t)}return o.slice(0,3).join(', ')}
 var st=[].filter.call(document.querySelectorAll('button,[role=button]'),function(b){return shown(b)&&/^(play|start|begin|go|ready|new game|let.?s go)\b/i.test(label(b))})[0];if(st){tap(st);await sleep(500)}
 var a=pic(),idle=0;for(var q=0;q<4;q++){await sleep(210);idle=Math.max(idle,off(a,pic()))}var need=.002+idle*2.5;var r=cv.getBoundingClientRect(),h=[];try{h=(window.UI&&UI.game&&UI.game.last&&UI.game.last.holds?UI.game.last.holds():[])}catch(e){}
 var at=h.length?h[0]:{x:r.width/2,y:r.height*.62},x=r.left+at.x,y=r.top+at.y,moved=false,w0=words();
 function ev(t,X,Y){var o={bubbles:true,cancelable:true,composed:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:X,clientY:Y,buttons:t==='pointerup'?0:1,button:0};var el=document.elementFromPoint(X,Y);el=el&&(el===cv||cv.contains(el)||el.contains(cv))?el:cv;try{el.dispatchEvent(new PointerEvent(t,o))}catch(e){}
  try{var T=new Touch({identifier:7,target:el,clientX:X,clientY:Y});el.dispatchEvent(new TouchEvent({pointerdown:'touchstart',pointermove:'touchmove',pointerup:'touchend'}[t],{bubbles:true,cancelable:true,touches:t==='pointerup'?[]:[T],targetTouches:t==='pointerup'?[]:[T],changedTouches:[T]}))}catch(e){}
  try{el.dispatchEvent(new MouseEvent({pointerdown:'mousedown',pointermove:'mousemove',pointerup:'mouseup'}[t],o));if(t==='pointerup')el.dispatchEvent(new MouseEvent('click',o))}catch(e){}}
 var hands=[[0,0],[-30,110],[0,-150],[-120,0],[120,0]];
 for(var i=0;i<hands.length&&!moved&&!over();i++){ev('pointerdown',x,y);for(var j=1;j<=5;j++){await sleep(24);if(hands[i][0]||hands[i][1])ev('pointermove',x+hands[i][0]*j/5,y+hands[i][1]*j/5)}var mid=pic();ev('pointerup',x+hands[i][0],y+hands[i][1]);await sleep(330);if(off(a,mid)>need||off(a,pic())>need||words()!==w0)moved=true}
 // A puzzle whose pieces wait in a tray under the board answers only where a piece is: each part of the field is tried, pulled towards the middle (parcels for a van, 26 December 2026).
 var spots=[.92,.82,.72,.3,.5,.14],sides=[.5,.2,.8];for(var u=0;u<spots.length*sides.length&&!moved&&!over();u++){var X=r.left+r.width*sides[u%3],Y=r.top+r.height*spots[Math.floor(u/3)],mx=r.left+r.width/2,my=r.top+r.height*.45;ev('pointerdown',X,Y);for(var j2=1;j2<=3;j2++){await sleep(20);ev('pointermove',X+(mx-X)*j2/3,Y+(my-Y)*j2/3)}var mid2=pic();ev('pointerup',mx,my);await sleep(120);if(off(a,mid2)>need||off(a,pic())>need||words()!==w0)moved=true}
 // A game that answers one touch and then stands still (the cat that knocks things off shelves, 27 December 2026: it jumped once, its clock never ran and nothing ever fell).
 // Its last sparks and words are let go first (they take a second). Only a game that shows a clock is judged: a puzzle may stand still for as long as its player thinks.
 var stuck='';if(moved&&!err&&clocks()){await sleep(1300);var c0=clocks(),p0=pic();if(c0&&!over()){var same=true;for(var w=0;w<6&&same;w++){await sleep(400);if(clocks()!==c0||off(p0,pic())>.0005)same=false}var on=true;try{on=!UI.game.last||UI.game.last.running!==false}catch(e){}if(same&&on&&!sheetsOpen())stuck=c0}}
 for(var z=0,low={};z<3;z++){behind(cv).forEach(function(b){low[b.t]=low[b.t]||[];low[b.t].push(b.v)});await sleep(260)}Object.keys(low).forEach(function(t){var v=Math.min.apply(null,low[t]);if(low[t].length>1&&v>.018)ONFIELD.push(t);if(v>.004)DBG.push('behind "'+t+'": '+(v*100).toFixed(1)+'%')});
 removeEventListener('error',bad);DBG.push('play: idle '+idle.toFixed(3)+', '+(moved?'it answers':'nothing')+(window.__cost&&window.__cost.n?', '+(window.__cost.ms/window.__cost.n).toFixed(1)+' ms a picture':''));
 if(err)PLAY='The game throws an error as soon as it is touched ("'+err+'"). Find the cause in the script and fix it, so that it plays.';
 else if(!moved&&idle<.02)PLAY='A thumb does nothing on the playing field: it was tapped, pulled back and swiped, and not one thing moved. Give the game its control through UI.game (tap, press, swipe, g.sling or g.steer), let the first touch start it, and show in that same moment that it was felt.';
 else if(stuck)PLAY='The game answers one touch and then stands still: its clock says "'+stuck+'" and does not run, and nothing on the field moves. Something stops the step function before it does anything (a test at its top that is never true, such as one on UI.top(), which gives the id of the screen showing as plain text). Find it and mend it, so that the first touch starts the clock and the game.';
 else if(window.__cost&&window.__cost.n>25&&window.__cost.ms/window.__cost.n>30)PLAY='The game stutters: each picture takes '+Math.round(window.__cost.ms/window.__cost.n)+' thousandths of a second to draw, and a phone has 16. Draw what does not move once, on a canvas of its own, and use no shadows, blurs or new gradients inside draw.';
}
async function run(){await sleep(900);if(document.documentElement.hasAttribute('data-ai')||document.documentElement.hasAttribute('data-game'))await play();await topBars();await sameTabs();recordBase();look(document);gears();ownParts();
 var done={},n=0,openers=[],top0=window.UI&&UI.top?UI.top():null,tops={};
 while(n<22&&!over()){var next=null,l=keyed(document);for(var i=0;i<l.length;i++)if(!done[l[i].k]){next=l[i];break}if(!next)break;done[next.k]=1;n++;
  var opened=await probe(next.el,next.L);if(opened&&openers.length<2&&window.UI)openers.push(next.k);
  if(opened){await sleep(260);var sc=document.querySelector('.ui-sheet.is-open')||(window.UI&&UI.top?document.getElementById(UI.top()):null);if(sc){if(sc.matches('.ui-sheet')&&shutIn(sc))add('shut',next.L);look(sc);fussy(sc)}}
  else if(top0&&UI.top()!==top0&&!tops[UI.top()]){tops[UI.top()]=1;await sleep(260);var ts=document.getElementById(UI.top());if(ts){look(ts);fussy(ts)}} // a tab: UI.show starts a new stack, so it never counts as opened
  restore();await sleep(40);if(!back()){restore();await sleep(80);if(!back()){recordBase();DBG.push('new start after '+next.L)}}}
 for(var j=0;j<openers.length&&!over();j++){
  var open=function(){restore();instant(true);var op=find(openers[j],document);if(op)tap(op);instant(false);return op};
  if(!open())continue;DBG.push('open '+openers[j]);await sleep(60);
  var scope=document.querySelector('.ui-sheet.is-open')||(UI.top?document.getElementById(UI.top()):null);if(!scope)continue;
  var inner=keyed(scope).slice(0,7);
  for(var k=0;k<inner.length&&!over();k++){if(k){if(!open())break;await sleep(60);scope=document.querySelector('.ui-sheet.is-open')||(UI.top?document.getElementById(UI.top()):null);if(!scope)break}var c=find(inner[k].k,scope);if(!c)continue;await probe(c,inner[k].L,true);n++}}
 restore();
 var out=[];function q(a){return a.slice(0,4).map(function(t){return '"'+t+'"'}).join(', ')}
 if(F.shut.length)out.push({id:'walk_shut',say:'A sheet opens and nothing in it can be tapped, because something lies over it. It opens from: '+q(F.shut)+'. Put every sheet after the closing </div> of ui-app, beside it and never inside it, and lay nothing of your own over an open sheet.'});
 if(F.wrap.length)out.push({id:'walk_wrap',say:'These button or chip labels are squeezed onto two or more lines: '+q(F.wrap)+'. Every label stays on one line: in a segmented control shorten the words, or put fewer in it; elsewhere use the kit\'s ui-chip in ui-chips (or ui-chips scroll for one line that scrolls sideways) and ui-btn, and never give a chip or button a width, a height or wrapping of its own.'});
 if(F.clip.length)out.push({id:'walk_clip',say:'These controls are cut off by the box or the edge they sit against: '+q(F.clip)+'. Give them room: a row of chips is the kit\'s ui-chips scroll, which runs edge to edge with its own padding, and nothing grows past its box when chosen.'});
 if(F.snap.length)out.push({id:'walk_snap',say:'Tapping these swaps what fills the screen with no movement at all: '+q(F.snap)+'. Move between them with the kit: UI.show(id) for tabs (it fades in), a ui-seg with data-panes or UI.panes(box, i) for panes in one screen (they slide in from the side chosen), UI.push(id) for a screen, UI.sheet(id) for a sheet.'});
 if(F.dead.length)out.push({id:'walk_dead',say:'These do nothing when tapped: '+q(F.dead)+'. Make each one do what it says (open its screen or sheet, change the thing, add the item, with UI.need saying what is missing when it cannot), or take it out.'});
 if(early.length)out.push({id:'walk_error',say:'The script stops with this error as the app opens, so what comes after it never runs: '+early[0]+'. Find the cause and fix it.'});
 else if(F.err.length)out.push({id:'walk_error',say:'Tapping these throws an error: '+q(F.err)+'. Find the cause in the script and fix it, so every control works.'});
 if(F.spill.length)out.push({id:'walk_spill',say:'Words run outside the button or box they sit in: '+q(F.spill)+'. Let the box fit its words (no fixed width or height), or say it in fewer words.'});
 if(F.own.length)out.push({id:'walk_own',say:'These are built by hand instead of with the kit\'s parts: '+q(F.own)+'. Use the kit\'s own: ui-chips with ui-chip, ui-sheet with UI.sheet, UI.toast, ui-tabbar with ui-tab, ui-seg (with data-panes for panes), ui-switch with UI.sw, so they look and move the way the rest of the phone does. Keep this app\'s own classes for its drawings and its own kinds of rows and cards.'});
 if(F.band.length)out.push({id:'walk_band',say:'At the very top, right under the strip above the app, there is an empty band of colour ('+q(F.band)+'). Take it out: the strip already sits there, so a screen that is not opened from another starts straight with its own content. On the kit, a screen opened from the tab bar has no ui-nav at all.'});
 if(F.tbar.length)out.push({id:'walk_tbar',say:'Scrolling makes a bar with only a title appear under the strip: '+q(F.tbar)+'. The strip already says which app this is, so a screen that is not opened from another has no small title bar: take the bar off that screen (no ui-nav there), and keep a bar with a title only on a screen opened from another, with its back button.'});
 if(F.gear.length)out.push({id:'walk_gear',say:'There is another settings button on the screen, '+q(F.gear)+', besides the one in the strip above the app. Keep exactly one button with aria-label "Settings" that opens the settings screen with UI.push(\'set\') (the strip\'s button taps it), and no other way into settings.'});
 if(PLAY)out.push({id:'walk_play',say:PLAY});
 if(ONFIELD.length)out.push({id:'walk_field',say:'These words lie across something the game draws, so both are hard to read: '+q(ONFIELD)+'. Keep that part of the field calm (draw nothing there: no ruler, sign or creature, whatever the view shows), or move the words to where it is.'});
 if(SAME.length)out.push({id:'walk_same',say:'A title or its button stands in another place from tab to tab: '+SAME.slice(0,3).map(function(f){return 'on '+f.at+': '+f.say}).join(' ')+' Give every tab the same first line: the same left edge, the same height from the top, the same size, and the header button on its line.'});
 Object.keys(FZ).forEach(function(k){out.push({id:'walk_'+k,say:'On a screen or sheet a tap opens: '+FZ[k]})});
 try{parent.postMessage({__walk:1,faults:out,taps:n,secs:Math.round((Date.now()-T0)/100)/10,dbg:DBG.slice(0,60)},'*')}catch(e){}}
/*FUSSY*/
function go(){run().catch(function(e){try{parent.postMessage({__walk:1,faults:[],err:String(e&&e.message||e)},'*')}catch(x){}})}
if(document.readyState==='complete')go();else addEventListener('load',go);
})();</` + `script>`;

/**
 * The unseen copy the tap check walks: the app as the phone shows it (under the strip, its settings button handed over),
 * with a host that only reads and real movement (the look check's copy stands every animation still), and the script.
 */
// Nobody is listening: whatever a tapped button would play or say aloud is made in silence (22 December 2026).
// In a function of its own: `AC` was left lying about, and an app that has an `AC` too (const AC=...) never ran here, so every button of it "did nothing"
// (30 December 2026: two good apps were sent back to be mended). And a script that cannot start is said to be that.
const QUIET = "window.__early=[];addEventListener('error',function(e){if(e.message&&!/ResizeObserver/.test(e.message))__early.push(String(e.message).slice(0,140))});(function(){try{speechSynthesis.speak=function(){}}catch(e){}try{var AC=window.AudioContext||window.webkitAudioContext;if(AC)AC.prototype.resume=function(){return Promise.resolve()};if(window.AudioNode)Object.defineProperty(AudioNode.prototype,'connect',{value:function(d){return d}});HTMLMediaElement.prototype.play=function(){return Promise.resolve()}}catch(e){}})();";

// A frame that nobody sees gets no animation frames from some phones, and a game would stand still: here they come by the clock, and how long each takes is
// written down.
const FRAMES =
  'window.__cost={n:0,ms:0};window.requestAnimationFrame=function(f){return setTimeout(function(){var a=performance.now();try{f(a)}finally{window.__cost.n++;window.__cost.ms+=performance.now()-a}},16)};window.cancelAnimationFrame=function(i){clearTimeout(i)};';

export function walkDoc(html: string, setup?: Record<string, unknown>, brought?: Brought[] | null, font?: AppFont | null, accent?: string | null): string {
  // In an automated browser the kit stands still for the checks (html.ui-still); here the movement is what is measured.
  const moving = `<script>try{Object.defineProperty(navigator,'webdriver',{get:function(){return false}})}catch(e){}document.documentElement.classList.add('in-strip');${QUIET}${gameOf(html) || /<canvas/i.test(html) ? FRAMES : ''}</` + `script>`;
  const doc = peekDoc(html, {}, setup, brought, font, accent, { moving: true, head: moving + STRIP });
  return doc.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => WALK.replace('/*FUSSY*/', () => FUSSY_JS + '\n' + LAWS_JS + '\n' + SAME_JS) + '</body>');
}

/** Walks the app unseen. Resolves to the faults found ([] when clean, or when it cannot finish in time). */
export function walkApp(html: string, setup?: Record<string, unknown>, brought?: Brought[] | null, font?: AppFont | null, accent?: string | null): Promise<Fault[]> {
  return new Promise((done) => {
    if (typeof document === 'undefined') return done([]);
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
      done(faults.filter((x) => x && typeof x.id === 'string' && x.say).slice(0, 7));
    };
    const on = (e: MessageEvent) => {
      if (e.source !== f.contentWindow || !e.data || e.data.__walk !== 1) return;
      end(Array.isArray(e.data.faults) ? e.data.faults : []);
    };
    addEventListener('message', on);
    const t = setTimeout(() => end([]), 16000);
    f.srcdoc = walkDoc(html, setup, brought, font, accent);
    document.body.appendChild(f);
  });
}
