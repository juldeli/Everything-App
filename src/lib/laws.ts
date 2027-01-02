// The laws of layout (21 December 2026). Julian, 02:25, on the habit tracker's "All" chip touching the left edge of the
// phone: "we need to completely rework the visual checks process ... you don't know when something looks completely
// wrong". The old checks were a list of faults he had already reported, each with its own exceptions; "All" slipped
// through because the side-margin check left out every row that scrolls sideways (see claude/Company brain.md).
//
// These are laws: each holds for every element on every screen, whether or not anyone has reported it. They come from
// Apple's Human Interface Guidelines (layout margins, 44-point hit targets, contrast, alignment) and the skills library's
// layout rules, not from taste. tests/laws.py proves the laws work: it breaks passing screens on purpose (the breaker) and
// rebuilds every visual fault Julian has reported (the exam), and fails if any one goes uncaught.
//
// lawsCheck(root) measures root (or the layer on top: the open sheet, else the screen in the middle) at the scroll it is
// at, and returns [{law, say, at}] where at is a short name of what broke the law.
export const LAWS_JS = String.raw`function lawsCheck(ROOT){
var W=innerWidth,H=innerHeight,M=16,out=[];
// window.__lawsFocus (a selector) marks the faults that come from inside it: the breaker's test piece.
var FOCUS=null;try{FOCUS=window.__lawsFocus?document.querySelector(window.__lawsFocus):null}catch(x){}
function add(law,say,at,el){for(var i=0;i<out.length;i++)if(out[i].law===law&&out[i].at===at)return;if(out.filter(function(o){return o.law===law}).length>=40)return;out.push({law:law,say:say,at:at,focus:!!(FOCUS&&el&&el.nodeType===1&&FOCUS.contains(el))})}
var LAY=ROOT||(function(){var sh=document.querySelectorAll('.ui-sheet.is-open,[role=dialog][open],.k-sheet-wrap:not(.is-out)>.k-sheet');if(sh.length)return sh[sh.length-1];var m=document.elementFromPoint(W/2,H/2);return (m&&m.closest&&m.closest('.ui-screen,[role=dialog]'))||document.body})();
var CV=document.createElement('canvas');CV.width=CV.height=1;var CX=null;try{CX=CV.getContext('2d',{willReadFrequently:true})}catch(e){}
function rgba(c){c=String(c||'');var k=c.match(/^rgba?\(([^)]+)\)$/);if(k){var p=k[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}if(!CX||!c||c==='none')return null;try{CX.clearRect(0,0,1,1);CX.fillStyle='#000';CX.fillStyle=c;CX.fillRect(0,0,1,1);var d=CX.getImageData(0,0,1,1).data;return{r:d[0],g:d[1],b:d[2],a:d[3]/255}}catch(e){return null}}
function cs(e){return getComputedStyle(e)}
// the side of a card that is turned away (backface-visibility: hidden, facing back) is not on screen (21 Dec: a flashcard's back
// was read as covered by its front)
function away(el){for(var a=el;a&&a.nodeType===1;a=a.parentElement){if(getComputedStyle(a).backfaceVisibility!=='hidden')continue;var m=new DOMMatrix();for(var b=a;b&&b.nodeType===1;b=b.parentElement){var t=getComputedStyle(b).transform;if(t&&t!=='none')m=new DOMMatrix(t).multiply(m);if(b.parentElement&&getComputedStyle(b.parentElement).transformStyle!=='preserve-3d')break}if(m.m33<0)return true}return false}
function shown(el){if(away(el))return false;for(var e=el;e&&e.nodeType===1;e=e.parentElement){if(e.classList&&e.classList.contains('ui-swipe-act'))return false;var s=cs(e);if(s.display==='none'||s.visibility==='hidden'||parseFloat(s.opacity)<0.05)return false;if(e.getAttribute('aria-hidden')==='true'&&e!==document.documentElement&&e!==document.body&&!e.closest('svg'))return false}return true}
function inArt(e){return !!(e.closest&&e.closest('svg,canvas,[data-art]'))}
function lineShadow(sh){if(!sh||sh==='none')return true;return sh.split(/,(?![^(]*\))/).every(function(p){if(!/inset/.test(p))return false;var n=(p.replace(/rgba?\([^)]*\)|#[0-9a-f]+|inset/gi,'').match(/-?[\d.]+px/g)||[]).map(parseFloat);return (n[2]||0)===0&&(n[3]||0)===0&&Math.min(Math.abs(n[0]||0),Math.abs(n[1]||0))===0})}
function samePaint(e,c){/* a row filled with the very colour it lies on is no box to the eye */for(var a=e.parentElement;a&&a.nodeType===1;a=a.parentElement){var s=cs(a);if(s.backgroundImage!=='none')return false;var d=rgba(s.backgroundColor);if(d&&d.a>0.05)return d.a>0.98&&c.a>0.98&&Math.abs(d.r-c.r)+Math.abs(d.g-c.g)+Math.abs(d.b-c.b)<3}return false}
function sideBox(e){var s=cs(e),c=rgba(s.backgroundColor);return !!(c&&c.a>0.05&&!samePaint(e,c))||s.backgroundImage!=='none'||(parseFloat(s.borderLeftWidth)>0.4&&parseFloat(s.borderRightWidth)>0.4)||!lineShadow(s.boxShadow)}
function boxy(e){var s=cs(e),c=rgba(s.backgroundColor);return !!(c&&c.a>0.05)||s.backgroundImage!=='none'||parseFloat(s.borderLeftWidth)>0.4||parseFloat(s.borderTopWidth)>0.4||(s.boxShadow&&s.boxShadow!=='none')}
function name(e){var t=String(e.getAttribute&&e.getAttribute('aria-label')||e.textContent||'').replace(/\s+/g,' ').trim().slice(0,24);if(t)return t;return e.id?'#'+e.id:e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/)[0]:'')}
function tap(e){return e.matches('button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=tab],[role=switch],[role=checkbox],.ui-chip')}
function bleed(e){return !!(e.closest&&e.closest('[data-bleed],.ui-bleed'))}
function fixedish(e){for(var a=e;a&&a.nodeType===1;a=a.parentElement){var p=cs(a).position;if(p==='fixed'||p==='sticky')return a}return null}
// A bar: fixed, sticky, or placed absolutely outside the part of the page that scrolls (a tab bar over the list).
function scOf(e){for(var a=e.parentElement;a&&a!==document.body;a=a.parentElement)if(/auto|scroll/.test(cs(a).overflowY)&&a.scrollHeight>a.clientHeight+2)return a;return null}
function barOf(e){for(var a=e;a&&a.nodeType===1&&a!==document.body;a=a.parentElement){if(a.matches('.ui-screen,.ui-app,.ui-sheet')||a.offsetWidth>=W-2&&a.offsetHeight>=H*0.8)return null;var p=cs(a).position;if(p==='fixed'||p==='sticky')return a;if(p==='absolute'){var sc=scOf(a);if(!sc||!sc.contains(a))return a}}return null}
// The part of a box that can be seen: cut by every ancestor that clips. A row that scrolls sideways is measured at rest.
function clip(e,r,self){var x={l:r.left,t:r.top,r:r.right,b:r.bottom};for(var a=self?e:e.parentElement;a&&a.nodeType===1;a=a.parentElement){var s=cs(a);if(s.overflowX!=='visible'||s.overflowY!=='visible'){var b=a.getBoundingClientRect();if(s.overflowX!=='visible'){x.l=Math.max(x.l,b.left);x.r=Math.min(x.r,b.right)}if(s.overflowY!=='visible'){x.t=Math.max(x.t,b.top);x.b=Math.min(x.b,b.bottom)}}if(cs(a).position==='fixed')break}return x}
function sideScroller(e){for(var a=e.parentElement;a&&a.nodeType===1&&a!==document.body;a=a.parentElement){var s=cs(a);if(/auto|scroll/.test(s.overflowX)&&a.scrollWidth>a.clientWidth+1)return a}return null}
function textRects(root,fn){var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n;while((n=tw.nextNode())){var t=n.nodeValue.replace(/\s+/g,' ').trim();if(!t)continue;var pe=n.parentElement;if(!pe||pe.closest('script,style,noscript,textarea,select,option,svg,canvas,[data-art],.ui-toast,.ui-swipe-act,[data-laws-skip]')||!shown(pe))continue;var g=document.createRange();g.selectNodeContents(n);var rs=[].filter.call(g.getClientRects(),function(r){return r.width>1&&r.height>3});if(!rs.length)continue;if(fn(t,pe,rs,n)===false)return}}
// What is painted at a point, whether or not it takes taps (a chart's goal label ignores taps and sits on top of its bar,
// 22 Dec). PAINT makes everything answer for the length of a check: an svg never does itself, only its painted shapes.
var PAINT='body *{pointer-events:auto!important}body svg{pointer-events:none!important}';
var NOTAP=new Set();[].forEach.call(document.querySelectorAll('body *'),function(e){if(!e.closest('svg')&&cs(e).pointerEvents==='none')NOTAP.add(e)});
function gone(h){for(var a=h;a&&a.nodeType===1;a=a.parentElement)if(parseFloat(cs(a).opacity)<0.05||a.classList.contains("ui-leaving"))return true;return false}
function paints(h){if(h.tagName==='CANVAS'&&NOTAP.has(h)&&h.offsetWidth>=W*0.9&&h.offsetHeight>=H*0.8)return false;if(h.closest('svg')||/^(IMG|CANVAS|VIDEO)$/i.test(h.tagName))return true;var s=cs(h),c=rgba(s.backgroundColor);return !!(c&&c.a>0.3)||s.backgroundImage!=='none'}
function topAt(x,y,pe){var l=document.elementsFromPoint(x,y);for(var i=0;i<l.length;i++){var h=l[i];if(h===pe||pe.contains(h)||h.contains(pe))return h;if(gone(h)||(NOTAP.has(h)&&!paints(h)))continue;return h}return null}
// Words hidden on purpose under another layer (a swipe row's Delete under the row): every corner and the middle of their
// box are under one thing that is neither them nor their box. That thing must be a real layer, with words or controls of its
// own (or most of the screen): a blank shape hiding words whole is a fault (22 Dec: the exam's grown circle got through).
function hiddenUnder(pe){var r=pe.getBoundingClientRect();if(r.width<2||r.height<2)return false;var ix=Math.min(r.width*0.25,12),iy=Math.min(r.height*0.25,8),pts=[[r.left+ix,r.top+iy],[r.right-ix,r.top+iy],[r.left+ix,r.bottom-iy],[r.right-ix,r.bottom-iy],[(r.left+r.right)/2,(r.top+r.bottom)/2]],top=null;for(var i=0;i<pts.length;i++){var x=pts[i][0],y=pts[i][1];if(x<0||y<0||x>=W||y>=H)return false;var h=topAt(x,y,pe);if(!h||h===pe||pe.contains(h))return false;var o=h;while(o&&!o.contains(pe)&&o.parentElement&&!o.parentElement.contains(pe))o=o.parentElement;if(o&&o.contains(pe))return false;if(top===null)top=o;else if(top!==o)return false}if(!top)return false;var tr=top.getBoundingClientRect();return !!top.textContent.trim()||!!top.querySelector('button,input,a[href]')||(tr.width>=W*0.9&&tr.height>=H*0.5)}
function onScreen(r){return r.bottom>0&&r.top<H&&r.right>-W&&r.left<2*W}

// LAW 1. The side margin. Nothing with words, a border or a fill sits nearer (a control with no fill is measured by what it shows) a screen edge than the margin (16
// points; Apple's standard layout margin on iPhone), unless it runs edge to edge on purpose (a bar, a band, a picture: as
// wide as the screen) or is marked data-bleed. A row that scrolls sideways starts at the margin too: only its far end may
// run off the edge. The same inside a card: words sit at least 8 points in from its sides.
(function(){
var things=[];
textRects(LAY,function(t,pe,rs){rs.forEach(function(r){things.push({e:pe,r:r,kind:'words'})})});
[].forEach.call(LAY.querySelectorAll('*'),function(e){if(inArt(e)||!shown(e))return;if(!boxy(e))return;var r=e.getBoundingClientRect();if(r.width<4||r.height<4)return;things.push({e:e,r:r,kind:'box'})});
things.forEach(function(th){var e=th.e,r=th.r;if(!onScreen(r)||bleed(e))return;
 var box=th.kind==='box'?e:null;if(box&&r.width>=W-2)return;
 // inside something as wide as the screen that clips (a picture, a band): its own art may touch the edge
 var sc=sideScroller(e);
 if(sc){var s0=sc.scrollLeft,sb=sc.getBoundingClientRect();var left0=r.left+s0;if(sb.left<M-0.5&&left0<M-0.5&&left0>=sb.left-0.5)add('margin','Something in a row that scrolls sideways starts at the edge of the screen ("'+name(e)+'"). Give the row an inside padding equal to the side margin (16 points or more), so its first item lines up with the rest of the page and only its far end runs off.',name(e),e);return}
 var c=clip(e,r);if(c.r-c.l<2||c.b-c.t<2)return;
 if(c.l<M-0.5&&c.l>-0.5||c.r>W-M+0.5&&c.r<W+0.5){
  // a full-width parent that is itself the thing on the edge (a list row's fill) is fine: only its words count
  if(box&&!tap(e)&&r.width>=W*0.92)return;
  add('margin','"'+name(e)+'" sits '+Math.round(Math.min(c.l,W-c.r))+' points from the edge of the screen. Keep everything with words, a border, a fill or a tap at least 16 points in from both sides, unless it runs edge to edge on purpose.',name(e),e)}
 if(c.r>W+0.5&&r.right>W+0.5&&!sc)add('offscreen','"'+name(e)+'" runs off the side of the screen. Make it fit inside the side margins.',name(e),e);
 if(th.kind==='words'){for(var a=e;a&&a!==LAY.parentElement&&a.nodeType===1;a=a.parentElement){if(!sideBox(a))continue;var b=a.getBoundingClientRect();if(b.width>=W-2)break;var inset=Math.min(r.left-b.left,b.right-r.right);var need=tap(a)?8:(b.height>=48?8:4);if(inset<need-0.5&&inset>-0.5&&r.width<b.width-1)add('card_margin','Words sit '+Math.round(inset)+' points from the side of the box they are in ("'+name(e)+'"). Give every card and pill room inside: at least '+need+' points (16 for a card).',name(e),e);break}}
});
})();

// LAW 2. Nothing overlaps or touches. Like things (siblings of one kind) never overlap, never touch with round corners,
// and words are never covered by anything that is not their own box.
(function(){
[].forEach.call(LAY.querySelectorAll('*'),function(pa){if(inArt(pa)||!shown(pa))return;var kids=[].filter.call(pa.children,function(c){var s=cs(c);return shown(c)&&s.display!=='inline'&&s.position!=='absolute'&&s.position!=='fixed'&&c.offsetWidth>4&&c.offsetHeight>4});if(kids.length<2)return;
 for(var i=1;i<kids.length;i++){var a=kids[i-1],b=kids[i];if(a.tagName!==b.tagName||String(a.className).split(' ')[0]!==String(b.className).split(' ')[0])continue;var ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();if(!onScreen(ra)||!onScreen(rb))continue;
  var ox=Math.min(ra.right,rb.right)-Math.max(ra.left,rb.left),oy=Math.min(ra.bottom,rb.bottom)-Math.max(ra.top,rb.top);
  if(b.hasAttribute('data-pile')&&ox>2&&oy>2&&oy<50)continue; // cards lying on one another on purpose, each over the empty foot of the last (Budget): words are still never covered, below
  if(ox>2&&oy>2&&(boxy(a)||boxy(b)||a.textContent.trim()&&b.textContent.trim()))add('overlap','Two "'+name(a)+'" and "'+name(b)+'" overlap. Like things sit apart, on the spacing scale (8, 12, 16 or 24 points).',name(b),b);
  else if(boxy(a)&&boxy(b)){var gap=Math.max(-ox,-oy); /* two boxes on a slant are as far apart as their farther side says (30 December 2026) */ var rad=parseFloat(cs(a).borderTopLeftRadius)>2&&parseFloat(cs(b).borderTopLeftRadius)>2&&Math.min(ra.width,ra.height,rb.width,rb.height)>=24;if(rad&&gap>-0.5&&gap<3.5)add('touch','"'+name(a)+'" and "'+name(b)+'" touch ('+Math.round(gap)+' points apart). Rounded cards keep a gap on the spacing scale (8 points or more), or join into one group with a shared line.',name(b),b)}}
});
// (a drawing covers words only where it is painted: the empty middle of a ring does not)
// words covered: the top thing at a word's middle is not the word's own element, its box or something see-through
var pst=document.createElement('style');pst.textContent=PAINT;document.head.appendChild(pst);
try{textRects(LAY,function(t,pe,rs){if(!/[\p{L}\p{N}]/u.test(t))return;if(hiddenUnder(pe))return;var r=rs[0];var x=(Math.max(r.left,0)+Math.min(r.right,W))/2,y=(r.top+r.bottom)/2;if(x<0||x>=W||y<0||y>=H)return;var cc=clip(pe,r,false);if(y<cc.t||y>cc.b||x<cc.l||x>cc.r)return;var h=topAt(x,y,pe);if(!h||h===pe||pe.contains(h)||h.contains(pe))return;if(h.closest('.ui-toast,.ui-backdrop'))return;
 var fx=barOf(h);if(fx&&!fx.contains(pe)&&(!barOf(pe)||cs(barOf(pe)).position==='sticky'))return; // under a bar over the scrolling page: left to the covered-at-the-ends check
 if(!paints(h)&&!h.textContent.trim())return;
 add('covered_words','"'+t.slice(0,24)+'" is covered by "'+name(h)+'". Nothing sits on top of words except the box they belong to; move one or make room for both.',t.slice(0,24),pe)});
// words that touch the picture, disc or box beside them (26 December 2026: a 40 point disc in the kit's 24 point place on every row of a dog walk log; not a picture that is scrolled out of sight under a sheet's title, 29 December)
(function(){var disc=[].filter.call(LAY.querySelectorAll('span,i,div,img,svg,b,em'),function(e){if(inArt(e)&&e.tagName!=='svg'||!shown(e)||e.closest('button.ui-chip,.ui-cal,.ui-week,.ui-bars,.ui-deck'))return false;if(e.tagName==='svg'&&e.parentElement.closest('svg'))return false;var r=e.getBoundingClientRect();return r.width>=22&&r.width<=84&&r.height>=22&&r.height<=84&&Math.abs(r.width-r.height)<r.width*0.35&&(e.tagName==='IMG'||e.tagName==='svg'||boxy(e))}).slice(0,60);if(!disc.length)return;
textRects(LAY,function(t,pe,rs){if(!/[\p{L}\p{N}]/u.test(t)||inArt(pe)||hiddenUnder(pe)||pe.closest('[data-back],.ui-navbtn,.ui-back')||(boxy(pe)&&cs(pe).position==='absolute'))return;rs.forEach(function(r){var y=(r.top+r.bottom)/2;disc.forEach(function(e){if(e.contains(pe)||pe.contains(e)||barOf(e)!==barOf(pe))return;var b=e.getBoundingClientRect();if(y<b.top||y>b.bottom)return;var cl=clip(e,b,false);if(y<cl.t||y>cl.b)return;var gap=r.left-b.right;if(gap<3&&r.left>b.left+b.width/2)add('touching','"'+t.slice(0,24)+'" touches the picture beside it. Leave 12 points between a picture or disc and the words next to it.',t.slice(0,24),pe)})})})})();
// words that run on under the arrow or icon of the button beside them, which has no fill of its own to cover them with (26 December 2026: "December 2026"
// ran under the arrow back, in a hospital shifts app)
(function(){var icons=[].filter.call(LAY.querySelectorAll('button svg,a svg,[role=button] svg'),function(e){if(!shown(e)||sideScroller(e))return false;var r=e.getBoundingClientRect();return r.width>=10&&r.width<=40&&r.height>=10&&r.height<=40}).slice(0,60);if(!icons.length)return;
textRects(LAY,function(t,pe,rs){if(!/[\p{L}\p{N}]/u.test(t)||hiddenUnder(pe))return;rs.forEach(function(r){var cc=clip(pe,r,true);icons.forEach(function(e){var b=e.closest('button,a,[role=button]');if(b.contains(pe)||pe.contains(b)||barOf(b)!==barOf(pe)||!(b.parentElement.contains(pe)||b.parentElement.parentElement&&b.parentElement.parentElement.contains(pe)))return;var q=e.getBoundingClientRect(),ox=Math.min(r.right,cc.r,q.right-3)-Math.max(r.left,cc.l,q.left+3),oy=Math.min(r.bottom,cc.b,q.bottom-3)-Math.max(r.top,cc.t,q.top+3);if(ox>2&&oy>2)add('covered_words','"'+t.slice(0,24)+'" runs on under the icon of "'+name(b)+'". Give the words less room to need (a shorter form or a smaller size) or move the button, so the two never meet.',t.slice(0,24),pe)})})})})();
// ... and at the two ends of each line: squares to tap lay over the last letters of a name whose middle was free (22 Dec). Only
// something with a fill or a picture of its own, part of the same page, counts here.
textRects(LAY,function(t,pe,rs){if(!/[\p{L}\p{N}]/u.test(t)||sideScroller(pe)||hiddenUnder(pe))return;rs.forEach(function(r){if(r.width<12)return;var cc=clip(pe,r,true);[Math.max(r.left,cc.l)+2,Math.min(r.right,cc.r)-2].forEach(function(x){var y=(r.top+r.bottom)/2;if(x<1||x>=W-1||y<0||y>=H||y<cc.t||y>cc.b||x<cc.l||x>cc.r)return;var h=topAt(x,y,pe);if(!h||h===pe||pe.contains(h)||h.contains(pe)||h.closest('.ui-toast,.ui-backdrop,.ui-sheet')!==pe.closest('.ui-toast,.ui-backdrop,.ui-sheet'))return;if(barOf(h)!==barOf(pe))return;var b=h.closest('button,a[href],[role=button]')||h;if(b.contains(pe)||!(paints(h)||paints(b)))return;
 add('covered_words','"'+t.slice(0,24)+'" runs under "'+name(b)+'". Give the words a line of their own, or room enough beside it.',t.slice(0,24),pe)})})});
// words that run across the edge of something drawn behind them (30 December 2026: "days to go" lay half over a red mug in the AI's Christmas planner). Words
// that stand whole on one drawn thing are a label, and a drawing as wide as the page is a background; half on and half off is a collision.
textRects(LAY,function(t,pe,rs){if(!/[\p{L}\p{N}]/u.test(t)||inArt(pe)||hiddenUnder(pe)||sideScroller(pe)||pe.closest('.ui-toast'))return;rs.forEach(function(r){if(r.width<12)return;var cc=clip(pe,r,true),y=(r.top+r.bottom)/2;if(y<0||y>=H||y<cc.t||y>cc.b)return;var bad=0;
 for(var i=0;i<9;i++){var x=r.left+r.width*(i+0.5)/9;if(x<1||x>=W-1||x<cc.l||x>cc.r)continue;var l=document.elementsFromPoint(x,y),k=l.findIndex(function(h){return h===pe||pe.contains(h)});if(k<0)continue;
  for(var j=k+1;j<l.length;j++){var h=l[j];if(gone(h))continue;var sv=h.closest('svg');if(!sv){if(h.contains(pe)&&boxy(h)&&!h.querySelector('svg')||!h.contains(pe)&&boxy(h))break;continue}if(sv.contains(pe)||h===sv||barOf(sv)!==barOf(pe))continue; /* a page scrolled under its own tab bar is no collision */
   var q=h.getBoundingClientRect(),sc=cs(h),p=rgba(sc.fill),st=rgba(sc.stroke),o=1;for(var g=h;g&&g!==sv.parentElement;g=g.parentElement)o*=parseFloat(cs(g).opacity);if(q.width>W*0.6||q.width<14||q.height<14)continue;if(Math.max(p?p.a*(parseFloat(sc.fillOpacity)||1):0,st?st.a:0)*o<0.35)continue;
   if(q.left<=r.left+1&&q.right>=r.right-1&&q.top<=r.top+3&&q.bottom>=r.bottom-3)break;bad++;break}}
 if(bad>=2)add('covered_words','"'+t.slice(0,24)+'" runs across something drawn behind it. Move the words clear of the drawing, or give the drawing a side of its own.',t.slice(0,24),pe)})});
// words on words
var rects=[];textRects(LAY,function(t,pe,rs){var big=/^[\d\s:.,£$€%+-]+$/.test(t)?parseFloat(cs(pe).fontSize)||0:0;rs.forEach(function(r){/* a big number's own box is a fifth taller than its figures, above and below: only the figures can cover a word */if(big>=40)r={left:r.left,right:r.right,width:r.width,top:r.top+big*0.2,bottom:r.bottom-big*0.2,height:r.height-big*0.4};rects.push({t:t,pe:pe,r:r})})});
for(var i=0;i<rects.length;i++)for(var j=i+1;j<rects.length;j++){var A=rects[i],B=rects[j];if(A.pe===B.pe||A.pe.contains(B.pe)||B.pe.contains(A.pe))continue;var ba=barOf(A.pe),bb=barOf(B.pe);if(ba!==bb&&(ba||bb))continue;var ox=Math.min(A.r.right,B.r.right)-Math.max(A.r.left,B.r.left),oy=Math.min(A.r.bottom,B.r.bottom)-Math.max(A.r.top,B.r.top);if(ox>2&&oy>Math.min(A.r.height,B.r.height)*0.35){var ca=clip(A.pe,A.r),cb=clip(B.pe,B.r);if(ca.r-ca.l<2||cb.r-cb.l<2)continue;/* only the parts of each that show (a word scrolled under a sheet's header is hidden by its scroll box, 21 Dec) */var vx=Math.min(ca.r,cb.r,A.r.right,B.r.right)-Math.max(ca.l,cb.l,A.r.left,B.r.left),vy=Math.min(ca.b,cb.b,A.r.bottom,B.r.bottom)-Math.max(ca.t,cb.t,A.r.top,B.r.top);if(!(vx>2&&vy>Math.min(A.r.height,B.r.height)*0.35))continue;if(hiddenUnder(A.pe)||hiddenUnder(B.pe))continue;add('words_on_words','"'+A.t.slice(0,18)+'" and "'+B.t.slice(0,18)+'" are drawn on top of each other. Give each its own space.',A.t.slice(0,18),A.pe)}}
}finally{pst.remove()}
})();

// LAW 3a. A text box is at least one line of its own text tall (the to-do quick-add box measured itself while hidden and
// stayed a sliver, showing the tops of its hint's letters: fresh-eyes review, 21 Dec)
[].forEach.call(LAY.querySelectorAll('textarea, input:not([type]), input[type=text], input[type=search], input[type=email], input[type=number]'),function(e){var r=e.getBoundingClientRect();if(r.width<20||r.bottom<0||r.top>H||!e.getClientRects().length)return;var s=cs(e);if(s.visibility==='hidden'||parseFloat(s.opacity)<0.1)return;var lh=parseFloat(s.lineHeight);if(!(lh>0))lh=parseFloat(s.fontSize)*1.2;var inner=e.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom);if(inner<lh*0.85)add('cut_off','A text box ("'+(e.getAttribute('aria-label')||e.placeholder||'').slice(0,24)+'") is shorter than one line of its own text, so its words are cut. Give it the height of a line at least.',(e.placeholder||'box').slice(0,24),e)});
// (scrollWidth is a whole number: words of 196.3 points in a box of 196 ended in "…" and passed, 22 Dec. The words are measured.)
function wideBy(e,s){var g=document.createRange();g.selectNodeContents(e);var b=e.getBoundingClientRect();if(e.offsetWidth&&Math.abs(b.width-e.offsetWidth)>1)return 0;return g.getBoundingClientRect().width-(b.width-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)-parseFloat(s.borderLeftWidth)-parseFloat(s.borderRightWidth))}
// LAW 3. Nothing is cut off, runs off its box, ends in dots, or leaves one word alone on its last line.
(function(){
textRects(LAY,function(t,pe,rs){if(sideScroller(pe))return;var first=rs[0],last=rs[rs.length-1];
 rs.forEach(function(r){var c=clip(pe,r,true);if(c.r-c.l<1||c.b-c.t<1)return;if(r.right>c.r+1.5&&c.r<W-0.5||r.left<c.l-1.5&&c.l>0.5)add('cut_off','"'+t.slice(0,24)+'" is cut off by the box it sits in. Let the box grow, or set the words smaller until they show in full.',t.slice(0,24),pe)});
 var s=cs(pe);if(s.textOverflow==='ellipsis'&&(pe.scrollWidth>pe.clientWidth+1||/nowrap|pre$/.test(s.whiteSpace)&&wideBy(pe,s)>0.05))add('dots','"'+t.slice(0,24)+'" is cut short and ends in dots. Say less, let it take two lines, or set it smaller: nothing ends in "…".',t.slice(0,24),pe);
 var cl=parseInt(s.webkitLineClamp||s.lineClamp||'0');if(cl>0&&pe.scrollHeight>pe.clientHeight+2)add('dots','"'+t.slice(0,24)+'" is cut short after '+cl+' lines. Say less, or give it room.',t.slice(0,24),pe);
 // one word alone on the last line of a heading or a short block
 var lines={};rs.forEach(function(r){lines[Math.round(r.top)]=1});var nl=Object.keys(lines).length;
 if(nl>=2&&nl<=4&&(parseFloat(s.fontSize)>=18||(parseInt(s.fontWeight)||400)>=600&&parseFloat(s.fontSize)>=15)&&/\s/.test(t)&&!pe.closest('input,.ui-chip,.ui-tab')){var words=t.split(' ');var lw=words[words.length-1];if(lw.length>=2){var g=document.createRange();var tn=null;for(var k=pe.childNodes.length-1;k>=0;k--)if(pe.childNodes[k].nodeType===3&&pe.childNodes[k].nodeValue.trim()){tn=pe.childNodes[k];break}if(tn){var v=tn.nodeValue,end=v.replace(/\s+$/,'').length,st=v.lastIndexOf(' ',end-1)+1;if(st>0){g.setStart(tn,st);g.setEnd(tn,end);var wr=g.getBoundingClientRect();var g2=document.createRange();var ps=v.lastIndexOf(' ',st-2)+1;g2.setStart(tn,Math.max(0,ps));g2.setEnd(tn,Math.max(0,st-1));var pr=g2.getBoundingClientRect();if(pr.width>0&&Math.abs(wr.top-pr.top)>2&&wr.width<(first.width||1)*0.5)add('lone_word','"'+lw+'" sits alone on the last line of "'+t.slice(0,24)+'". Balance the lines (text-wrap: balance for a heading, pretty for a paragraph) or reword.',t.slice(0,24),pe)}}}}
});
})();

// LAW 4. Alignment. Things side by side in a row share a centre line, a top, a bottom or a baseline; a column of things
// shares a left edge (things a few points off are a slip, not a choice).
(function(){
[].forEach.call(LAY.querySelectorAll('*'),function(pa){if(inArt(pa)||!shown(pa))return;var s=cs(pa);if(!/flex/.test(s.display)||/column/.test(s.flexDirection)||s.flexWrap==='wrap')return;var kids=[].filter.call(pa.children,function(c){var cs2=cs(c);return shown(c)&&cs2.position!=='absolute'&&cs2.position!=='fixed'&&c.offsetWidth>2&&c.offsetHeight>2});if(kids.length<2)return;
 var R=kids.map(function(k){return k.getBoundingClientRect()});if(!R.every(onScreen))return;
 for(var i=1;i<R.length;i++){var a=R[i-1],b=R[i];if(b.left<a.right-1)return}
 function base(k){var bt=null;textRects(k,function(t,pe,rs){bt=rs[0].bottom;return false});return bt}
 for(var i=1;i<R.length;i++){if(kids[i-1].matches('input,textarea,select')||kids[i].matches('input,textarea,select'))continue;var a=R[i-1],b=R[i];var dc=Math.abs((a.top+a.bottom)/2-(b.top+b.bottom)/2),dt=Math.abs(a.top-b.top),db=Math.abs(a.bottom-b.bottom);var ba=base(kids[i-1]),bb=base(kids[i]);var dbl=ba!=null&&bb!=null?Math.abs(ba-bb):99;
  if(dc>2.5&&dt>2.5&&db>2.5&&dbl>2.5&&Math.min(a.height,b.height)<120)add('align_row','"'+name(kids[i-1])+'" and "'+name(kids[i])+'" sit side by side but share no line (centres '+Math.round(dc)+' points apart). Line them up on their centres (align-items: center) or their text baselines.',name(kids[i]),kids[i])}
});
})();

// LAW 5. Tap targets. Every control gives a finger 44 points (Apple's minimum hit target): either it is 44 points in both
// directions, or nothing else you can tap is within 44 points of its centre. Nothing you tap is smaller than 24 points.
(function(){
var ts=[].filter.call(LAY.querySelectorAll('button,a[href],input:not([type=hidden]),select,[role=button],[role=tab],[role=switch],[role=checkbox],.ui-chip'),function(e){if(inArt(e)||!shown(e))return false;if(e.parentElement&&e.parentElement.closest('button,a[href],[role=button]'))return false;var r=e.getBoundingClientRect();return r.width>1&&r.height>1&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W&&!e.disabled});
var R=ts.map(function(e){return e.getBoundingClientRect()});
ts.forEach(function(e,i){var r=R[i];if(e.matches('input[type=range]'))return;var cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;
 if(Math.min(r.width,r.height)<24&&!e.matches('input[type=checkbox],input[type=radio]'))add('tap_small','"'+name(e)+'" is '+Math.round(r.width)+' by '+Math.round(r.height)+' points: too small to tap. Make every control at least 44 points, or 24 points with room around it.',name(e),e);
 if(r.width>=44&&r.height>=44)return;
 for(var j=0;j<ts.length;j++){if(j===i)continue;var q=R[j];if(ts[j].contains(e)||e.contains(ts[j]))continue;if(barOf(e)!==barOf(ts[j])||scOf(e)!==scOf(ts[j]))continue;var nx=Math.max(q.left,Math.min(cx,q.right)),ny=Math.max(q.top,Math.min(cy,q.bottom));if(Math.abs(nx-cx)<22&&Math.abs(ny-cy)<22&&!(q.left<cx&&cx<q.right&&q.top<cy&&cy<q.bottom)){add('tap_crowded','"'+name(e)+'" is small and "'+name(ts[j])+'" is too close to it: a finger can hit the wrong one. Give each control 44 points, or space them so each centre has 44 points free around it.',name(e),e);break}}
});
})();

// LAW 6. Contrast. Words read clearly against what is behind them: 4.5 to 1 for ordinary words, 3 to 1 for large ones
// (24 points, or 18.7 points bold), Apple's and the web's rule. Words over a picture or a gradient are left to the eye.
(function(){
function lum(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b)}
// a fill drawn behind the words by a ::before or ::after counts as their background (the week rings' chosen day, 21 Dec)
function pfill(b,r){for(var q=0;q<2;q++){var ps=getComputedStyle(b,q?'::after':'::before');if(!ps||ps.content==='none'||ps.content==='normal'||ps.display==='none')continue;var pc=rgba(ps.backgroundColor);if(!pc||pc.a<0.5)continue;if(parseFloat(ps.width)>=r.width*0.8&&parseFloat(ps.height)>=r.height*0.8)return pc}return null}
function onto(t,u){return{r:t.r*t.a+u.r*(1-t.a),g:t.g*t.a+u.g*(1-t.a),b:t.b*t.a+u.b*(1-t.a),a:1}}
textRects(LAY,function(t,pe,rs){if(!/[\p{L}\p{N}]/u.test(t))return;if(pe.closest('[disabled],[aria-disabled=true]'))return;var r=rs[0];if(r.bottom<0||r.top>H)return;
 var o=1;for(var a=pe;a&&a.nodeType===1;a=a.parentElement)o*=parseFloat(cs(a).opacity);if(o<0.1)return;
 var lay=[],pic=false;for(var b=pe;b&&b.nodeType===1;b=b.parentElement){var s2=cs(b);if(s2.backgroundImage&&s2.backgroundImage!=='none'){pic=true;break}var pf=pfill(b,r);if(pf){lay.push(pf);if(pf.a>=0.95)break}var c=rgba(s2.backgroundColor);if(c&&c.a>0){lay.push(c);if(c.a>=0.95)break}}if(pic)return;
 // something drawn behind the words (not their own box) is a picture
 var x=(Math.max(r.left,0)+Math.min(r.right,W))/2,y=(Math.max(r.top,0)+Math.min(r.bottom,H))/2;if(x>=0&&x<W&&y>=0&&y<H){var pst=document.createElement('style');pst.textContent='svg,svg *,img,canvas,video{pointer-events:auto!important}';document.head.appendChild(pst);try{var under=document.elementsFromPoint(x,y);if(under.some(function(u){var g=u.closest('svg')||(/^(IMG|CANVAS|VIDEO)$/i.test(u.tagName)?u:null);if(!g||u.contains(pe)||pe.contains(u))return false;var gr=g.getBoundingClientRect();return gr.width>=64&&gr.height>=64}))return}finally{pst.remove()}}
 var bg={r:255,g:255,b:255,a:1};for(var i=lay.length-1;i>=0;i--)bg=onto(lay[i],bg);var fc=rgba(cs(pe).color);if(!fc)return;fc.a*=o;var fg=onto(fc,bg);var L1=lum(fg),L2=lum(bg),ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
 var fs=parseFloat(cs(pe).fontSize),wt=parseInt(cs(pe).fontWeight)||400,big=fs>=24||(fs>=18.66&&wt>=700);var need=big?3:4.5;
 if(ratio<need-0.05)add('contrast','"'+t.slice(0,24)+'" reads at '+ratio.toFixed(1)+' to 1 against what is behind it; it needs '+need+' to 1. Use the ink colour, or a darker shade of the colour.',t.slice(0,24),pe)});
})();

// LAW 7. Drawn phones are a real iPhone's shape (an iPhone 16 Pro's body, 71.5 by 149.6 mm), within 3.5 per cent.
(function(){[].forEach.call(LAY.querySelectorAll('[data-phone]'),function(e){if(!shown(e))return;var w=e.offsetWidth,h=e.offsetHeight;if(w<10||h<10)return;var ar=w/h,want=71.5/149.6;if(Math.abs(ar/want-1)>0.035)add('phone_shape','A drawn phone is '+w+' by '+h+' ('+(h/w).toFixed(2)+' times as tall as wide); an iPhone is '+(1/want).toFixed(2)+'. Size it by its width with aspect-ratio and cut it off rather than stretch it.',name(e),e)})})();

// LAW 8. A control in a corner sits as far from the top as from the side (within 4 points), as Apple lays out its own
// corner buttons.
(function(){var cand=[].slice.call(LAY.querySelectorAll('button,a[href],[role=button]')).concat([].filter.call(document.querySelectorAll('button,a[href],[role=button]'),function(e){return !LAY.contains(e)&&fixedish(e)}));cand.forEach(function(e){if(inArt(e)||!shown(e))return;if(!barOf(e))return;var r=e.getBoundingClientRect();if(r.width>80||r.height>80||r.width<20)return;var top=r.top,side=Math.min(r.left,W-r.right);var sb=0;try{sb=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0}catch(x){}if(top-sb<0||top>40||side>40)return;var anc=e.parentElement;while(anc&&anc!==document.body&&cs(anc).position!=='fixed')anc=anc.parentElement;if(Math.abs((top-sb)-side)>4&&Math.abs(top-side)>4)add('corner','"'+name(e)+'" sits '+Math.round(top)+' points from the top but '+Math.round(side)+' from the side. Put a corner control the same distance from both edges.',name(e),e)})})();

// LAW 9. Spacing is even. Three or more like things in a row or a stack are spaced alike (within 2 points): one gap
// bigger or smaller than the rest is a slip.
(function(){[].forEach.call(LAY.querySelectorAll('*'),function(pa){if(inArt(pa)||!shown(pa))return;var s=cs(pa);if(!/flex|grid|block/.test(s.display))return;var kids=[].filter.call(pa.children,function(c){var s2=cs(c);return shown(c)&&s2.position!=='absolute'&&s2.position!=='fixed'&&c.offsetWidth>0&&c.offsetHeight>0&&(c.offsetWidth>4||c.offsetHeight>4)});
 var runs=[],cur=[];kids.forEach(function(k){var key=k.tagName+'.'+String(k.className).split(' ')[0];if(cur.length&&cur[0].key!==key){runs.push(cur);cur=[]}cur.push({k:k,key:key})});if(cur.length)runs.push(cur);
 runs.forEach(function(run){if(run.length<3)return;var R=run.map(function(x){return x.k.getBoundingClientRect()});if(!R.every(onScreen))return;var row=Math.abs(R[0].top-R[1].top)<3,gaps=[];for(var i=1;i<R.length;i++){if(row&&Math.abs(R[i].top-R[0].top)>3)return;if(!row&&R[i].top<R[i-1].bottom-1)return;gaps.push(row?R[i].left-R[i-1].right:R[i].top-R[i-1].bottom)}
  var mx=Math.max.apply(null,gaps),mn=Math.min.apply(null,gaps);var ws=R.map(function(r){return row?r.width:r.height});var wdiff=Math.max.apply(null,ws)-Math.min.apply(null,ws);var pr=pa.getBoundingClientRect(),used=R[R.length-1].right-R[0].left,inner=pr.width-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);if(row&&wdiff>2&&!(pa.scrollWidth>pa.clientWidth+2)&&used>=inner*0.9&&run.length===kids.length&&run.every(function(x){return x.k.textContent.trim()||x.k.querySelector('svg,img')})&&run.every(function(x){return tap(x.k)||x.k.querySelector('button,a[href],[role=tab],[role=button]')})&&(function(){function sig(k){return k.tagName+'.'+[].filter.call(k.classList,function(c){return !/^(on|active|is-|sel|cur|now|chosen|picked)/.test(c)}).sort().join('.')}if(pa.matches('[role=tablist],.ui-tabbar,.ui-seg,nav'))return true;if(!/grid/.test(s.display)&&!run.every(function(x){return parseFloat(cs(x.k).flexGrow)>0}))return false;var s0=sig(run[0].k);return run.every(function(x){return sig(x.k)===s0})})())add('uneven_slots','Things that share the width of "'+name(pa)+'" have slots of different widths ('+ws.map(function(w){return Math.round(w)}).join(', ')+' points), so they sit further apart in one place than another. Give every one the same width (flex: 1 each); a raised one keeps the same slot.',name(run[0].k),run[0].k);
  if(mx-mn>2.5&&mx-mn<60&&mn>-1)add('uneven_gap','The gaps between "'+name(run[0].k)+'" and the things like it are not equal ('+gaps.map(function(g){return Math.round(g)}).join(', ')+' points). Space like things alike, on one step of the spacing scale.',name(run[0].k),run[0].k)})})})();

// LAW 10. A control's label stays on one line (a button, a chip or a tab whose words break onto two lines is too narrow).
(function(){[].forEach.call(LAY.querySelectorAll('button,.ui-chip,.ui-tab,[role=button],[role=tab]'),function(e){if(inArt(e)||!shown(e)||getComputedStyle(e).display==='inline')return;var b=e.getBoundingClientRect();if(b.height>64||b.width>=W*0.6||!onScreen(b))return;var lines={};var tw=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),n;while((n=tw.nextNode())){if(!n.nodeValue.trim())continue;var g=document.createRange();g.selectNodeContents(n);[].forEach.call(g.getClientRects(),function(r){if(r.width>1)lines[Math.round(r.top/3)]=1})}if(Object.keys(lines).length>=2&&e.textContent.trim().split(/\s+/).length>=2&&!e.querySelector('small,span+span,b+span,span+b,span+small,div'))add('label_wrap','The words on "'+name(e)+'" break onto two lines. Give the control room for its label on one line, or say it in fewer words.',name(e),e)})})();

// LAW 11. Words are big enough to read: 10 points at least (Apple's smallest, its tab bar labels; its smallest text style is 11).
(function(){textRects(LAY,function(t,pe,rs){if(!/[\p{L}\p{N}]/u.test(t))return;var fs=parseFloat(cs(pe).fontSize);var sc=1;try{var m=new DOMMatrix(cs(pe).transform);sc=Math.abs(m.a)||1}catch(x){}if(rs[0].height/(fs*1.15)<0.6)fs=fs*0.6; /* shrunk text shows as a short box for its font size; a tall line height is not shrinking (21 Dec) */if(fs<9.5)add('small_words','"'+t.slice(0,24)+'" is set at '+fs.toFixed(0)+' points; nothing reads below 10 (Apple\'s tab bar labels, its smallest). Make it bigger or leave it out.',t.slice(0,24),pe)})})();

// LAW 12. Shadows are neutral. A shadow is a soft dark, never a glow in a colour.
(function(){[].forEach.call(LAY.querySelectorAll('*'),function(e){if(inArt(e)||!shown(e)||e.closest('[data-glow]'))return;var s=cs(e);[s.boxShadow,s.textShadow].forEach(function(sh){if(!sh||sh==='none')return;var parts=sh.split(/,(?![^(]*\))/);parts.forEach(function(p){if(/inset/.test(p))return;var m=p.match(/(?:rgba?|color|oklab|oklch)\([^()]*\)|#[0-9a-f]{3,8}/i);if(!m)return;var c=rgba(m[0]);if(!c||c.a<0.12)return;var nums=(p.replace(m[0],'').match(/-?[\d.]+px/g)||[]).map(parseFloat);var blur=nums[2]||0;var sat=Math.max(c.r,c.g,c.b)-Math.min(c.r,c.g,c.b);if(blur>=6&&sat>60)add('glow','"'+name(e)+'" has a coloured glow. Shadows are neutral (a soft dark under the thing), never a colour.',name(e),e)})})})})();

// LAW 13. A shadow fades out on its own: it is never cut off flat by the box around it.
(function(){[].forEach.call(LAY.querySelectorAll('*'),function(e){if(inArt(e)||!shown(e))return;var s=cs(e);if(!s.boxShadow||s.boxShadow==='none')return;var r=e.getBoundingClientRect();if(r.width<20||r.height<12||!onScreen(r))return;var reach=0,dy=0;s.boxShadow.split(/,(?![^(]*\))/).forEach(function(p){if(/inset/.test(p))return;var m=p.match(/(?:rgba?|color|oklab|oklch)\([^()]*\)|#[0-9a-f]{3,8}/i);var c=m?rgba(m[0]):null;if(!c||c.a<0.08)return;var n=(p.replace(m?m[0]:'','').match(/-?[\d.]+px/g)||[]).map(parseFloat);var k=(n[2]||0)*0.6+(n[3]||0);if(k>reach){reach=k;dy=n[1]||0}});if(reach<4)return;
 for(var a=e.parentElement;a&&a!==document.body;a=a.parentElement){var as=cs(a);if(as.overflowX==='visible'&&as.overflowY==='visible')continue;var b=a.getBoundingClientRect();if(b.width>=W-2&&b.height>=H*0.5)break;var room=Math.min(r.left-b.left+reach,b.right-r.right+reach,b.bottom-r.bottom-dy+reach);var sides=[];if(b.bottom-r.bottom<reach*0.6+dy-1&&as.overflowY!=='visible'&&!(a.scrollHeight-a.clientHeight-a.scrollTop>1))sides.push('bottom');if(r.left-b.left<reach*0.6-1&&as.overflowX!=='visible'&&r.left>b.left-0.5&&r.left>0.5)sides.push('left');if(b.right-r.right<reach*0.6-1&&as.overflowX!=='visible'&&r.right<b.right+0.5&&r.right<W-0.5)sides.push('right');if(sides.length)add('cut_shadow','The shadow of "'+name(e)+'" is cut off flat at its '+sides[0]+' by the box around it. Give that box room as deep as the shadow.',name(e),e);break}})})();

// LAW 14. An icon on its own in a round or filled button sits on the button's centre (within 1.5 points).
(function(){[].forEach.call(LAY.querySelectorAll('button,a[href],[role=button]'),function(e){if(inArt(e)||!shown(e))return;if(e.textContent.trim())return;var svgs=[].filter.call(e.querySelectorAll('svg,img'),function(x){return !x.parentElement.closest('svg')&&shown(x)});if(svgs.length!==1)return;var b=e.getBoundingClientRect();if(b.width>72||b.height>72||b.width<16||!boxy(e)||!onScreen(b))return;var i=svgs[0].getBoundingClientRect();var dx=(i.left+i.right)/2-(b.left+b.right)/2,dy=(i.top+i.bottom)/2-(b.top+b.bottom)/2;if(Math.abs(dx)>1.5||Math.abs(dy)>1.5)add('icon_centre','The icon in "'+name(e)+'" sits '+Math.round(Math.max(Math.abs(dx),Math.abs(dy)))+' points off the centre of its button. Centre it (display: grid; place-items: center).',name(e),e)})})();

return out}
`;

// The sameness laws (21 December 2026, Next round item 41, from Duolingo's 4 February 2026 refresh of its core tabs: one
// title position, few text styles, even spacing). They hold across an app's tabs, so they are measured one tab at a time
// (sameMeasure, at rest, scrolled to the top) and judged on the set (sameJudge):
//  LAW 15. Every tab's title sits at the same left edge (within 1 point), the same height from the top (within 2) and the
//          same size; a header button beside the title is centred on the title's line or on its block (title plus the
//          line under it, within 6 points).
//  LAW 16. One app uses at most STYLES text styles (a size and weight pair), counted over all its tabs. The calorie app
//          has 14; an app that had more on 22 December may not gain any (tests/styles-base.json).
export const SAME_JS = String.raw`function sameMeasure(){
var W=innerWidth,H=innerHeight;function cs(e){return getComputedStyle(e)}
var LAY=(function(){var sh=document.querySelectorAll('.k-sheet-wrap:not(.is-out)>.k-sheet');if(sh.length)return sh[sh.length-1];var m=document.elementFromPoint(W/2,H/2);return (m&&m.closest&&m.closest('.ui-screen,[role=dialog]'))||document.body})();
function shown(e){for(var a=e;a&&a.nodeType===1;a=a.parentElement){var s=cs(a);if(s.display==='none'||s.visibility==='hidden'||parseFloat(s.opacity)<0.05||a.getAttribute('aria-hidden')==='true')return false}var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W}
function art(e){return !!(e.closest&&e.closest('svg,canvas,[data-art],.ui-toast,.ui-tabbar,.ui-sheet:not(.is-open)'))}
var title=null;[].forEach.call(LAY.querySelectorAll('h1,h2,.ui-largetitle,.ui-title'),function(e){if(art(e)||!shown(e))return;var t=e.textContent.replace(/\s+/g,' ').trim();if(!t)return;var r=e.getBoundingClientRect();if(r.top>200)return;var fs=parseFloat(cs(e).fontSize);if(fs<22)return;if(!title||fs>title.fs+0.5||(Math.abs(fs-title.fs)<=0.5&&r.top<title.t)){var rg=document.createRange();rg.selectNodeContents(e);var rr=rg.getClientRects()[0]||r;title={l:Math.round(rr.left*2)/2,t:Math.round(rr.top*2)/2,b:Math.round(rr.bottom*2)/2,fs:fs,el:e,text:t.slice(0,24)}}});
// the block: the title with the line above or under it (its parent, while that holds only words)
var btns=[];if(title){var blockT=title.t,blockB=title.b;var pa=title.el.parentElement;if(pa&&pa!==LAY&&!pa.querySelector('button,a[href],[role=button]')){var pr=pa.getBoundingClientRect();if(pr.height<90){blockT=pr.top;blockB=pr.bottom}}
 [].forEach.call(LAY.querySelectorAll('button,[role=button],a[href]'),function(e){if(art(e)||!shown(e)||e.closest('.ui-tabbar,.ui-chips,.ui-seg,[data-bleed]'))return;var r=e.getBoundingClientRect();if(r.left<W*0.55||r.top>title.b-4||r.bottom<title.t+4||r.height>70||r.width>120)return;var c=(r.top+r.bottom)/2;var onLine=Math.abs(c-(title.t+title.b)/2)<=6,onBlock=Math.abs(c-(blockT+blockB)/2)<=6;btns.push({name:(e.getAttribute('aria-label')||e.textContent||e.id||'button').replace(/\s+/g,' ').trim().slice(0,20),ok:onLine||onBlock,off:Math.round(Math.min(Math.abs(c-(title.t+title.b)/2),Math.abs(c-(blockT+blockB)/2)))})})}
var styles={};var tw=document.createTreeWalker(LAY,NodeFilter.SHOW_TEXT),n;while((n=tw.nextNode())){var t=n.nodeValue.replace(/\s+/g,' ').trim();if(!t||!/[\p{L}\p{N}]/u.test(t))continue;var pe=n.parentElement;if(!pe||art(pe)||pe.closest('script,style,textarea,select,option')||!shown(pe))continue;var s=cs(pe);var k=Math.round(parseFloat(s.fontSize))+'/'+(parseInt(s.fontWeight)>=600?'bold':'regular');styles[k]=(styles[k]||0)+1}
return {title:title?{l:title.l,t:title.t,fs:title.fs,text:title.text}:null,btns:btns,styles:styles}}
function sameJudge(tabs,STYLES){var out=[],ts=tabs.filter(function(x){return x.m&&x.m.title});
if(ts.length>1){var a=ts[0].m.title;ts.slice(1).forEach(function(x){var b=x.m.title;if(Math.abs(b.l-a.l)>1)out.push({law:'title_left',at:x.tab,say:'The title "'+b.text+'" starts '+Math.abs(b.l-a.l).toFixed(1)+' points from where "'+a.text+'" starts on the first tab.'});if(Math.abs(b.t-a.t)>2)out.push({law:'title_top',at:x.tab,say:'The title "'+b.text+'" sits '+Math.abs(b.t-a.t).toFixed(1)+' points higher or lower than "'+a.text+'" on the first tab.'});if(Math.abs(b.fs-a.fs)>0.5)out.push({law:'title_size',at:x.tab,say:'The title "'+b.text+'" is '+b.fs+' points against '+a.fs+' on the first tab.'})})}
tabs.forEach(function(x){(x.m&&x.m.btns||[]).forEach(function(b){if(!b.ok)out.push({law:'title_button',at:x.tab+' '+b.name,say:'The header button "'+b.name+'" is '+b.off+' points off the title\'s line.'})})});
var all={};tabs.forEach(function(x){if(x.m)Object.keys(x.m.styles).forEach(function(k){all[k]=(all[k]||0)+x.m.styles[k]})});var n=Object.keys(all).length;
if(n>STYLES)out.push({law:'text_styles',at:String(n),say:'The app uses '+n+' text styles (size and weight) across its tabs; at most '+STYLES+'.'});
return {faults:out,styles:n,list:all}}
`;
