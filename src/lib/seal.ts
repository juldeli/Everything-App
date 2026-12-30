// The seal round every mini app (22 December 2026, the Apple approval order). A mini app is a page in a sandboxed frame
// with no origin of its own (never allow-same-origin). This file adds what the sandbox does not do by itself:
//
//  1. The rules (a content security policy: nothing loads from outside, nothing is sent out) are the FIRST thing in the
//     page, before anything the app wrote. Until 22 December they went in after the first "<head>" found in the text, so
//     a script before the head ran before them, and a "<head>" written inside the opening note put them inside the note.
//  2. A lock script, run before any of the app's own, takes away the few ways out that page rules do not cover: WebRTC,
//     moving our app's own history, the phone's file picker (a photo goes through our own sheet, each time), frames,
//     links and objects of the app's own. A phone number tapped in an app (the quit app's helplines) and keeping the
//     screen on (the interval timer) are handed to us, because a sealed frame can do neither.
//  3. Our own page (index.html) says frames may not go to any address (frame-src 'none'), so an app cannot send its frame
//     to another site with something in the address. In the iPhone app the shell refuses that too (ios/App/App/Bridge.swift).
//
// Why a frame inside the app matters: it would be a page without the lock, so WebRTC would be back in it. Every way of
// making one is closed, shadow roots included, and the lock uses only what it took hold of before the app ran, so an app
// that replaces RegExp.prototype.test or Element.prototype.remove changes nothing.
//
// tests/escape.py opens about a hundred hostile apps through the real door in Chrome and in WebKit and fails if one gets
// out; tests/sealed.py checks that everything an app may do still works.

/** Tags a mini app never needs, each a way to load or reach something: taken out of its page, and never made by its code. */
const BARRED = ['link', 'base', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'portal', 'fencedframe'];
const BARRED_SET = new Set(BARRED);

export const LOCK_JS = String.raw`(function(){'use strict';
// What the lock needs, taken hold of before the app can change any of it. A(f,this,[args]) calls one.
var W=window,A=Reflect.apply,D=Object.defineProperty,GD=Object.getOwnPropertyDescriptor,GP=Object.getPrototypeOf,S=String,later=W.setTimeout;
var P=W.parent,EP=Element.prototype,NP=Node.prototype,DP=Document.prototype,SP=S.prototype,EV=Event.prototype,ET=EventTarget.prototype;
var find=SP.indexOf,code=SP.charCodeAt,cut=SP.slice,small=SP.toLowerCase,trim=SP.trim;
function getter(o,k){var d;while(o&&!(d=GD(o,k)))o=GP(o);return d&&d.get}
var typeOf=getter(NP,'nodeType'),nameOf=getter(EP,'localName'),lenOf=getter(NodeList.prototype,'length'),added=getter(MutationRecord.prototype,'addedNodes'),target=getter(EV,'target'),kind=getter(EV,'type');
var all=EP.querySelectorAll,gone=EP.remove,near=EP.closest,attr=EP.getAttribute,stop=EV.preventDefault,still=EV.stopImmediatePropagation,listen=ET.addEventListener,shout=ET.dispatchEvent;
var inType=getter(HTMLInputElement.prototype,'type'),forWhat=getter(HTMLLabelElement.prototype,'control');
function low(v){return A(small,v,[])}
function set(o,k,v){try{D(o,k,{value:v,writable:false,configurable:false,enumerable:false})}catch(e){}}
function post(op,v){P.postMessage({__host:1,op:op,v:v},'*')}
var B={__proto__:null,BARRED};
// Calls between browsers, which no page rule covers, and a way of making tags out of style sheets that nothing below would see.
['RTCPeerConnection','webkitRTCPeerConnection','RTCDataChannel','RTCIceTransport','RTCDtlsTransport','RTCSctpTransport','WebTransport','XSLTProcessor'].forEach(function(k){set(W,k,undefined)});
// Notifications come from us, never from an app: it is told no, the way a phone would say it.
var N=function(){};N.permission='denied';N.maxActions=0;N.requestPermission=function(f){if(typeof f==='function')f('denied');return Promise.resolve('denied')};set(W,'Notification',N);
// Keeping the screen on (a step being cooked, an interval timer): a sealed frame may not, so we do it while the app is open.
var WL={request:function(){return new Promise(function(ok){var s=new EventTarget();s.type='screen';s.released=false;s.onrelease=null;s.release=function(){if(!s.released){s.released=true;post('awake',false)}return Promise.resolve()};post('awake',true);ok(s)})}};
try{D(Navigator.prototype,'wakeLock',{get:function(){return WL},configurable:false})}catch(e){}
['share','canShare'].forEach(function(k){try{D(Navigator.prototype,k,{value:undefined,writable:false,configurable:false})}catch(e){}});
// Copying, on a tap: Chrome refuses the newer way in a sealed frame (it has no address to give the permission to), so every
// Copy button failed on the web link there. The older way, a hidden box picked out and copied, steps in when it is refused.
var CB=navigator.clipboard,wr=CB&&CB.writeText;
function copyOld(t){var a=document.createElement('textarea'),was=document.activeElement,ok=false;a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';document.body.append(a);a.focus({preventScroll:true});a.select();try{ok=document.execCommand('copy')}catch(e){}a.remove();if(was&&was!==document.body&&was.focus)was.focus({preventScroll:true});return ok}
function copy(t){t=S(t);return(wr?A(wr,CB,[t]):Promise.reject()).catch(function(e){if(!copyOld(t))throw e||new DOMException('Not copied','NotAllowedError')})}
if(CB)set(CB,'writeText',copy);else try{D(Navigator.prototype,'clipboard',{get:function(){return{writeText:copy}},configurable:false})}catch(e){}
// Reading what was copied: no. Chrome refuses it in a sealed frame. An iPhone puts up its own small "Paste" instead, and our whole page stands
// still until somebody answers it (22 December 2026, the self-test). Pasting by hand is not this, and goes on working.
var CP=W.Clipboard&&Clipboard.prototype,no=function(){return Promise.reject(new DOMException('Not allowed','NotAllowedError'))},doIt=DP.execCommand;
if(CP){set(CP,'readText',no);set(CP,'read',no)}
set(DP,'execCommand',function(c,u,v){c=S(c);return A(find,low(c),['paste'])===0?false:A(doIt,this,[c,u,v])});
// Going back moves the whole phone app's history, not the app's own. An app that keeps its screens this way gets a history of its own.
// Each step holds its state and the "#..." the app was at, because an app may also move by that alone (location.hash='detail')
// and go back from there with history.back(), or by the same way round.
var H=History.prototype,st=[{s:null,h:''}],at=0,ours=false;
function step(n){var to=Math.max(0,Math.min(st.length-1,at+n));if(!n||to===at)return;at=to;A(later,W,[function(){var e=st[at];if(location.hash!==e.h){ours=true;location.hash=e.h}try{W.dispatchEvent(new PopStateEvent('popstate',{state:e.s}))}catch(x){}},0])}
A(listen,W,['hashchange',function(){if(ours){ours=false;return}st.length=at+1;st[++at]={s:null,h:location.hash}},true]);
set(H,'back',function(){step(-1)});set(H,'forward',function(){step(1)});set(H,'go',function(n){step(n|0)});
set(H,'pushState',function(s){st.length=at+1;st[++at]={s:s,h:location.hash}});set(H,'replaceState',function(s){st[at]={s:s,h:location.hash}});
try{D(H,'state',{get:function(){return st[at].s},configurable:false});D(H,'length',{get:function(){return st.length},configurable:false})}catch(e){}
// The phone's file picker. A picture is asked for through our own sheet (host.photo) and handed to the box as if it had been
// chosen; any other kind of file is brought in with host.importRows, so the box stays shut and we say so.
var IP=HTMLInputElement.prototype,busy=false,openPicker=IP.showPicker;
function isFile(i){return !!i&&A(typeOf,i,[])===1&&A(nameOf,i,[])==='input'&&low(A(inType,i,[]))==='file'}
// The file box a click on this would open: itself, or the one its label is for. A window or anything else has none.
function fileOf(t){try{if(!t||A(typeOf,t,[])!==1)return null;if(isFile(t))return t;var l=A(near,t,['label']),c=l&&A(forWhat,l,[]);return isFile(c)?c:null}catch(e){return null}}
function pick(i){if(busy||!W.host||!W.host.photo)return;var a=low(S(A(attr,i,['accept'])||''));if(a&&A(find,a,['image'])<0&&!/\.(jpe?g|png|heic|webp)/.test(a)){post('nofile','');return}busy=true;W.host.photo().then(function(p){busy=false;var m=p&&/^data:([^;,]+);base64,(.*)$/.exec(p.thumb||'');if(!m)return;var b=atob(m[2]),u=new Uint8Array(b.length);for(var n=0;n<b.length;n++)u[n]=b.charCodeAt(n);var t=new DataTransfer();t.items.add(new File([u],'photo.jpg',{type:m[1]}));i.files=t.files;['input','change'].forEach(function(k){i.dispatchEvent(new Event(k,{bubbles:true}))})},function(){busy=false})}
// A box or label that is not on the page yet never reaches the listener below, so clicking by code is caught here too.
var press=HTMLElement.prototype.click;set(HTMLElement.prototype,'click',function(){var i=fileOf(this);if(i)return pick(i);return A(press,this,[])});
if(openPicker)set(IP,'showPicker',function(){if(isFile(this))return pick(this);return A(openPicker,this,[])});
set(ET,'dispatchEvent',function(e){var i=e&&A(kind,e,[])==='click'?fileOf(this):null;if(i){pick(i);return false}return A(shout,this,[e])});
function tapped(e){var t=A(target,e,[]);if(!t||A(typeOf,t,[])!==1)return;
 var i=fileOf(t);if(i){A(stop,e,[]);A(still,e,[]);pick(i);return}
 var a=A(near,t,['a[href],area[href]']);if(!a)return;var h=A(trim,S(A(attr,a,['href'])||''),[]),k=low(h);
 // A phone number is ours to dial. A place in the same page is scrolled to. No link goes anywhere else.
 if(A(find,k,['tel:'])===0||A(find,k,['sms:'])===0||A(find,k,['mailto:'])===0){A(stop,e,[]);post('call',A(cut,h,[0,200]));return}
 if(A(code,h,[0])===35){A(stop,e,[]);var id=A(cut,h,[1]),m=null;try{m=id&&document.getElementById(decodeURIComponent(id))}catch(x){}if(m)m.scrollIntoView();return}
 if(A(find,k,['javascript:'])!==0)A(stop,e,[])}
A(listen,W,['click',tapped,true]);
// Frames, links and objects of its own: never made, never written, and taken out again if one turns up all the same.
var mk=DP.createElement,mkNS=DP.createElementNS;
set(DP,'createElement',function(n,o){n=S(n);var l=low(n);return A(mk,this,[B[l]?'x-'+l:n])});
set(DP,'createElementNS',function(ns,n){n=S(n);var i=A(find,n,[':']),l=low(i<0?n:A(cut,n,[i+1]));return B[l]?A(mk,this,['x-'+l]):A(mkNS,this,[ns,n])});
// Each tag's name, read to where a browser ends one. In XML it may have a prefix in front (h:iframe), so the part after it counts.
function clean(v){var o='',from=0,i=A(find,v,['<']),p,k,c;
 while(i>=0){k=i+1;if(A(code,v,[k])===47)k++;p=k;while((c=A(code,v,[k]))===c&&c!==60&&c!==62&&c!==47&&c!==32&&!(c>8&&c<14)){k++;if(c===58)p=k}
  if(k>p&&B[low(A(cut,v,[p,k]))]){o+=A(cut,v,[from,p])+'x-';from=p}
  i=A(find,v,['<',k])}
 return from?o+A(cut,v,[from]):v}
function writes(p,k){var d=GD(p,k);if(d&&d.set)try{D(p,k,{get:d.get,set:function(v){A(d.set,this,[v==null?v:clean(S(v))])},enumerable:true,configurable:false})}catch(e){}}
function takes(o,k,second){var f=o&&o[k];if(typeof f==='function')set(o,k,second?function(a,b){return A(f,this,[a,clean(S(b))])}:function(a,b){return A(f,this,[clean(S(a)),b])})}
var RP=W.ShadowRoot&&ShadowRoot.prototype,put=GD(EP,'innerHTML').set,puts=RP&&GD(RP,'innerHTML')&&GD(RP,'innerHTML').set,read=DOMParser.prototype.parseFromString;
writes(EP,'innerHTML');writes(EP,'outerHTML');if(RP)writes(RP,'innerHTML');
takes(EP,'insertAdjacentHTML',true);takes(Range.prototype,'createContextualFragment');takes(DOMParser.prototype,'parseFromString');
// The two newer ways of writing a page that also make shadow roots of their own: made to work the older way, which does not.
if(EP.setHTMLUnsafe)set(EP,'setHTMLUnsafe',function(v){A(put,this,[clean(S(v))])});
if(RP&&RP.setHTMLUnsafe)set(RP,'setHTMLUnsafe',function(v){A(puts,this,[clean(S(v))])});
if(W.Document&&Document.parseHTMLUnsafe)set(Document,'parseHTMLUnsafe',function(v){return A(read,new DOMParser(),[clean(S(v)),'text/html'])});
// Writing into the page as it is read, which could spell a tag out in pieces: put in whole, where the script is.
var beside=EP.insertAdjacentHTML;
function pen(){var h='',i;for(i=0;i<arguments.length;i++)h+=S(arguments[i]);h=clean(h);var s=document.currentScript,b=document.body||document.documentElement;if(s&&s.parentNode&&A(near,s,['body']))A(beside,s,['beforebegin',h]);else if(b)A(beside,b,['beforeend',h])}
set(DP,'write',pen);set(DP,'writeln',pen);set(DP,'open',function(){return document});set(DP,'close',function(){});
var CR=W.CustomElementRegistry&&CustomElementRegistry.prototype,define=CR&&CR.define;if(define)set(CR,'define',function(n,c){return A(define,this,[n,c])});
var Q='BARLIST',MO=MutationObserver,watchIt=MO.prototype.observe;
function out(n){if(A(typeOf,n,[])!==1&&A(typeOf,n,[])!==11)return;if(A(typeOf,n,[])===1&&B[A(nameOf,n,[])]){A(gone,n,[]);return}var l=A(all,n,[Q]),i=A(lenOf,l,[]);while(i--)A(gone,l[i],[])}
function seen(l){for(var i=0;i<l.length;i++){var a=A(added,l[i],[]),n=A(lenOf,a,[]),j;for(j=0;j<n;j++)out(a[j])}}
function watch(r){try{A(watchIt,new MO(seen),[r,{__proto__:null,childList:true,subtree:true}])}catch(e){}}
watch(document);
var shadow=EP.attachShadow;if(shadow)set(EP,'attachShadow',function(o){var r=A(shadow,this,[o]);watch(r);A(listen,r,['click',tapped,true]);return r});
})();`
  .replace(/BARRED/g, BARRED.map((t) => `${t}:1`).join(','))
  .replace(/BARLIST/g, BARRED.join(','));

const LOCK = '<script>' + LOCK_JS + '<' + '/script>';

type Tag = { name: string; close: boolean; end: number; attrs: { name: string; value: string; from: number; to: number }[] };

const space = (c: number): boolean => c === 32 || (c > 8 && c < 14);

/** The tag that starts at `lt`, read the way a browser reads one (quotes, bare values, odd marks), or null when it is not a tag. */
function tagAt(doc: string, lt: number): Tag | null {
  let i = lt + 1;
  const close = doc[i] === '/';
  if (close) i++;
  const first = doc.charCodeAt(i) | 32;
  if (!(first > 96 && first < 123)) return null;
  const n = doc.length;
  const from = i;
  while (i < n && !space(doc.charCodeAt(i)) && doc[i] !== '/' && doc[i] !== '>') i++;
  const name = doc.slice(from, i).toLowerCase();
  const attrs: Tag['attrs'] = [];
  while (i < n) {
    while (i < n && (space(doc.charCodeAt(i)) || doc[i] === '/')) i++;
    if (i >= n) break;
    if (doc[i] === '>') return { name, close, end: i + 1, attrs };
    const a = i;
    i++; // an attribute's name may start with "="
    while (i < n && !space(doc.charCodeAt(i)) && doc[i] !== '/' && doc[i] !== '>' && doc[i] !== '=') i++;
    const an = doc.slice(a, i).toLowerCase();
    let k = i;
    while (k < n && space(doc.charCodeAt(k))) k++;
    let value = '';
    if (doc[k] === '=') {
      k++;
      while (k < n && space(doc.charCodeAt(k))) k++;
      const q = doc[k];
      if (q === '"' || q === "'") {
        const e = doc.indexOf(q, k + 1);
        value = doc.slice(k + 1, e < 0 ? n : e);
        i = e < 0 ? n : e + 1;
      } else {
        const v = k;
        while (k < n && !space(doc.charCodeAt(k)) && doc[k] !== '>') k++;
        value = doc.slice(v, k);
        i = k;
      }
    }
    attrs.push({ name: an, value, from: a, to: i });
  }
  return { name, close, end: n, attrs }; // never closed: the browser drops it, and so does the caller if it is barred
}

/**
 * The barred names, wherever they are written: in a note, a style, an attribute, a script. A browser and `withoutBarred` can
 * disagree about where one of those ends (a "<!--" inside a <style>, a "<script>" inside a <title>), so no part of the page is
 * taken to be only words. In a script the mark may be a sum ("i<base && more"): a space after it changes no sum and makes no tag.
 */
const NAMED = new RegExp(`<(/?)(${BARRED.join('|')})(?=[\\s/>]|$)`, 'gi');
const MARKUP = /^\s*(?:\/?>|$|[a-z_:][\w:.-]*\s*=(?!=))/i;
const inWords = (s: string): string => s.replace(NAMED, '<$1x-$2');
const inScript = (s: string): string =>
  s.replace(NAMED, (m: string, shut: string, name: string, at: number) => (shut || MARKUP.test(s.slice(at + m.length, at + m.length + 80)) ? `<${shut}x-${name}` : `< ${name}`));

/**
 * The page's own text without the tags it never needs, without a page that moves itself on or looks names up ahead of time,
 * and without shadow roots written into it (the lock could not watch those). Scripts are left as they are (a "<link" there
 * may be a sum): the lock stops them making any. What is taken out leaves a space, or "<" + "<link>" + "iframe>" would join up.
 */
function withoutBarred(doc: string): string {
  let out = '';
  let i = 0;
  while (i < doc.length) {
    const lt = doc.indexOf('<', i);
    if (lt < 0) break;
    out += doc.slice(i, lt);
    if (doc.startsWith('<!--', lt)) {
      const quick = /^<!--(?:>|->)/.exec(doc.slice(lt, lt + 6));
      const rest = /--!?>/g;
      rest.lastIndex = lt + 4;
      const e = quick ? lt + quick[0].length : rest.exec(doc) ? rest.lastIndex : doc.length;
      out += inWords(doc.slice(lt, e));
      i = e;
      continue;
    }
    const t = tagAt(doc, lt);
    if (!t) {
      out += '<';
      i = lt + 1;
      continue;
    }
    i = t.end;
    if (BARRED_SET.has(t.name)) {
      out += ' ';
      continue;
    }
    const val = (k: string) => (t.attrs.find((a) => a.name === k)?.value || '').trim().toLowerCase();
    if (t.name === 'meta' && (val('http-equiv') === 'refresh' || val('http-equiv') === 'x-dns-prefetch-control')) {
      out += ' ';
      continue;
    }
    const raw = t.name === 'script' && !t.close;
    let to = t.end;
    if (raw) {
      const shut = /<\/script(?=[\s/>])/gi;
      shut.lastIndex = t.end;
      const m = shut.exec(doc);
      to = m ? m.index : doc.length;
      if (val('type') === 'speculationrules') {
        const end = m ? tagAt(doc, m.index) : null;
        i = end ? end.end : doc.length;
        out += ' ';
        continue;
      }
    }
    let tag = doc.slice(lt, t.end);
    if (t.name === 'template') for (const a of [...t.attrs].reverse()) if (a.name === 'shadowrootmode' || a.name === 'shadowroot') tag = tag.slice(0, a.from - lt) + ' ' + tag.slice(a.to - lt);
    out += inWords(tag) + inScript(doc.slice(t.end, to));
    i = to;
  }
  return out + inWords(doc.slice(Math.min(i, doc.length)));
}

/**
 * Where things of ours go in the page's own head, found the way a browser reads the page: a "<head>" written inside a
 * note or an attribute is not one. Without a head, they go after the <html> tag, or before the first thing on the page.
 */
export function intoHead(doc: string, add: string): string {
  const skip = /(?:\s+|<!--[\s\S]*?-->|<!doctype[^>]*>)*/iy;
  const open = /<(html|head)\b(?:[^>"']|"[^"]*"|'[^']*')*>/iy;
  let at = 0;
  let after = -1;
  for (let i = 0; i < 4; i++) {
    skip.lastIndex = at;
    const s = skip.exec(doc);
    const from = at + (s ? s[0].length : 0);
    open.lastIndex = from;
    const m = open.exec(doc);
    if (!m) {
      after = after >= 0 ? after : from;
      break;
    }
    at = from + m[0].length;
    after = at;
    if (m[1].toLowerCase() === 'head') break;
  }
  const p = after >= 0 ? after : 0;
  return doc.slice(0, p) + add + doc.slice(p);
}

/**
 * The finished page for a frame: the rules first (and no names looked up ahead of a tap), then the lock, then the app's own
 * page. `runs` is false only for a picture of a page, in a frame that may run no script at all (sandbox=""): the lock could
 * not run there either, and each one left a line in the browser's log saying so.
 */
export function seal(doc: string, rules: string, runs = true): string {
  return '<!doctype html>' + rules + '<meta http-equiv="x-dns-prefetch-control" content="off">' + (runs ? LOCK : '') + withoutBarred(doc).replace(/^\s*<!doctype[^>]*>/i, '');
}
