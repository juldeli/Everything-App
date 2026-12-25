// After Flora (83,176 US ratings) for the order of things: one thin number, one plant on a hill, one button. Blue sky, green hill and a round button are ours,
// and the plant is "Growing plant" by Mari-Marina (lottiefiles.com/free-animation/growing-plant-1sqUkEmSHl, Lottie Simple License), its background taken out:
// seventeen moments of its growing (plant.json), shown by how much of the session is done. If they stop, it goes back the way it came.
import { readFileSync } from 'node:fs';
const plant = JSON.stringify(JSON.parse(readFileSync(new URL('./plant.json', import.meta.url), 'utf8'))).replace(/</g, '\\u003c');

export const pin = {};
export const css = `
#home { background: #d1f0fa; color: #1d3e56; }
#home .ui-scroll { padding: 0; }
#home .fo-in { height: 100%; max-width: none; padding: 0; }
#done .art.nx { width: 200px; height: 200px; border-radius: 0; background: none; }
#done .art.nx svg { width: 100%; height: 100%; overflow: visible; }
.nx-f { position: relative; height: 100%; min-height: 540px; overflow: hidden; text-align: center; }
.nx-f::before { content: ""; position: absolute; left: 50%; top: 60.5%; width: 900px; height: 900px; margin-left: -450px; border-radius: 50%; background: linear-gradient(#2a7e3b, #203c25 45%); }
@media (min-width: 900px) { .nx-f::before { width: 220vw; height: 220vw; margin-left: -110vw; } }
.nx-f > * { position: relative; }
.nx-t { display: grid; grid-template-columns: 1fr auto 1fr; justify-items: start; align-items: center; gap: 8px; padding: calc(var(--safe-top) + 6px) 10px 0; }
.nx-t .q { flex: none; width: 44px; height: 44px; display: grid; place-items: center; color: #1d3e56; }
.nx-t .q svg.ui-i { width: 25px; height: 25px; }
.nx-t #tagbtn { display: inline-flex; align-items: center; gap: 8px; width: max-content; min-width: 0; max-width: 230px; white-space: nowrap; height: 44px; margin: 0; padding: 0 18px; border-radius: 22px; background: rgba(255, 255, 255, .55); box-shadow: none; color: #1d3e56; font: 600 17px/22px var(--ui-font); }
.nx-t #tagbtn span:first-of-type { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-t #tagbtn[hidden] { display: inline-flex; visibility: hidden; }
#home .fo-time { margin: 22px 0 0; font: 300 88px/96px var(--ui-font); letter-spacing: -.03em; font-variant-numeric: tabular-nums; color: #1d3e56; }
#home .fo-time.long { font-size: 68px; }
#home .fo-sub { margin: 2px 24px 0; min-height: 22px; font: 400 17px/22px var(--ui-font); color: #1d3e56; }
.nx-t > :last-child:not(:nth-child(2)) { justify-self: end; }
.nx-pl { position: absolute; left: 50%; top: calc(60.5% + 53px); width: 280px; height: 280px; margin: -280px 0 0 -140px; pointer-events: none; }
.nx-pl svg { width: 280px; height: 280px; overflow: visible; display: block; }
.nx-b { position: absolute; left: 0; right: 0; bottom: calc(var(--safe-bottom) + 34px); }
.nx-b .fo-lens { width: max-content; max-width: calc(100% - 32px); display: flex; flex-wrap: nowrap; justify-content: center; gap: 0; margin: 0 auto 20px; padding: 2px; border-radius: 24px; background: #1c4d28; }
.nx-b .fo-lens[hidden] { display: none; }
.nx-b .fo-lens button { flex: none; min-width: 48px; height: 44px; padding: 0 8px; border-radius: 22px; background: none; box-shadow: none; color: #fff; font: 500 17px/22px var(--ui-font); }
.nx-b .fo-lens button.on { background: #3a7a49; color: #fff; font-weight: 700; }
.nx-b .fo-pomo { margin: 0 0 20px; }
.nx-b .fo-pomo i { background: rgba(255, 255, 255, .3); }
.nx-b .fo-pomo i.on, .nx-b .fo-pomo i.now { background: #ffc53d; }
.nx-b .fo-go { display: flex; justify-content: center; align-items: center; gap: 12px; width: auto; margin: 0; }
.nx-b #go { flex: none; width: auto; min-width: 154px; height: 54px; padding: 0 44px; border-radius: 27px; background: #ffc53d; color: #4f3422; font: 700 19px/24px var(--ui-font); box-shadow: 0 10px 24px -8px rgba(0, 0, 0, .4); }
.nx-b #go.gray { min-width: 0; padding: 0 18px; background: none; box-shadow: none; color: #fff; font: 600 17px/22px var(--ui-font); }
.nx-b .fo-pz { width: 54px; height: 54px; border-radius: 50%; background: rgba(255, 255, 255, .18); color: #fff; box-shadow: none; }
.nx-b .fo-brk { color: #fff; }
@media (max-height: 700px) { #home .fo-time { margin-top: 8px; font-size: 74px; line-height: 80px; } .nx-pl { width: 220px; height: 220px; margin: -220px 0 0 -110px; top: calc(60.5% + 42px); } .nx-pl svg { width: 220px; height: 220px; } .nx-b { bottom: calc(var(--safe-bottom) + 20px); } }
`;
export const swaps = [
  [/ {8}<div class="fo-top"><div><h1 class="ui-largetitle" id="home-title">[\s\S]*?<\/label>\n {8}<\/div>\n {8}<div style="height:28px"><\/div>/, `        <div class="nx-f">
          <div class="nx-t"><button class="q" type="button" data-garden aria-label="Your shelves"></button><button class="fo-tag" type="button" id="tagbtn"><i id="tag-dot"></i><span id="tag-name"></span></button><button class="q" type="button" data-settings aria-label="Settings"></button></div>
          <div class="fo-time" id="time" data-roll>25:00</div>
          <div class="fo-sub" id="sub"></div>
          <div class="nx-pl" id="plant" aria-hidden="true"></div>
          <div class="nx-b" data-rd-off>
            <div class="fo-pomo" id="pomo" hidden></div>
            <div class="fo-lens" id="lens"></div>
            <div class="fo-go"><button class="fo-pz" type="button" id="pz" aria-label="Pause" hidden></button><button class="ui-btn block" type="button" id="go">Start</button></div>
            <button class="ui-btn plain fo-brk" type="button" id="brk-br" hidden>Breathe while you rest</button>
          </div>
        </div>`],
  ['<div class="ui-section" style="margin-top:18px"><div class="ui-section-head"><h3 class="ui-headline">Rounds</h3></div>', `<div class="ui-section" style="margin-top:18px"><div class="ui-section-head"><h3 class="ui-headline">How you focus</h3></div><div class="ui-pad" id="modes"><div class="ui-seg" id="mode"><button type="button" data-v="timer">Timer</button><button type="button" data-v="pomo">Rounds</button><button type="button" data-v="watch">Stopwatch</button></div></div>
          <div class="ui-list" id="deep-wrap" style="margin-top:12px"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Collapses if you leave the app</span></span><button class="ui-switch" type="button" role="switch" id="deep" aria-checked="true"></button></div></div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Rounds</h3></div>`],
  ['  function renderHome() {\n', `  var GROW = ${plant}, at = -1, toward = 0, growT = 0;
  // one moment of its growing for each sixteenth of the session; it moves there a moment at a time, forwards or back
  function show1() { $('#plant').innerHTML = GROW[at]; }
  function grow(to, now) {
    toward = Math.max(0, Math.min(16, Math.round(to * 16)));
    if (at < 0 || now || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { if (at !== toward) { at = toward; show1(); } return; }
    if (growT || at === toward) return;
    growT = setInterval(function () { if (at === toward) { clearInterval(growT); growT = 0; return; } at += at < toward ? 1 : -1; show1(); }, 70);
  }
  function renderHome() {
`],
  ["    $('#home-sub').textContent = todayLine();\n", ''],
  ["    $('#modes').style.visibility = r ? 'hidden' : '';\n", ''],
  ["$('#tagbtn').disabled = !!r && r.phase === 'focus';", "$('#tagbtn').disabled = !!r && r.phase === 'focus'; $('#tag-dot').hidden = !tON;"],
  ["'Start ' + (S.mode === 'pomo' ? S.pf : S.len) + ' minutes'", "'Start'"],
  ["'Tap the pot to choose another'", 'todayLine()'],
  ["'Stay with it. Your ' + plantOf(id)[1].toLowerCase() + ' is taking shape.'", "frac < .15 ? 'It has just begun' : frac < .5 ? 'It has a few leaves already' : frac < .85 ? 'More than halfway grown' : 'Nearly there'"],
  ["'Taking shape. Finish whenever you like.'", "'Finish whenever you like'"],
  ["' or it collapses.'", "' or it goes back.'"],
  ["    $('#dial').classList.toggle('on', !!r && r.phase === 'focus' && !r.hold);\n", "    $('#time').classList.toggle('long', txt.length > 5);\n"],
  [/ {4}\$\('#ringb'\)\.style[^\n]*\n {4}var key = [^\n]*\n/, "    grow(!r ? 0 : r.phase !== 'focus' ? 1 : S.mode === 'watch' ? Math.min(1, frac * 2) : Math.max(0, frac));\n"],
  [/ {2}\$\('#plant'\)\.onclick = [^\n]*\n/, ''],
  ["  function renderSndBtn() { var b = $('#snd-btn');", "  function renderSndBtn() { var b = $('#snd-btn'); if (!b) return;"],
  ["  $('#snd-btn').onclick = openSounds;\n", ''],
  ["$('#d-art').innerHTML = plant(s.plant, ok ? 4 : 2, !ok);", "$('#d-art').classList.add('nx'); $('#d-art').innerHTML = GROW[ok ? 16 : Math.min(15, Math.round(s.mins / (s.plan || s.mins || 1) * 16))];"],
  ["ok ? 'You made a ' + p[1].toLowerCase() + '.' : 'Your ' + p[1].toLowerCase() + ' collapsed.'", "ok ? 'Fully grown' : 'This is how far it got'"],
];
