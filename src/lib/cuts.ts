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
/** A card without its card: it stands on the picture's own colour. */
const BARE = 'background:none!important;box-shadow:none!important;border:0!important;';

/** The budget's wallet with its cards and one number: what is written small on it is left out. */
const WL = '#wallet{width:calc(var(--u)*402)!important;height:calc(var(--u)*345)!important}#wallet .wl-lay{top:calc(var(--u)*-37)!important;transform:none!important}#wallet .wl-face p,#wallet .wl-slit,#wallet .wl-card span{display:none!important}#wallet .wl-face>b{margin-top:calc(var(--u)*24);font-size:calc(var(--u)*64);line-height:calc(var(--u)*70)}#wallet .wl-face>b.long{font-size:calc(var(--u)*48)}';
/** A drawing on a rounded plate of its own, which here goes to the picture's edges. */
const SQ = 'svg[data-lb-on]>rect:first-of-type{rx:0;ry:0}';
/** Their day in the meditation app: its words on the left and all of its landscape. */
const MD = '[data-lb-on]{display:flex!important;padding:0!important}[data-lb-on]>:first-child{padding:0 0 0 22px!important;flex:1;align-self:center;white-space:nowrap}[data-lb-on]>:last-child{flex:none;width:206px!important;max-width:none!important;height:auto!important;align-self:stretch!important;border-radius:0!important}[data-lb-on]>:last-child svg{width:100%!important;height:100%!important;max-width:none!important}';
const MDS = '[data-lb-on]>:first-child{display:none!important}[data-lb-on]>:last-child{width:100%!important}';
// (A function, and so is the script below: what nothing calls is then left out of the iPhone app, words and all.)
export const cuts = (): Record<ModelId, readonly Cut[]> => ({
  baby: [
    { on: ['#next.bb-next'], full: 1, css: '.bb-next{padding:22px 26px 0!important}.bb-next .note{display:none}.bb-next h2{margin-bottom:14px}.bb-next svg.sky{transform:scale(1.1)}', small: '.bb-next h2,.bb-nx>div+div,.bb-nx small{display:none!important}.bb-next{padding:0 26px!important;display:flex!important;align-items:center}.bb-nx{zoom:1.32}.bb-nx .k{white-space:nowrap}.bb-next svg.sky{transform:none!important;left:-126px!important;width:390px!important}' },
    { on: ['#first-art'], ...zoom('#first-art svg', 1.02, 0.98) },
  ],
  books: [
    { on: ['#now .bk-cur'], css: `.bk-cur{${W}width:340px!important}.bk-cur .acts{display:none!important}.bk-cur .prog .bar{margin-bottom:2px}.bk-cur h3{font-size:22px;line-height:27px}`, small: '.bk-cur{width:auto!important}.bk-cur .info{display:none!important}.bk-cur .bk-cv{zoom:1.02}' },
    { on: ['#goal'], css: `#goal{${W}width:320px!important;zoom:1.16;margin:0!important}`, small: '#goal .txt{display:none}#goal{width:auto!important}#goal .stack{zoom:1.7}' },
  ],
  brief: [
    { on: ['.mb-wx'], full: 1, css: '.mb-wx{padding:15px 24px 0!important}.mb-wx-main{height:88px!important;zoom:.94}.mb-wx-line{margin-top:0!important}.mb-hours,.mb-wx-foot,.mb-heads,.mb-wx-head small{display:none!important}', small: '.mb-wx-head,.mb-wx-line,.mb-hours,.mb-wx-foot,.mb-heads{display:none!important}.mb-wx{padding:0 22px!important;display:flex!important;align-items:center}.mb-wx-body{width:100%}' },
    { on: ['.mb-where svg'], ...zoom('.mb-where svg', 1.9, 1.8) },
  ],
  budget: [
    { on: ['#wallet'], css: `${WL}#wallet{--u:.53px!important}`, small: `${WL}#wallet{--u:.5px!important}` },
  ],
  calories: [
    { on: ['#hero-btn'], css: '#hero-btn{position:relative!important;left:0!important;top:0!important;--u:.6px}', small: '#hero-btn{position:relative!important;left:0!important;top:0!important;--u:.56px}' },
    { on: ['#ob-art'], css: '#ob-art{margin:0!important;width:178px!important}', small: '#ob-art{margin:0!important;width:168px!important}' },
  ],
  chores: [
    { on: ['.ch-hero'], full: 1, css: '.ch-hero{padding:0 24px!important;display:flex!important;flex-direction:column;justify-content:center}.ch-hrow{zoom:1.06}.ch-hrow .st b{font-size:27px!important}.ch-hrow .st small{display:none!important}.ch-hero>div:not(.ch-hrow):last-child:has(button){display:none!important}', small: '.ch-hero>:not(.ch-hrow),.ch-hrow .tx,.ch-hrow .st{display:none!important}.ch-hrow{justify-content:center}.ch-hrow .av{zoom:1.9}' },
    { on: ['.ch-all>div'], css: '.ch-all>div{width:auto!important;margin:0!important;zoom:1.36;display:flex;gap:6px}', small: '.ch-all>div>span:nth-child(n+3){display:none!important}.ch-all>div{zoom:1.6}' },
  ],
  countdown: [
    { on: ['button.cd-next'], full: 1, css: '.cd-next{min-height:0!important;padding:18px 24px 20px!important}', small: '.cd-next .k,.cd-next p,.cd-next h2,.cd-next .dig div:nth-child(n+3){display:none!important}.cd-next .dig{zoom:1.3;margin:0!important}' },
    { on: ['.cd-empty svg'], ...zoom('.cd-empty svg', 1.18, 1.12) },
  ],
  fasting: [{ on: ['#dial'], css: '#dial{width:300px!important;margin:0!important;zoom:.565}#dial .time{font-size:52px}#dial .lab,#dial .sub{font-size:17px;line-height:21px}', small: '#dial{zoom:.54}#dial .lab,#dial .sub{display:none}#dial .time{font-size:56px}' }],
  flashcards: [{ on: ['.fc-band'], full: 1, css: '.fc-band{padding:0!important}.fc-band-in{position:absolute!important;inset:0;padding:0!important;display:block!important}.fc-band-top,.fc-herobtns{display:none!important}.fc-hero{position:absolute!important;inset:0 16px 0 24px;margin:0!important;min-height:0!important;padding:0!important;width:auto!important;display:flex!important;flex-direction:column;justify-content:center}.fc-hero-txt{max-width:57%!important}.fc-herometa{font-size:13.5px;letter-spacing:-.01em}.fc-herotitle{font-size:24px;line-height:28px}.fc-herobar{width:200px}.fc-hero>svg{top:6px!important;bottom:auto!important}', small: '.fc-hero-txt{display:none!important}' }],
  focus: [{ on: ['#dial', '#time'], css: 'body{flex-direction:row!important;gap:26px}#dial{width:249px!important;margin:0!important;zoom:.655}#time{margin:0!important;font-size:58px}', small: '#time{display:none!important}#dial{zoom:.64}' }],
  golf: [{ on: ['#band'], full: 1, css: '.gf-band-top,.gf-play{display:none!important}.gf-band{padding:0 24px!important;display:flex!important;align-items:center}.gf-idx{margin:0!important}.gf-band-art{height:174px!important;width:227px!important;top:auto!important;bottom:-8px!important;right:0!important;-webkit-mask:linear-gradient(90deg,transparent 4%,#000 42%);mask:linear-gradient(90deg,transparent 4%,#000 42%)}', small: '.gf-idx em,.gf-idx small{display:none!important}.gf-idx b{font-size:40px;white-space:nowrap}.gf-dots3{display:none!important}.gf-idx{max-width:none!important}.gf-band-art{right:-18px!important;height:150px!important;width:196px!important}' }],
  habits: [
    { on: ['#sum'], full: 1, css: '#sum{background:radial-gradient(90% 120% at 84% 6%,rgba(255,224,140,.42),rgba(255,224,140,0) 60%),radial-gradient(80% 90% at 10% 0,rgba(255,255,255,.2),rgba(255,255,255,0) 70%),linear-gradient(168deg,#2f9a72,#0f5a41 70%,#0a3f2f)!important}#sum .art{filter:drop-shadow(0 7px 7px rgba(0,30,20,.45)) drop-shadow(0 1px 1px rgba(0,30,20,.4))}#sum .rg{filter:drop-shadow(0 4px 5px rgba(0,30,20,.35))}#sum{padding:0 24px!important}#sum .rg{zoom:1.3}#sum .rg b{font-size:23px!important}#sum .rg b small{display:none!important}#sum h2{display:none!important}#sum .txt>p:not(.run){font-size:19px!important;line-height:24px!important;font-weight:700!important;opacity:1!important;max-width:150px}#sum .art{zoom:1.22}', small: '#sum .txt,#sum .art{display:none!important}#sum{justify-content:center}#sum .rg{zoom:1.7}' },
    { on: ['#first-art'], css: '#first-art{width:auto!important}#first-art svg{height:170px;width:auto}', small: '#first-art svg{height:160px}' },
  ],
  intervals: [{ on: ['.iv-qband'], full: 1, css: '.iv-qsave{display:none!important}.iv-qband{padding:26px 26px 0!important}.iv-qtot{margin-top:8px}.iv-qtot,.iv-qdesc{white-space:nowrap}.iv-qart{top:12px!important;right:-18px!important}', small: '.iv-qhead,.iv-qdesc{display:none!important}.iv-qband{padding:0 22px!important;display:flex!important;align-items:center}.iv-qtot{margin:0;font-size:52px}.iv-qart{right:-52px!important}' }],
  journal: [
    { on: ['#ask .jn-faces'], css: `.jn-faces{${W}margin:0!important;zoom:1.02}.jn-fbtn span.f{width:60px!important;height:60px!important}.jn-fbtn b{font-size:14px}`, small: '.jn-fbtn b,.jn-fbtn:nth-child(n+4){display:none!important}.jn-faces{width:230px!important;grid-template-columns:repeat(3,1fr)!important}.jn-fbtn span.f{width:66px!important;height:66px!important}' },
  ],
  meals: [
    { on: ['.ml-day:has(.ml-meal:not(.done)) .ml-meal*2'], css: `.ml-meal{${W}margin:0 0 8px!important}.ml-meal+.ml-meal{margin:0!important}`, small: '.ml-meal>:not(.ph){display:none!important}body{flex-direction:row!important;gap:12px}.ml-meal{width:auto!important;margin:0!important;grid-template-columns:1fr!important;zoom:1.36}' },
    { on: ['.ml-day .ml-meal*2'], css: `.ml-meal{${W}margin:0 0 8px!important}.ml-meal+.ml-meal{margin:0!important}`, small: '.ml-meal>:not(.ph){display:none!important}body{flex-direction:row!important;gap:12px}.ml-meal{width:auto!important;margin:0!important;grid-template-columns:1fr!important;zoom:1.36}' },
    { on: ['.ml-empty svg'], ...zoom('.ml-empty svg', 1.1, 1.05) },
  ],
  meditate: [
    { on: ['#path .md-step:not(.done)>*'], full: 1, css: MD, small: MDS },
    { on: ['#path .md-step>*'], full: 1, css: MD, small: MDS },
  ],
  periods: [
    { on: ['#hero .pd-hero'], css: '.pd-hero{width:318px!important;margin:0!important;zoom:.555}.pd-hcore .ui-btn{display:none!important}.pd-hcore{padding:0!important}.pd-hcore strong{font-size:56px;white-space:nowrap}.pd-hcore small,.pd-hcore p{font-size:19px;line-height:24px}', small: '.pd-hero{zoom:.53}.pd-hcore small,.pd-hcore p{display:none}' },
    { on: ['.pd-art svg'], ...zoom('.pd-art svg', 1.55, 1.5) },
  ],
  planner: [
    { on: ['.pl-row:not(.done)*2'], css: `.pl-row{width:366px!important;margin:0!important;height:64px;overflow:hidden;grid-template-rows:64px!important;align-items:center!important}[data-lb-on]~[data-lb-on]{margin-top:16px!important}.pl-row .cap{height:64px!important;min-height:0!important;padding-top:20px!important}.pl-row .bd{align-self:center;padding:0 6px 0 8px!important;height:auto!important;min-height:0!important;display:flex!important;justify-content:center!important}.pl-row .bd>:nth-child(n+3){display:none!important}.pl-row .bd b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px}.pl-row .ck{align-self:center}.pl-row .tm{align-self:center;padding-top:0!important}`, small: '.pl-row>:not(.cap){display:none!important}[data-lb-on]~[data-lb-on]{margin:0!important}body{flex-direction:row!important;gap:16px}.pl-row{width:auto!important;height:auto!important;display:block!important;margin:0!important}.pl-row .cap{zoom:1.75}' },
    { on: ['.pl-row*2'], css: `.pl-row{width:366px!important;margin:0!important;height:64px;overflow:hidden;grid-template-rows:64px!important;align-items:center!important}[data-lb-on]~[data-lb-on]{margin-top:16px!important}.pl-row .cap{height:64px!important;min-height:0!important;padding-top:20px!important}.pl-row .bd{align-self:center;padding:0 6px 0 8px!important;height:auto!important;min-height:0!important;display:flex!important;justify-content:center!important}.pl-row .bd>:nth-child(n+3){display:none!important}.pl-row .bd b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px}.pl-row .ck{align-self:center}.pl-row .tm{align-self:center;padding-top:0!important}`, small: '.pl-row>:not(.cap){display:none!important}[data-lb-on]~[data-lb-on]{margin:0!important}body{flex-direction:row!important;gap:16px}.pl-row{width:auto!important;height:auto!important;display:block!important;margin:0!important}.pl-row .cap{zoom:1.75}' },
    { on: ['.pl-empty svg'], ...zoom('.pl-empty svg', 1.4, 1.35) },
  ],
  pregnancy: [
    { on: ['.pg-hero'], full: 1, css: '.pg-hero{padding:0 26px!important;display:flex!important;align-items:center;gap:14px}.pg-tri,.pg-sizes,.pg-wk small{display:none!important}.pg-hero-art{margin:0!important;flex:none}.pg-wk{text-align:left!important;flex:1}', small: '.pg-wk{display:none!important}.pg-hero{justify-content:center}' },
    { on: ['.pg-first .art'], css: '.pg-first .art{width:164px!important;height:164px!important;margin:0!important}', small: '.pg-first .art{width:156px!important;height:156px!important}' },
  ],
  quit: [
    { on: ['#hero'], full: 1, css: '#chips,.qt-hrow,.qt-next,.qt-hfoot{display:none!important}#hero{min-height:0!important;padding:0!important;display:block!important}#hero>svg.sky{top:auto!important;bottom:-5px!important;height:392px!important}.qt-htx{padding:24px 24px 0!important}.qt-htx>:nth-child(n+3){display:none!important}', small: '#hero>svg.sky{left:-128px!important;width:402px!important;bottom:-20px!important}.qt-htx{max-width:none!important;zoom:.86}' },
    { on: ['#first-art svg'], full: 1 },
  ],
  revision: [
    { on: ['.rv-next'], full: 1, css: '.rv-next{padding:0 26px!important;align-content:center;row-gap:8px!important;width:auto!important}.rv-next b{font-size:32px}.rv-next>span:nth-last-of-type(1):not(.days){display:none}.rv-next .days em{font-size:70px}', small: '.rv-next>:not(.days){display:none!important}.rv-next{justify-content:center;grid-template-columns:auto!important}.rv-next .days{grid-column:1!important;text-align:center!important}' },
    { on: ['#t-body svg,.rv-first svg,.ui-screen svg[viewBox="0 0 330 120"]'], ...zoom('svg[data-lb-on]', 1.12, 0.78) },
  ],
  running: [
    { on: ['#next.rn-next'], full: 1, css: '.rn-next{padding:22px 24px 0!important}.rn-legend,.rn-go,.rn-next p{display:none!important}.rn-next h3{font-size:27px;line-height:32px;max-width:100%!important;-webkit-line-clamp:2;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}.rn-strip{position:absolute!important;left:24px;right:24px;bottom:26px;margin:0!important}', small: '.rn-next h3{display:none!important}.rn-next .wk{zoom:1.35}' },
    { on: ['.rn-hero-pick'], full: 1, css: '.rn-hero-pick{padding:30px 26px 0!important;min-height:0!important}.rn-hero-pick p{display:none}.rn-hero-pick h3{font-size:30px;line-height:35px}', small: '.rn-hero-pick h3{font-size:24px;line-height:28px;max-width:100%!important}' },
  ],
  savings: [
    { on: ['#h-total'], full: 1, css: '#h-total{padding:26px 24px 0!important;width:auto!important}#h-total .foot{display:none!important}#h-total .bar{margin-top:20px}#h-total b{font-size:46px}#h-total svg.coins{right:6px!important;top:4px!important}', small: '#h-total small,#h-total .sub{display:none!important}#h-total b{font-size:32px;margin-top:58px}' },
    { on: ['.ui-screen svg[viewBox="0 0 320 150"],.sv-first svg'], full: 1, css: SQ, small: 'svg[data-lb-on]{width:384px!important;left:-74px!important}' },
  ],
  shopping: [
    { on: ['.sp-empty svg'], ...zoom('.sp-empty svg', 1.38, 1.3) },
    { on: ['.sp-grid .sp-tile:not(.in)*3'], css: 'body{flex-direction:row!important;gap:8px}.sp-tile{width:118px!important;height:109px!important;aspect-ratio:auto!important}', small: '.sp-tile~.sp-tile~.sp-tile{display:none!important}.sp-tile{zoom:1.02}' },
  ],
  skincare: [
    { on: ['.sk-rt .sk-step .bt*5'], css: 'body{flex-direction:row!important;gap:0;align-items:flex-end!important;padding-bottom:36px}.bt{width:34px!important;height:44px!important;zoom:2.15}', small: '.sk-step:nth-child(n+6) .bt{display:none!important}body{padding-bottom:38px}' },
    { on: ['.ui-screen svg[viewBox="0 0 320 132"],.sk-first svg'], full: 1, css: SQ + 'svg[data-lb-on]{width:470px!important;left:-34px!important}', small: 'svg[data-lb-on]{width:460px!important;left:-107px!important}' },
  ],
  sleep: [
    { on: ['.sl-hero'], full: 1, css: '.sl-hero{padding:0!important;display:grid!important;place-items:center}.sl-hero>:not(.sky):not(.sl-ring){display:none!important}.sl-ring{zoom:.79;margin-top:22px!important}', small: '.sl-ring{zoom:.76}.sl-ring div small,.sl-ring div span{display:none!important}' },
    { on: ['.sl-ask'], full: 1, css: '.sl-ask{padding:20px 0 0!important}.sl-ask p,.sl-ask .ui-btn{display:none!important}.sl-ask svg.moon{width:92px!important;height:92px!important}', small: '.sl-ask h2{display:none!important}.sl-ask{display:grid!important;place-items:center;padding:0!important}' },
  ],
  split: [
    { on: ['.bl-hero'], full: 1, css: '.bl-hero{padding:0 24px!important;display:flex!important;flex-direction:column;justify-content:center}.bl-hero .btns{display:none!important}.bl-hero b{font-size:48px}.bl-hero .art{right:20px!important;top:14px!important}', small: '.bl-hero small,.bl-hero .two{display:none!important}.bl-hero b{font-size:36px;margin-top:50px}' },
    { on: ['.bl-first svg'], ...zoom('.bl-first svg', 1.16, 1.1) },
  ],
  subs: [
    { on: ['.sb-list .sb-card*2'], css: `.sb-card{width:366px!important;margin:0!important}.sb-card+.sb-card{margin-top:8px!important}`, small: '.sb-card>:not(.sb-tile){display:none!important}.sb-card{width:auto!important;margin:0!important;zoom:1.45}body{flex-direction:row!important;gap:12px}' },
    { on: ['#h-total'], css: '#h-total{width:auto!important}', small: '#h-total{zoom:.66}' },
    { on: ['.ui-screen svg[viewBox="0 0 150 104"],.sb-first svg'], ...zoom('svg[data-lb-on]', 1.5, 1.4) },
  ],
  todo: [
    { on: ['.td-empty svg'], ...zoom('.td-empty svg', 1.36, 1.3) },
    { on: ['#td-ring', '.td-row:not(.done)*2'], css: 'body{display:grid!important;grid-template-columns:auto 216px;column-gap:24px;align-content:center;justify-content:center;row-gap:8px}#td-ring{grid-row:1/span 2;align-self:center;zoom:2.7}.td-row{width:216px!important;border-radius:14px;box-shadow:var(--lift);grid-template-columns:26px minmax(0,1fr)!important;min-height:0!important}.td-row>:nth-child(n+3){display:none!important}.td-row .bd b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.td-row{height:63px}.td-row .bd{overflow:hidden}.td-row .bd>:nth-child(n+3),.td-row .bd .td-meta>:nth-child(n+2){display:none!important}.td-row .bd .td-meta>span{display:block!important;overflow:hidden;text-overflow:ellipsis}.td-row .bd .td-meta svg{display:inline-block;vertical-align:-2px;margin-right:3px}.td-row .bd small,.td-row .bd .td-meta{white-space:nowrap;overflow:hidden;height:18px;flex-wrap:nowrap}.td-row::before{display:none!important}', small: '.td-row{display:none!important}body{grid-template-columns:auto}#td-ring{zoom:3}' },
  ],
  water: [{ on: ['.wa-hero'], css: '.wa-glass{filter:drop-shadow(0 4px 4px rgba(14,70,120,.3)) drop-shadow(0 2px 2px rgba(14,70,120,.22))}.wa-glass svg>path:first-of-type{fill:rgba(255,255,255,.42)!important}.wa-glass .shine{opacity:0!important}.wa-glass::before{content:"";position:absolute;inset:0;z-index:2;clip-path:polygon(9.3% 4.8%,90.7% 4.8%,82.6% 93.6%,78% 97.4%,22% 97.4%,17.4% 93.6%);background:linear-gradient(97deg,rgba(255,255,255,0) 15%,rgba(255,255,255,.85) 18%,rgba(255,255,255,.55) 24%,rgba(255,255,255,0) 27%,rgba(255,255,255,0) 31%,rgba(255,255,255,.35) 32%,rgba(255,255,255,0) 36%),linear-gradient(90deg,rgba(10,70,130,.2),rgba(10,70,130,0) 22%,rgba(10,70,130,0) 70%,rgba(10,70,130,.26)),linear-gradient(0deg,rgba(6,50,110,.36),rgba(6,50,110,0) 16%)}.wa-glass::after{content:"";position:absolute;left:9%;right:9%;top:1.4%;height:7%;z-index:3;border-radius:50%;border:2px solid rgba(255,255,255,.95);background:linear-gradient(180deg,rgba(30,110,170,.2),rgba(255,255,255,.35));box-shadow:0 1px 2px rgba(14,70,120,.35)}.wa-hero{width:330px!important;padding:0!important;margin:0!important}.wa-glass{width:112px!important}.wa-num b{font-size:62px}.wa-num .pct{display:none!important}', small: '.wa-num{display:none!important}.wa-hero{display:block!important;width:auto!important}' }],
  weight: [
    { on: ['.wt-prog'], css: '.wt-prog{width:270px!important;zoom:.86;margin:12px 0 0!important;height:200px!important}', small: '.wt-prog{zoom:.8}.wt-prog .mid small,.wt-prog .mid span{display:none!important}' },
    { on: ['.wt-empty svg.art'], css: '.wt-empty svg.art{margin:0!important;zoom:1.12}', small: '.wt-empty svg.art{zoom:1.06}' },
  ],
  workouts: [{ on: ['#week'], css: `#week{${BARE}width:350px!important;padding:0!important;margin:0!important}.wo-days,.wo-wtop p{display:none!important}#week>svg{margin-top:12px}.wo-wtop strong{font-size:44px}#week>svg{filter:brightness(.9) contrast(1.12)}`, small: '.wo-wtop{display:none!important}#week{width:250px!important}' }],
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
