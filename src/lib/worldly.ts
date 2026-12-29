// What an app Claude wrote cannot be counted on to know (29 December 2026): that half of Europe types a price as 12,50, and that a phone is left
// with an app open into the next day. Our own pages do both themselves (UI.num and UI.onDay in kit/v1/kit.js); this goes into every
// live page that does not: one of ours from before that day, on somebody's phone, too.
// 1. A comma typed in a number box becomes a point there and then, in plain sight, before the app reads it: parseFloat('12,50') is 12, and
//    a page that takes commas out makes it 1250. An iPhone's number pad has that one key only where a comma is the point. Three figures after it, 1,250, and it was a thousand: the mark goes, and 1250 stands there.
// 2. Come back to on another day, after a minute or more out of sight, it asks our page to open it again (AppFrame.tsx, 'newday'): "today" was worked
//    out yesterday. Never with something half typed, a sheet open, something playing, anything on it still counting, a drawing
//    or a page of writing begun, or a button that says Resume or Finish: it looks again in a minute.
//    (It first gives the page 0.7 seconds to draw itself again: many do as they are come back to.)
const COMMA = `addEventListener('input',function(e){var b=e.target;if(!b||b.tagName!=='INPUT')return;if(b._comma&&e.data!==','){if(b.value.indexOf('.')<0)b._comma=false;else if(/^[1-9]\\d{0,2}\\.\\d{3}$/.test(b.value)){b._comma=false;b.value=b.value.replace('.','')}return}if(e.data!==','||b.type==='number'||!/^(decimal|numeric)$/.test(b.inputMode||''))return;var at=b.selectionStart,v=b.value;if(at<1||v.charAt(at-1)!==','||/[.,]/.test(v.slice(0,at-1)+v.slice(at)))return;b.value=v.slice(0,at-1)+'.'+v.slice(at);b._comma=true;try{b.setSelectionRange(at,at)}catch(x){}},true);
`;
const DAY = `function day(){var d=new Date();return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}
var born=day(),gone=0,t=0,made=false;
addEventListener('input',function(e){if(e.target&&e.target.isContentEditable)made=true},true);addEventListener('pointerdown',function(e){if(e.target&&e.target.tagName==='CANVAS')made=true},true);
function busy(){if(made)return true;var i,l=D.querySelectorAll('button,[role=button]');for(i=0;i<l.length;i++)if(!l[i].disabled&&l[i].getClientRects().length&&/^(resume|pause|stop|finish|end|keep going)\\b/i.test((l[i].getAttribute('aria-label')||l[i].textContent||'').trim()))return true;l=D.querySelectorAll('input,textarea,select');for(i=0;i<l.length;i++){var b=l[i];if(!b.getClientRects().length)continue;if(b===D.activeElement||(b.tagName!=='SELECT'&&!/^(checkbox|radio|range|button|submit)$/.test(b.type)&&b.value!==b.defaultValue&&b.value))return true}
l=D.querySelectorAll('.ui-sheet.is-open,dialog[open],[role=dialog]');for(i=0;i<l.length;i++)if(l[i].getClientRects().length&&getComputedStyle(l[i]).visibility!=='hidden')return true;
l=D.querySelectorAll('audio,video');for(i=0;i<l.length;i++)if(!l[i].paused)return true;return false}
function look(){clearTimeout(t);if(D.hidden||day()===born)return;if(busy()){t=setTimeout(look,60000);return}t=setTimeout(function(){var was=D.body.innerText;t=setTimeout(function(){if(!D.hidden&&!busy()&&D.body.innerText===was)P.postMessage({__host:1,op:'newday'},'*');t=setTimeout(look,60000)},1300)},700)}
D.addEventListener('visibilitychange',function(){if(D.hidden){gone=Date.now();clearTimeout(t)}else if(Date.now()-gone>=60000)look()});
`;
export const worldly = (html: string): string => `<script>(function(){var D=document,P=parent;
${html.includes('UI.num(') ? '' : COMMA}${html.includes('UI.onDay(') ? '' : DAY}})();<\/script>`;
