// The seal round every mini app (22 December 2026, the Apple approval order). A mini app is a page in a sandboxed frame
// with no origin of its own (never allow-same-origin). This file adds what the sandbox does not do by itself:
//
//  1. The rules (a content security policy: nothing loads from outside, nothing is sent out) are the FIRST thing in the
//     page, before anything the app wrote. Until 22 December they went in after the first "<head>" found in the text, so
//     a script before the head ran before them, and a "<head>" written inside the opening note put them inside the note.
//  2. A lock script, run before any of the app's own, takes away the few ways out that page rules do not cover: WebRTC,
//     moving our app's own history, the phone's file picker (a photo goes through our own sheet, each time), frames,
//     links and objects of the app's own. A phone number tapped in an app is handed to us, because a sealed frame cannot
//     dial (the quit app's helplines).
//  3. Our own page (index.html) says frames may not go to any address (frame-src 'none'), so an app cannot send its frame
//     to another site with something in the address. In the iPhone app the shell refuses that too (ios/App/App/Bridge.swift).
//
// tests/escape.py opens about ninety hostile apps through the real door in Chrome and in WebKit and fails if one gets out.

/** Tags a mini app never needs, each a way to load or reach something: taken out of its page, and never made by its code. */
const BARRED = 'link|base|iframe|frame|frameset|object|embed|applet|portal|fencedframe';

export const LOCK_JS = String.raw`(function(){'use strict';
var W=window,D=Object.defineProperty,P=parent,post=function(op,v){P.postMessage({__host:1,op:op,v:v},'*')};
function set(o,k,v){try{D(o,k,{value:v,writable:false,configurable:false})}catch(e){}}
// Calls between browsers, which no page rule covers.
['RTCPeerConnection','webkitRTCPeerConnection','RTCDataChannel','RTCIceTransport','RTCDtlsTransport','RTCSctpTransport','WebTransport'].forEach(function(k){set(W,k,undefined)});
// Notifications come from us, never from an app: it is told no, the way a phone would say it.
var N=function(){};N.permission='denied';N.maxActions=0;N.requestPermission=function(f){if(typeof f==='function')f('denied');return Promise.resolve('denied')};set(W,'Notification',N);
// Going back moves the whole phone app's history, not the app's own. An app that keeps its screens this way gets a history of its own.
var H=History.prototype,st=[null],at=0;
function step(n){var to=Math.max(0,Math.min(st.length-1,at+n));if(!n||to===at)return;at=to;setTimeout(function(){try{dispatchEvent(new PopStateEvent('popstate',{state:st[at]}))}catch(e){}},0)}
set(H,'back',function(){step(-1)});set(H,'forward',function(){step(1)});set(H,'go',function(n){step(n|0)});
set(H,'pushState',function(s){st=st.slice(0,at+1);st.push(s);at=st.length-1});set(H,'replaceState',function(s){st[at]=s});
try{D(H,'state',{get:function(){return st[at]},configurable:false});D(H,'length',{get:function(){return st.length},configurable:false})}catch(e){}
// The phone's file picker. A picture is asked for through our own sheet (host.photo) and handed to the box as if it had been
// chosen; any other kind of file is brought in with host.importRows, so the box stays shut.
var IP=HTMLInputElement.prototype,busy=false,isFile=function(i){return !!i&&i.tagName==='INPUT'&&String(i.type).toLowerCase()==='file'};
function pick(i){if(busy||!W.host||!W.host.photo)return;var a=String(i.accept||'');if(a&&!/image|\.(jpe?g|png|heic|webp)/i.test(a))return;busy=true;W.host.photo().then(function(p){busy=false;var m=p&&/^data:([^;,]+);base64,(.*)$/.exec(p.thumb||'');if(!m)return;var b=atob(m[2]),u=new Uint8Array(b.length);for(var n=0;n<b.length;n++)u[n]=b.charCodeAt(n);var t=new DataTransfer();t.items.add(new File([u],'photo.jpg',{type:m[1]}));i.files=t.files;['input','change'].forEach(function(k){i.dispatchEvent(new Event(k,{bubbles:true}))})},function(){busy=false})}
var click=HTMLElement.prototype.click,disp=EventTarget.prototype.dispatchEvent,show=IP.showPicker;
set(IP,'click',function(){if(isFile(this))return pick(this);return click.call(this)});
if(show)set(IP,'showPicker',function(){if(isFile(this))return pick(this);return show.call(this)});
set(EventTarget.prototype,'dispatchEvent',function(e){if(e&&e.type==='click'&&isFile(this)){pick(this);return false}return disp.call(this,e)});
addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
 var l=t.closest('label'),i=isFile(t)?t:l&&isFile(l.control)?l.control:null;if(i){e.preventDefault();e.stopImmediatePropagation();pick(i);return}
 var a=t.closest('a[href],area[href]');if(!a)return;var h=String(a.getAttribute('href')||'').trim();
 // A phone number is ours to dial. A place in the same page is scrolled to. No link goes anywhere else.
 if(/^(tel|sms|mailto):/i.test(h)){e.preventDefault();post('call',h.slice(0,200));return}
 if(h.charAt(0)==='#'){e.preventDefault();var id=h.slice(1),m=null;try{m=id&&document.getElementById(decodeURIComponent(id))}catch(x){}if(m)m.scrollIntoView();return}
 if(!/^javascript:/i.test(h))e.preventDefault()},true);
// Frames, links and objects of its own.
var bar=/^(?:BARRED)$/i,barTag=/<(\/?)(BARRED)(?=[\s>\/])/gi,mk=Document.prototype.createElement,mkNS=Document.prototype.createElementNS;
set(Document.prototype,'createElement',function(n,o){return mk.call(this,bar.test(n)?'x-'+String(n).toLowerCase():n,o)});
set(Document.prototype,'createElementNS',function(ns,n,o){return bar.test(String(n).replace(/^.*:/,''))?mk.call(this,'x-blocked'):mkNS.call(this,ns,n,o)});
function clean(v){v=v==null?v:String(v);return typeof v==='string'&&v.indexOf('<')>=0?v.replace(barTag,'<$1x-$2'):v}
['innerHTML','outerHTML'].forEach(function(k){var d=Object.getOwnPropertyDescriptor(Element.prototype,k);if(d&&d.set)try{D(Element.prototype,k,{get:d.get,set:function(v){d.set.call(this,clean(v))},enumerable:true,configurable:false})}catch(e){}});
[[Element.prototype,'insertAdjacentHTML',1],[Range.prototype,'createContextualFragment',0],[Document.prototype,'write',0],[Document.prototype,'writeln',0],[DOMParser.prototype,'parseFromString',0]].forEach(function(x){var f=x[0][x[1]];if(f)set(x[0],x[1],function(){var a=[].slice.call(arguments);a[x[2]]=clean(a[x[2]]);return f.apply(this,a)})});
function out(n){if(n.nodeType!==1)return;if(bar.test(n.localName||'')){n.remove();return}if(n.firstElementChild)[].forEach.call(n.querySelectorAll(Q),function(b){b.remove()})}
var Q='BARRED'.split('|').join(',');
try{new MutationObserver(function(l){for(var i=0;i<l.length;i++)for(var a=l[i].addedNodes,j=0;j<a.length;j++)out(a[j])}).observe(document,{childList:true,subtree:true})}catch(e){}
})();`.replace(/BARRED/g, BARRED);

const LOCK = '<script>' + LOCK_JS + '<' + '/script>';

/**
 * The page's own text without the tags it never needs. Scripts are left as they are (a "<link" there may be a sum), and the
 * lock stops them making any.
 */
function withoutBarred(doc: string): string {
  const tag = new RegExp(`<\\/?(?:${BARRED})(?=[\\s>/])(?:[^>"']|"[^"]*"|'[^']*')*>`, 'gi');
  const refresh = /<meta\b(?=[^>]*http-equiv\s*=\s*["']?\s*refresh)[^>]*>/gi;
  const guess = /<script\b[^>]*type\s*=\s*["']?\s*speculationrules[\s\S]*?<\/script\s*>/gi;
  return doc
    .replace(guess, '')
    .split(/(<script\b[\s\S]*?<\/script\s*>)/gi)
    .map((part, i) => (i % 2 ? part : part.replace(tag, '').replace(refresh, '')))
    .join('');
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

/** The finished page for a frame: the rules first, then the lock, then the app's own page. */
export function seal(doc: string, rules: string): string {
  return '<!doctype html>' + rules + LOCK + withoutBarred(doc).replace(/^\s*<!doctype[^>]*>/i, '');
}
