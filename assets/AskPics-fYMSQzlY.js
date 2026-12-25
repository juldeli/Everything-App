import{$n as e,An as t,Bt as n,En as r,Er as i,Gt as a,Ht as o,In as s,Jn as c,Jt as l,Kn as ee,Kt as u,Ln as d,Lt as te,Mn as f,Nn as p,Qn as ne,Qr as m,Rt as h,Tn as re,Tr as ie,Vt as g,Wn as ae,Wt as oe,Xn as _,Yn as se,Zn as ce,ar as le,br as ue,c as v,cn as de,er as y,fr as fe,gn as b,i as pe,ii as me,jn as he,mi as x,or as ge,pi as S,qr as C,qt as _e,r as w,s as ve,zt as ye}from"./index-C2hNtyY3.js";import{t as be}from"./AnimatePresence-D-44_IAE.js";import{n as xe,r as Se,t as Ce}from"./AppPic-DsJAlwA9.js";import{a as we,i as Te,n as Ee,r as T,t as De}from"./spring-D-bVyV36.js";var E=x(S(),1),D=`/* Runs inside the picture of their app while the questions are asked (24 December 2026, pieces/Travel.tsx; Julian: "motion animations of it going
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
`,O=y(),k=[`data-seed`,`data-mood`,`data-corners`,`data-pin`,`data-pin-dark`];function Oe(e,t,n,r){let i=/<html\b[^>]*>/i.exec(e)?.[0]||``;return{set:Object.fromEntries(k.map(e=>[e,RegExp(`\\s${e}=(?:"([^"]*)"|'([^']*)')`,`i`).exec(i)?.slice(1).find(e=>e!==void 0)??null])),css:t?_(t):``,off:n,name:r}}var ke=e=>p(e,{},void 0,null,null,null,{moving:!0,head:`<script>`+D.replace(`__MOVE__`,we)+`<\/script>`}),A=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]||e);function Ae(e,t,n,r=`sparkle`){return`<!doctype html><html lang="en-GB" data-kit="1" data-seed="${t.acc}"><head><meta charset="utf-8"><title>${A(e)}</title><script type="application/json" id="ui-features">${JSON.stringify(n.map(e=>({id:e.id,label:e.label,say:``}))).replace(/</g,`\\u003c`)}<\/script><!--KIT--><style>.sm-hero{margin:0 var(--side,16px) 16px;padding:26px 20px;border-radius:var(--r-lg,24px);background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;height:144px;box-sizing:border-box;transition:height .52s cubic-bezier(.32,.72,0,1)}[data-none] .sm-hero{height:calc(100vh - 100px)}@media(prefers-reduced-motion:reduce){.sm-hero{transition:none}}.sm-hero svg{width:92px;height:92px}.sm-i{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:var(--accent);background:var(--accent-soft)}.sm-i svg{width:26px;height:26px}.sm-big{margin:0 var(--side,16px) 16px;height:150px;border-radius:var(--r-lg,24px);display:grid;place-items:center;color:var(--accent);background:var(--accent-soft)}.sm-big svg{width:86px;height:86px}.ui-list .ui-row{width:100%;text-align:left}.ui-largetitle{padding:14px var(--side,16px) 12px}.ui-list{margin:0 var(--side,16px)}</style></head><body><div class="ui-app"><section class="ui-screen" id="home"><div class="ui-scroll"><h1 class="ui-largetitle">${A(e)}</h1><div class="sm-hero">${g(r)}</div><div class="ui-list">${n.map(e=>`<button class="ui-row" type="button" data-f="${e.id}" data-open="s-${e.id}" onclick="UI.push('s-${e.id}')"><span class="sm-i">${g(e.icon)}</span><span class="ui-row-main"><span class="ui-row-title">${A(e.label)}</span>${e.eg?`<span class="ui-row-sub">${A(e.eg)}</span>`:``}</span></button>`).join(``)}</div></div></section>${n.map(e=>`<section class="ui-screen" id="s-${e.id}" hidden><div class="ui-scroll"><h1 class="ui-largetitle">${A(e.label)}</h1><div class="sm-big">${g(e.icon)}</div>${e.eg?`<div class="ui-list">${e.eg.split(/[,;]\s+/).slice(0,3).map(e=>`<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">${A(e.charAt(0).toUpperCase()+e.slice(1))}</span></span></div>`).join(``)}</div>`:``}</div></section>`).join(``)}</div></body></html>`}var je=0;function Me({page:e,wear:t,go:n,first:r,onSeen:i,style:a,children:o}){let s=(0,E.useRef)(null),[c,l]=(0,E.useState)(null),[ee,u]=(0,E.useState)([]),[d,te]=(0,E.useState)(0),f=(0,E.useRef)(new Map),p=(0,E.useRef)({wear:t,go:n,up:d,onSeen:i});p.current={wear:t,go:n,up:d,onSeen:i};let ne=typeof innerWidth==`number`?Math.min(innerWidth,430):402;(0,E.useLayoutEffect)(()=>{let e=s.current;if(!e)return;let t=()=>l(t=>t&&Math.abs(t.w-e.clientWidth)<1&&Math.abs(t.h-e.clientHeight)<1?t:{w:e.clientWidth,h:e.clientHeight});t();let n=new ResizeObserver(t);return n.observe(e),()=>n.disconnect()},[]),(0,E.useEffect)(()=>{e&&u(t=>t[t.length-1]?.doc===e?t:[...t.filter(e=>e.key===p.current.up),{key:++je,doc:e}])},[e]);let h=(e,t)=>f.current.get(e)?.contentWindow?.postMessage({aqt:1,...t},`*`);(0,E.useEffect)(()=>{let e=e=>{let t=e.data;if(t&&t.aqt===1)for(let[n,r]of f.current)r.contentWindow===e.source&&(t.ready?h(n,{wear:p.current.wear}):t.stands?(te(e=>Math.max(e,n)),window.setTimeout(()=>u(e=>e.filter(e=>e.key>=n)),260)):t.done!==void 0&&p.current.go?.n===t.done&&p.current.onSeen?.(t.seen!==!1),t.at!==void 0&&s.current&&(s.current.dataset.at=t.at,s.current.dataset.been=(t.been||[]).join(` `)))};return window.addEventListener(`message`,e),()=>window.removeEventListener(`message`,e)},[]);let re=(0,E.useRef)(``),ie=(0,E.useRef)(0),g=(0,E.useMemo)(()=>JSON.stringify(t),[t]);(0,E.useEffect)(()=>{if(!d)return;let e={};re.current!==d+g&&(e.wear=t),n&&n.n!==ie.current&&Object.assign(e,n),re.current=d+g,ie.current=n?.n||0,Object.keys(e).length&&h(d,e)},[g,n?.n,d]);let ae=c?c.w/ne:1;return(0,O.jsx)(`div`,{ref:s,className:`aq-app is-travel`,"aria-hidden":`true`,children:(0,O.jsxs)(`div`,{className:`aq-app-in`,style:a,children:[!d&&r,c&&ee.map(e=>(0,O.jsx)(`iframe`,{ref:t=>void(t?f.current.set(e.key,t):f.current.delete(e.key)),title:``,tabIndex:-1,className:m(`aq-page`,e.key<=d&&`is-up`),sandbox:`allow-scripts`,srcDoc:e.doc,style:{width:ne,height:Math.round(c.h/ae),transform:`scale(${ae})`}},e.key)),o]})})}var Ne=700,Pe=()=>typeof matchMedia==`function`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches;function Fe(e){return e.at===0?!e.st||!e.st.look||e.brief.looks.length<4&&!e.asked?`read`:`look`:e.q?`q`:e.allDone?e.font===void 0&&e.brief.looks.length>0?`font`:e.named===void 0?`name`:e.brief.first&&!e.impDone?`first`:e.brief.imp&&!e.impDone?`imp`:`none`:`think`}var Ie={onest:`Plain`,familjen:`Quirky`,archivo:`Sporty`,plex:`Technical`,newsreader:`Magazine`,commit:`Neat`,ebgaramond:`Classic`,sourceserif:`Bookish`,youngserif:`Friendly`,plexmono:`Typewriter`,departure:`Pixel`,nunito:`Soft`,fredoka:`Playful`},Le={[l.id]:`Found us where?`},Re={id:``,name:``,line:``,bg:`#f2f2f4`,card:`#ffffff`,ink:`#1d1d1f`,acc:`#6e6e76`,acc2:`#c9c9cf`,font:`grotesk`,corner:`soft`},ze={round:`ui-rounded,"SF Pro Rounded",system-ui,sans-serif`,serif:`ui-serif,"New York",Georgia,serif`,mono:`ui-monospace,"SF Mono",Menlo,monospace`,grotesk:`system-ui,-apple-system,"Helvetica Neue",sans-serif`},j={sharp:3,soft:14,pill:24},Be=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]||e);function Ve(e,n,r){let i=j[e.corner],a=t(e.acc),o=(t,n,r=9,i=1)=>`<i style="flex:none;width:${t};height:${r}px;border-radius:${e.corner===`sharp`?1:r}px;background:${n};opacity:${i}"></i>`,[s,c,l,ee]=r,u=(t,n)=>`<div class="c">${t?`<b>${g(t)}</b>`:`<span style="background:${n===1?e.acc:e.acc2};opacity:${n===1?.9:.65}"></span>`}${o([`58%`,`72%`,`46%`][n],e.ink,7,.45)}</div>`;return`<style>*{box-sizing:border-box}html,body{margin:0;height:100%}i{display:block}.b{height:100%;overflow:hidden;container-type:size;background:${e.bg};color:${e.ink};font-family:${ze[e.font]};padding:16px;display:flex;flex-direction:column;gap:10px}h1{margin:0;flex:1;font-size:28px;line-height:34px;letter-spacing:-.02em;font-weight:800;white-space:nowrap;overflow:hidden}.h{position:relative;overflow:hidden;flex:1 1 130px;min-height:112px;border-radius:${i}px;background:${e.acc};color:${a};padding:18px;display:flex;flex-direction:column;gap:10px}.h svg{position:absolute;right:20px;top:50%;height:min(66%,120px);transform:translateY(-50%)}.h u{position:absolute;right:26px;top:50%;height:min(64%,128px);aspect-ratio:1;transform:translateY(-50%);border-radius:50%;background:conic-gradient(${a} 0 68%,transparent 0);-webkit-mask:radial-gradient(closest-side,transparent 72%,#000 73%);mask:radial-gradient(closest-side,transparent 72%,#000 73%)}.h u+u{background:${a};opacity:.25}.r{flex:0 1 104px;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.c{min-height:0;border-radius:${i}px;background:${e.card};padding:12px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;box-shadow:0 1px 3px rgba(0,0,0,.07)}.c b{color:${e.acc};line-height:0}.c svg{width:36px;height:36px}.c span{width:30px;height:30px;border-radius:${e.corner===`sharp`?3:15}px}.l{flex:none;border-radius:${i}px;background:${e.card};padding:14px;display:flex;align-items:center;gap:12px;box-shadow:0 1px 3px rgba(0,0,0,.07)}@container (max-height:330px){.l{display:none}}</style><div class="b"><div style="flex:none;display:flex;align-items:center;gap:12px"><h1>${Be(n)}</h1><span style="flex:none;width:34px;height:34px;border-radius:50%;background:${e.card}"></span></div><div class="h">${o(`30%`,a,8,.6)}${o(`44%`,a,24,.95)}${o(`36%`,a,8,.6)}${s?g(s):`<u></u><u></u>`}</div><div class="r">${u(c,0)}${u(l,1)}${u(ee,2)}</div><div class="l"><span style="width:24px;height:24px;border-radius:50%;border:3px solid ${e.acc}"></span><div style="flex:1;display:flex;flex-direction:column;gap:7px">${o(`58%`,e.ink,8,.75)}${o(`34%`,e.ink,7,.3)}</div></div></div>`}function He({id:e,back:t,className:n,foot:r,children:i}){return(0,O.jsx)(`div`,{className:m(`aq-slide`,n),children:(0,O.jsx)(be,{initial:!1,mode:`popLayout`,custom:t?-1:1,anchorY:r?`bottom`:`top`,children:(0,O.jsx)(We,{to:t?-1:1,children:i},e)})})}var Ue={before:e=>({x:Pe()?`0%`:e*100+`%`,opacity:0}),here:{x:`0%`,opacity:1},after:e=>({x:Pe()?`0%`:e*-100+`%`,opacity:0})};function We({to:e,children:t,ref:n}){let r=v();return(0,O.jsx)(w.div,{ref:n,className:r?`aq-new`:`aq-old`,inert:!r,"aria-hidden":!r||void 0,custom:e,variants:Ue,initial:`before`,animate:`here`,exit:`after`,transition:Pe()?Ee:T,children:t})}var Ge=({family:e})=>(0,O.jsx)(`svg`,{viewBox:`0 0 118 83`,"aria-hidden":`true`,children:(0,O.jsx)(`text`,{x:`59`,y:`57`,textAnchor:`middle`,fontSize:`44`,fontWeight:`700`,fill:`currentColor`,style:{fontFamily:e},children:`Aa`})});function Ke({children:e,style:t}){return(0,O.jsx)(`span`,{className:`aq-called`,style:t,ref:h(e),children:e})}function qe(h){let{brief:g,q:_,ans:ue}=h,v=h.v===`2`?`2`:`1`,y=h.v===`3`,x=Fe(h),S=x===`q`?`q:${_?.id}:${h.sub||``}`:x,w=h.look&&typeof h.look!=`string`?h.look:null,be=h.named||g.name||`My app`,[we,T]=(0,E.useState)(null),D=we&&we.id===S?we:null,k=(0,E.useRef)(0),[A,je]=(0,E.useState)(null),[j,Be]=(0,E.useState)(null),Ue=(0,E.useRef)(0),We=(0,E.useRef)(null),qe=(0,E.useRef)(0);(0,E.useLayoutEffect)(()=>{let e=We.current;y&&e&&(qe.current=Math.max(qe.current,e.offsetHeight),e.style.minHeight=qe.current+`px`)});let Qe=(0,E.useRef)(null),$e=(0,E.useRef)(null),et=(0,E.useRef)(null),tt=(0,E.useRef)(!0),nt=h.at*10+[`font`,`name`,`first`,`imp`].indexOf(x)+(h.sub?.5:0),rt=(0,E.useRef)(nt),it=nt<rt.current;(0,E.useEffect)(()=>{rt.current=nt,window.clearTimeout(k.current),T(null),Be(null),je(null),tt.current?tt.current=!1:$e.current?.focus({preventScroll:!0})},[S]),(0,E.useEffect)(()=>()=>window.clearTimeout(k.current),[]);let M=e=>{window.clearTimeout(k.current),k.current=window.setTimeout(e,Ne)},N=()=>(b(`tap`),void fe(`tick`)),P=D?.look||w||(h.look===null?g.looks[0]:null)||Re,F=D?.font===void 0?h.font||null:D.font,I=D?.accent===void 0?h.accent||null:D.accent,L=D?.name||be,at=(0,E.useMemo)(()=>h.model?.html?ee(h.model.html):[],[h.model?.html]),ot=(0,E.useMemo)(()=>Xe(h.model?.html||``),[h.model?.html]),st=h.model?.id||``,ct=e=>at.find(t=>t.label===e)?.id||``,lt=h.feat?ue[h.feat.id]?.picks||[]:null,R=lt?te(st,at,lt).map(e=>e.id).join(` `):``,ut=h.qs.flatMap(e=>e.id===l.id?[]:(ue[e.id]?.picks||[]).map(t=>e.opts.find(e=>t===e.l||t.startsWith(e.l+`: `)))),dt=[...new Set(ut.flatMap(e=>e?.i?[e.i]:[]))].slice(-4),z=(h.ours?h.page:``)||(h.model?.html&&h.look===null?h.model.html:``),ft=(0,E.useMemo)(()=>{let e=F||null;if(z)return p(Je(le(c(h.look===null?ge(z,P):z,R?R.split(` `):[]),L)),{},void 0,null,e,I,{head:Se});if(h.plan)return h.plan;if(h.page){let t=L===g.name?h.page:d(h.page,he(h.page)||g.name,L);return i(t)?p(ge(t,g.named?null:w,!0),{},void 0,null,e,I,{head:Se}):Ye(r(t,!1,void 0,null,e,I))}return x===`read`?``:Ve(I?{...P,acc:I}:P,L,dt)},[z,R,h.plan,h.page,P.id,P.bg,L,F?.id,I,x===`read`,dt.join()]),pt=(0,E.useMemo)(()=>x===`read`?``:Ve(P,L,[]),[P,L,x===`read`]),B=h.model?.html||z,mt=(0,E.useMemo)(()=>y&&!B?h.qs.flatMap(e=>e.id===l.id||e.pick===`text`?[]:e.opts.map((t,n)=>({id:`${e.id}-${n}`.replace(/[^\w-]/g,``),label:t.l,eg:t.eg,icon:t.i}))).slice(0,40):[],[y,!!B,h.qs]),V=y&&!B&&i(h.page)?h.page:``,ht=B?Je(B):V||Ae(g.name||`My app`,Re,mt),gt=(0,E.useMemo)(()=>y&&x!==`read`&&!h.plan&&(!h.page||B||V)?ke(le(ht,g.name||`My app`)):``,[y,ht,x===`read`,!!h.plan]),_t=(0,E.useMemo)(()=>{let e=ge(ht,V&&g.named?null:P,!0),t=B?R.split(` `).filter(Boolean):V?[]:mt.filter(e=>!ut.some(t=>t?.l===e.label)).map(e=>e.id);return Oe(ie(e,I),F,t,L)},[ht,P.id,P.bg,I,F?.id,L,R,ut.length]),[vt,yt]=(0,E.useState)(null),bt=(0,E.useRef)(0),H=e=>{y&&(e.go===`sweep`&&(bt.current=Date.now()),yt(t=>({n:(t?.n||0)+1,...e})))};(0,E.useEffect)(()=>{if(y&&x!==`read`&&x!==`think`&&x!==`look`){if(x===`name`)return H({go:`top`});Date.now()-bt.current>1100&&H({go:`next`})}},[S]);let xt=(0,E.useRef)(0),St=(0,E.useRef)(null),U=(e,t,n=null)=>{let r=n||(0,O.jsx)(`span`,{className:`aq-pic is-big`,children:(0,O.jsx)(ye,{word:t})});St.current=null,xt.current=Date.now(),Be({n:++Ue.current,what:r,from:(e.querySelector(`.aq-pic`)||e).getBoundingClientRect()})},Ct=()=>Qe.current?.querySelector(`.aq-app`)?.getBoundingClientRect();(0,E.useLayoutEffect)(()=>{let e=et.current,t=Ct();if(!j||!e||!t)return;let n=Math.min(204,t.width*.56,t.height*.62*118/83),r=n*83/118,i={x:t.left+(t.width-n)/2,y:t.top+(t.height-r)/2};Object.assign(e.style,{width:n+`px`,height:r+`px`,left:i.x+`px`,top:i.y+`px`}),Pe()?pe(e,{opacity:[0,1]},Ee):pe(e,{x:[j.from.left-i.x,0],y:[j.from.top-i.y,0],scale:[j.from.width/n,1]},Te);let a=window.setTimeout(()=>wt(),860);return()=>window.clearTimeout(a)},[j?.n]);let wt=()=>{let e=et.current;if(!e)return;let t=Ue.current,n=()=>Be(e=>e&&e.n===t?null:e);pe(e,{opacity:0},Ee).then(n,n)},Tt=e=>{let t=St.current;St.current=null,t&&!e&&U(t.el,t.word)},W=``,G=``,K=null,q=0,J=null,Y=null,X=null,Z=null,Q=``,Et=s(I||(P===Re?`#5b5b63`:P.acc),document.documentElement.dataset.dark===`1`?`#000000`:`#ffffff`,3),$=(e,t,n=!1)=>(0,O.jsx)(`button`,{type:`button`,className:m(`aq-go`,n&&`is-on`),onClick:()=>(N(),t()),children:e}),Dt=(e,t)=>(0,O.jsx)(`button`,{type:`button`,className:`aq-go is-acc`,onClick:()=>(b(`pick`),fe(`light`),t()),children:e});if(x===`look`)W=`Pick its look`,G=`Four drawn for what you asked. Tap one and it starts.`,q=g.looks.length,X=()=>h.type(`look`),K=g.looks.map((e,t)=>(0,O.jsx)(n,{name:e.name,says:`${e.name}. ${e.line}`,on:D?.key===e.id,art:(0,O.jsx)(Ze,{look:e}),onPick:()=>{N(),T({id:S,look:e,key:e.id}),H({go:`sweep`,many:2}),M(()=>(C(`app_journey`,{step:`look`,n:t,own:!1}),h.setLook(e),h.setAt(1)))}},e.id));else if(x===`q`&&_){let t=ue[_.id],r=t?.picks||[],i=h.sub?_.opts.find(e=>e.l===h.sub&&e.sub.length):void 0,s=r.length>0||!!t?.own;Y=i?()=>h.setSub(null):h.at>h.floor?()=>h.setAt(h.at-1):null,W=i?i.l:Le[_.id]||_.ask,G=i?_.pick===`many`?`Tap every one that fits.`:`Which one?`:_.id===`feat`?`Everything it needs is in already. Tap every one you want as well.`:_.pick===`many`?`Tap every one you want.`:_.pick===`one`?`Tap one.`:`Type it in.`;let c=()=>h.answer({picks:[],own:``,auto:!0,none:!0}),l=f(_);if(_.pick===`text`)q=1,K=(0,O.jsxs)(`button`,{type:`button`,className:m(`aq-field`,t?.own&&`is-on`),"data-own":!!t?.own||void 0,onClick:()=>(N(),h.type(`q`)),children:[(0,O.jsx)(`span`,{children:t?.own||_.hint||`Tap to type`}),(0,O.jsx)(e,{name:`pencil`,size:20})]}),Z=t?.own?()=>h.answer({picks:[],own:t.own}):null,J=Z?Dt(`Next`,Z):$(l,c,!!t?.none);else if(i)q=i.sub.length,K=i.sub.map(e=>{let t=`${i.l}: ${e}`,n=r.includes(t)||D?.key===t;return(0,O.jsx)(`button`,{type:`button`,className:m(`aq-chip`,n&&`is-on`),"aria-pressed":n,onClick:n=>{if(_.pick!==`one`)return void(N(),h.pickSub(i.l,e));N(),T({id:S,key:t}),U(n.currentTarget,i.i),M(()=>h.pickSub(i.l,e))},children:e},e)}),J=_.pick===`one`?null:Dt(`Done`,()=>h.setSub(null));else{q=_.opts.length,(me!==`plan`||_.id!==`feat`)&&(X=()=>h.type(`q`)),Q=t?.own||``;let e=oe(_.opts.map(e=>e.l)),i=_.id===`feat`,ee=a(_.opts.map(e=>i&&ct(e.l)?u(st,ct(e.l),e.i):e.i));K=_.opts.map((t,a)=>{let s=r.filter(e=>e.startsWith(t.l+`: `)).map(e=>e.slice(t.l.length+2)),c=D?D.key===t.l:r.includes(t.l)||s.length>0,l=i?ct(t.l):``,d=i?u(st,l,t.i):t.i;return(0,O.jsx)(n,{name:s.length?s.join(`, `):l?o(st,l,t.l):e[a],says:`${t.l}. ${s.length?s.join(`, `):t.eg}`,on:c,more:t.sub.length>0,word:d,thing:ee?.[a],onPick:e=>{if(t.sub.length)return void(N(),h.setSub(t.l));if(N(),_.pick===`many`){if(!c){je(l?{id:l,hide:ot[l]||``}:null);let t=y&&gt?B?l:V?``:`${_.id}-${a}`.replace(/[^\w-]/g,``):``;t&&H({go:`part`,id:t,fresh:!0}),l||t?St.current={el:e,word:d}:U(e,d)}return h.toggle(t.l)}T({id:S,key:t.l}),U(e,d),M(()=>h.toggle(t.l))}},t.l)}),Z=s&&!D?()=>h.answer({picks:r,own:t?.own||``}):null,J=Z?Dt(`Next`,Z):$(l,c,!!t?.none)}}else if(x===`font`){let e=ce(w?w.font:`grotesk`).filter(e=>me!==`plan`||ae().includes(e.id));e.forEach(ne),W=`Pick its font`,q=e.length,Y=h.at>h.floor?()=>h.setAt(h.qs.length):null,K=e.map(e=>(0,O.jsx)(n,{name:Ie[e.id]||e.name,says:`${e.name}. ${e.line}`,on:D?.key===e.id,className:`is-own`,art:(0,O.jsx)(Ge,{family:`'${e.display}', serif`}),onPick:()=>{N(),T({id:S,font:e,key:e.id}),H({go:`sweep`,many:1}),M(()=>(C(`app_journey`,{step:`font`,font:e.id}),h.setFont(se(e.id))))}},e.id)),J=$(`Keep its own`,()=>(C(`app_journey`,{step:`font`,font:`own`}),h.setFont(null)))}else if(x===`name`){let e=[g.name||`My app`,...g.alt].slice(0,4);W=`Name it`,q=e.length,X=()=>h.type(`name`),Y=()=>h.st&&!h.st.font?h.setAt(h.qs.length):h.setFont(void 0);let t=re(I||P.acc,P.bg)>=3?I||P.acc:P.ink;K=e.map((e,r)=>(0,O.jsx)(n,{name:``,says:e,on:D?D.key===e:!1,className:`is-own is-name`,art:(0,O.jsx)(Ke,{style:{color:t,fontFamily:F?`'${F.display}', serif`:void 0},children:e}),onPick:t=>{N(),T({id:S,name:e,key:e}),U(t,``,(0,O.jsx)(`span`,{className:`aq-pic is-name`,style:{background:P.card},children:(0,O.jsx)(Ke,{style:{color:re(I||P.acc,P.card)>=3?I||P.acc:P.ink,fontFamily:F?`'${F.display}', serif`:ze[P.font]},children:e})})),M(()=>(C(`app_journey`,{step:`name`,n:r}),h.setNamed(e)))}},e)),J=$(`Keep it`,()=>(C(`app_journey`,{step:`name`,n:0}),h.setNamed(e[0])))}else if(x===`first`||x===`imp`){let t=x===`first`,n=t?h.rows:h.sets.map(e=>`${e.name}, ${e.n.toLocaleString()}`);W=t?`Add ${g.first?.what}`:`Bring in ${g.imp?.what}`,G=n.length?`They will be in your app when it opens.`:t?`Type in the first few now, and it opens with them in.`:`Do it now, and it opens with them in.`,q=1,K=n.length?(0,O.jsx)(`ul`,{className:`aq-got`,children:n.slice(-3).map((t,r)=>(0,O.jsxs)(`li`,{children:[(0,O.jsx)(e,{name:`check`,size:18}),(0,O.jsx)(`span`,{"data-own":!0,children:t})]},n.length+`:`+r))}):null,J=(0,O.jsxs)(O.Fragment,{children:[n.length?Dt(`Done`,h.noMore):Dt(t?`Add one`:`Bring them in`,t?h.addFirst:h.bringIn),n.length?$(t?`Add another`:`Bring in another`,t?h.addFirst:h.bringIn):$(t?`Add later`:`Not now`,h.noMore)]})}else W=x===`read`?`Reading what you asked`:``,G=x===`think`?`Thinking of what to ask you next.`:``;let Ot=(0,O.jsxs)(`header`,{className:`aq-top`,children:[Y?(0,O.jsx)(`button`,{type:`button`,className:`aq-round`,"aria-label":`Back`,onClick:()=>(b(`back`),Y()),children:(0,O.jsx)(de.back,{})},`back`):(0,O.jsx)(`button`,{type:`button`,className:`aq-round`,"aria-label":`Stop`,onClick:()=>(b(`back`),h.stop()),children:(0,O.jsx)(de.close,{})},`stop`),(0,O.jsx)(`span`,{className:`aq-bar`,role:`progressbar`,"aria-label":`How far along your app is`,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.round(h.pct),children:(0,O.jsx)(`i`,{style:{transform:`scaleX(${Math.max(3,h.pct)/100})`}})}),X?(0,O.jsx)(`button`,{type:`button`,className:m(`aq-round`,Q&&`is-on`),"aria-label":x===`look`?`Describe your own look`:`Type your own`,onClick:()=>(N(),X()),children:(0,O.jsx)(e,{name:`pencil`,size:20})}):(0,O.jsx)(`span`,{className:`aq-round is-none`})]}),kt=(0,O.jsx)(`div`,{className:`aq-stage`,children:x===`read`?(0,O.jsx)(`div`,{className:`aq-reading`,children:(0,O.jsx)(_e,{size:44})}):gt?(0,O.jsx)(Me,{page:gt,wear:_t,go:vt,first:(0,O.jsx)(xe,{html:pt,style:{position:`absolute`,inset:0}}),onSeen:Tt,style:{background:P.bg},children:Q&&(0,O.jsx)(`span`,{className:`aq-mine`,"data-own":!0,children:Q})}):(0,O.jsx)(Ce,{focus:ft.includes(`aq:1,r:R`)&&(x!==`name`||`hue`),page:ft,first:pt,lit:A,edge:v===`2`,onStand:Tt,style:{background:z||h.page||h.plan?void 0:P.bg},children:Q&&(0,O.jsx)(`span`,{className:`aq-mine`,"data-own":!0,children:Q})})}),At=(0,O.jsx)(He,{id:S,back:it,className:`aq-qbox`,children:W&&(0,O.jsxs)(`h2`,{ref:$e,tabIndex:-1,className:`aq-ask`,children:[W,G&&(0,O.jsx)(`span`,{className:`aq-say`,"data-laws-skip":!0,children:`. `+G})]})});return(0,O.jsx)(ve,{reducedMotion:`user`,children:(0,O.jsxs)(`div`,{ref:Qe,className:m(`aq`,`is-`+v,`st-`+x),style:{"--turn":`200ms`,"--ease":De,"--aa":Et,"--aaink":t(Et),"--abg":P.bg,"--aink":P.ink},children:[(0,O.jsx)(`span`,{className:`aq-say`,"data-laws-skip":!0,role:`status`,children:h.says}),Ot,v===`1`&&At,kt,(0,O.jsxs)(`div`,{ref:We,className:m(`aq-under`,q<4&&`is-few`),children:[v===`2`&&(0,O.jsxs)(`div`,{className:`aq-head`,children:[(0,O.jsx)(`button`,{type:`button`,className:`aq-arrow`,"aria-label":`Back`,disabled:!Y,onClick:()=>(b(`back`),Y?.()),children:(0,O.jsx)(de.back,{})}),At,(0,O.jsx)(`button`,{type:`button`,className:`aq-arrow`,"aria-label":`Next`,disabled:!Z,onClick:()=>(b(`pick`),Z?.()),children:(0,O.jsx)(de.next,{})})]}),(0,O.jsx)(He,{id:S,back:it,className:`aq-tbox`,foot:!0,children:K&&(0,O.jsx)(`div`,{className:m(`aq-tiles`,`n`+q,x===`name`&&`is-names`,x===`q`&&h.sub&&`is-chips`),role:`group`,"aria-label":W,children:K})}),(0,O.jsx)(`div`,{className:`aq-foot`,children:J})]}),j&&(0,O.jsx)(`div`,{ref:et,className:`aq-fly`,"aria-hidden":`true`,children:j.what},j.n)]})})}var Je=e=>ue(e).replace(/<html\b([^>]*)>/i,(e,t)=>/\bdata-demo=/i.test(t)?e:`<html${t} data-demo="1">`),Ye=e=>e.replace(/<\/head>/i,()=>Se+`</head>`);function Xe(e){try{let t=JSON.parse(/<script\b[^>]*\bid=["']ui-features["'][^>]*>([\s\S]*?)<\/script>/i.exec(e)?.[1]||`[]`);return Object.fromEntries(t.map(e=>[String(e.id),typeof e.hide==`string`?e.hide:``]))}catch{return{}}}function Ze({look:e}){let t={sharp:2,soft:7,pill:12}[e.corner];return(0,O.jsxs)(`svg`,{viewBox:`0 0 181 83`,preserveAspectRatio:`xMidYMid slice`,style:{background:e.bg},children:[(0,O.jsx)(`rect`,{x:`14`,y:`14`,width:`96`,height:`55`,rx:t,fill:e.card}),(0,O.jsx)(`text`,{x:`24`,y:`42`,fontSize:`24`,fontWeight:`800`,fill:e.ink,style:{fontFamily:ze[e.font]},children:`Aa`}),(0,O.jsx)(`rect`,{x:`24`,y:`51`,width:`44`,height:`7`,rx:e.corner===`sharp`?1:3.5,fill:e.ink,opacity:`.28`}),(0,O.jsx)(`rect`,{x:`119`,y:`14`,width:`48`,height:`33`,rx:t,fill:e.acc}),(0,O.jsx)(`rect`,{x:`119`,y:`54`,width:`48`,height:`15`,rx:e.corner===`sharp`?1:7.5,fill:e.acc2})]})}export{qe as default};