import{$r as e,C as t,Ci as n,D as r,Dn as i,E as a,En as o,Er as s,Fn as c,Jn as l,L as u,Mn as ee,Mr as d,O as te,Pn as f,Qn as p,Rn as ne,S as m,T as re,_n as h,ai as g,ar as _,b as ie,c as ae,di as oe,dr as se,er as ce,fr as le,i as v,ir as ue,jn as de,jr as fe,k as pe,ln as me,nr as y,or as b,rr as he,s as ge,tr as _e,v as ve,vr as ye,x as be,xi as x,y as S,zn as xe}from"./index-DyJXH8dX.js";import{t as Se}from"./AnimatePresence-CnBBWdnA.js";import{n as Ce,r as we,t as Te}from"./AppPic-CfXl-An_.js";import{a as Ee,i as De,n as Oe,r as C,t as ke}from"./spring-CC5d3zUd.js";var w=n(x(),1),T=`/* Runs inside the picture of their app while the questions are asked (24 December 2026, pieces/Travel.tsx; Julian: "motion animations of it going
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
  // The one the kit says is on top: a card on its way out is still to be seen for a moment, and the list's part was scrolled to on the card (24 December).
  var screen = function () { var t = window.UI && UI.top && document.getElementById(UI.top()), l = all('.ui-screen').filter(shown); return t && shown(t) ? t : l[l.length - 1] || document.body; };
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
    // In an app with no tabs the card may lie over the very screen that holds the part ("Keep or cancel" in Subscriptions): back to it as well.
    var deep = window.UI && UI.stack && UI.stack().length > 1;
    if (deep && (all('[data-open]').length || (!find() && all(sel).some(function (x) { var c = x.closest('.ui-screen'); return c && UI.stack().indexOf(c.id) >= 0; })))) { UI.pop(); later(function () { to(id, isNew); }, 420); return all(sel).length > 0; }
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
      if (d.go) stop(); /* what only changes how it looks does not call off a way that has begun (24 December: a part was put in, and the list never went down to it) */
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
`,E=b(),D=[`data-seed`,`data-mood`,`data-corners`,`data-pin`,`data-pin-dark`];function Ae(e,t,n,r){let i=/<html\b[^>]*>/i.exec(e)?.[0]||``;return{set:Object.fromEntries(D.map(e=>[e,RegExp(`\\s${e}=(?:"([^"]*)"|'([^']*)')`,`i`).exec(i)?.slice(1).find(e=>e!==void 0)??null])),css:t?y(t):``,off:n,name:r}}var je=e=>c(e,{},void 0,null,null,null,{moving:!0,head:`<script>`+T.replace(`__MOVE__`,Ee)+`<\/script>`}),O=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]||e);function Me(e,t,n,r=`sparkle`){return`<!doctype html><html lang="en-GB" data-kit="1" data-seed="${t.acc}"><head><meta charset="utf-8"><title>${O(e)}</title><script type="application/json" id="ui-features">${JSON.stringify(n.map(e=>({id:e.id,label:e.label,say:``}))).replace(/</g,`\\u003c`)}<\/script><!--KIT--><style>.sm-hero{margin:0 var(--side,16px) 16px;padding:26px 20px;border-radius:var(--r-lg,24px);background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;height:144px;box-sizing:border-box;transition:height .52s cubic-bezier(.32,.72,0,1)}[data-none] .sm-hero{height:calc(100vh - 100px)}@media(prefers-reduced-motion:reduce){.sm-hero{transition:none}}.sm-hero svg{width:92px;height:92px}.sm-i{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:var(--accent);background:var(--accent-soft)}.sm-i svg{width:26px;height:26px}.sm-big{margin:0 var(--side,16px) 16px;height:150px;border-radius:var(--r-lg,24px);display:grid;place-items:center;color:var(--accent);background:var(--accent-soft)}.sm-big svg{width:86px;height:86px}.ui-list .ui-row{width:100%;text-align:left}.ui-largetitle{padding:14px var(--side,16px) 12px}.ui-list{margin:0 var(--side,16px)}</style></head><body><div class="ui-app"><section class="ui-screen" id="home"><div class="ui-scroll"><h1 class="ui-largetitle">${O(e)}</h1><div class="sm-hero">${m(r)}</div><div class="ui-list">${n.map(e=>`<button class="ui-row" type="button" data-f="${e.id}" data-open="s-${e.id}" onclick="UI.push('s-${e.id}')"><span class="sm-i">${m(e.icon)}</span><span class="ui-row-main"><span class="ui-row-title">${O(e.label)}</span>${e.eg?`<span class="ui-row-sub">${O(e.eg)}</span>`:``}</span></button>`).join(``)}</div></div></section>${n.map(e=>`<section class="ui-screen" id="s-${e.id}" hidden><div class="ui-scroll"><h1 class="ui-largetitle">${O(e.label)}</h1><div class="sm-big">${m(e.icon)}</div>${e.eg?`<div class="ui-list">${e.eg.split(/[,;]\s+/).slice(0,3).map(e=>`<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">${O(e.charAt(0).toUpperCase()+e.slice(1))}</span></span></div>`).join(``)}</div>`:``}</div></section>`).join(``)}</div></body></html>`}var Ne=0;function Pe({page:e,wear:t,go:n,first:r,onSeen:i,style:a,children:o}){let s=(0,w.useRef)(null),[c,l]=(0,w.useState)(null),[u,ee]=(0,w.useState)([]),[d,te]=(0,w.useState)(0),f=(0,w.useRef)(new Map),p=(0,w.useRef)({wear:t,go:n,up:d,onSeen:i});p.current={wear:t,go:n,up:d,onSeen:i};let ne=typeof innerWidth==`number`?Math.min(innerWidth,430):402;(0,w.useLayoutEffect)(()=>{let e=s.current;if(!e)return;let t=()=>l(t=>t&&Math.abs(t.w-e.clientWidth)<1&&Math.abs(t.h-e.clientHeight)<1?t:{w:e.clientWidth,h:e.clientHeight});t();let n=new ResizeObserver(t);return n.observe(e),()=>n.disconnect()},[]),(0,w.useEffect)(()=>{e&&ee(t=>t[t.length-1]?.doc===e?t:[...t.filter(e=>e.key===p.current.up),{key:++Ne,doc:e}])},[e]);let m=(e,t)=>f.current.get(e)?.contentWindow?.postMessage({aqt:1,...t},`*`);(0,w.useEffect)(()=>{let e=e=>{let t=e.data;if(t&&t.aqt===1)for(let[n,r]of f.current)r.contentWindow===e.source&&(t.ready?m(n,{wear:p.current.wear}):t.stands?(te(e=>Math.max(e,n)),window.setTimeout(()=>ee(e=>e.filter(e=>e.key>=n)),260)):t.done!==void 0&&p.current.go?.n===t.done&&p.current.onSeen?.(t.seen!==!1),t.at!==void 0&&s.current&&(s.current.dataset.at=t.at,s.current.dataset.been=(t.been||[]).join(` `)))};return window.addEventListener(`message`,e),()=>window.removeEventListener(`message`,e)},[]);let re=(0,w.useRef)(``),h=(0,w.useRef)(0),_=(0,w.useMemo)(()=>JSON.stringify(t),[t]);(0,w.useEffect)(()=>{if(!d)return;let e={};re.current!==d+_&&(e.wear=t),n&&n.n!==h.current&&Object.assign(e,n),re.current=d+_,h.current=n?.n||0,Object.keys(e).length&&m(d,e)},[_,n?.n,d]);let ie=c?c.w/ne:1;return(0,E.jsx)(`div`,{ref:s,className:`aq-app is-travel`,"aria-hidden":`true`,children:(0,E.jsxs)(`div`,{className:`aq-app-in`,style:a,children:[!d&&r,c&&u.map(e=>(0,E.jsx)(`iframe`,{ref:t=>void(t?f.current.set(e.key,t):f.current.delete(e.key)),title:``,tabIndex:-1,className:g(`aq-page`,e.key<=d&&`is-up`),sandbox:`allow-scripts`,srcDoc:e.doc,style:{width:ne,height:Math.round(c.h/ie),transform:`scale(${ie})`}},e.key)),o]})})}var Fe=700,Ie=()=>typeof matchMedia==`function`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches;function Le(e){return e.at===0?!e.st||!e.st.look||e.brief.looks.length<4&&!e.asked?`read`:`look`:e.q?`q`:e.allDone?e.font===void 0&&e.brief.looks.length>0?`font`:e.named===void 0?`name`:e.brief.first&&!e.impDone?`first`:e.brief.imp&&!e.impDone?`imp`:`none`:`think`}var Re={onest:`Plain`,familjen:`Quirky`,archivo:`Sporty`,plex:`Technical`,newsreader:`Magazine`,commit:`Neat`,ebgaramond:`Classic`,sourceserif:`Bookish`,youngserif:`Friendly`,plexmono:`Typewriter`,departure:`Pixel`,nunito:`Soft`,fredoka:`Playful`},ze={[pe.id]:`Found us where?`},Be={id:``,name:``,line:``,bg:`#f2f2f4`,card:`#ffffff`,ink:`#1d1d1f`,acc:`#6e6e76`,acc2:`#c9c9cf`,font:`grotesk`,corner:`soft`},Ve={round:`ui-rounded,"SF Pro Rounded",system-ui,sans-serif`,serif:`ui-serif,"New York",Georgia,serif`,mono:`ui-monospace,"SF Mono",Menlo,monospace`,grotesk:`system-ui,-apple-system,"Helvetica Neue",sans-serif`},k={sharp:3,soft:14,pill:24},He=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]||e);function Ue(e,t,n){let r=k[e.corner],i=de(e.acc),a=(t,n,r=9,i=1)=>`<i style="flex:none;width:${t};height:${r}px;border-radius:${e.corner===`sharp`?1:r}px;background:${n};opacity:${i}"></i>`,[o,s,c,l]=n,u=(t,n)=>`<div class="c">${t?`<b>${m(t)}</b>`:`<span style="background:${n===1?e.acc:e.acc2};opacity:${n===1?.9:.65}"></span>`}${a([`58%`,`72%`,`46%`][n],e.ink,7,.45)}</div>`;return`<style>*{box-sizing:border-box}html,body{margin:0;height:100%}i{display:block}.b{height:100%;overflow:hidden;container-type:size;background:${e.bg};color:${e.ink};font-family:${Ve[e.font]};padding:16px;display:flex;flex-direction:column;gap:10px}h1{margin:0;flex:1;font-size:28px;line-height:34px;letter-spacing:-.02em;font-weight:800;white-space:nowrap;overflow:hidden}.h{position:relative;overflow:hidden;flex:1 1 130px;min-height:112px;border-radius:${r}px;background:${e.acc};color:${i};padding:18px;display:flex;flex-direction:column;gap:10px}.h svg{position:absolute;right:20px;top:50%;height:min(66%,120px);transform:translateY(-50%)}.h u{position:absolute;right:26px;top:50%;height:min(64%,128px);aspect-ratio:1;transform:translateY(-50%);border-radius:50%;background:conic-gradient(${i} 0 68%,transparent 0);-webkit-mask:radial-gradient(closest-side,transparent 72%,#000 73%);mask:radial-gradient(closest-side,transparent 72%,#000 73%)}.h u+u{background:${i};opacity:.25}.r{flex:0 1 104px;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.c{min-height:0;border-radius:${r}px;background:${e.card};padding:12px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;box-shadow:0 1px 3px rgba(0,0,0,.07)}.c b{color:${e.acc};line-height:0}.c svg{width:36px;height:36px}.c span{width:30px;height:30px;border-radius:${e.corner===`sharp`?3:15}px}.l{flex:none;border-radius:${r}px;background:${e.card};padding:14px;display:flex;align-items:center;gap:12px;box-shadow:0 1px 3px rgba(0,0,0,.07)}@container (max-height:330px){.l{display:none}}</style><div class="b"><div style="flex:none;display:flex;align-items:center;gap:12px"><h1>${He(t)}</h1><span style="flex:none;width:34px;height:34px;border-radius:50%;background:${e.card}"></span></div><div class="h">${a(`30%`,i,8,.6)}${a(`44%`,i,24,.95)}${a(`36%`,i,8,.6)}${o?m(o):`<u></u><u></u>`}</div><div class="r">${u(s,0)}${u(c,1)}${u(l,2)}</div><div class="l"><span style="width:24px;height:24px;border-radius:50%;border:3px solid ${e.acc}"></span><div style="flex:1;display:flex;flex-direction:column;gap:7px">${a(`58%`,e.ink,8,.75)}${a(`34%`,e.ink,7,.3)}</div></div></div>`}function We({id:e,back:t,className:n,foot:r,children:i}){return(0,E.jsx)(`div`,{className:g(`aq-slide`,n),children:(0,E.jsx)(Se,{initial:!1,mode:`popLayout`,custom:t?-1:1,anchorY:r?`bottom`:`top`,children:(0,E.jsx)(Ke,{to:t?-1:1,children:i},e)})})}var Ge={before:e=>({x:Ie()?`0%`:e*100+`%`,opacity:0}),here:{x:`0%`,opacity:1},after:e=>({x:Ie()?`0%`:e*-100+`%`,opacity:0})};function Ke({to:e,children:t,ref:n}){let r=ae();return(0,E.jsx)(v.div,{ref:n,className:r?`aq-new`:`aq-old`,inert:!r,"aria-hidden":!r||void 0,custom:e,variants:Ge,initial:`before`,animate:`here`,exit:`after`,transition:Ie()?Oe:C,children:t})}var qe=({family:e})=>(0,E.jsx)(`svg`,{viewBox:`0 0 118 83`,"aria-hidden":`true`,children:(0,E.jsx)(`text`,{x:`59`,y:`57`,textAnchor:`middle`,fontSize:`44`,fontWeight:`700`,fill:`currentColor`,style:{fontFamily:e},children:`Aa`})});function Je({children:e,style:t}){return(0,E.jsx)(`span`,{className:`aq-called`,style:t,ref:S(e),children:e})}function Ye(n){let{brief:s,q:m,ans:ae}=n,v=n.v===`2`?`2`:`1`,y=n.v===`3`,b=Le(n),x=b===`q`?`q:${m?.id}:${n.sub||``}`:b,S=n.look&&typeof n.look!=`string`?n.look:null,Se=n.named||s.name||`My app`,[Ee,C]=(0,w.useState)(null),T=Ee&&Ee.id===x?Ee:null,D=(0,w.useRef)(0),[O,Ne]=(0,w.useState)(null),[k,He]=(0,w.useState)(null),Ge=(0,w.useRef)(0),Ke=(0,w.useRef)(null),Ye=(0,w.useRef)(0);(0,w.useLayoutEffect)(()=>{let e=Ke.current;y&&e&&(Ye.current=Math.max(Ye.current,e.offsetHeight),e.style.minHeight=Ye.current+`px`)});let et=(0,w.useRef)(null),tt=(0,w.useRef)(null),nt=(0,w.useRef)(null),rt=(0,w.useRef)(!0),it=n.at*10+[`font`,`name`,`first`,`imp`].indexOf(b)+(n.sub?.5:0),at=(0,w.useRef)(it),ot=it<at.current;(0,w.useEffect)(()=>{at.current=it,window.clearTimeout(D.current),C(null),He(null),Ne(null),rt.current?rt.current=!1:tt.current?.focus({preventScroll:!0})},[x]),(0,w.useEffect)(()=>()=>window.clearTimeout(D.current),[]);let A=e=>{window.clearTimeout(D.current),D.current=window.setTimeout(e,Fe)},j=()=>(h(`tap`),void ye(`tick`)),M=T?.look||S||(n.look===null?s.looks[0]:null)||Be,N=T?.font===void 0?n.font||null:T.font,P=T?.accent===void 0?n.accent||null:T.accent,F=T?.name||Se,st=(0,w.useMemo)(()=>n.model?.html?p(n.model.html):[],[n.model?.html]),ct=(0,w.useMemo)(()=>Qe(n.model?.html||``),[n.model?.html]),lt=n.model?.id||``,ut=e=>st.find(t=>t.label===e)?.id||``,dt=n.feat?ae[n.feat.id]?.picks||[]:null,I=dt?ve(lt,st,dt).map(e=>e.id).join(` `):``,ft=n.qs.flatMap(e=>e.id===pe.id?[]:(ae[e.id]?.picks||[]).map(t=>e.opts.find(e=>t===e.l||t.startsWith(e.l+`: `)))),pt=[...new Set(ft.flatMap(e=>e?.i?[e.i]:[]))].slice(-4),L=(n.ours?n.page:``)||(n.model?.html&&n.look===null?n.model.html:``),mt=(0,w.useMemo)(()=>{let e=N||null;if(L)return c(Xe(se(ce(n.look===null?le(L,M):L,I?I.split(` `):[]),F)),{},void 0,null,e,P,{head:we});if(n.plan)return n.plan;if(n.page){let t=F===s.name?n.page:xe(n.page,ee(n.page)||s.name,F);return d(t)?c(le(t,s.named?null:S,!0),{},void 0,null,e,P,{head:we}):Ze(i(t,!1,void 0,null,e,P))}return b===`read`?``:Ue(P?{...M,acc:P}:M,F,pt)},[L,I,n.plan,n.page,M.id,M.bg,F,N?.id,P,b===`read`,pt.join()]),ht=(0,w.useMemo)(()=>b===`read`?``:Ue(M,F,[]),[M,F,b===`read`]),R=n.model?.html||L,gt=(0,w.useMemo)(()=>y&&!R?n.qs.flatMap(e=>e.id===pe.id||e.pick===`text`?[]:e.opts.map((t,n)=>({id:`${e.id}-${n}`.replace(/[^\w-]/g,``),label:t.l,eg:t.eg,icon:t.i}))).slice(0,40):[],[y,!!R,n.qs]),z=y&&!R&&d(n.page)?n.page:``,_t=R?Xe(R):z||Me(s.name||`My app`,Be,gt),vt=(0,w.useMemo)(()=>y&&b!==`read`&&!n.plan&&(!n.page||R||z)?je(se(_t,s.name||`My app`)):``,[y,_t,b===`read`,!!n.plan]),yt=(0,w.useMemo)(()=>{let e=le(_t,z&&s.named?null:M,!0),t=R?I.split(` `).filter(Boolean):z?[]:gt.filter(e=>!ft.some(t=>t?.l===e.label)).map(e=>e.id);return Ae(fe(e,P),N,t,F)},[_t,M.id,M.bg,P,N?.id,F,I,ft.length]),[bt,xt]=(0,w.useState)(null),St=(0,w.useRef)(0),B=e=>{y&&(e.go===`sweep`&&(St.current=Date.now()),xt(t=>({n:(t?.n||0)+1,...e})))};(0,w.useEffect)(()=>{if(y&&b!==`read`&&b!==`think`&&b!==`look`){if(b===`name`)return B({go:`top`});Date.now()-St.current>1100&&B({go:`next`})}},[x]);let Ct=(0,w.useRef)(0),V=(0,w.useRef)(null),H=(e,t,n=null)=>{let r=n||(0,E.jsx)(`span`,{className:`aq-pic is-big`,children:(0,E.jsx)(ie,{word:t})});V.current=null,Ct.current=Date.now(),He({n:++Ge.current,what:r,from:(e.querySelector(`.aq-pic`)||e).getBoundingClientRect()})},wt=()=>et.current?.querySelector(`.aq-app`)?.getBoundingClientRect();(0,w.useLayoutEffect)(()=>{let e=nt.current,t=wt();if(!k||!e||!t)return;let n=Math.min(204,t.width*.56,t.height*.62*118/83),r=n*83/118,i={x:t.left+(t.width-n)/2,y:t.top+(t.height-r)/2};Object.assign(e.style,{width:n+`px`,height:r+`px`,left:i.x+`px`,top:i.y+`px`}),Ie()?u(e,{opacity:[0,1]},Oe):u(e,{x:[k.from.left-i.x,0],y:[k.from.top-i.y,0],scale:[k.from.width/n,1]},De);let a=window.setTimeout(()=>Tt(),860);return()=>window.clearTimeout(a)},[k?.n]);let Tt=()=>{let e=nt.current;if(!e)return;let t=Ge.current,n=()=>He(e=>e&&e.n===t?null:e);u(e,{opacity:0},Oe).then(n,n)},Et=e=>{let t=V.current;V.current=null,t&&!e&&H(t.el,t.word)},U=``,W=``,G=null,K=0,q=null,J=null,Y=null,X=null,Z=``,Dt=ne(P||(M===Be?`#5b5b63`:M.acc),document.documentElement.dataset.dark===`1`?`#000000`:`#ffffff`,3),Q=(e,t,n=!1)=>(0,E.jsx)(`button`,{type:`button`,className:g(`aq-go`,n&&`is-on`),onClick:()=>(j(),t()),children:e}),$=(e,t)=>(0,E.jsx)(`button`,{type:`button`,className:`aq-go is-acc`,onClick:()=>(h(`pick`),ye(`light`),t()),children:e});if(b===`look`)U=`Pick its look`,W=`Four drawn for what you asked. Tap one and it starts.`,K=s.looks.length,Y=()=>n.type(`look`),G=s.looks.map((t,r)=>(0,E.jsx)(be,{name:t.name,says:`${t.name}. ${t.line}`,on:T?.key===t.id,art:(0,E.jsx)($e,{look:t}),onPick:()=>{j(),C({id:x,look:t,key:t.id}),B({go:`sweep`,many:2}),A(()=>(e(`app_journey`,{step:`look`,n:r,own:!1}),n.setLook(t),n.setAt(1)))}},t.id));else if(b===`q`&&m){let e=ae[m.id],i=e?.picks||[],o=n.sub?m.opts.find(e=>e.l===n.sub&&e.sub.length):void 0,s=i.length>0||!!e?.own;J=o?()=>n.setSub(null):n.at>n.floor?()=>n.setAt(n.at-1):null,U=o?o.l:ze[m.id]||m.ask,W=o?m.pick===`many`?`Tap every one that fits.`:`Which one?`:m.id===`feat`?`Everything it needs is in already. Tap every one you want as well.`:m.pick===`many`?`Tap every one you want.`:m.pick===`one`?`Tap one.`:`Type it in.`;let c=()=>n.answer({picks:[],own:``,auto:!0,none:!0}),l=f(m);if(m.pick===`text`)K=1,G=(0,E.jsxs)(`button`,{type:`button`,className:g(`aq-field`,e?.own&&`is-on`),"data-own":!!e?.own||void 0,onClick:()=>(j(),n.type(`q`)),children:[(0,E.jsx)(`span`,{children:e?.own||m.hint||`Tap to type`}),(0,E.jsx)(_,{name:`pencil`,size:20})]}),X=e?.own?()=>n.answer({picks:[],own:e.own}):null,q=X?$(`Next`,X):Q(l,c,!!e?.none);else if(o)K=o.sub.length,G=o.sub.map(e=>{let t=`${o.l}: ${e}`,r=i.includes(t)||T?.key===t;return(0,E.jsx)(`button`,{type:`button`,className:g(`aq-chip`,r&&`is-on`),"aria-pressed":r,onClick:r=>{if(m.pick!==`one`)return void(j(),n.pickSub(o.l,e));j(),C({id:x,key:t}),H(r.currentTarget,o.i),A(()=>n.pickSub(o.l,e))},children:e},e)}),q=m.pick===`one`?null:$(`Done`,()=>n.setSub(null));else{K=m.opts.length,(oe!==`plan`||m.id!==`feat`)&&(Y=()=>n.type(`q`)),Z=e?.own||``;let o=re(m.opts.map(e=>e.l)),u=m.id===`feat`,ee=a(m.opts.map(e=>u&&ut(e.l)?r(lt,ut(e.l),e.i):e.i));G=m.opts.map((e,a)=>{let s=i.filter(t=>t.startsWith(e.l+`: `)).map(t=>t.slice(e.l.length+2)),c=T?T.key===e.l:i.includes(e.l)||s.length>0,l=u?ut(e.l):``,d=u?r(lt,l,e.i):e.i;return(0,E.jsx)(be,{name:s.length?s.join(`, `):l?t(lt,l,e.l):o[a],says:`${e.l}. ${s.length?s.join(`, `):e.eg}`,on:c,more:e.sub.length>0,word:d,thing:ee?.[a],onPick:t=>{if(e.sub.length)return void(j(),n.setSub(e.l));if(j(),m.pick===`many`){if(!c){Ne(l?{id:l,hide:ct[l]||``}:null);let e=y&&vt?R?l:z?``:`${m.id}-${a}`.replace(/[^\w-]/g,``):``;e&&B({go:`part`,id:e,fresh:!0}),l||e?V.current={el:t,word:d}:H(t,d)}return n.toggle(e.l)}C({id:x,key:e.l}),H(t,d),A(()=>n.toggle(e.l))}},e.l)}),X=s&&!T?()=>n.answer({picks:i,own:e?.own||``}):null,q=X?$(`Next`,X):Q(l,c,!!e?.none)}}else if(b===`font`){let t=he(S?S.font:`grotesk`).filter(e=>oe!==`plan`||l().includes(e.id));t.forEach(ue),U=`Pick its font`,K=t.length,J=n.at>n.floor?()=>n.setAt(n.qs.length):null,G=t.map(t=>(0,E.jsx)(be,{name:Re[t.id]||t.name,says:`${t.name}. ${t.line}`,on:T?.key===t.id,className:`is-own`,art:(0,E.jsx)(qe,{family:`'${t.display}', serif`}),onPick:()=>{j(),C({id:x,font:t,key:t.id}),B({go:`sweep`,many:1}),A(()=>(e(`app_journey`,{step:`font`,font:t.id}),n.setFont(_e(t.id))))}},t.id)),q=Q(`Keep its own`,()=>(e(`app_journey`,{step:`font`,font:`own`}),n.setFont(null)))}else if(b===`name`){let t=[s.name||`My app`,...s.alt].slice(0,4);U=`Name it`,K=t.length,Y=()=>n.type(`name`),J=()=>n.st&&!n.st.font?n.setAt(n.qs.length):n.setFont(void 0);let r=o(P||M.acc,M.bg)>=3?P||M.acc:M.ink;G=t.map((t,i)=>(0,E.jsx)(be,{name:``,says:t,on:T?T.key===t:!1,className:`is-own is-name`,art:(0,E.jsx)(Je,{style:{color:r,fontFamily:N?`'${N.display}', serif`:void 0},children:t}),onPick:r=>{j(),C({id:x,name:t,key:t}),H(r,``,(0,E.jsx)(`span`,{className:`aq-pic is-name`,style:{background:M.card},children:(0,E.jsx)(Je,{style:{color:o(P||M.acc,M.card)>=3?P||M.acc:M.ink,fontFamily:N?`'${N.display}', serif`:Ve[M.font]},children:t})})),A(()=>(e(`app_journey`,{step:`name`,n:i}),n.setNamed(t)))}},t)),q=Q(`Keep it`,()=>(e(`app_journey`,{step:`name`,n:0}),n.setNamed(t[0])))}else if(b===`first`||b===`imp`){let e=b===`first`,t=e?n.rows:n.sets.map(e=>`${e.name}, ${e.n.toLocaleString()}`);U=e?`Add ${s.first?.what}`:`Bring in ${s.imp?.what}`,W=t.length?`They will be in your app when it opens.`:e?`Type in the first few now, and it opens with them in.`:`Do it now, and it opens with them in.`,K=1,G=t.length?(0,E.jsx)(`ul`,{className:`aq-got`,children:t.slice(-3).map((e,n)=>(0,E.jsxs)(`li`,{children:[(0,E.jsx)(_,{name:`check`,size:18}),(0,E.jsx)(`span`,{"data-own":!0,children:e})]},t.length+`:`+n))}):null,q=(0,E.jsxs)(E.Fragment,{children:[t.length?$(`Done`,n.noMore):$(e?`Add one`:`Bring them in`,e?n.addFirst:n.bringIn),t.length?Q(e?`Add another`:`Bring in another`,e?n.addFirst:n.bringIn):Q(e?`Add later`:`Not now`,n.noMore)]})}else U=b===`read`?`Reading what you asked`:``,W=b===`think`?`Thinking of what to ask you next.`:``;let Ot=(0,E.jsxs)(`header`,{className:`aq-top`,children:[J?(0,E.jsx)(`button`,{type:`button`,className:`aq-round`,"aria-label":`Back`,onClick:()=>(h(`back`),J()),children:(0,E.jsx)(me.back,{})},`back`):(0,E.jsx)(`button`,{type:`button`,className:`aq-round`,"aria-label":`Stop`,onClick:()=>(h(`back`),n.stop()),children:(0,E.jsx)(me.close,{})},`stop`),(0,E.jsx)(`span`,{className:`aq-bar`,role:`progressbar`,"aria-label":`How far along your app is`,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.round(n.pct),children:(0,E.jsx)(`i`,{style:{transform:`scaleX(${Math.max(3,n.pct)/100})`}})}),Y?(0,E.jsx)(`button`,{type:`button`,className:g(`aq-round`,Z&&`is-on`),"aria-label":b===`look`?`Describe your own look`:`Type your own`,onClick:()=>(j(),Y()),children:(0,E.jsx)(_,{name:`pencil`,size:20})}):(0,E.jsx)(`span`,{className:`aq-round is-none`})]}),kt=(0,E.jsx)(`div`,{className:`aq-stage`,children:b===`read`?(0,E.jsx)(`div`,{className:`aq-reading`,children:(0,E.jsx)(te,{size:44})}):vt?(0,E.jsx)(Pe,{page:vt,wear:yt,go:bt,first:(0,E.jsx)(Ce,{html:ht,style:{position:`absolute`,inset:0}}),onSeen:Et,style:{background:M.bg},children:Z&&(0,E.jsx)(`span`,{className:`aq-mine`,"data-own":!0,children:Z})}):(0,E.jsx)(Te,{focus:mt.includes(`aq:1,r:R`)&&(b!==`name`||`hue`),page:mt,first:ht,lit:O,edge:v===`2`,onStand:Et,style:{background:L||n.page||n.plan?void 0:M.bg},children:Z&&(0,E.jsx)(`span`,{className:`aq-mine`,"data-own":!0,children:Z})})}),At=(0,E.jsx)(We,{id:x,back:ot,className:`aq-qbox`,children:U&&(0,E.jsxs)(`h2`,{ref:tt,tabIndex:-1,className:`aq-ask`,children:[U,W&&(0,E.jsx)(`span`,{className:`aq-say`,"data-laws-skip":!0,children:`. `+W})]})});return(0,E.jsx)(ge,{reducedMotion:`user`,children:(0,E.jsxs)(`div`,{ref:et,className:g(`aq`,`is-`+v,`st-`+b),style:{"--turn":`200ms`,"--ease":ke,"--aa":Dt,"--aaink":de(Dt),"--abg":M.bg,"--aink":M.ink},children:[(0,E.jsx)(`span`,{className:`aq-say`,"data-laws-skip":!0,role:`status`,children:n.says}),Ot,v===`1`&&At,kt,(0,E.jsxs)(`div`,{ref:Ke,className:g(`aq-under`,K<4&&`is-few`),children:[v===`2`&&(0,E.jsxs)(`div`,{className:`aq-head`,children:[(0,E.jsx)(`button`,{type:`button`,className:`aq-arrow`,"aria-label":`Back`,disabled:!J,onClick:()=>(h(`back`),J?.()),children:(0,E.jsx)(me.back,{})}),At,(0,E.jsx)(`button`,{type:`button`,className:`aq-arrow`,"aria-label":`Next`,disabled:!X,onClick:()=>(h(`pick`),X?.()),children:(0,E.jsx)(me.next,{})})]}),(0,E.jsx)(We,{id:x,back:ot,className:`aq-tbox`,foot:!0,children:G&&(0,E.jsx)(`div`,{className:g(`aq-tiles`,`n`+K,b===`name`&&`is-names`,b===`q`&&n.sub&&`is-chips`),role:`group`,"aria-label":U,children:G})}),(0,E.jsx)(`div`,{className:`aq-foot`,children:q})]}),k&&(0,E.jsx)(`div`,{ref:nt,className:`aq-fly`,"aria-hidden":`true`,children:k.what},k.n)]})})}var Xe=e=>s(e).replace(/<html\b([^>]*)>/i,(e,t)=>/\bdata-demo=/i.test(t)?e:`<html${t} data-demo="1">`),Ze=e=>e.replace(/<\/head>/i,()=>we+`</head>`);function Qe(e){try{let t=JSON.parse(/<script\b[^>]*\bid=["']ui-features["'][^>]*>([\s\S]*?)<\/script>/i.exec(e)?.[1]||`[]`);return Object.fromEntries(t.map(e=>[String(e.id),typeof e.hide==`string`?e.hide:``]))}catch{return{}}}function $e({look:e}){let t={sharp:2,soft:7,pill:12}[e.corner];return(0,E.jsxs)(`svg`,{viewBox:`0 0 181 83`,preserveAspectRatio:`xMidYMid slice`,style:{background:e.bg},children:[(0,E.jsx)(`rect`,{x:`14`,y:`14`,width:`96`,height:`55`,rx:t,fill:e.card}),(0,E.jsx)(`text`,{x:`24`,y:`42`,fontSize:`24`,fontWeight:`800`,fill:e.ink,style:{fontFamily:Ve[e.font]},children:`Aa`}),(0,E.jsx)(`rect`,{x:`24`,y:`51`,width:`44`,height:`7`,rx:e.corner===`sharp`?1:3.5,fill:e.ink,opacity:`.28`}),(0,E.jsx)(`rect`,{x:`119`,y:`14`,width:`48`,height:`33`,rx:t,fill:e.acc}),(0,E.jsx)(`rect`,{x:`119`,y:`54`,width:`48`,height:`15`,rx:e.corner===`sharp`?1:7.5,fill:e.acc2})]})}export{Ye as default};