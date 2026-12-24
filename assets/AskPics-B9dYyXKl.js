import{$t as e,Bn as t,Fn as n,Gn as r,Gt as i,Jt as a,Kt as o,Nr as s,Pn as c,Pr as l,Qn as u,Qt as d,Rn as f,Ti as p,Tn as m,Vn as h,Wn as ee,Xt as te,Yt as g,ar as _,ci as v,cr as y,d as b,en as ne,h as x,hr as re,ir as ie,kr as S,lr as C,m as ae,mi as oe,mr as se,ni as w,nn as ce,or as le,qt as ue,rr as de,sr as fe,tn as pe,tr as me,u as T,vn as he,wi as E,xr as ge,zn as _e}from"./index-Bu4Ub2q6.js";import{t as ve}from"./AnimatePresence-Ij4lsiED.js";import{a as ye,c as be,i as xe,n as Se,o as D,r as Ce,s as we,t as Te}from"./AppPic-DNWawibn.js";var O=p(E(),1),k=`/* Runs inside the picture of their app while the questions are asked (24 December 2026, pieces/Travel.tsx; Julian: "motion animations of it going
   through the app and showing all the different parts and all the changes"). It uses the app as a finger would: a tab is pressed and its screen
   comes in, a list scrolls to a part, a sheet opens. It only looks and shows: the page can save nothing and reach nothing (peekDoc, lib/make.ts).

   Moves (design/motion-sources.md): how a screen comes in is measured off Strava's own film on the App Store: its blocks rise and appear one after
   another in 0.65 of a second. The curves are the phone's: MOVE, written out by Motion's spring(), stands in for __MOVE__. */
(function () {
  var root = document.documentElement, MOVE = '__MOVE__', seq = 0, timers = [], been = {}, at = null, here = '', off = {};
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (s, r) { try { return [].slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } };
  var box = function (e) { return e.getBoundingClientRect(); };
  var shown = function (e) { if (!e || !e.offsetWidth || !e.offsetHeight) return false; var s = getComputedStyle(e); return s.visibility !== 'hidden' && +s.opacity > 0.05; };
  var tell = function (o) { o.aqt = 1; parent.postMessage(o, '*'); };
  // Whatever is under way stops where it stands: a tap is answered at once.
  var stop = function () { seq++; timers.forEach(clearTimeout); timers = []; };
  var later = function (f, ms) { var mine = seq; timers.push(setTimeout(function () { if (mine === seq) f(); }, ms)); };
  var features = {}, aim = '';
  var read = function () { try { JSON.parse((document.getElementById('ui-features') || {}).textContent || '[]').forEach(function (f) { features[f.id] = '[data-f~="' + f.id + '"]' + (f.hide ? ', ' + f.hide : ''); }); } catch (e) { /* none */ } };

  var tabs = function () { return all('.ui-tabbar .ui-tab').filter(function (t) { return shown(t) && !t.closest('.ui-screen[hidden]') && t.matches('[data-tab]'); }); };
  var name = function (t) { return t.getAttribute('data-tab') || t.textContent.trim(); };
  var on = function () { var t = tabs().filter(function (x) { return x.classList.contains('on') || x.getAttribute('aria-selected') === 'true' || x.getAttribute('aria-current'); })[0]; return t ? name(t) : ''; };
  var screen = function () { var l = all('.ui-screen').filter(shown); return l[l.length - 1] || document.body; };
  var scroller = function () {
    var s = screen();
    return [s].concat(all('*', s)).filter(function (e) { return e.scrollHeight > e.clientHeight + 24 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > innerHeight * 0.4; })[0] || document.scrollingElement;
  };
  var blocks = function () {
    var s = scroller(), l = [].slice.call((s === document.scrollingElement ? screen() : s).children);
    while (l.length === 1 && l[0].children.length > 1) l = [].slice.call(l[0].children);
    return l.filter(function (e) { if (!shown(e)) return false; var b = box(e); return b.top < innerHeight && b.bottom > 0 && !/fixed|absolute|sticky/.test(getComputedStyle(e).position); }).slice(0, 7);
  };
  // One state of the page turns into the next as one picture, the old one under the new until that is there: the browser's own view transition,
  // a plain fade. Where a phone has none, or it is asked for less motion, the page simply changes.
  // Between two tabs the next screen slides in from its side, as an iPhone's own do, over a tab bar that stands still (\`way\`: 1 or -1).
  var named = [];
  var bars = function () {
    named.forEach(function (e) { e.style.viewTransitionName = ''; });
    named = [all('.ui-tabbar').filter(shown)[0], all('.ui-tabadd, .ui-fab').filter(shown)[0]].filter(Boolean);
    named.forEach(function (e, i) { e.style.viewTransitionName = 'aqt-' + i; });
  };
  var turn = function (f, way) {
    if (!at || calm || !document.startViewTransition) return f(false);
    root.setAttribute('data-aqt', way > 0 ? 'r' : way < 0 ? 'l' : '');
    if (way) bars();
    try { var v = document.startViewTransition(function () { f(true); if (way) bars(); }); v.ready.catch(function () {}); v.finished.catch(function () {}); } catch (e) { f(false); }
  };
  // The screen comes in: its blocks rise into place one after another. The app's own fade between two tabs is let be under it.
  var rise = function () {
    blocks().forEach(function (e, i) {
      e.getAnimations().forEach(function (a) { if (a.id === 'aqt') a.cancel(); });
      if (calm) return void (e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-in-out', id: 'aqt' }));
      var m = /^([\\d.]+)ms (.*)$/.exec(MOVE) || [0, 520, 'ease-out'];
      e.animate([{ transform: 'translateY(' + (28 + i * 10) + 'px)' }, { transform: 'none' }], { duration: +m[1], delay: i * 34, easing: m[2], fill: 'backwards', id: 'aqt' });
    });
  };
  var ring = null;
  var press = function (e) {
    if (calm || !e) return;
    var ic = e.querySelector('svg, .ui-i, span') || e;
    ic.animate([{ transform: 'scale(1)' }, { transform: 'scale(.84)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-in-out' });
  };
  var report = function () { here = on() || here; been[here || '1'] = (been[here || '1'] || 0) + 1; tell({ at: here, y: Math.round(scroller().scrollTop), been: Object.keys(been), tabs: tabs().map(name) }); };
  var toTab = function (t) {
    if (name(t) === (aim || on())) return false;
    var order = tabs().map(name), way = order.indexOf(name(t)) > order.indexOf(aim || on()) ? 1 : -1;
    aim = name(t);
    press(t);
    turn(function (slides) { if (aim !== name(t)) return; t.click(); scroller().scrollTop = 0; if (!slides) rise(); report(); }, way);
    return true;
  };
  // A list scrolls to a place in half a second, slowing down as one that was flicked does: the phone's own curve (.32, .72, 0, 1), drawn by hand
  // because a browser's smooth scroll takes as long as it likes.
  var slide = function (s, y) {
    var a = s.scrollTop, b = Math.max(0, Math.min(y, s.scrollHeight - s.clientHeight)), mine = seq, t0 = 0;
    if (calm || Math.abs(b - a) < 2) { s.scrollTop = b; return; }
    var step = function (t) {
      if (mine !== seq) return;
      t0 = t0 || t;
      var p = Math.min(1, (t - t0) / 520), e = 1 - Math.pow(1 - p, 4);
      s.scrollTop = a + (b - a) * e;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  var glide = function (y) { slide(scroller(), y); later(report, 560); };
  // Where a stretch can begin without cutting a block through.
  var stops = function () {
    var s = scroller(), top = s === document.scrollingElement ? 0 : box(s).top, y = s.scrollTop, max = s.scrollHeight - s.clientHeight;
    var kids = [].slice.call((s === document.scrollingElement ? screen() : s).children);
    while (kids.length === 1 && kids[0].children.length > 1) kids = [].slice.call(kids[0].children);
    return kids.filter(shown).map(function (e) { return Math.round(box(e).top - top + y - 14); }).filter(function (v) { return v > 60 && v <= max + 40; }).map(function (v) { return Math.min(v, max); });
  };
  var close = function () { var o = all('.ui-sheet.is-open').pop(); if (o && window.UI && UI.close) { try { UI.close(o.id); } catch (e) { /* stays */ } return true; } return false; };
  /** On to what has been seen least: the next tab, or, in an app of one screen, further down it, and back to its top. */
  var on_ = function () {
    close();
    var l = tabs(), now = aim || on();
    if (l.length > 1) {
      var i = l.map(name).indexOf(now), order = l.slice(i + 1).concat(l.slice(0, i));
      order.sort(function (a, b) { return (been[name(a)] || 0) - (been[name(b)] || 0); });
      return void toTab(order[0]);
    }
    // A card that opens, and shuts again, in an app whose rows lead somewhere (the picture of one that is not written yet).
    var rows = all('[data-open]', screen()).filter(shown);
    if (window.UI && UI.stack && UI.stack().length > 1 && all('[data-open]').length) { UI.pop(); return void later(report, 380); }
    if (rows.length) {
      var r = rows.sort(function (a, b) { return (been[a.getAttribute('data-open')] || 0) - (been[b.getAttribute('data-open')] || 0); })[0];
      been[r.getAttribute('data-open')] = 1;
      if (!calm) r.animate([{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { duration: 260, easing: 'ease-in-out' });
      later(function () { r.click(); later(report, 420); }, 120);
      return;
    }
    var s = scroller(), y = s.scrollTop, st = stops().filter(function (v) { return v > y + 80; });
    if (st.length) return void glide(st[0]);
    if (y > 40) return void glide(0);
    rise(); // nowhere to go to: it comes in once more
    report();
  };
  /** To a part of it, wherever it is, and the part arrives there. True when it is to be seen. */
  var to = function (id, isNew) {
    close();
    var sel = features[id];
    if (!sel) return false;
    var tab = tabs().filter(function (t) { return t.matches(sel); })[0];
    if (tab) { if (!toTab(tab)) rise(); return true; }
    var find = function () { return all(sel).filter(function (e) { return e.offsetHeight > 11 && e.offsetWidth > 11 && !e.closest('.ui-sheet, [role=dialog]'); })[0]; };
    // A card is open over the list: it goes back first, and only then is the part looked for (24 December: the list's part was looked for on the card).
    if (window.UI && UI.stack && UI.stack().length > 1 && all('[data-open]').length) { UI.pop(); later(function () { to(id, isNew); }, 400); return all(sel).length > 0; }
    var e = find(), l = tabs();
    // Not on this screen: which screen holds it? Kit apps keep every screen in the page, named as its tab.
    if (!e) {
      var hid = all(sel).filter(function (x) { return !x.closest('.ui-sheet, [role=dialog]') && x.closest('.ui-screen'); })[0];
      var sid = hid && hid.closest('.ui-screen').id;
      var t = sid && l.filter(function (x) { return name(x) === sid || x.getAttribute('data-screen') === sid; })[0];
      if (t) { toTab(t); e = find(); }
      if (!e) for (var i = 0; i < l.length && !e; i++) { var n = l[i]; if (been['no:' + id + name(n)]) continue; n.click(); e = find(); if (!e) been['no:' + id + name(n)] = 1; else { aim = name(n); scroller().scrollTop = 0; press(n); rise(); } }
    }
    if (!e) return false;
    var s = scroller(), b = box(e), top = s === document.scrollingElement ? 0 : box(s).top, room = innerHeight - 70;
    var y = s.scrollTop + b.top - top - Math.max(16, (room - Math.min(b.height, room)) / 2);
    if (Math.abs(y - s.scrollTop) > 24) slide(s, y);
    if (isNew) arrive(e);
    later(report, 420);
    return true;
  };
  var arrive = function (e) {
    var m = /^([\\d.]+)ms (.*)$/.exec(MOVE) || [0, 520, 'ease-out'];
    e.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: calm ? 200 : +m[1], delay: 180, easing: calm ? 'ease-in-out' : m[2], fill: 'backwards' });
  };
  /** A look or a colour goes over the whole app: seen changing here, then on the next two screens. */
  var sweep = function (many) {
    close();
    var n = Math.min(many, Math.max(0, tabs().length - 1)), go = function () { if (n-- <= 0) return; on_(); later(go, 760); };
    if (tabs().length < 2) { later(on_, 420); return; }
    later(go, 380);
  };
  var hide = document.createElement('style'), type = document.createElement('style');
  /** What the app is now: its look, its type, its name, and which parts are in. Put on the page that stands, so nothing is loaded again. */
  var wear = function (d) {
    var was = root.getAttribute('data-seed') + root.getAttribute('data-pin') + root.getAttribute('data-pin-dark') + root.getAttribute('data-mood') + root.getAttribute('data-corners');
    Object.keys(d.set || {}).forEach(function (k) { if (d.set[k] === null) root.removeAttribute(k); else root.setAttribute(k, d.set[k]); });
    var now = root.getAttribute('data-seed') + root.getAttribute('data-pin') + root.getAttribute('data-pin-dark') + root.getAttribute('data-mood') + root.getAttribute('data-corners');
    if (was !== now && window.UI && UI.theme) {
      UI.theme();
      // The kit's depth layer worked out two things once, from the look it opened in: the wash at the top of the page and the light on a ring.
      var ac = /^#(..)(..)(..)$/.exec(root.style.getPropertyValue('--accent').trim()) || [0, '88', '88', '88'], v = [1, 2, 3].map(function (i) { return parseInt(ac[i], 16); });
      root.style.removeProperty('--d-tint'); root.style.removeProperty('--d-wash');
      if (Math.max.apply(0, v) - Math.min.apply(0, v) < 40) root.style.setProperty('--d-wash', 'var(--bg)');
      all('.ui-ring svg circle.bar[data-dg]').forEach(function (b) { b.removeAttribute('data-dg'); b.style.stroke = ''; });
      var nudge = document.createElement('i'); nudge.hidden = true; document.body.appendChild(nudge); nudge.remove();
    }
    if (typeof d.css === 'string' && type.textContent !== d.css) type.textContent = d.css;
    if (Array.isArray(d.off)) { off = {}; d.off.forEach(function (x) { off[x] = 1; });
      root.toggleAttribute('data-none', Object.keys(features).every(function (x) { return off[x]; })); /* nothing of theirs is in yet: its card fills the page, and makes room for the first part */ hide.textContent = d.off.map(function (x) { return features[x] ? features[x] + '{display:none!important}' : ''; }).join('\\n'); }
    if (typeof d.name === 'string' && d.name !== document.title) {
      var old = document.title.trim(); document.title = d.name;
      all('body *').forEach(function (e) { [].forEach.call(e.childNodes, function (n) { if (n.nodeType === 3 && n.nodeValue.trim() === old && old) n.nodeValue = d.name; }); });
    }
  };
  addEventListener('message', function (e) {
    var d = e.data;
    if (e.source !== parent || !d || d.aqt !== 1) return;
    try {
      stop();
      if (d.wear) { if (d.go === 'part') wear(d.wear); else turn(function () { wear(d.wear); }); }
      var seen = true;
      if (d.go === 'part') seen = to(String(d.id || ''), !!d.fresh);
      else if (d.go === 'next') on_();
      else if (d.go === 'sweep') sweep(+d.many || 2);
      else if (d.go === 'top') { var l = tabs(); close(); if (window.UI && UI.stack && UI.stack().length > 1 && all('[data-open]').length) UI.pop(); else if (l.length && name(l[0]) !== (aim || on())) toTab(l[0]); else if (scroller().scrollTop > 20) glide(0); }
      if (d.go) tell({ done: d.n, seen: seen });
    } catch (x) { tell({ done: d.n, seen: false, bad: String(x).slice(0, 120) }); }
  });
  addEventListener('load', function () {
    read();
    document.head.appendChild(hide); document.head.appendChild(type);
    var css = document.createElement('style');
    css.textContent = '::view-transition-old(root),::view-transition-new(root){animation-duration:.24s;animation-timing-function:ease-in-out}@keyframes aqt-r1{from{transform:translateX(100%)}}@keyframes aqt-r0{to{transform:translateX(-28%)}}@keyframes aqt-l1{from{transform:translateX(-100%)}}@keyframes aqt-l0{to{transform:translateX(28%)}}[data-aqt=r]::view-transition-new(root),[data-aqt=l]::view-transition-new(root){animation:aqt-r1 .46s cubic-bezier(.32,.72,0,1) both;mix-blend-mode:normal;z-index:1}[data-aqt=r]::view-transition-old(root),[data-aqt=l]::view-transition-old(root){animation:aqt-r0 .46s cubic-bezier(.32,.72,0,1) both;mix-blend-mode:normal}[data-aqt=l]::view-transition-new(root){animation-name:aqt-l1}[data-aqt=l]::view-transition-old(root){animation-name:aqt-l0}::view-transition-group(aqt-0),::view-transition-group(aqt-1){z-index:2;animation-duration:.2s}.ui-screen.ui-enter{animation:none!important}.ui-tabadd,.ui-fab{animation:none!important}.ui-toast{display:none!important}.ui-tabbar,.ui-tabadd,.ui-fab{opacity:1!important}*{-webkit-tap-highlight-color:transparent!important;caret-color:transparent}';
    document.head.appendChild(css);
    tell({ ready: 1 });
    setTimeout(function () { at = 1; report(); tell({ stands: 1 }); }, 60);
  });
})();
`,A=C(),j=[`data-seed`,`data-mood`,`data-corners`,`data-pin`,`data-pin-dark`];function Ee(e,t,n,r){let i=/<html\b[^>]*>/i.exec(e)?.[0]||``;return{set:Object.fromEntries(j.map(e=>[e,RegExp(`\\s${e}=(?:"([^"]*)"|'([^']*)')`,`i`).exec(i)?.slice(1).find(e=>e!==void 0)??null])),css:t?_(t):``,off:n,name:r}}var De=e=>h(e,{},void 0,null,null,null,{moving:!0,head:`<script>`+k.replace(`__MOVE__`,be)+`<\/script>`}),M=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]||e);function Oe(e,t,n,r=`sparkle`){return`<!doctype html><html lang="en-GB" data-kit="1" data-seed="${t.acc}"><head><meta charset="utf-8"><title>${M(e)}</title><script type="application/json" id="ui-features">${JSON.stringify(n.map(e=>({id:e.id,label:e.label,say:``}))).replace(/</g,`\\u003c`)}<\/script><!--KIT--><style>.sm-hero{margin:0 var(--side,16px) 16px;padding:26px 20px;border-radius:var(--r-lg,24px);background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;height:144px;box-sizing:border-box;transition:height .52s cubic-bezier(.32,.72,0,1)}[data-none] .sm-hero{height:calc(100vh - 100px)}@media(prefers-reduced-motion:reduce){.sm-hero{transition:none}}.sm-hero svg{width:92px;height:92px}.sm-i{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:var(--accent);background:var(--accent-soft)}.sm-i svg{width:26px;height:26px}.sm-big{margin:0 var(--side,16px) 16px;height:150px;border-radius:var(--r-lg,24px);display:grid;place-items:center;color:var(--accent);background:var(--accent-soft)}.sm-big svg{width:86px;height:86px}.ui-list .ui-row{width:100%;text-align:left}.ui-largetitle{padding:14px var(--side,16px) 12px}.ui-list{margin:0 var(--side,16px)}</style></head><body><div class="ui-app"><section class="ui-screen" id="home"><div class="ui-scroll"><h1 class="ui-largetitle">${M(e)}</h1><div class="sm-hero">${g(r)}</div><div class="ui-list">${n.map(e=>`<button class="ui-row" type="button" data-f="${e.id}" data-open="s-${e.id}" onclick="UI.push('s-${e.id}')"><span class="sm-i">${g(e.icon)}</span><span class="ui-row-main"><span class="ui-row-title">${M(e.label)}</span>${e.eg?`<span class="ui-row-sub">${M(e.eg)}</span>`:``}</span></button>`).join(``)}</div></div></section>${n.map(e=>`<section class="ui-screen" id="s-${e.id}" hidden><div class="ui-scroll"><h1 class="ui-largetitle">${M(e.label)}</h1><div class="sm-big">${g(e.icon)}</div>${e.eg?`<div class="ui-list">${e.eg.split(/[,;]\s+/).slice(0,3).map(e=>`<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">${M(e.charAt(0).toUpperCase()+e.slice(1))}</span></span></div>`).join(``)}</div>`:``}</div></section>`).join(``)}</div></body></html>`}var ke=0;function Ae({page:e,wear:t,go:n,first:r,onSeen:i,style:a,children:o}){let s=(0,O.useRef)(null),[c,l]=(0,O.useState)(null),[u,d]=(0,O.useState)([]),[f,p]=(0,O.useState)(0),m=(0,O.useRef)(new Map),h=(0,O.useRef)({wear:t,go:n,up:f,onSeen:i});h.current={wear:t,go:n,up:f,onSeen:i};let ee=typeof innerWidth==`number`?Math.min(innerWidth,430):402;(0,O.useLayoutEffect)(()=>{let e=s.current;if(!e)return;let t=()=>l(t=>t&&Math.abs(t.w-e.clientWidth)<1&&Math.abs(t.h-e.clientHeight)<1?t:{w:e.clientWidth,h:e.clientHeight});t();let n=new ResizeObserver(t);return n.observe(e),()=>n.disconnect()},[]),(0,O.useEffect)(()=>{e&&d(t=>t[t.length-1]?.doc===e?t:[...t.filter(e=>e.key===h.current.up),{key:++ke,doc:e}])},[e]);let te=(e,t)=>m.current.get(e)?.contentWindow?.postMessage({aqt:1,...t},`*`);(0,O.useEffect)(()=>{let e=e=>{let t=e.data;if(t&&t.aqt===1)for(let[n,r]of m.current)r.contentWindow===e.source&&(t.ready?te(n,{wear:h.current.wear}):t.stands?(p(e=>Math.max(e,n)),window.setTimeout(()=>d(e=>e.filter(e=>e.key>=n)),260)):t.done!==void 0&&h.current.go?.n===t.done&&h.current.onSeen?.(t.seen!==!1),t.at!==void 0&&s.current&&(s.current.dataset.at=t.at,s.current.dataset.been=(t.been||[]).join(` `)))};return window.addEventListener(`message`,e),()=>window.removeEventListener(`message`,e)},[]);let g=(0,O.useRef)(``),_=(0,O.useRef)(0),y=(0,O.useMemo)(()=>JSON.stringify(t),[t]);(0,O.useEffect)(()=>{if(!f)return;let e={};g.current!==f+y&&(e.wear=t),n&&n.n!==_.current&&Object.assign(e,n),g.current=f+y,_.current=n?.n||0,Object.keys(e).length&&te(f,e)},[y,n?.n,f]);let b=c?c.w/ee:1;return(0,A.jsx)(`div`,{ref:s,className:`aq-app is-travel`,"aria-hidden":`true`,children:(0,A.jsxs)(`div`,{className:`aq-app-in`,style:a,children:[!f&&r,c&&u.map(e=>(0,A.jsx)(`iframe`,{ref:t=>void(t?m.current.set(e.key,t):m.current.delete(e.key)),title:``,tabIndex:-1,className:v(`aq-page`,e.key<=f&&`is-up`),sandbox:`allow-scripts`,srcDoc:e.doc,style:{width:ee,height:Math.round(c.h/b),transform:`scale(${b})`}},e.key)),o]})})}var je=700,Me=()=>typeof matchMedia==`function`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches;function Ne(e){return e.at===0?!e.st||!e.st.look||e.brief.looks.length<4&&!e.asked?`read`:`look`:e.q?`q`:e.allDone?e.font===void 0&&e.brief.looks.length>0?`font`:e.named===void 0?`name`:e.brief.first&&!e.impDone?`first`:e.brief.imp&&!e.impDone?`imp`:`none`:`think`}var Pe={onest:`Plain`,familjen:`Quirky`,archivo:`Sporty`,plex:`Technical`,newsreader:`Magazine`,commit:`Neat`,ebgaramond:`Classic`,sourceserif:`Bookish`,youngserif:`Friendly`,plexmono:`Typewriter`,departure:`Pixel`,nunito:`Soft`,fredoka:`Playful`},Fe={[ce.id]:`Found us where?`},Ie={id:``,name:``,line:``,bg:`#f2f2f4`,card:`#ffffff`,ink:`#1d1d1f`,acc:`#6e6e76`,acc2:`#c9c9cf`,font:`grotesk`,corner:`soft`},Le={round:`ui-rounded,"SF Pro Rounded",system-ui,sans-serif`,serif:`ui-serif,"New York",Georgia,serif`,mono:`ui-monospace,"SF Mono",Menlo,monospace`,grotesk:`system-ui,-apple-system,"Helvetica Neue",sans-serif`},N={sharp:3,soft:14,pill:24},Re=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]||e);function ze(e,t,n){let r=N[e.corner],i=f(e.acc),a=(t,n,r=9,i=1)=>`<i style="flex:none;width:${t};height:${r}px;border-radius:${e.corner===`sharp`?1:r}px;background:${n};opacity:${i}"></i>`,[o,s,c,l]=n,u=(t,n)=>`<div class="c">${t?`<b>${g(t)}</b>`:`<span style="background:${n===1?e.acc:e.acc2};opacity:${n===1?.9:.65}"></span>`}${a([`58%`,`72%`,`46%`][n],e.ink,7,.45)}</div>`;return`<style>*{box-sizing:border-box}html,body{margin:0;height:100%}i{display:block}.b{height:100%;overflow:hidden;container-type:size;background:${e.bg};color:${e.ink};font-family:${Le[e.font]};padding:16px;display:flex;flex-direction:column;gap:10px}h1{margin:0;flex:1;font-size:28px;line-height:34px;letter-spacing:-.02em;font-weight:800;white-space:nowrap;overflow:hidden}.h{position:relative;overflow:hidden;flex:1 1 130px;min-height:112px;border-radius:${r}px;background:${e.acc};color:${i};padding:18px;display:flex;flex-direction:column;gap:10px}.h svg{position:absolute;right:20px;top:50%;height:min(66%,120px);transform:translateY(-50%)}.h u{position:absolute;right:26px;top:50%;height:min(64%,128px);aspect-ratio:1;transform:translateY(-50%);border-radius:50%;background:conic-gradient(${i} 0 68%,transparent 0);-webkit-mask:radial-gradient(closest-side,transparent 72%,#000 73%);mask:radial-gradient(closest-side,transparent 72%,#000 73%)}.h u+u{background:${i};opacity:.25}.r{flex:0 1 104px;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.c{min-height:0;border-radius:${r}px;background:${e.card};padding:12px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;box-shadow:0 1px 3px rgba(0,0,0,.07)}.c b{color:${e.acc};line-height:0}.c svg{width:36px;height:36px}.c span{width:30px;height:30px;border-radius:${e.corner===`sharp`?3:15}px}.l{flex:none;border-radius:${r}px;background:${e.card};padding:14px;display:flex;align-items:center;gap:12px;box-shadow:0 1px 3px rgba(0,0,0,.07)}@container (max-height:330px){.l{display:none}}</style><div class="b"><div style="flex:none;display:flex;align-items:center;gap:12px"><h1>${Re(t)}</h1><span style="flex:none;width:34px;height:34px;border-radius:50%;background:${e.card}"></span></div><div class="h">${a(`30%`,i,8,.6)}${a(`44%`,i,24,.95)}${a(`36%`,i,8,.6)}${o?g(o):`<u></u><u></u>`}</div><div class="r">${u(s,0)}${u(c,1)}${u(l,2)}</div><div class="l"><span style="width:24px;height:24px;border-radius:50%;border:3px solid ${e.acc}"></span><div style="flex:1;display:flex;flex-direction:column;gap:7px">${a(`58%`,e.ink,8,.75)}${a(`34%`,e.ink,7,.3)}</div></div></div>`}function Be({id:e,back:t,className:n,foot:r,children:i}){return(0,A.jsx)(`div`,{className:v(`aq-slide`,n),children:(0,A.jsx)(ve,{initial:!1,mode:`popLayout`,custom:t?-1:1,anchorY:r?`bottom`:`top`,children:(0,A.jsx)(He,{to:t?-1:1,children:i},e)})})}var Ve={before:e=>({x:Me()?`0%`:e*100+`%`,opacity:0}),here:{x:`0%`,opacity:1},after:e=>({x:Me()?`0%`:e*-100+`%`,opacity:0})};function He({to:e,children:t,ref:n}){let r=x();return(0,A.jsx)(T.div,{ref:n,className:r?`aq-new`:`aq-old`,inert:!r,"aria-hidden":!r||void 0,custom:e,variants:Ve,initial:`before`,animate:`here`,exit:`after`,transition:Me()?ye:D,children:t})}var Ue=({family:e})=>(0,A.jsx)(`svg`,{viewBox:`0 0 118 83`,"aria-hidden":`true`,children:(0,A.jsx)(`text`,{x:`59`,y:`57`,textAnchor:`middle`,fontSize:`44`,fontWeight:`700`,fill:`currentColor`,style:{fontFamily:e},children:`Aa`})});function We({children:e,style:t}){return(0,A.jsx)(`span`,{className:`aq-called`,style:t,ref:o(e),children:e})}function Ge(o){let{brief:p,q:g,ans:_}=o,x=o.v===`2`?`2`:`1`,S=o.v===`3`,C=Ne(o),T=C===`q`?`q:${g?.id}:${o.sub||``}`:C,E=o.look&&typeof o.look!=`string`?o.look:null,ve=o.named||p.name||`My app`,[be,D]=(0,O.useState)(null),k=be&&be.id===T?be:null,j=(0,O.useRef)(0),[M,ke]=(0,O.useState)(null),[N,Re]=(0,O.useState)(null),Ve=(0,O.useRef)(0),He=(0,O.useRef)(null),Ge=(0,O.useRef)(0);(0,O.useLayoutEffect)(()=>{let e=He.current;S&&e&&(Ge.current=Math.max(Ge.current,e.offsetHeight),e.style.minHeight=Ge.current+`px`)});let Xe=(0,O.useRef)(null),Ze=(0,O.useRef)(null),Qe=(0,O.useRef)(null),$e=(0,O.useRef)(!0),et=o.at*10+[`font`,`name`,`first`,`imp`].indexOf(C)+(o.sub?.5:0),tt=(0,O.useRef)(et),nt=et<tt.current;(0,O.useEffect)(()=>{tt.current=et,window.clearTimeout(j.current),D(null),Re(null),ke(null),$e.current?$e.current=!1:Ze.current?.focus({preventScroll:!0})},[T]),(0,O.useEffect)(()=>()=>window.clearTimeout(j.current),[]);let P=e=>{window.clearTimeout(j.current),j.current=window.setTimeout(e,je)},F=()=>(m(`tap`),void ge(`tick`)),I=k?.look||E||(o.look===null?p.looks[0]:null)||Ie,L=k?.font===void 0?o.font||null:k.font,R=k?.accent===void 0?o.accent||null:k.accent,z=k?.name||ve,rt=(0,O.useMemo)(()=>o.model?.html?me(o.model.html):[],[o.model?.html]),it=(0,O.useMemo)(()=>Je(o.model?.html||``),[o.model?.html]),at=o.model?.id||``,ot=e=>rt.find(t=>t.label===e)?.id||``,st=o.feat?_[o.feat.id]?.picks||[]:null,ct=st?i(at,rt,st).map(e=>e.id).join(` `):``,lt=o.qs.flatMap(e=>e.id===ce.id?[]:(_[e.id]?.picks||[]).map(t=>e.opts.find(e=>t===e.l||t.startsWith(e.l+`: `)))),ut=[...new Set(lt.flatMap(e=>e?.i?[e.i]:[]))].slice(-4),B=(o.ours?o.page:``)||(o.model?.html&&o.look===null?o.model.html:``),dt=(0,O.useMemo)(()=>{let e=L||null;if(B)return h(Ke(se(de(o.look===null?re(B,I):B,ct?ct.split(` `):[]),z)),{},void 0,null,e,R,{head:Ce});if(o.plan)return o.plan;if(o.page){let t=z===p.name?o.page:r(o.page,_e(o.page)||p.name,z);return l(t)?h(re(t,p.named?null:E,!0),{},void 0,null,e,R,{head:Ce}):qe(n(t,!1,void 0,null,e,R))}return C===`read`?``:ze(R?{...I,acc:R}:I,z,ut)},[B,ct,o.plan,o.page,I.id,I.bg,z,L?.id,R,C===`read`,ut.join()]),ft=(0,O.useMemo)(()=>C===`read`?``:ze(I,z,[]),[I,z,C===`read`]),V=o.model?.html||B,pt=(0,O.useMemo)(()=>S&&!V?o.qs.flatMap(e=>e.id===ce.id||e.pick===`text`?[]:e.opts.map((t,n)=>({id:`${e.id}-${n}`.replace(/[^\w-]/g,``),label:t.l,eg:t.eg,icon:t.i}))).slice(0,40):[],[S,!!V,o.qs]),H=S&&!V&&l(o.page)?o.page:``,mt=V?Ke(V):H||Oe(p.name||`My app`,Ie,pt),ht=(0,O.useMemo)(()=>S&&C!==`read`&&!o.plan&&(!o.page||V||H)?De(se(mt,p.name||`My app`)):``,[S,mt,C===`read`,!!o.plan]),gt=(0,O.useMemo)(()=>{let e=re(mt,H&&p.named?null:I,!0),t=V?ct.split(` `).filter(Boolean):H?[]:pt.filter(e=>!lt.some(t=>t?.l===e.label)).map(e=>e.id);return Ee(s(e,R),L,t,z)},[mt,I.id,I.bg,R,L?.id,z,ct,lt.length]),[_t,vt]=(0,O.useState)(null),yt=(0,O.useRef)(0),U=e=>{S&&(e.go===`sweep`&&(yt.current=Date.now()),vt(t=>({n:(t?.n||0)+1,...e})))};(0,O.useEffect)(()=>{if(S&&C!==`read`&&C!==`think`&&C!==`look`){if(C===`name`)return U({go:`top`});Date.now()-yt.current>1100&&U({go:`next`})}},[T]);let bt=(0,O.useRef)(0),xt=(0,O.useRef)(null),W=(e,t,n=null)=>{let r=n||(0,A.jsx)(`span`,{className:`aq-pic is-big`,children:(0,A.jsx)(ue,{word:t})});xt.current=null,bt.current=Date.now(),Re({n:++Ve.current,what:r,from:(e.querySelector(`.aq-pic`)||e).getBoundingClientRect()})},St=()=>Xe.current?.querySelector(`.aq-app`)?.getBoundingClientRect();(0,O.useLayoutEffect)(()=>{let e=Qe.current,t=St();if(!N||!e||!t)return;let n=Math.min(204,t.width*.56,t.height*.62*118/83),r=n*83/118,i={x:t.left+(t.width-n)/2,y:t.top+(t.height-r)/2};Object.assign(e.style,{width:n+`px`,height:r+`px`,left:i.x+`px`,top:i.y+`px`}),Me()?b(e,{opacity:[0,1]},ye):b(e,{x:[N.from.left-i.x,0],y:[N.from.top-i.y,0],scale:[N.from.width/n,1]},we);let a=window.setTimeout(()=>Ct(),860);return()=>window.clearTimeout(a)},[N?.n]);let Ct=()=>{let e=Qe.current;if(!e)return;let t=Ve.current,n=()=>Re(e=>e&&e.n===t?null:e);b(e,{opacity:0},ye).then(n,n)},wt=e=>{let t=xt.current;xt.current=null,t&&!e&&W(t.el,t.word)},G=``,K=``,q=null,J=0,Y=null,X=null,Tt=null,Z=null,Q=``,Et=ee(R||(I===Ie?`#5b5b63`:I.acc),document.documentElement.dataset.dark===`1`?`#000000`:`#ffffff`,3),$=(e,t,n=!1)=>(0,A.jsx)(`button`,{type:`button`,className:v(`aq-go`,n&&`is-on`),onClick:()=>(F(),t()),children:e}),Dt=(e,t)=>(0,A.jsx)(`button`,{type:`button`,className:`aq-go is-acc`,onClick:()=>(m(`pick`),ge(`light`),t()),children:e});if(C===`look`)G=`Pick its look`,K=`Four drawn for what you asked. Tap one and it starts.`,J=p.looks.length,Tt=()=>o.type(`look`),q=p.looks.map((e,t)=>(0,A.jsx)(a,{name:e.name,says:`${e.name}. ${e.line}`,on:k?.key===e.id,art:(0,A.jsx)(Ye,{look:e}),onPick:()=>{F(),D({id:T,look:e,key:e.id}),U({go:`sweep`,many:2}),P(()=>(w(`app_journey`,{step:`look`,n:t,own:!1}),o.setLook(e),o.setAt(1)))}},e.id));else if(C===`q`&&g){let n=_[g.id],r=n?.picks||[],i=o.sub?g.opts.find(e=>e.l===o.sub&&e.sub.length):void 0,s=r.length>0||!!n?.own;X=i?()=>o.setSub(null):o.at>o.floor?()=>o.setAt(o.at-1):null,G=i?i.l:Fe[g.id]||g.ask,K=i?g.pick===`many`?`Tap every one that fits.`:`Which one?`:g.id===`feat`?`Everything it needs is in already. Tap every one you want as well.`:g.pick===`many`?`Tap every one you want.`:g.pick===`one`?`Tap one.`:`Type it in.`;let c=()=>o.answer({picks:[],own:``,auto:!0,none:!0}),l=t(g);if(g.pick===`text`)J=1,q=(0,A.jsxs)(`button`,{type:`button`,className:v(`aq-field`,n?.own&&`is-on`),"data-own":!!n?.own||void 0,onClick:()=>(F(),o.type(`q`)),children:[(0,A.jsx)(`span`,{children:n?.own||g.hint||`Tap to type`}),(0,A.jsx)(y,{name:`pencil`,size:20})]}),Z=n?.own?()=>o.answer({picks:[],own:n.own}):null,Y=Z?Dt(`Next`,Z):$(l,c,!!n?.none);else if(i)J=i.sub.length,q=i.sub.map(e=>{let t=`${i.l}: ${e}`,n=r.includes(t)||k?.key===t;return(0,A.jsx)(`button`,{type:`button`,className:v(`aq-chip`,n&&`is-on`),"aria-pressed":n,onClick:n=>{if(g.pick!==`one`)return void(F(),o.pickSub(i.l,e));F(),D({id:T,key:t}),W(n.currentTarget,i.i),P(()=>o.pickSub(i.l,e))},children:e},e)}),Y=g.pick===`one`?null:Dt(`Done`,()=>o.setSub(null));else{J=g.opts.length,(oe!==`plan`||g.id!==`feat`)&&(Tt=()=>o.type(`q`)),Q=n?.own||``;let t=d(g.opts.map(e=>e.l)),i=g.id===`feat`,u=e(g.opts.map(e=>i&&ot(e.l)?ne(at,ot(e.l),e.i):e.i));q=g.opts.map((e,n)=>{let s=r.filter(t=>t.startsWith(e.l+`: `)).map(t=>t.slice(e.l.length+2)),c=k?k.key===e.l:r.includes(e.l)||s.length>0,l=i?ot(e.l):``,d=i?ne(at,l,e.i):e.i;return(0,A.jsx)(a,{name:s.length?s.join(`, `):l?te(at,l,e.l):t[n],says:`${e.l}. ${s.length?s.join(`, `):e.eg}`,on:c,more:e.sub.length>0,word:d,thing:u?.[n],onPick:t=>{if(e.sub.length)return void(F(),o.setSub(e.l));if(F(),g.pick===`many`){if(!c){ke(l?{id:l,hide:it[l]||``}:null);let e=S&&ht?V?l:H?``:`${g.id}-${n}`.replace(/[^\w-]/g,``):``;e&&U({go:`part`,id:e,fresh:!0}),l||e?xt.current={el:t,word:d}:W(t,d)}return o.toggle(e.l)}D({id:T,key:e.l}),W(t,d),P(()=>o.toggle(e.l))}},e.l)}),Z=s&&!k?()=>o.answer({picks:r,own:n?.own||``}):null,Y=Z?Dt(`Next`,Z):$(l,c,!!n?.none)}}else if(C===`font`){let e=le(E?E.font:`grotesk`).filter(e=>oe!==`plan`||u().includes(e.id));e.forEach(fe),G=`Pick its font`,J=e.length,X=o.at>o.floor?()=>o.setAt(o.qs.length):null,q=e.map(e=>(0,A.jsx)(a,{name:Pe[e.id]||e.name,says:`${e.name}. ${e.line}`,on:k?.key===e.id,className:`is-own`,art:(0,A.jsx)(Ue,{family:`'${e.display}', serif`}),onPick:()=>{F(),D({id:T,font:e,key:e.id}),U({go:`sweep`,many:1}),P(()=>(w(`app_journey`,{step:`font`,font:e.id}),o.setFont(ie(e.id))))}},e.id)),Y=$(`Keep its own`,()=>(w(`app_journey`,{step:`font`,font:`own`}),o.setFont(null)))}else if(C===`name`){let e=[p.name||`My app`,...p.alt].slice(0,4);G=`Name it`,J=e.length,Tt=()=>o.type(`name`),X=()=>o.st&&!o.st.font?o.setAt(o.qs.length):o.setFont(void 0);let t=c(R||I.acc,I.bg)>=3?R||I.acc:I.ink;q=e.map((e,n)=>(0,A.jsx)(a,{name:``,says:e,on:k?k.key===e:!1,className:`is-own is-name`,art:(0,A.jsx)(We,{style:{color:t,fontFamily:L?`'${L.display}', serif`:void 0},children:e}),onPick:t=>{F(),D({id:T,name:e,key:e}),W(t,``,(0,A.jsx)(`span`,{className:`aq-pic is-name`,style:{background:I.card},children:(0,A.jsx)(We,{style:{color:c(R||I.acc,I.card)>=3?R||I.acc:I.ink,fontFamily:L?`'${L.display}', serif`:Le[I.font]},children:e})})),P(()=>(w(`app_journey`,{step:`name`,n}),o.setNamed(e)))}},e)),Y=$(`Keep it`,()=>(w(`app_journey`,{step:`name`,n:0}),o.setNamed(e[0])))}else if(C===`first`||C===`imp`){let e=C===`first`,t=e?o.rows:o.sets.map(e=>`${e.name}, ${e.n.toLocaleString()}`);G=e?`Add ${p.first?.what}`:`Bring in ${p.imp?.what}`,K=t.length?`They will be in your app when it opens.`:e?`Type in the first few now, and it opens with them in.`:`Do it now, and it opens with them in.`,J=1,q=t.length?(0,A.jsx)(`ul`,{className:`aq-got`,children:t.slice(-3).map((e,n)=>(0,A.jsxs)(`li`,{children:[(0,A.jsx)(y,{name:`check`,size:18}),(0,A.jsx)(`span`,{"data-own":!0,children:e})]},t.length+`:`+n))}):null,Y=(0,A.jsxs)(A.Fragment,{children:[t.length?Dt(`Done`,o.noMore):Dt(e?`Add one`:`Bring them in`,e?o.addFirst:o.bringIn),t.length?$(e?`Add another`:`Bring in another`,e?o.addFirst:o.bringIn):$(e?`Add later`:`Not now`,o.noMore)]})}else G=C===`read`?`Reading what you asked`:``,K=C===`think`?`Thinking of what to ask you next.`:``;let Ot=(0,A.jsxs)(`header`,{className:`aq-top`,children:[X?(0,A.jsx)(`button`,{type:`button`,className:`aq-round`,"aria-label":`Back`,onClick:()=>(m(`back`),X()),children:(0,A.jsx)(he.back,{})},`back`):(0,A.jsx)(`button`,{type:`button`,className:`aq-round`,"aria-label":`Stop`,onClick:()=>(m(`back`),o.stop()),children:(0,A.jsx)(he.close,{})},`stop`),(0,A.jsx)(`span`,{className:`aq-bar`,role:`progressbar`,"aria-label":`How far along your app is`,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.round(o.pct),children:(0,A.jsx)(`i`,{style:{transform:`scaleX(${Math.max(3,o.pct)/100})`}})}),Tt?(0,A.jsx)(`button`,{type:`button`,className:v(`aq-round`,Q&&`is-on`),"aria-label":C===`look`?`Describe your own look`:`Type your own`,onClick:()=>(F(),Tt()),children:(0,A.jsx)(y,{name:`pencil`,size:20})}):(0,A.jsx)(`span`,{className:`aq-round is-none`})]}),kt=(0,A.jsx)(`div`,{className:`aq-stage`,children:C===`read`?(0,A.jsx)(`div`,{className:`aq-reading`,children:(0,A.jsx)(pe,{size:44})}):ht?(0,A.jsx)(Ae,{page:ht,wear:gt,go:_t,first:(0,A.jsx)(Se,{html:ft,style:{position:`absolute`,inset:0}}),onSeen:wt,style:{background:I.bg},children:Q&&(0,A.jsx)(`span`,{className:`aq-mine`,"data-own":!0,children:Q})}):(0,A.jsx)(Te,{focus:dt.includes(`aq:1,r:R`)&&(C!==`name`||`hue`),page:dt,first:ft,lit:M,edge:x===`2`,onStand:wt,style:{background:B||o.page||o.plan?void 0:I.bg},children:Q&&(0,A.jsx)(`span`,{className:`aq-mine`,"data-own":!0,children:Q})})}),At=(0,A.jsx)(Be,{id:T,back:nt,className:`aq-qbox`,children:G&&(0,A.jsxs)(`h2`,{ref:Ze,tabIndex:-1,className:`aq-ask`,children:[G,K&&(0,A.jsx)(`span`,{className:`aq-say`,"data-laws-skip":!0,children:`. `+K})]})});return(0,A.jsx)(ae,{reducedMotion:`user`,children:(0,A.jsxs)(`div`,{ref:Xe,className:v(`aq`,`is-`+x,`st-`+C),style:{"--turn":`200ms`,"--ease":xe,"--aa":Et,"--aaink":f(Et),"--abg":I.bg,"--aink":I.ink},children:[(0,A.jsx)(`span`,{className:`aq-say`,"data-laws-skip":!0,role:`status`,children:o.says}),Ot,x===`1`&&At,kt,(0,A.jsxs)(`div`,{ref:He,className:v(`aq-under`,J<4&&`is-few`),children:[x===`2`&&(0,A.jsxs)(`div`,{className:`aq-head`,children:[(0,A.jsx)(`button`,{type:`button`,className:`aq-arrow`,"aria-label":`Back`,disabled:!X,onClick:()=>(m(`back`),X?.()),children:(0,A.jsx)(he.back,{})}),At,(0,A.jsx)(`button`,{type:`button`,className:`aq-arrow`,"aria-label":`Next`,disabled:!Z,onClick:()=>(m(`pick`),Z?.()),children:(0,A.jsx)(he.next,{})})]}),(0,A.jsx)(Be,{id:T,back:nt,className:`aq-tbox`,foot:!0,children:q&&(0,A.jsx)(`div`,{className:v(`aq-tiles`,`n`+J,C===`name`&&`is-names`,C===`q`&&o.sub&&`is-chips`),role:`group`,"aria-label":G,children:q})}),(0,A.jsx)(`div`,{className:`aq-foot`,children:Y})]}),N&&(0,A.jsx)(`div`,{ref:Qe,className:`aq-fly`,"aria-hidden":`true`,children:N.what},N.n)]})})}var Ke=e=>S(e).replace(/<html\b([^>]*)>/i,(e,t)=>/\bdata-demo=/i.test(t)?e:`<html${t} data-demo="1">`),qe=e=>e.replace(/<\/head>/i,()=>Ce+`</head>`);function Je(e){try{let t=JSON.parse(/<script\b[^>]*\bid=["']ui-features["'][^>]*>([\s\S]*?)<\/script>/i.exec(e)?.[1]||`[]`);return Object.fromEntries(t.map(e=>[String(e.id),typeof e.hide==`string`?e.hide:``]))}catch{return{}}}function Ye({look:e}){let t={sharp:2,soft:7,pill:12}[e.corner];return(0,A.jsxs)(`svg`,{viewBox:`0 0 181 83`,preserveAspectRatio:`xMidYMid slice`,style:{background:e.bg},children:[(0,A.jsx)(`rect`,{x:`14`,y:`14`,width:`96`,height:`55`,rx:t,fill:e.card}),(0,A.jsx)(`text`,{x:`24`,y:`42`,fontSize:`24`,fontWeight:`800`,fill:e.ink,style:{fontFamily:Le[e.font]},children:`Aa`}),(0,A.jsx)(`rect`,{x:`24`,y:`51`,width:`44`,height:`7`,rx:e.corner===`sharp`?1:3.5,fill:e.ink,opacity:`.28`}),(0,A.jsx)(`rect`,{x:`119`,y:`14`,width:`48`,height:`33`,rx:t,fill:e.acc}),(0,A.jsx)(`rect`,{x:`119`,y:`54`,width:`48`,height:`15`,rx:e.corner===`sharp`?1:7.5,fill:e.acc2})]})}export{Ge as default};