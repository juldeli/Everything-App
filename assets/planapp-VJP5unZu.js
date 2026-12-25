import{In as e,Tn as t,Yn as n,li as r}from"./index-C2hNtyY3.js";var i=(e,t)=>Object.prototype.hasOwnProperty.call(e,t),a=e=>!!e&&typeof e==`object`&&!Array.isArray(e),o=/^[a-zA-Z][a-zA-Z0-9_]{0,23}$/,s=1e7,c=[`day`,`week`,`month`,`year`],l={count:[[`of`],[`over`,`only`,`mine`]],sum:[[`of`,`field`],[`times`,`start`,`over`,`only`,`mine`]],average:[[`of`,`field`],[`over`,`only`,`mine`]],highest:[[`of`,`field`],[`over`,`only`,`mine`]],lowest:[[`of`,`field`],[`over`,`only`,`mine`]],best:[[`of`,`field`],[`over`,`only`,`mine`]],last:[[`of`],[`field`,`over`,`only`,`mine`]],first:[[`of`],[`field`,`over`,`only`,`mine`]],next:[[`of`],[`field`,`only`,`mine`]],change:[[`of`,`field`],[`over`,`only`,`mine`]],different:[[`of`,`field`],[`over`,`only`,`mine`]],percent:[[`of`,`field`,`by`],[`over`,`only`,`mine`]],ratio:[[`of`,`field`,`by`],[`over`,`only`,`mine`]],balance:[[`of`,`field`,`less`,`lessfield`],[`start`,`over`,`mine`]],left:[[`of`,`goal`],[`field`,`over`,`only`,`mine`]],above:[[`of`,`goal`],[`field`,`over`,`only`,`mine`]],share:[[`of`,`goal`],[`field`,`over`,`only`,`mine`]],pace:[[`of`,`field`,`goal`,`by`],[`a`,`only`,`mine`]],days:[[`of`,`over`],[`only`,`mine`]],streak:[[`of`],[`field`,`least`,`most`,`only`,`mine`]],longest:[[`of`],[`field`,`least`,`most`,`only`,`mine`]],time:[[`of`],[`over`,`only`,`mine`]],averagetime:[[`of`],[`over`,`only`,`mine`]],timeshare:[[`of`,`goal`],[`over`,`only`,`mine`]],lasttime:[[`of`],[`only`,`mine`]],running:[[`of`],[]],since:[[`of`],[`only`,`mine`]],until:[[],[`of`,`date`,`only`,`mine`]],usualclock:[[`of`,`field`],[`over`,`only`,`mine`]]},u={between:[2,2],plus:[2,8],minus:[2,2],times:[2,3],per:[2,2],percent:[2,2],weekday:[1,1],total:[2,2],left:[3,3],share:[3,3]},d={if:`if`,ifs:`if`,when:`if`,unless:`if`,else:`if`,elseif:`if`,then:`if`,switch:`if`,case:`if`,where:`if`,test:`if`,condition:`if`,rule:`if`,rules:`if`,trigger:`if`,do:`if`,repeat:`repeat`,loop:`repeat`,for:`repeat`,foreach:`repeat`,forEach:`repeat`,each:`repeat`,every:`repeat`,while:`repeat`,map:`repeat`,interval:`repeat`,set:`write`,write:`write`,update:`write`,save:`write`,delete:`write`,remove:`write`,clear:`write`,replace:`write`,move:`write`,change:`write`,gather:`write`,run:`run`,script:`run`,code:`run`,js:`run`,eval:`run`,exec:`run`,call:`run`,function:`run`,fn:`run`,formula:`run`,expr:`run`,html:`run`,css:`run`,style:`run`,url:`run`,href:`run`,src:`run`,onclick:`run`,onload:`run`,steps:`run`,prompt:`run`,from:`feed`,input:`feed`,result:`feed`,using:`feed`,pipe:`feed`},f={if:`says "if this, do that"`,repeat:`repeats something`,write:`changes what they have saved`,run:`is an instruction, and a description holds only settings`,feed:`feeds one calculation into another`};Object.keys(f);var p=/<\/?(?:script|iframe|object|embed|link|style|img|svg|form|base|meta)\b|\b(?:java|vb)script\s*:|=>|\bfunction\s*\w*\s*\(|\b(?:eval|import|require|fetch|setTimeout|setInterval)\s*\(|\$\{|\{\{/i,m=class extends Error{};function h(e){let t=[],n=[],r=(e,n,r=``)=>{let i=`${n} ${f[e]||e}${r?`: `+r:``}`.slice(0,220);!t.some(e=>e.say===i)&&t.length<40&&t.push({shape:f[e]?e:`limits`,say:i})},h=e=>{n.length<40&&n.push(e.slice(0,200))},g=e=>{throw new m(e)},_=a(e)?e:{},v=e=>{let t=``;try{t=typeof e==`string`?e:JSON.stringify(e)||``}catch{t=``}return`"`+t.slice(0,50)+`"`},y=(e,t,n)=>{for(let a of Object.keys(e))n.includes(a)||(i(d,a)?r(d[a],`${t}, "${a.slice(0,20)}",`):h(`${t} has no setting called "${a.slice(0,24)}"`))},b=e=>Array.isArray(e)?e:e==null?[]:[e],x=a(_.set)?_.set:{},S=a(_.keep)?_.keep:{},C=a(_.lists)?_.lists:{},w=a(_.nums)?_.nums:{},T=e=>typeof e==`string`&&o.test(e),E=(e,t)=>T(e)?e:(typeof e==`string`&&e.trim()?r(`run`,t,v(e)):g(t+` names nothing`),g(t+` is not a name`)),D=(e,t)=>typeof e!=`number`||!isFinite(e)?g(t+` is not a number`):(Math.abs(e)>s&&(r(`is over the most a number may be`,t,String(e)),g(t)),e),O=e=>e<0?`(${e})`:String(e),k=e=>`'`+String(e).replace(/[\u0000-\u001f\ue000]/g,` `).slice(0,60).replace(/[\\']/g,e=>`\\`+e)+`'`,ee=(e,t)=>{let n=(typeof e==`string`?e:typeof e==`number`?String(e):``).replace(/\ue000/g,``);return p.test(n)&&r(`run`,t,v(n)),n},A=(e,t)=>{if(e!=null)return ee(e,t).replace(/[{}]/g,``)},j=(e,t)=>{if(e==null)return;if(Array.isArray(e)){let n=e.slice(0,5).map(e=>j(e,t)).filter(Boolean);return n.length?n.join(``):void 0}let n=ee(e,t),i=n.replace(/\{([^{}]*)\}/g,(e,n)=>{let[i,...a]=n.split(`|`),o=i.trim();return(!/^[a-zA-Z][a-zA-Z0-9_]{0,23}(?:\.[a-zA-Z][a-zA-Z0-9_]{0,23})?$/.test(o)||a.length>1||/['"(){}\[\]?]/.test(a[0]||``))&&r(`run`,t,v(e)),``});return/[{}]/.test(i)?(h(`${t}: a brace is not closed in ${v(n)}`),i=``,n.replace(/\{[^{}]*$|[{}]/g,``)):n},M={},N=/^(?:([^:|=]{1,48}):\s*)?(text|note|picks|pick|num|money|mins|rate|yes|at|date|time|of|many|lines|photo|start|stop|between|plus|minus|times|percent|per|weekday|total|left|share)(\?)?(?=\s|$)([\s\S]*)$/,P=e=>{let t=N.exec(String(e).trim());return t?{label:t[1],k:t[2],opt:t[3]||``,rest:t[4]||``}:null};for(let e of Object.keys(S)){M[e]={};let t=a(S[e])&&a(S[e].has)?S[e].has:{};for(let n of Object.keys(t)){let r=P(t[n]);r&&(M[e][n]={k:r.k,opt:!!r.opt,to:r.k===`of`||r.k===`many`?(/^\s*([A-Za-z_]\w*)/.exec(r.rest)||[])[1]:``})}}let te=e=>!!e&&i(u,e.k),ne=e=>{let t=a(C[e])?C[e]:{},n=b(t.cols).flatMap(e=>typeof e==`string`?e.split(/[\s,|]+/):[]).filter(Boolean);return n.length?n:[`name`]},F=(e,t,n)=>{let r=E(e,t);return i(S,r)||n&&i(C,r)?r:g(`${t}: nothing is kept under "${r}"`)},re=(e,t)=>i(S,e)?i(M[e]||{},t)?M[e][t]:null:i(C,e)&&(t===`group`||t===`star`||ne(e).includes(t))?{k:`any`}:null,I=(e,t,n,a=!0)=>{let o=typeof e==`string`?e.split(`.`):[];if(typeof e!=`string`||o.length>2||!o.every(T))return E(e,n),g(n);let s=t,c=null;for(let t of o)c&&(c.k===`of`&&c.to||g(`${n}: "${e}" asks a part of something that has none`),s=c.to),c=re(s,t),c||(i(w,t)&&r(`feed`,n,v(e)),g(`${n}: a ${s} has no "${t}"`));return a&&te(c)&&(r(`feed`,n,v(e)+` is worked out already`),g(n)),e},L=(e,t)=>Object.keys(M[e]||{}).find(n=>t.includes(M[e][n].k)),R=e=>{let t=a(S[e])&&S[e].day;return T(t)&&i(M[e]||{},t)?t:L(e,[`start`])||L(e,[`at`])||Object.keys(M[e]||{}).find(t=>M[e][t].k===`date`&&!M[e][t].opt)||L(e,[`date`])},z=(e,t)=>M[e]&&M[e][t]?M[e][t].k:``,B=(e,t)=>{let n=L(e,[`start`]),r=L(e,[`stop`]);return n&&r||g(`${t}: ${e} has no start and stop`),[n,r]},V=(e,t,n)=>{if(t===!0)return e;if(t===!1)return`not ${e}`;if(typeof t==`number`)return`${e} = ${O(D(t,n))}`;if(typeof t==`string`)return ee(t,n),/^\s*=/.test(t)&&r(`run`,n,v(t)),`${e} = ${k(t)}`;if(Array.isArray(t)){let r=t.slice(0,6).filter(e=>typeof e==`string`||typeof e==`number`);return r.length?`(`+r.map(t=>V(e,t,n)).join(` or `)+`)`:g(n+` names no answer`)}if(a(t)&&t.as!==void 0){y(t,n,[`as`]);let r=E(t.as,n);return(i(x,r)?(P(x[r])||{}).k:g(`${n}: there is no setting called "${r}"`))===`picks`?`has(${r}, ${e})`:`${e} = ${r}`}if(a(t)){y(t,n,[`least`,`most`,`as`]);let r=[];return t.least!==void 0&&r.push(`${e} >= ${O(D(t.least,n))}`),t.most!==void 0&&r.push(`${e} <= ${O(D(t.most,n))}`),r.length?r.join(` and `):g(n+` says nothing`)}return g(n+` is not an answer`)},ie=(e,t,n)=>t==null?[]:a(t)?Object.keys(t).slice(0,4).map(r=>V(I(r,e,n),t[r],n+`.`+r.slice(0,24))):(typeof t==`string`&&r(`if`,n,v(t)),g(n+` is not a list of answers`)),ae=(e,t,n)=>{if(t==null||t===`ever`)return[];if(typeof t==`number`)return[`past ${Math.max(1,Math.min(400,Math.round(D(t,n))))}`];let i=/^(\d{1,3})\s*days?$/.exec(String(t));if(i)return[`past ${Math.max(1,Math.min(400,+i[1]))}`];if(c.includes(t)||t===`sofar`)return R(e)||g(`${n}: ${e} has no day`),[t];if(t===`ahead`||t===`behind`){let r=R(e);return z(e,r)!==`date`&&g(`${n}: ${e} has no date`),[`${r} ${t===`ahead`?`>=`:`<`} today`]}return typeof t==`string`&&!T(t)&&r(`run`,n,v(t)),g(`${n}: "${String(t).slice(0,20)}" is not a stretch of time`)},H=(e,t,n,r=[])=>{let i=[...ae(e,t.over,n+`.over`),...r,...ie(e,t.only,n+`.only`)];return(t.mine===!0?`mine(${e})`:e)+(i.length?`[${i.join(` and `)}]`:``)},U=(e,t)=>{if(typeof e==`number`)return O(D(e,t));let n=E(e,t);return i(w,n)&&(r(`feed`,t,v(e)),g(t)),n},oe=e=>{let t=w[e],n=`the sum "${e.slice(0,24)}"`;if(typeof t==`string`)return r(`run`,n,v(t)),g(n);if(!a(t)||typeof t.calc!=`string`)return a(t)&&y(t,n,[`calc`,...Object.values(l).flat(2)]),g(`${n} does not say which calculation it is`);if(!i(l,t.calc))return T(t.calc)||r(`run`,n,v(t.calc)),g(`${n}: "${t.calc.slice(0,24)}" is not on the list of calculations`);let[o,u]=l[t.calc];y(t,n,[`calc`,...o,...u]);for(let e of o)t[e]===void 0&&g(`${n}: ${t.calc} needs "${e}"`);for(let e of[`of`,`field`,`by`,`goal`,`times`,`less`,`date`,`least`,`most`,`start`,`lessfield`,`over`,`a`])(a(t[e])||Array.isArray(t[e])||typeof t[e]==`string`&&i(w,t[e])&&!i(S,t[e])&&!(i(M,t.of)&&i(M[t.of],t[e])))&&(r(`feed`,`${n}, "${e}",`,v(t[e])),g(n));let d=t.of===void 0?``:F(t.of,n),f=(e,r)=>H(d,{...t,...r||{}},n,e),p=(e=`field`)=>I(t[e],d,`${n}, "${e}"`),m=(e={})=>t.field===void 0?`count(${f([],e)})`:`sum(${f([],e)}, ${p()})`,h=()=>U(t.goal,`${n}, "goal"`),_=()=>R(d)||g(`${n}: ${d} has no day`);switch(t.calc){case`count`:return`count(${f()})`;case`sum`:return`${t.start===void 0?``:`(`+U(t.start,`${n}, "start"`)+` ?? 0) + `}sum(${f()}, ${p()}${t.times===void 0?``:` * `+p(`times`)})`;case`average`:return`avg(${f()}, ${p()})`;case`highest`:return`max(${f()}, ${p()})`;case`lowest`:return`min(${f()}, ${p()})`;case`best`:return`best(${f()}, ${p()})`;case`last`:case`first`:return`${t.calc}(${f()})`+(t.field===void 0?``:`.`+p());case`next`:return`first(${f([],{over:`ahead`})})`+(t.field===void 0?``:`.`+p());case`change`:return`last(${f([p()])}).${p()} - first(${f([p()])}).${p()}`;case`different`:return`distinct(${f()}, ${p()})`;case`percent`:return`pct(sum(${f()}, ${p()}), sum(${f()}, ${p(`by`)}))`;case`ratio`:return`sum(${f()}, ${p()}) / sum(${f()}, ${p(`by`)})`;case`balance`:{let e=F(t.less,`${n}, "less"`);return`${t.start===void 0?``:`(`+U(t.start,`${n}, "start"`)+` ?? 0) + `}sum(${f()}, ${p()}) - sum(${H(e,{over:t.over,mine:t.mine},n)}, ${I(t.lessfield,e,`${n}, "lessfield"`)})`}case`left`:return`clamp(${h()} - ${m()}, 0, ${s})`;case`above`:return`clamp(${m()} - ${h()}, 0, ${s})`;case`share`:return`${m()} / ${t.goal===`all`?t.field===void 0?`count(${f([],{only:void 0})})`:`sum(${f([],{only:void 0})}, ${p()})`:h()}`;case`pace`:{let e=U(t.by,`${n}, "by"`),r={day:1,week:7,month:30}[t.a||`week`]||g(`${n}: "a" is day, week or month`);return`ceil(clamp(${h()} - ${m()}, 0, ${s}) / max(1, ceil(until(${e}) / ${r})))`}case`days`:{let e=c.slice(1).includes(t.over)?t.over:typeof t.over==`number`?String(Math.max(1,Math.min(400,Math.round(D(t.over,n))))):g(`${n}: "over" is week, month, year or a number of days`);return _(),`count(days(${e})[count(${f([],{over:`day`})}) > 0])`}case`streak`:case`longest`:return _(),`${t.calc===`streak`?`run`:`longest`}(${m({over:`day`})} ${t.most===void 0?`>= `+(t.least===void 0?1:U(t.least,`${n}, "least"`)):`<= `+U(t.most,`${n}, "most"`)}, 1)`;case`time`:case`averagetime`:{let[e,r]=B(d,n);return`${t.calc===`time`?`sum`:`avg`}(${f([r])}, ${r} - ${e})`}case`timeshare`:{let[e,t]=B(d,n);return`sum(${f([t])}, ${t} - ${e}) / ${h()}`}case`lasttime`:{let[e,t]=B(d,n);return`last(${f([t])}).${t} - last(${f([t])}).${e}`}case`running`:{let[e]=B(d,n);return`now - open(${d}).${e}`}case`since`:{let e=_();return z(d,e)===`date`?`ago(last(${f()}).${e})`:`now - last(${f()}).${e}`}case`until`:return t.date===void 0?(d||g(`${n}: until needs "of" or "date"`),`until(first(${f([],{over:`ahead`})}).${_()})`):`until(${U(t.date,`${n}, "date"`)})`;case`usualclock`:return`usual(${f([p()])}, ${p()})`}return g(n)},se={},W=(e,t)=>{try{return t()}catch(t){if(!(t instanceof m))throw t;h(t.message||e);return}};for(let e of Object.keys(w).slice(0,80)){let t=W(e,()=>oe(e));t!==void 0&&(se[e]=t)}let G=``,ce=(e,t)=>{let n=E(e,t);return G&&!i(w,n)&&re(G,n)||i(se,n)?n:i(w,n)?g(`${t}: the sum "${n}" could not be used`):g(`${t}: no sum is called "${n}"`)},K=(e,t,n)=>{let r=ce(e,t);return w[r].over!==n&&g(`${t}: "${r}" has to be over one ${n} ("over":"${n}")`),r},le=(e,t,n,a)=>{if(typeof t!=`string`)return g(`${n} says nothing`);let o=ee(t,n).trim();if(/^(?:[^:|=]{1,48}:\s*)?=/.test(o))return r(`run`,n,v(o)),g(n);let s=P(o);if(!s)return o;let c=s.label?s.label.trim()+`: `:``,l=s.rest.replace(/'[^']*'/g,``);if(/\sif\s/.test(l))return r(`if`,n,v(o)),g(n);if(/\sis\s*=/.test(l))return r(`feed`,n,v(o)),g(n);if(!i(u,s.k)){let e=/'[^']*\s(?:if|is|from)\s[^']*'/.test(s.rest)?s.rest.replace(/'[^']*'/g,``):s.rest;return`${c}${s.k}${s.opt}${e}`}if(a)return r(`feed`,n,v(o)),g(n);let[d,f]=s.rest.split(`|`),p=d.trim().split(/[\s,]+/).filter(Boolean),[m,h]=u[s.k];(p.length<m||p.length>h)&&g(`${n}: ${s.k} takes ${m===h?m:m+` to `+h} of its fields`);let _=n.split(`.`)[0],y=s.k===`total`?p[0]:s.k===`left`||s.k===`share`?p[1]:``;y?(z(_,y)!==`many`&&g(`${n}: "${y}" is not several of something`),I(p[p.length-1],M[_][y].to,n),s.k!==`total`&&I(p[0],_,n)):p.forEach(e=>I(e,_,n));let b=y?`sum(${y}, ${p[p.length-1]} * n)`:``,x=e=>z(_,e)&&M[_][e].opt?`(${e} ?? 0)`:e,S=(f||``).trim(),C=S?` | ${/['"(){}]/.test(S)?``:S}`:``;return`${c}= ${{between:()=>`${p[1]} - ${p[0]}`,plus:()=>p.map(x).join(` + `),minus:()=>`${p[0]} - ${x(p[1])}`,times:()=>p.join(` * `),per:()=>`${p[0]} / ${p[1]}`,percent:()=>`pct(${p[0]}, ${p[1]})`,weekday:()=>`weekday(${p[0]})`,total:()=>b,left:()=>`${p[0]} - ${b}`,share:()=>`${b} / ${p[0]}`}[s.k]()}${C}`},ue={log:[`with`],add:[`with`],start:[`with`],stop:[`after`],edit:[],go:[],import:[],timer:[`log`,`minutes`,`with`],calm:[`lines`,`why`,`log`,`field`,`passed`,`gave`],show:[],collect:[`over`,`lines`,`to`,`made`,`done`]},de=(e,t,n)=>{if(t===void 0)return;if(!a(t))return g(n+` is not a list of answers`);let o={};for(let a of Object.keys(t).slice(0,12)){let s=I(a,e,n),c=t[a],l=z(e,s);typeof c==`string`&&/^\s*=/.test(c)?r(`run`,`${n}.${a}`,v(c)):typeof c==`string`&&i(w,c)?r(`feed`,`${n}.${a}`,v(c)):c===`today`&&l===`date`?o[a]=`=today`:c===`now`&&/^(at|start|stop|time)$/.test(l)?o[a]=l===`time`?`=clock(now)`:`=now`:typeof c==`string`?o[a]=ee(c,n):typeof c==`number`?o[a]=D(c,n):typeof c==`boolean`?o[a]=c:h(`${n}: "${a}" is not an answer`)}return o},fe=(e,t)=>{if(!a(e))return g(t+` is not a button`);let n=Object.keys(e).find(t=>i(ue,t)&&(t!==`log`||!i(e,`timer`)&&!i(e,`calm`)));if(!n)return y(e,t,[`label`,`hint`,`icon`,`toast`,`quiet`,`none`,`with`]),g(t+` does nothing known`);if(n===`edit`&&i(e,`with`))return r(`write`,`${t}, "with" beside "edit",`),g(t);y(e,t,[n,...ue[n],`label`,`hint`,`icon`,`toast`,`quiet`,`none`]);let o={label:j(e.label,t),hint:j(e.hint,t),icon:e.icon,toast:j(e.toast,t),none:A(e.none,t)};if(e.quiet!==void 0&&(o.hot=e.quiet!==!0),n===`log`||n===`add`||n===`start`){let r=F(e[n],t);o[n]=r,o.with=de(r,e.with,t+`.with`);let i=Object.keys(M[r]).find(e=>M[r][e].k===`of`&&M[r][e].to===G);G&&i&&(o.with={...o.with||{},[i]:`=me`}),n===`start`&&(B(r,t),o.if=`not open(${r})`)}else if(n===`stop`){let n=F(e.stop,t);B(n,t),o.stop=n,o.if=`open(${n})`,o.after=A(e.after,t)}else if(n===`edit`){let n=/^(?:me|last ([a-zA-Z]\w{0,23}))$/.exec(String(e.edit));if(!n)return r(`run`,t,v(e.edit)),g(t);o.edit=n[1]?`last(${F(n[1],t)})`:`me`}else if(n===`go`)o.go=E(e.go,t);else if(n===`import`)o.import=F(e.import,t);else if(n===`show`)o.show=!0;else if(n===`timer`||n===`calm`){if(o[n]=U(e[n],t),n===`calm`&&(o.lines=b(e.lines).slice(0,8).map(e=>A(e,t)).filter(Boolean)),e.why!==void 0&&n===`calm`&&(o.why=F(e.why,t)),n===`calm`&&e.log!==void 0){let n=F(e.log,t),r=I(e.field,n,t),i=(e,i)=>{let a=A(e,t)||i;return{log:n,with:{[r]:a},label:a}};o.done=i(e.passed,`It passed`),o.else=i(e.gave,`Not this time`)}else if(e.log!==void 0){let r=F(e.log,t),i=de(r,e.with,t+`.with`)||{};e.minutes!==void 0&&(i[I(e.minutes,r,t)]=`=`+o[n]);let a=L(r,[`of`]);a&&i[a]===void 0&&G===M[r][a].to&&(i[a]=`=me`),o.then={log:r,with:i}}}else if(n===`collect`){let n=F(e.collect,t),r=F(e.to,t),i=I(e.lines,n,t).split(`.`);o.gather={from:H(n,{over:e.over},t),of:i[1]?i[0]:void 0,lines:i[1]||i[0],to:r,by:e.made===void 0?void 0:I(e.made,r,t),done:e.done===void 0?void 0:I(e.done,r,t),none:A(e.none,t)}}return o},pe=[`good`,`warn`,`bad`,`quiet`],me=(e,t)=>{if(e!==void 0){if(pe.includes(e))return k(e);typeof e==`string`&&!T(e)&&r(`if`,`${t}.tone`,v(e)),h(`${t}: a tone is good, warn, bad or quiet`)}},he=(e,t)=>e===void 0?void 0:b(e).slice(0,3).map(e=>j(e,t+` row`)||``),ge=(e,t,n)=>{if(e===void 0)return;let[i,a,...o]=String(e).trim().split(/\s+/);if(o.length||a!==void 0&&!/^[a-zA-Z]\w*(\.\w+)?$/.test(a))r(`run`,n+` mark`,v(e));else return i===`ring`?`ring ${ce(a,n+` mark`)}`:a?`${i} ${a}`:i},q=(e,t)=>e===void 0?void 0:U(e,t),_e=(e,t,...n)=>{for(let r of n)e[r]!==void 0&&(t[r]=e[r])},J=(e,t,...n)=>{for(let r of n)e[r]===!0&&(t[r]=!0)},ve=(e,t,n)=>{t.label=j(e.label,n),t.sub=j(e.sub,n),t.empty=A(e.empty,n),t.tone=me(e.tone,n)},ye=[`over`,`only`,`mine`],be={big:[[`label`,`sub`,`empty`,`tone`,`share`],(e,t)=>{let n={big:j(e.big,t)};return ve(e,n,t),e.share!==void 0&&(n.meter=ce(e.share,t)),[n]}],clock:[[`label`,`done`,`empty`],(e,t)=>{let n=F(e.clock,t),[r,i]=B(n,t),a=`last(${n}[${i}])`;return[{big:`{now - open(${n}).${r}|timer}`,if:`open(${n})`,label:j(e.label,t),sub:`Since {open(${n}).${r}|clock}`},{big:`{${a}.${i} - ${a}.${r}|hm}`,if:`not open(${n})`,label:j(e.done,t),sub:`{${a}.${r}|clock} to {${a}.${i}|clock}`,empty:A(e.empty,t)}]}],ring:[[`in`,`as`,`label`,`sub`,`empty`,`tone`,`limit`],(e,t)=>{let n={ring:ce(e.ring,t),in:j(e.in,t),as:e.as,over:e.limit===!0||void 0};return ve(e,n,t),[n]}],marks:[[`of`,`as`,`label`,`sub`,`empty`,`tone`],(e,t)=>{let n={marks:ce(e.marks,t),of:q(e.of,t),as:e.as};return ve(e,n,t),[n]}],figures:[[`as`],(e,t)=>[{figures:b(e.figures).slice(0,5).map(e=>Array.isArray(e)?[j(e[0],t),j(e[1],t)]:g(t+` has a figure with no words`)),as:e.as}]],meter:[[`left`,`label`,`tone`],(e,t)=>[{meter:ce(e.meter,t),left:j(e.left,t),right:j(e.right,t),label:j(e.label,t),tone:me(e.tone,t)}]],say:[[`show`],(e,t)=>{let n=b(e.say).slice(0,8).map(e=>a(e)?(y(e,t,[`words`,`icon`,`tone`,`button`]),{words:j(e.words,t),icon:e.icon,tone:pe.includes(e.tone)?e.tone:void me(e.tone,t),do:e.button===void 0?void 0:fe(e.button,t)}):{words:j(e,t)});return[{say:n,show:typeof e.show==`number`?e.show:Math.min(5,n.length)}]}],tip:[[],(e,t)=>[{tip:i(C,e.tip)?e.tip:g(`${t}: there is no list called "${String(e.tip).slice(0,24)}"`)}]],art:[[],(e,t)=>[{art:E(e.art,t)}]],buttons:[[`as`],(e,t)=>[{buttons:b(e.buttons).slice(0,4).map((e,n)=>W(t,()=>fe(e,`${t} ${n+1}`))).filter(Boolean),as:e.as}]],links:[[],(e,t)=>[{links:b(e.links).map(e=>E(e,t))}]],taps:[[`by`,`with`],(e,t)=>{let n=F(e.taps,t);return[{taps:n,by:e.by===void 0?void 0:I(e.by,n,t),with:de(n,e.with,t)}]}],week:[[`goal`,`as`,`limit`,`ahead`,`end`],(e,t)=>{let n={week:K(e.week,t,`day`),goal:q(e.goal,t)};return _e(e,n,`as`,`end`),J(e,n,`limit`,`ahead`),[n]}],month:[[`goal`,`as`,`of`,`fmt`,`ahead`],(e,t)=>{let n={month:K(e.month,t,`day`),goal:q(e.goal,t),of:e.of===void 0?w[e.month].of:F(e.of,t),fmt:A(e.fmt,t),as:e.as};return J(e,n,`ahead`),[n]}],chart:[[`of`,`by`,`only`,`over`,`as`,`goal`,`limit`,`fmt`,`height`,`empty`],(e,t)=>{let n={as:e.as,goal:q(e.goal,t),fmt:A(e.fmt,t),height:e.height,empty:A(e.empty,t),over:typeof e.over==`number`?e.over:A(e.over,t)};if(J(e,n,`limit`),e.of===void 0){let r=/(day|week|month)/.exec(String(e.over??`day`))?.[1]||`day`;return n.chart=K(e.chart,t,r),(e.by!==void 0||e.only!==void 0)&&h(`${t}: "by" and "only" go with "of"`),[n]}let r=F(e.of,t);n.of=r,n.chart=Array.isArray(e.chart)?e.chart.slice(0,2).map(e=>I(e,r,t)):e.chart===`count`?`1`:I(e.chart,r,t),e.by!==void 0&&(n.by=I(e.by,r,t));let i=ie(r,e.only,t+`.only`);return i.length&&(n.where=i.join(` and `)),[n]}],hours:[[...ye,`empty`],(e,t)=>[{hours:H(F(e.hours,t),e,t),empty:A(e.empty,t)}]],ribbon:[[`always`],(e,t)=>{let n={ribbon:b(e.ribbon).slice(0,3).map(e=>F(e,t))};return J(e,n,`always`),[n]}],list:[[...ye,`sort`,`group`,`order`,`total`,`count`,`chips`,`search`,`tick`,`row`,`mark`,`bar`,`star`,`starword`,`add`,`first`,`empty`,`art`,`as`,`quiet`],(e,t)=>{let n=F(e.list,t,!0),o={list:H(n,e,t)};_e(e,o,`order`,`first`,`art`,`as`),J(e,o,`quiet`);let s=e=>i(se,e)?e:I(e,n,t,!1);if(e.sort!==void 0){let n=/^(-?)([\w.]+)$/.exec(String(e.sort));n||(r(`run`,t+`.sort`,v(e.sort)),g(t)),o.sort=n[1]+s(n[2])}return e.group!==void 0&&(o.group=e.group===`day`||e.group===`month`?e.group:I(e.group,n,t,!1)),e.total===void 0?e.count===!0&&(o.gsum=`{count(these)}`):o.gsum=`{sum(these, ${I(e.total,n,t)})}`,e.chips!==void 0&&(o.chips=b(e.chips).slice(0,8).map(e=>Array.isArray(e)?[A(e[0],t),ie(n,e[1],t+`.chips`).join(` and `)||g(t+`: a chip names no answer`)]:I(e,n,t,!1))),e.search!==void 0&&(o.search=e.search===!0||A(e.search,t)),e.tick!==void 0&&(/^[a-zA-Z]\w*( (day|week|month|year))?$/.test(String(e.tick))||(r(`run`,t+`.tick`,v(e.tick)),g(t)),o.tick=e.tick),o.row=he(e.row,t),o.mark=ge(e.mark,n,t),e.bar!==void 0&&(o.bar=s(e.bar)),e.star!==void 0&&(o.star=I(e.star,n,t)),o.starword=A(e.starword,t),e.add===!1?o.add=!1:typeof e.add==`string`?o.add=A(e.add,t):a(e.add)&&(o.add=de(n,e.add,t+`.add`)),o.empty=A(e.empty,t),[o]}],tops:[[...ye,`by`,`value`,`average`,`as`,`plain`,`first`,`fmt`,`empty`],(e,t)=>{let n=F(e.tops,t),r={tops:H(n,e,t),by:I(e.by,n,t,!1),fmt:A(e.fmt,t),empty:A(e.empty,t)};return _e(e,r,`as`,`first`),J(e,r,`plain`),e.value===void 0?e.average!==void 0&&(r.value=`avg(these, ${I(e.average,n,t)})`):r.value=I(e.value,n,t),[r]}],table:[[...ye,`cols`,`double`,`tie`,`word`,`enter`,`empty`,`rounds`],(e,t)=>{let n=F(e.table,t),r={table:H(n,e,t),cols:b(e.cols).slice(0,8).map(e=>I(e,n,t)),word:A(e.word,t),enter:A(e.enter,t),empty:A(e.empty,t)};return e.double!==void 0&&(r.double=I(e.double,n,t)),e.tie!==void 0&&(r.tie=I(e.tie,n,t)),e.rounds===!1&&(r.rounds=!1),[r]}],days:[[`by`,`row`,`empty`],(e,t)=>{let n=F(e.days,t);return[{days:n,by:e.by===void 0?void 0:I(e.by,n,t),row:he(e.row,t),empty:A(e.empty,t)}]}],plan:[[`done`,`missed`,`row`,`empty`],(e,t)=>{let n=F(e.plan,t),i=R(n),a=e.done===void 0?L(n,[`yes`]):I(e.done,n,t);return z(n,i)!==`date`&&g(`${t}: ${n} has no date`),z(n,a)!==`yes`&&g(`${t}: ${n} has nothing to tick ("done": a field that is yes or no)`),e.missed!==void 0&&![`next`,`today`,`stay`].includes(e.missed)&&(typeof e.missed==`string`&&!T(e.missed)&&r(`if`,`${t}.missed`,v(e.missed)),h(`${t}: missed is next, today or stay`)),[{plan:n,done:a,missed:[`next`,`today`,`stay`].includes(e.missed)?e.missed:`next`,row:he(e.row,t),empty:A(e.empty,t)}]}],picks:[[`only`,`take`,`mins`,`log`,`row`,`why`,`done`,`empty`],(e,t)=>{let n=F(e.picks,t),r={picks:H(n,{only:e.only},t),take:q(e.take,t),mins:q(e.mins,t),row:he(e.row,t),why:j(e.why,t),done:A(e.done,t),empty:A(e.empty,t),score:`1`};if(e.log!==void 0){let i=F(e.log,t),a=R(i),o=L(i,[`mins`]);r.log=i,Object.values(M[i]).some(e=>e.k===`of`&&e.to===n)||g(`${t}: ${i} is not of one of ${n}`),r.score=`ago(last(mine(${i})).${a}) ?? 9999`,o&&r.mins!==void 0&&(r.with={[o]:`=`+r.mins})}return[r]}],session:[[`parts`,`log`,`lifts`,`how`,`why`,`row`,`start`,`finish`,`empty`],(e,t)=>{let n=i(C,e.session)?e.session:g(`${t}: a session is made from a list that comes with the app`),r={session:n},o=(e,t)=>e===void 0?void 0:typeof e==`string`&&ne(n).includes(e)?e:U(e,t);return r.parts=b(e.parts).slice(0,10).filter(a).map(e=>{y(e,t,[`name`,`only`,`take`,`sets`,`reps`,`mins`,`rest`]);let r={name:A(e.name,t)},i=ie(n,e.only,t+`.only`);i.length&&(r.where=i.join(` and `));for(let n of[`take`,`sets`,`reps`,`mins`,`rest`])e[n]!==void 0&&(r[n]=o(e[n],`${t}.${n}`));return r}),e.log!==void 0&&(r.log=F(e.log,t)),e.lifts!==void 0&&(r.lifts=F(e.lifts,t)),e.how!==void 0&&(r.how=E(e.how,t)),e.why!==void 0&&(r.why=E(e.why,t)),r.row=he(e.row,t),r.start=A(e.start,t),r.finish=A(e.finish,t),r.empty=A(e.empty,t),[r]}],goals:[[`at`,`unit`,`fmt`,`as`],(e,t)=>[{goals:ce(e.goals,t),at:b(e.at).slice(0,14).map(e=>D(e,t)),unit:A(e.unit,t),fmt:A(e.fmt,t),as:e.as}]],photos:[[`empty`,`art`],(e,t)=>[{photos:F(e.photos,t),empty:A(e.empty,t),art:e.art}]]},xe=[`title`,`right`,`more`,`moreword`,`wide`],Y=(e,t)=>b(e).slice(0,20).flatMap((e,n)=>W(t,()=>{if(!a(e))return typeof e==`string`&&r(`run`,t,v(e)),g(`${t}, part ${n+1}, is not a part`);let o=Object.keys(e).find(e=>i(be,e)),s=`${t}, ${o||`part `+(n+1)}`;if(!o)return y(e,s,xe),g(`${s} starts with nothing known (${Object.keys(e).slice(0,3).join(`, `).slice(0,60)})`);let[c,l]=be[o];return y(e,s,[o,...c,...xe]),l(e,s).map((t,n)=>{n||(t.title=j(e.title,s),t.right===void 0&&(t.right=j(e.right,s)),e.more!==void 0&&(t.more=E(e.more,s)),t.moreword=A(e.moreword,s),e.wide===!0&&(t.wide=!0));for(let e of Object.keys(t))t[e]===void 0&&delete t[e];return t})})||[]),Se=(e,t)=>{G=e;try{return Y(t,`${e} page`)}finally{G=``}},Ce=(e,t)=>{if(typeof e!=`string`)return g(t+` is not words`);let n=0,i=[],a=e.replace(/'[^']*'/g,e=>(i.push(e),`\u0001${n++}\u0001`));return/(?:^|\s)if(?:\s|$)/.test(a)?(r(`if`,t,v(e)),g(t)):a.replace(/\{([^{}]*)\}/g,(e,n)=>{let i=/^\s*([a-zA-Z]\w{0,23})\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*$/.exec(n);if(!i)return r(`run`,t,v(e)),`0`;let[a,o]=[+i[2],+i[3]].map(e=>D(e,t));return`{${O(a)} + ${O(+(o-a).toFixed(3))} * clamp(${ce(i[1],t)} ?? 0, 0, 1)}`}).replace(/\u0001(\d+)\u0001/g,(e,n)=>{let r=j(i[+n],t);return r===void 0?`''`:r})};y(_,`the description`,[`name`,`short`,`idea`,`look`,`art`,`set`,`ask`,`keep`,`lists`,`nums`,`screens`,`cheer`,`foot`]);let X={name:A(_.name,`the name`),short:A(_.short,`"short"`),idea:A(_.idea,`"idea"`),foot:A(_.foot,`"foot"`),look:a(_.look)?_.look:void 0,nums:se,set:{},keep:{},lists:{},art:{}};for(let e of Object.keys(x)){let t=W(e,()=>le(e,x[e],`the setting ${e.slice(0,24)}`,!0));t!==void 0&&(X.set[e]=t)}for(let e of Object.keys(C)){let t=a(C[e])?C[e]:{rows:C[e]},n=`the list ${e.slice(0,24)}`;y(t,n,[`cols`,`rows`,`one`,`row`,`mark`,`under`,`page`]),X.lists[e]={cols:t.cols,rows:t.rows,one:A(t.one,n),row:he(t.row,n),mark:W(n,()=>ge(t.mark,e,n)),under:j(t.under,n),page:t.page===void 0?void 0:Se(e,t.page)},p.test(JSON.stringify(t.rows)||``)&&r(`run`,n)}for(let e of Object.keys(S)){let t=a(S[e])?S[e]:{};y(t,e.slice(0,24),[`one`,`many`,`icon`,`has`,`row`,`mark`,`name`,`day`,`ahead`,`from`,`import`,`under`,`page`]);let n={};for(let r of Object.keys(a(t.has)?t.has:{})){let i=W(r,()=>le(r,t.has[r],`${e}.${r}`));i!==void 0&&(n[r]=i)}X.keep[e]={one:A(t.one,e),many:A(t.many,e),icon:t.icon,has:n,name:t.name,day:t.day,ahead:t.ahead===!0,from:t.from,import:A(t.import,e),row:he(t.row,e),mark:W(e,()=>ge(t.mark,e,e)),under:j(t.under,e),page:t.page===void 0?void 0:Se(e,t.page)}}if(a(_.art))for(let e of Object.keys(_.art).slice(0,8)){let t=a(_.art[e])?_.art[e]:{},n=`the drawing ${e.slice(0,16)}`;y(t,n,[`view`,`at`,`draw`]),X.art[e]={view:t.view,at:t.at,draw:b(t.draw).slice(0,90).map((e,t)=>W(n,()=>Ce(e,`${n}, shape ${t+1}`))).filter(Boolean)}}if(X.screens=b(_.screens).filter(a).slice(0,8).map((e,t)=>{let n=`screen ${T(e.id)?e.id:t+1}`;return y(e,n,[`id`,`title`,`tab`,`under`,`icon`,`art`,`frame`,`off`,`lead`,`blocks`,`dock`,`add`]),{id:e.id,title:j(e.title,n),tab:A(e.tab,n),under:j(e.under,n),icon:e.icon,art:e.art,frame:e.frame,off:e.off,lead:Y(e.lead,n),blocks:Y(e.blocks,n),dock:e.dock===void 0?void 0:Y(e.dock,n+` dock`),add:e.add===void 0?void 0:W(n,()=>fe(e.add,n+` add`))}}),a(_.ask)&&(y(_.ask,`"ask"`,[`title`,`say`,`button`,`rows`]),X.ask={title:A(_.ask.title,`"ask"`),say:A(_.ask.say,`"ask"`),button:A(_.ask.button,`"ask"`),rows:b(_.ask.rows).slice(0,6).map(e=>a(e)?(y(e,`"ask"`,[`add`,`label`,`button`]),{add:e.add,label:A(e.label,`"ask"`),button:A(e.button,`"ask"`)}):e)}),_.cheer!==void 0){let e=W(`cheer`,()=>ce(_.cheer,`"cheer"`));e!==void 0&&(X.cheer=e)}let we=e=>{for(let t of Object.keys(e))e[t]===void 0?delete e[t]:a(e[t])&&we(e[t]);return e};return{d:we(X),faults:t,notes:n}}var g=(function(){let e=(e,t)=>Object.prototype.hasOwnProperty.call(e,t),t=e=>!!e&&typeof e==`object`&&!Array.isArray(e);class n extends Error{}let r=e=>{throw new n(e)},i=6e4,a=e=>(`0`+e).slice(-2),o=e=>e.getFullYear()+`-`+a(e.getMonth()+1)+`-`+a(e.getDate()),s=e=>typeof e==`string`&&/^\d{4}-\d\d-\d\d$/.test(e),c=e=>{let t=e.split(`-`);return new Date(+t[0],t[1]-1,+t[2])},l=e=>{let t=e.split(`-`);return Math.round(Date.UTC(+t[0],t[1]-1,+t[2])/864e5)},u=(e,t)=>{let n=c(e);return n.setDate(n.getDate()+Math.round(t)),o(n)},d=e=>u(e,-((c(e).getDay()+6)%7)),f=e=>{let t=new Date(e*i);return t.getHours()*60+t.getMinutes()+t.getSeconds()/60},p=e=>typeof e==`number`?e>1e5?f(e):(e%1440+1440)%1440:null,m={and:`and`,or:`or`,not:`not`};function h(t){typeof t!=`string`&&r(`a formula must be words`),t.length>320&&r(`a formula is too long (over 320 letters)`);let n=[],i=0;for(;i<t.length;){let a=t[i];if(/\s/.test(a)){i++;continue}if(/[0-9]/.test(a)||a===`.`&&/[0-9]/.test(t[i+1]||``)){let e=/^(\d+(\.\d+)?|\.\d+)/.exec(t.slice(i));n.push([`n`,parseFloat(e[0])]),i+=e[0].length;continue}if(a===`'`){let e=``,a=i+1,o=!1;for(;a<t.length;a++)if(t[a]===`\\`&&a+1<t.length)e+=t[++a];else{if(t[a]===`'`){o=!0;break}e+=t[a]}o||r(`words in quotes are not closed in "`+t.slice(0,60)+`"`),n.push([`s`,e]),i=a+1;continue}if(/[A-Za-z_]/.test(a)){let r=/^[A-Za-z_][A-Za-z0-9_]*/.exec(t.slice(i))[0],a=r.toLowerCase();n.push(e(m,a)?[`o`,m[a]]:[`v`,r]),i+=r.length;continue}let o=t.slice(i,i+2);o===`??`||o===`<=`||o===`>=`||o===`!=`?(n.push([`o`,o]),i+=2):o===`==`?(n.push([`o`,`=`]),i+=2):o===`&&`?(n.push([`o`,`and`]),i+=2):o===`||`?(n.push([`o`,`or`]),i+=2):a===`!`?(n.push([`o`,`not`]),i++):a===`−`?(n.push([`o`,`-`]),i++):a===`×`?(n.push([`o`,`*`]),i++):`+-*/%<>=()[],.?:`.includes(a)?(n.push([`o`,a]),i++):r(`"`+a+`" cannot be used in a formula ("`+t.slice(0,60)+`")`)}return n}function g(e){let t=h(e),n=0,i=0,a=0,o=(...t)=>(++i>110&&r(`a formula does too much at once ("`+e.slice(0,40)+`")`),t),s=e=>n<t.length&&t[n][0]===`o`&&t[n][1]===e,c=e=>s(e)?(n++,!0):!1,l=t=>{c(t)||r(`"`+t+`" is missing in "`+e.slice(0,60)+`"`)},u=e=>{++a>24&&r(`a formula is nested too deep`);let t=e();return a--,t},d=()=>u(()=>{let e=f();if(c(`?`)){let t=d();l(`:`);let n=d();return o(`if`,e,t,n)}return e}),f=()=>{let e=p();for(;c(`or`);)e=o(`op`,`or`,e,p());return e},p=()=>{let e=m();for(;c(`and`);)e=o(`op`,`and`,e,m());return e},m=()=>c(`not`)?o(`not`,u(m)):g(),g=()=>{let e=_();for(let t of[`<=`,`>=`,`!=`,`=`,`<`,`>`])if(c(t))return o(`op`,t,e,_());return e},_=()=>{let e=v();for(;c(`??`);)e=o(`op`,`??`,e,v());return e},v=()=>{let e=y();for(;;)if(c(`+`))e=o(`op`,`+`,e,y());else if(c(`-`))e=o(`op`,`-`,e,y());else return e},y=()=>{let e=b();for(;;)if(c(`*`))e=o(`op`,`*`,e,b());else if(c(`/`))e=o(`op`,`/`,e,b());else if(c(`%`))e=o(`op`,`%`,e,b());else return e},b=()=>c(`-`)?o(`neg`,u(b)):x(),x=()=>{let i=S();for(;;)if(c(`.`)){let a=t[n++];a&&a[0]===`v`||r(`a name is missing after "." in "`+e.slice(0,60)+`"`),i=o(`.`,i,a[1])}else if(c(`[`)){let e=d();l(`]`),i=o(`[`,i,e)}else return i},S=()=>{let i=t[n++];if(i||r(`"`+e.slice(0,60)+`" stops too early`),i[0]===`n`)return o(`n`,i[1]);if(i[0]===`s`)return o(`s`,i[1]);if(i[0]===`v`){if(i[1]===`past`&&t[n]&&t[n][0]===`n`)return o(`call`,`past`,[o(`n`,t[n++][1])]);if(c(`(`)){let e=[];if(!c(`)`)){do e.push(d());while(c(`,`));l(`)`)}return o(`call`,i[1],e)}return o(`v`,i[1])}if(i[1]===`(`){let e=d();return l(`)`),e}r(`"`+i[1]+`" is out of place in "`+e.slice(0,60)+`"`)};t.length||r(`a formula is empty`);let C=d();return n<t.length&&r(`"`+e.slice(0,60)+`" goes on after it should have ended`),C}let _=(e,t,n)=>(e.size>5e3&&e.clear(),e.set(t,n),n),v=new Map,y=e=>{let t=v.get(e);if(t)return t;try{return _(v,e,{a:g(e)})}catch(t){return _(v,e,{e:t instanceof n?t.message:`not a formula`})}},b=e=>{let t=!1,n=-1;for(let r=0;r<e.length;r++)if(e[r]===`\\`&&t)r++;else if(e[r]===`'`)t=!t;else if(e[r]===`|`&&!t){if(e[r+1]===`|`){r++;continue}n=r}return n<0?[e.trim(),``]:[e.slice(0,n).trim(),e.slice(n+1).trim()]},x=new Map;function S(e){let t=x.get(e);if(t)return t;let n={parts:[],e:``},r=0,i=``;for(;r<e.length;){if(e[r]!==`{`){i+=e[r++];continue}let t=r+1,a=!1;for(;t<e.length;t++)if(e[t]===`\\`&&a)t++;else if(e[t]===`'`)a=!a;else if(e[t]===`}`&&!a)break;if(t>=e.length){n.e=`a { is not closed in "`+e.slice(0,60)+`"`;break}let[o,s]=b(e.slice(r+1,t));i&&=(n.parts.push(i),``);let c=y(o);if(c.e){n.e=c.e;break}if(!j(s)){n.e=`"`+s.slice(0,20)+`" is not a way to write a number`;break}n.parts.push([c.a,s]),r=t+1}return i&&!n.e&&n.parts.push(i),_(x,e,n)}let C=[`text`,`note`,`pick`,`picks`,`num`,`money`,`mins`,`rate`,`yes`,`at`,`date`,`time`,`of`,`many`,`lines`,`photo`,`start`,`stop`],w=e=>e&&e[0].toUpperCase()+e.slice(1),T=e=>w(e.replace(/_/g,` `).replace(/([a-z])([A-Z])/g,(e,t,n)=>t+` `+n.toLowerCase())),E=/\b(?:https?|ftp|wss?):\/\/\S*|\bwww\.\S+|\b(?:javascript|vbscript)\s*:|\bdata:[a-z]+\/\S*/gi;function D(e,t){let n=typeof e==`string`?e:typeof e==`number`&&isFinite(e)?String(e):``;if(n=n.slice(0,2e3).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,` `).replace(E,``).replace(/\s+/g,` `).trim(),n.length>t){n=n.slice(0,t);let e=n.charCodeAt(n.length-1);e>=55296&&e<=56319&&(n=n.slice(0,-1)),n=n.trim()}return n}let O=e=>e.replace(/^'([\s\S]*)'$/,`$1`),k=e=>/^=/.test(e)||C.includes((/^[a-z]+/.exec(e)||[``])[0])&&/^[a-z]+(\?|\s|$)/.test(e);function ee(e,t){typeof t==`string`&&t.trim()||r(`the field "`+e+`" says nothing`),t.length>900&&r(`the field "`+e+`" is too long`);let n=t.trim(),i=``;if(!k(n)){let e=/^([^:|=]{1,48}):\s*([\s\S]+)$/.exec(n);e&&k(e[2].trim())&&(i=D(e[1],40),n=e[2].trim())}k(n)||r(`the field "`+e+`" has no kind (such as text, pick, num, money, date): "`+t.slice(0,40)+`"`);let a={id:e,label:i||T(e),k:``,opt:!1};if(n[0]===`=`){a.k=`calc`,[a.f,a.fmt]=b(n.slice(1));let e=y(a.f);return e.e&&r(e.e),j(a.fmt)||r(`"`+a.fmt.slice(0,20)+`" is not a way to write a number`),a}a.k=/^[a-z]+/.exec(n)[0],n=n.slice(a.k.length),n[0]===`?`&&(a.opt=!0,n=n.slice(1)),n=` `+n.trim();let o=(e,t)=>{let r=e.exec(n);r&&(n=n.slice(0,r.index),t(r[1].trim()))};if(o(/\sif\s([\s\S]+)$/,e=>{let t=y(e),n=t.e&&/^([\s\S]+?)\sis\s+([^|]+)$/.exec(e);n&&!y(n[1]).e&&(a.is=O(n[2].trim()),e=n[1].trim(),t=y(e)),t.e&&r(t.e),a.when=e}),o(/\sis\s+([^|]+)$/,e=>{a.is=O(e)}),o(/\sfrom\s+([A-Za-z_][A-Za-z0-9_]*)\s*$/,e=>{a.from=e}),n=n.trim(),a.k===`pick`||a.k===`picks`)a.opts=[],n.split(`|`).forEach(e=>{e=D(e,40),e===`+`?a.more=!0:e&&!a.opts.includes(e)&&a.opts.push(e)}),a.opts=a.opts.slice(0,24),a.opts.length||a.more||a.from||r(`"`+e+`" has nothing to pick from`),a.opts.length||(a.more=!0);else if(a.k===`num`||a.k===`money`||a.k===`mins`){let t=/(-?\d+(?:\.\d+)?)\s*\.\.\s*(-?\d+(?:\.\d+)?)/.exec(n);t&&(a.lo=+t[1],a.hi=+t[2],a.hi<=a.lo&&r(`"`+e+`" goes from `+a.lo+` to `+a.hi),n=n.replace(t[0],` `));let i=/\bquick((?:\s+-?\d+(?:\.\d+)?)+)/.exec(n);i&&(a.quick=i[1].trim().split(/\s+/).map(Number).slice(0,6),n=n.replace(i[0],` `));let o=/\bstep\s+(\d+(?:\.\d+)?)/.exec(n);o&&(a.step=Math.max(.01,+o[1]),n=n.replace(o[0],` `)),/\bsigned\b/.test(n)&&(a.signed=!0,n=n.replace(/\bsigned\b/,` `));let s=D(n,14);a.k===`money`?a.unit=/^[£$€]$/.test(s)?s:`£`:a.k===`num`&&s&&(a.unit=s)}else if(a.k===`rate`){let e=/^(\d+)?\s*([\s\S]*)$/.exec(n);a.max=Math.max(3,Math.min(10,+(e[1]||5))),a.ends=(e[2]||``).split(`|`).map(e=>D(e,14)).filter(Boolean).slice(0,2)}else if(a.k===`of`||a.k===`many`){let t=/^([A-Za-z_][A-Za-z0-9_]*)/.exec(n);t||r(`"`+e+`" does not say what it is one of`),a.to=t[1]}else if(a.k===`text`||a.k===`note`||a.k===`lines`){let e=D(O(n),60);e&&(a.hint=e)}return a}let A=/^([+]?)([£$€]?)(0(?:\.0{1,2})?)?\s*(%|[^\d%+£$€{}|<>][^{}|<>]{0,14})?$/,j=e=>!e||/^(hm|timer|clock|day|date|in|ago|days)$/.test(e)||A.test(e)&&e.length<20,M=(e,t)=>e.toLocaleString(`en-GB`,{minimumFractionDigits:t,maximumFractionDigits:t}),N=e=>{let t=e<0?`−`:``;e=Math.round(Math.abs(e));let n=Math.floor(e/60),r=e%60;return n?[[t+n,0],[`h`,1]].concat(r?[[` `+r,0],[`m`,1]]:[]):[[t+r,0],[`m`,1]]};function P(e,t,n){let r=l(e)-l(t);if(!n&&r===0)return`Today`;if(!n&&r===-1)return`Yesterday`;if(!n&&r===1)return`Tomorrow`;let i=n?{day:`numeric`,month:`long`}:{weekday:`short`,day:`numeric`,month:`short`};return e.slice(0,4)!==t.slice(0,4)&&Math.abs(r)>200&&(i.year=`numeric`),c(e).toLocaleDateString(`en-GB`,i).replace(`,`,``)}let te=e=>e===0?`today`:e===1?`tomorrow`:e===-1?`yesterday`:e>0?`in `+M(e,0)+` days`:M(-e,0)+` days ago`,ne=e=>e<1?`just now`:e<60?Math.floor(e)+` min ago`:e<1440?N(e).map(e=>e[0]).join(``)+` ago`:e<2880?`yesterday`:Math.floor(e/1440)+` days ago`,F=(e,t)=>(e=Math.round(e*10)/10,t=String(t||``),e===1?`1 `+t:M(e,e%1?1:0)+` `+re(t)),re=e=>/^(sheep|fish|species|series)$/i.test(e)?e:/(s|x|z|ch|sh)$/i.test(e)?e+`es`:/[^aeiou]y$/i.test(e)?e.slice(0,-1)+`ies`:e+`s`,I=e=>e%1?Math.abs(e*10%1)<.001||Math.abs(e*10%1)>.999||e>=10?1:2:0;function L(e,t,n,r){if(e==null||typeof e==`number`&&!isFinite(e))return[];if(t=t||r&&r.fmt||``,Y(e))return[[Ee(e,n),0]];if(Array.isArray(e)){let t=e.map(e=>Y(e)?Ee(e,n):typeof e==`object`?``:String(e)).filter(Boolean);return t.length?[[t.slice(0,12).join(`, `),0]]:[]}if(typeof e==`boolean`)return[[e?`Yes`:`No`,0]];if(typeof e==`string`){if(!s(e))return e?[[e,0]]:[];let r=l(e)-l(n.today);return t===`date`?[[P(e,n.today,!0),0]]:t===`in`||t===`ago`?[[te(r),0]]:[[P(e,n.today),0]]}if(!t&&r){if(r.k===`money`)t=(r.signed?`+`:``)+r.unit;else if(r.k===`mins`)t=`hm`;else if(r.k===`at`||r.k===`start`||r.k===`stop`||r.k===`time`||r.k===`now`)t=`clock`;else if(r.k===`rate`)return[[M(e,e%1?1:0),0],[`/`+r.max,1]];else if(r.k===`num`&&r.unit){let t=Math.abs(e);return[[(e<0?`−`:r.signed&&e>0?`+`:``)+M(t,I(t)),0],[(r.unit===`%`?``:` `)+r.unit,1]]}}if(t===`hm`)return N(e);if(t===`timer`){let t=Math.max(0,Math.floor(e*60)),n=Math.floor(t/3600);return[[(n?n+`:`+a(Math.floor(t%3600/60)):Math.floor(t/60))+`:`+a(t%60),0]]}if(t===`clock`){let t=Math.round(p(e))%1440;return[[a(Math.floor(t/60))+`:`+a(t%60),0]]}if(t===`day`||t===`date`)return e>1e5?[[P(o(new Date(e*i)),n.today,t===`date`),0]]:[[M(e,0),0]];if(t===`in`)return[[te(e>1e5?l(o(new Date(e*i)))-l(n.today):Math.round(e)),0]];if(t===`days`)return[[F(Math.round(e),`day`),0]];if(t===`ago`)return[[ne(e>1e5?n.now/i-e:e),0]];let c=A.exec(t)||[``,``,``,``,``],u=Math.abs(e),d=c[3]?(c[3].split(`.`)[1]||``).length:c[2]?Math.abs(u-Math.round(u))<.005?0:2:c[4]===`%`?0:I(u),f=M(+u.toFixed(d),d),m=+u.toFixed(d)==0?``:e<0?`−`:c[1]?`+`:``,h=c[2]?[[m+c[2],1],[f,0]]:[[m+f,0]];return c[4]&&h.push([c[4]===`%`?`%`:` `+c[4].trim(),1]),h}let R=e=>e[0]===`n`&&e[1]===100||e[0]===`op`&&e[1]===`*`&&(R(e[2])||R(e[3]));function z(t,n,r){if(r>6)return!1;let i=e=>z(e,n,r+1);if(t[0]===`v`&&e(n.nums,t[1])){let e=y(n.nums[t[1]]);return!e.e&&i(e.a)}return t[0]===`op`?t[1]===`/`?!R(t[2])&&!R(t[3]):t[1]===`??`&&i(t[2]):t[0]===`if`?i(t[2])||i(t[3]):t[0]===`call`&&/^(avg|min|max|clamp|round)$/.test(t[1])&&t[2].some(i)}let B=(e,t,n,r)=>typeof e==`number`&&/%$/.test(n||``)&&t&&z(t,r,0)?e*100:e,V=/^[MmLlHhVvCcSsQqTtAaZz0-9.,-]+$/,ie=[`accent`,`ink`,`quiet`,`page`,`card`,`soft`,`second`,`line`,`good`,`warn`,`bad`,`white`,`black`,`band`,`none`],ae=[`sway`,`swing`,`bob`,`twinkle`,`breathe`,`blink`,`heave`,`wave`,`orbit`],H={rect:4,circle:3,oval:4,line:4,text:2,path:0,beads:2};function U(e){let t=[],n=``,r=!1,i=0;for(let a of e)a===`'`&&!i&&(r=!r),!r&&a===`{`&&i++,!r&&a===`}`&&i--,/\s/.test(a)&&!r&&i<=0?(n&&t.push(n),n=``):n+=a;return n&&t.push(n),t}function oe(e){let t=/^(#[0-9a-f]{3}(?:[0-9a-f]{3})?|[a-z]+)(?:\/(\d*\.?\d+))?$/i.exec(e||``);if(!t)return null;let n=t[1].toLowerCase();return n[0]!==`#`&&!ie.includes(n)?null:[n,t[2]?Math.max(0,Math.min(1,+t[2])):1]}function se(t){(typeof t!=`string`||t.length>1400)&&r(`a shape is not words, or is too long`);let n=U(t.trim()),i=0,a={k:n[i++],n:[],a:{}};a.k===`clip`&&(a.name=n[i++],/^[a-z][a-z0-9]{0,12}$/.test(a.name||``)||r(`a clip has no name`),a.clip=!0,a.k=n[i++]),e(H,a.k)||r(`"`+String(a.k).slice(0,20)+`" is not a shape (rect, circle, oval, line, path, beads, text, clip)`);let o=e=>{if(/^-?(\d+\.?\d*|\.\d+)$/.test(e||``))return Math.max(-5e3,Math.min(5e3,+e));let n=/^\{([\s\S]+)\}$/.exec(e||``);if(n){let e=y(n[1]);return e.e&&r(e.e),{f:n[1]}}return r(`a number is missing in the shape "`+t.slice(0,40)+`"`)};for(let e=0;e<H[a.k];e++)a.n.push(o(n[i++]));if(a.k===`text`){let e=/^'([\s\S]*)'$/.exec(n[i++]||``);e||r(`a text shape has no words in quotes`);let t=S(e[1]);t.e&&r(t.e),a.words=e[1].slice(0,120),a.size=o(n[i++])}if(a.k===`rect`&&/^(\d|\{|\.)/.test(n[i]||``)&&(a.r=o(n[i++])),a.k===`path`||a.k===`beads`){let e=``;for(;i<n.length&&V.test(n[i]);)e+=(e?` `:``)+n[i++];/^[Mm]/.test(e)||r(`a path must start with M in "`+t.slice(0,40)+`"`),a.d=e}if(a.clip)return a;for(a.fill=oe(n[i]),a.fill?i++:a.k===`line`?a.fill=[`none`,1]:r(`a shape has no colour in "`+t.slice(0,40)+`"`);i<n.length;){let e=n[i++];if(e===`stroke`){let e=oe(n[i++]);e||r(`stroke needs a colour`),a.a.stroke=e,a.a.sw=o(n[i++])}else if(e===`move`)a.a.move=[o(n[i++]),o(n[i++])];else if(e===`turn`)a.a.turn=[o(n[i++]),o(n[i++]),o(n[i++])];else if(e===`grow`)a.a.grow=[o(n[i++]),o(n[i++]),o(n[i++])];else if(e===`op`)a.a.op=o(n[i++]);else if(e===`if`)a.a.show=o(n[i++]);else if(e===`lit`){a.a.lit=o(n[i++]);let e=oe(n[i]);e&&(a.a.off=e,i++)}else e===`in`?(a.a.clip=n[i++],/^[a-z][a-z0-9]{0,12}$/.test(a.a.clip||``)||r(`"in" needs the name of a clip`)):e===`mid`||e===`end`?a.a.anchor=e===`mid`?`middle`:`end`:e===`bold`?a.a.bold=!0:ae.includes(e)?a.a.life=e:r(`"`+e.slice(0,20)+`" is not something a shape can do`)}return a}let W={count:[1,1],sum:[2,2],avg:[2,2],max:[1,6],min:[1,6],last:[1,1],first:[1,1],best:[2,2],least:[2,2],distinct:[2,2],rank:[2,2],run:[1,2],longest:[1,2],days:[1,1],past:[1,1],mine:[1,1],open:[1,1],since:[1,1],until:[1,1],ago:[1,1],day:[1,1],clock:[1,1],weekday:[1,1],month:[1,1],usual:[2,2],steady:[2,2],round:[1,2],floor:[1,1],ceil:[1,1],abs:[1,1],sqrt:[1,1],sin:[1,1],clamp:[3,3],if:[2,3],pct:[2,2],nth:[2,2],len:[1,1],has:[2,2],plural:[2,2],group:[2,2],lower:[1,1]},G=[`day`,`week`,`month`,`year`,`sofar`,`all`],ce=G.concat([`now`,`today`,`shown`,`none`,`true`,`false`,`yes`,`no`,`me`,`these`,`and`,`or`,`not`,`past`,`n`,`it`]),K=e=>({t:`num`,f:e||null}),le={k:`mins`},ue=e=>!!e.f&&/^(at|start|stop)$/.test(e.f.k),de=e=>!!e.f&&e.f.k===`now`,fe=(e,t)=>e.t===t.t?e.f?e:t.f?t:e:e.t===`none`?t:t.t===`none`?e:{t:`any`};function pe(t,n,r){return e(t.keep,n)?e(t.keep[n].map,r)?t.keep[n].map[r]:null:e(t.lists,n)?r===`group`?{id:r,k:`text`}:r===`star`?{id:r,k:`yes`}:t.lists[n].cols.includes(r)?{id:r,k:`any`}:null:null}let me=new WeakMap,he=(e,t,n)=>{let r=me.get(e);return r||me.set(e,r=new Map),r.has(t)||r.set(t,n()),r.get(t)},ge=(t,n)=>e(t.keep,n)?t.keep[n].one:n;function q(e,t,n,i){let a=e=>q(e,t,n,i);switch(e[0]){case`n`:return K();case`s`:return{t:`text`};case`neg`:return a(e[1]);case`not`:return a(e[1]),{t:`yes`};case`if`:return a(e[1]),fe(a(e[2]),a(e[3]));case`op`:{let n=a(e[2]),i=a(e[3]),o=e[1];if(o===`and`||o===`or`)return{t:`yes`};if(o===`=`||o===`!=`||o===`<`||o===`>`||o===`<=`||o===`>=`)return(n.t===`list`||n.t===`days`||i.t===`list`||i.t===`days`)&&r(`a whole list is compared; count or sum it first`),{t:`yes`};if(o===`??`)return n.t===`none`?i:n;for(let e of[n,i])(e.t===`list`||e.t===`days`||e.t===`lines`)&&r(`a whole list is used as a number; count or sum it first`);if(o===`+`&&(n.t===`text`||i.t===`text`))return{t:`text`};for(let e of[n,i])e.t===`thing`&&r(`a whole `+ge(t,e.c)+` is used as a number; ask for one of its parts, as in x.part`);for(let e of[n,i])e.t===`text`&&r(`words are used as a number`);return n.t===`date`&&i.t===`date`?K():n.t===`date`||i.t===`date`?{t:`date`,f:null}:o===`+`||o===`-`?(ue(n)||de(n))&&(ue(i)||de(i))?K(le):ue(n)||de(n)||ue(i)||de(i)?K({k:`at`}):K(n.f||i.f):K()}case`v`:return ye(e[1],t,n,i);case`.`:{let n=a(e[1]);if(n.t===`any`||n.t===`none`)return{t:`any`};n.t!==`thing`&&r(`".`+e[2]+`" is asked of something that has no parts`);let o=pe(t,n.c,e[2]);return o||r(`a `+ge(t,n.c)+` has no "`+e[2]+`"`),_e(o,t,n.c,i)}case`[`:{let o=a(e[1]);return o.t===`days`?(q(e[2],t,{c:null,up:n},i),o):(o.t!==`list`&&r(`[ ] comes after a list, as in `+(Object.keys(t.keep)[0]||`things`)+`[day]`),e[2][0]===`n`&&r(`[ ] holds a test, not a place in the list; use nth, last or first`),q(e[2],t,{c:o.c,up:n,box:!0},i),o)}case`call`:return be(e,t,n,i)}return{t:`any`}}function _e(e,t,n,i){if(e.k===`calc`){let a=n+`.`+e.id;return i||=[],i.includes(a)&&r(`"`+e.id+`" is worked out from itself`),he(t,`.`+a,()=>{let r=q(y(e.f).a,t,{c:n,up:null},i.concat(a));return e.fmt?{t:r.t,f:{k:`calc`,fmt:e.fmt},c:r.c}:r})}return/^(num|money|mins|rate|at|start|stop|time)$/.test(e.k)?K(e):e.k===`date`?{t:`date`,f:e}:e.k===`yes`?{t:`yes`}:e.k===`of`?{t:`thing`,c:e.to}:e.k===`many`?{t:`list`,c:e.to,many:!0}:e.k===`lines`||e.k===`picks`?{t:`lines`}:{t:e.k===`any`?`any`:`text`}}let J=!1;function ve(e,t,n,r){return he(e,`~`+t+`|`+n,()=>{let i=J;J=!1;let a=!1;try{let i=y(e.nums[t]);i.e||(q(i.a,e,{c:n,up:null,root:!0},(r||[]).concat(t)),a=J)}catch{a=!1}return J=i,a})}function ye(t,n,i,a){for(let r=i;r;r=r.up){if(r.vars&&e(r.vars,t))return r.vars[t];if(r.c){let e=pe(n,r.c,t);if(e||t===`n`)return r.root&&(J=!0),e?_e(e,n,r.c,a):K()}}if(t===`me`){let e=null;for(let t=i;t;t=t.up)t.c&&(e=t.c,t.root&&(J=!0));return e||r(`"me" is used where there is no thing in hand`),{t:`thing`,c:e}}if(t===`now`)return K({k:`now`});if(t===`today`||t===`shown`)return{t:`date`};if(t===`none`)return{t:`none`};if(t===`true`||t===`false`||t===`yes`||t===`no`)return{t:`yes`};if(G.includes(t)){let e=i;for(;e&&!e.box;)e=e.up;return e||r(`"`+t+`" is only used inside [ ], as in `+(Object.keys(n.keep)[0]||`things`)+`[`+t+`]`),{t:`yes`}}if(e(n.nums,t)){a||=[],a.includes(t)&&r(`"`+t+`" is worked out from itself`);let e=null,o;for(let r=i;r;r=r.up)!e&&r.c&&ve(n,t,r.c,a)&&(e=r.c,r.root&&(J=!0)),r.vars&&(o=Object.assign({},r.vars,o));let s=y(n.nums[t]);return s.e&&r(s.e),he(n,t+`|`+(e||``)+`|`+(o?JSON.stringify(o):``),()=>q(s.a,n,{c:e,up:null,vars:o},a.concat(t)))}return e(n.setMap,t)?_e(n.setMap[t],n,null,a):e(n.keep,t)||e(n.lists,t)?{t:`list`,c:t}:r(`nothing is called "`+t+`"`)}function be(t,n,i,a){let o=t[1],s=t[2],c=e=>q(e,n,i,a);e(W,o)||r(`"`+o+`( )" is not something a formula can do`),(s.length<W[o][0]||s.length>W[o][1])&&r(`"`+o+`( )" was given `+s.length+(s.length===1?` thing`:` things`)+`, and takes `+W[o][0]+(W[o][1]>W[o][0]?` to `+W[o][1]:``));let l=e=>{let t=c(e);return t.t!==`list`&&t.t!==`days`&&t.t!==`lines`&&r(`"`+o+`( )" needs a list first`),t},u=(e,t)=>q(t,n,e.t===`list`?{c:e.c,up:i}:{c:null,up:i,vars:e.t===`lines`?{it:{t:`text`}}:void 0},a),d=e=>q(e,n,{c:null,up:i},a),f=e=>e[0]===`v`&&/^(week|month|year)$/.test(e[1]);switch(o){case`count`:return l(s[0]),K();case`len`:return c(s[0]),K();case`sum`:case`avg`:{let e=u(l(s[0]),s[1]);return/^(num|any|yes|none)$/.test(e.t)||r(`"`+o+`( )" needs a number to add up`),K(e.f&&!ue(e)&&!de(e)?e.f:null)}case`max`:case`min`:{let e=c(s[0]);if((e.t===`list`||e.t===`days`)&&s.length===2)return u(e,s[1]);let t=e;return s.forEach(e=>{let i=c(e);(i.t===`list`||i.t===`days`)&&r(`"`+o+`( )" of a list needs the number to look at: `+o+`(`+(Object.keys(n.keep)[0]||`list`)+`, number)`),!t.f&&i.f&&(t=i)}),t}case`last`:case`first`:case`best`:case`least`:{let e=l(s[0]);return s[1]&&u(e,s[1]),e.t===`list`?{t:`thing`,c:e.c}:e.t===`lines`?{t:`text`}:{t:`any`}}case`distinct`:case`rank`:return u(l(s[0]),s[1]),K();case`run`:case`longest`:return d(s[0]),s[1]&&c(s[1]),K();case`days`:if(!f(s[0])){let e=c(s[0]);e.t!==`num`&&e.t!==`any`&&r(`days( ) takes a number, week, month or year`)}return{t:`days`};case`past`:return c(s[0]),{t:`yes`};case`mine`:case`open`:{let t=s[0][0]===`v`?s[0][1]:``;if(e(n.keep,t)||r(o+`( ) takes the name of something kept`),o===`open`)return n.keep[t].fields.some(e=>e.k===`stop`)||r(`open( ) is for things with a start and a stop, and `+t+` has none`),{t:`thing`,c:t};let a=!1;for(let e=i;e&&!a;e=e.up)e.c&&(a=n.keep[t].fields.some(t=>(t.k===`of`||t.k===`many`)&&t.to===e.c),a&&e.root&&(J=!0));return a||r(`mine(`+t+`) is used where nothing in hand has `+t+` of its own`),{t:`list`,c:t}}case`since`:return c(s[0]),K(le);case`until`:case`ago`:return c(s[0]),K();case`day`:return c(s[0]),{t:`date`};case`clock`:return c(s[0]),K({k:`time`});case`usual`:return u(l(s[0]),s[1]),K({k:`time`});case`steady`:return u(l(s[0]),s[1]),K(le);case`weekday`:case`month`:case`plural`:case`lower`:return s.forEach(c),{t:`text`};case`group`:return c(s[0]),s[1][0]===`v`&&e(n.lists,s[1][1])||r(`group( ) takes a word and the name of a built-in list`),{t:`text`};case`round`:case`floor`:case`ceil`:case`abs`:case`clamp`:{let e=c(s[0]);return s.slice(1).forEach(c),(e.t===`list`||e.t===`thing`)&&r(`"`+o+`( )" needs a number`),e.t===`num`?e:K()}case`pct`:return s.forEach(c),K({k:`calc`,fmt:`0%`});case`sqrt`:case`sin`:return c(s[0]),K();case`nth`:{let e=l(s[0]);return c(s[1]),e.t===`lines`?{t:`text`}:e.t===`list`?{t:`thing`,c:e.c}:{t:`any`}}case`has`:return s.forEach(c),{t:`yes`};case`if`:return c(s[0]),fe(c(s[1]),s[2]?c(s[2]):{t:`none`})}return{t:`any`}}class xe{constructor(e,t,n,r){this.c=e,this.id=t,this.r=n,r!==void 0&&(this.n=r)}}let Y=e=>e instanceof xe;class Se{constructor(e,t,n){this.P=e,this.S=t,this.now=n||Date.now(),this.today=o(new Date(this.now)),this.day=this.today,this.left=4e6,this.memo=new Map,this.cols=new Map,this.idx=new Map,this.ids=new Map}all(t){let n=this.cols.get(t);return n||(n=[],e(this.P.keep,t)?n=(Array.isArray(this.S.e[t])?this.S.e[t]:[]).map(e=>new xe(t,e.id,e)):e(this.P.lists,t)&&(n=this.P.lists[t].rows.map(e=>new xe(t,e.id,e))),this.cols.set(t,n),n)}byDay(e){let t=this.idx.get(e);return t||(t=new Map,this.all(e).forEach(e=>{let n=X(e,this);if(n){let r=t.get(n);r?r.push(e):t.set(n,[e])}}),this.idx.set(e,t),t)}find(e,t){let n=this.ids.get(e);return n||(n=new Map,this.all(e).forEach(e=>n.set(e.id,e)),this.ids.set(e,n)),n.get(t)||null}}let Ce=(t,n)=>e(t.keep,n)&&t.keep[n].day?t.keep[n].map[t.keep[n].day]:null;function X(e,t){let n=Ce(t.P,e.c);if(!n)return null;let r=n.k===`calc`?Te(e,n.id,t):e.r[n.id];return s(r)?r:typeof r==`number`&&isFinite(r)?o(new Date(n.k===`calc`?r*i:r)):null}function we(e,t){let n=Ce(t.P,e.c),r=(e.r.t||0)/1e14;if(!n)return r;let a=n.k===`calc`?Te(e,n.id,t):e.r[n.id];if(s(a))return l(a)*1440+r;if(typeof a==`number`)return(n.k===`calc`?a:a/i)+r;let o=t.P.keep[e.c].fields.find(e=>e.k===`start`);return o&&typeof e.r[o.id]==`number`?e.r[o.id]/i+r:r}function Te(t,n,r){if(n===`n`&&t.n!==void 0)return t.n;if(e(r.P.lists,t.c)){let r=e(t.r,n)?t.r[n]:null;return r===``?null:r}let a=pe(r.P,t.c,n);if(!a)return null;if(a.k===`calc`){let e=`.`+t.c+`.`+t.id+`.`+n+`|`+r.day;if(r.memo.has(e))return r.memo.get(e);r.memo.set(e,null);let i=$(y(a.f).a,r,{it:t,up:null,day:r.day});return r.memo.set(e,i),i}let o=e(t.r,n)?t.r[n]:null;return o==null||o===``?null:a.k===`at`||a.k===`start`||a.k===`stop`?typeof o==`number`&&isFinite(o)?o/i:null:a.k===`of`?typeof o==`string`?r.find(a.to,o):null:a.k===`many`?(Array.isArray(o)?o:[]).map(e=>{let t=e&&r.find(a.to,e.id);return t?new xe(t.c,t.id,t.r,+e.n||1):null}).filter(Boolean):a.k===`photo`?o?`photo`:null:o}function Ee(t,n){if(e(n.P.lists,t.c))return String(t.r[n.P.lists[t.c].cols[0]]||``);let r=n.P.keep[t.c];if(!r)return``;let i=r.name&&t.r[r.name];if(typeof i==`string`&&i)return i;let a=r.fields.find(e=>e.k===`of`);if(a){let e=Te(t,a.id,n);if(Y(e))return Ee(e,n)}return w(r.one)}function De(e,t,n){return e==null?t==null:t==null?!1:Y(e)&&Y(t)?e.id===t.id&&e.c===t.c:Y(e)?De(Ee(e,n),t,n):Y(t)?De(e,Ee(t,n),n):Array.isArray(e)?e.some(e=>De(e,t,n)):typeof e==`boolean`||typeof t==`boolean`?Z(e)===Z(t):typeof e==`string`&&typeof t==`string`?e.trim().toLowerCase()===t.trim().toLowerCase():e===t}let Z=e=>Array.isArray(e)?e.length>0:typeof e==`string`?e!==``&&e!==`No`:!!e,Q=e=>typeof e==`number`?isFinite(e)?e:null:typeof e==`boolean`?+!!e:null;function Oe(e,t){if(e===`week`){let e=d(t);return[e,u(e,6)]}return e===`month`?[t.slice(0,8)+`01`,t.slice(0,8)+`31`]:e===`year`?[t.slice(0,5)+`01-01`,t.slice(0,5)+`12-31`]:e===`sofar`?[`0000-00-00`,t]:[t,t]}function ke(e,t,n,r){if(t===`all`)return!0;let i=X(e,r);if(!i)return!1;let a=Oe(t,n);return i>=a[0]&&i<=a[1]}function Ae(e,t,n){let r=[],i,a=n;if(typeof e==`string`){let r=Oe(e,n);if(i=r[0],a=r[1]<t.today||t.today<i?r[1]:t.today,(!s(a)||l(a)-l(i)>366)&&(a=n),e===`month`){let e=u(u(i,31).slice(0,8)+`01`,-1);a>e&&(a=e)}}else i=u(n,1-Math.max(0,Math.min(400,Math.round(e||0))));for(let e=i,t=0;e<=a&&t<400;t++,e=u(e,1))r.push({_day:e});return r.days=!0,r}function je(e){if(e[0]===`v`&&G.includes(e[1]))return[e[1],null];if(e[0]===`op`&&e[1]===`and`){let t=je(e[2]);if(t)return[t[0],t[1]?[`op`,`and`,t[1],e[3]]:e[3]];let n=je(e[3]);if(n)return[n[0],n[1]?[`op`,`and`,e[2],n[1]]:e[2]]}return null}let Me=(e,t,n)=>{for(let r=n;r;r=r.up)if(r.it&&r.it.c&&pe(t.P,r.it.c,e))return!0;return!1};function $(t,n,r){if(--n.left<0)return null;switch(t[0]){case`n`:case`s`:return t[1];case`neg`:{let e=Q($(t[1],n,r));return e===null?null:-e}case`not`:return!Z($(t[1],n,r));case`if`:return Z($(t[1],n,r))?$(t[2],n,r):$(t[3],n,r);case`op`:return Ne(t,n,r);case`v`:return Pe(t[1],n,r);case`.`:{let e=$(t[1],n,r);return Y(e)?Te(e,t[2],n):null}case`[`:{let i=t[1],a=i[0]===`v`&&e(n.P.keep,i[1])&&!Me(i[1],n,r)?je(t[2]):null,o,s=t[2];if(a&&a[0]!==`all`){let e=n.byDay(i[1]);if(s=a[1],o=[],a[0]===`day`)o=e.get(r.day)||[];else{let t=Oe(a[0],r.day);e.forEach((e,n)=>{if(n>=t[0]&&n<=t[1])for(let t of e)o.push(t)})}}else o=$(i,n,r);if(!Array.isArray(o)||!s)return Array.isArray(o)?o:null;let c=o.filter(e=>Z(e&&e._day?$(s,n,{it:null,up:r,day:e._day}):$(s,n,{it:e,up:r,day:r.day,box:!0})));return o.days&&(c.days=!0),c}case`call`:return Le(t,n,r)}return null}function Ne(e,t,n){let r=e[1];if(r===`and`)return Z($(e[2],t,n))&&Z($(e[3],t,n));if(r===`or`)return Z($(e[2],t,n))||Z($(e[3],t,n));let i=$(e[2],t,n);if(r===`??`)return i==null||i===``?$(e[3],t,n):i;let a=$(e[3],t,n);if(r===`=`)return De(i,a,t);if(r===`!=`)return!De(i,a,t);if(r===`<`||r===`>`||r===`<=`||r===`>=`){let e=typeof i==`string`&&typeof a==`string`,t=e?i:Q(i),n=e?a:Q(a);return t===null||n===null?!1:r===`<`?t<n:r===`>`?t>n:r===`<=`?t<=n:t>=n}if(s(i)||s(a)){if(s(i)&&s(a))return r===`-`?l(i)-l(a):null;let e=Q(s(i)?a:i);if(e!==null&&(r===`+`||r===`-`))return u(s(i)?i:a,Math.max(-4e4,Math.min(4e4,r===`-`?-e:e)))}if(r===`+`&&(typeof i==`string`||typeof a==`string`)){let e=e=>e==null?``:Y(e)?Ee(e,t):String(e);return e(i)+e(a)}let o=Q(i),c=Q(a);if(o===null||c===null)return null;let d=r===`+`?o+c:r===`-`?o-c:r===`*`?o*c:c?r===`/`?o/c:(o%c+c)%c:null;return d===null||!isFinite(d)?null:d}function Pe(t,n,r){for(let i=r;i;i=i.up){if(i.vars&&e(i.vars,t))return i.vars[t];if(i.it&&i.it.c){if(t===`n`&&i.it.n!==void 0)return i.it.n;if(pe(n.P,i.it.c,t))return Te(i.it,t,n)}}if(t===`now`)return n.now/i;if(t===`today`)return n.today;if(t===`shown`)return r.day;if(t===`none`)return null;if(t===`true`||t===`yes`)return!0;if(t===`false`||t===`no`)return!1;if(t===`me`){let e=null;for(let t=r;t;t=t.up)t.it&&(e=t.it);return e}if(G.includes(t)){for(let e=r;e;e=e.up)if(e.box&&e.it)return ke(e.it,t,e.day,n);return null}if(e(n.P.nums,t)){let e=null,i;for(let a=r;a;a=a.up)!e&&a.it&&a.it.c&&ve(n.P,t,a.it.c)&&(e=a.it),a.vars&&(i=Object.assign({},a.vars,i));let a=i?``:t+`|`+r.day+`|`+(e?e.c+`.`+e.id:``);if(a&&n.memo.has(a))return n.memo.get(a);a&&n.memo.set(a,null);let o=$(y(n.P.nums[t]).a,n,{it:e,up:null,day:r.day,vars:i});return a&&n.memo.set(a,o),o}return e(n.P.setMap,t)?Fe(t,n):e(n.P.keep,t)||e(n.P.lists,t)?n.all(t):null}function Fe(t,n){let r=n.P.setMap[t],a=e(n.S.set,t)?n.S.set[t]:null;return a!=null&&a!==``?r.k===`at`?a/i:r.k===`of`?n.find(r.to,a):a:r.usual===void 0?null:r.usual}function Ie(e,t,n,r,i){for(let a of e){if(t.left<0)return;i(a&&a._day?$(r,t,{it:null,up:n,day:a._day}):$(r,t,Y(a)?{it:a,up:n,day:n.day}:{it:null,up:n,day:n.day,vars:{it:a}}),a)}}function Le(e,t,n){let r=e[1],a=e[2],d=e=>$(a[e],t,n),f=e=>Q(d(e)),m=e=>{let t=d(e);return Array.isArray(t)?t:[]},h=e=>s(e)?e:typeof e==`number`?o(new Date(e*i)):null;switch(r){case`count`:return m(0).length;case`len`:{let e=d(0);return e===null?0:e.length||0}case`sum`:{let e=0;return Ie(m(0),t,n,a[1],t=>{t=Q(t),t!==null&&(e+=t)}),e}case`avg`:{let e=0,r=0;return Ie(m(0),t,n,a[1],t=>{t=Q(t),t!==null&&(e+=t,r++)}),r?e/r:null}case`max`:case`min`:{let e=null,i=t=>{t!=null&&typeof t!=`object`&&typeof t!=`boolean`&&(e===null||(r===`max`?t>e:t<e))&&(e=t)},o=d(0);if(Array.isArray(o))return a[1]&&Ie(o,t,n,a[1],i),e;i(o);for(let e=1;e<a.length;e++)i(d(e));return e}case`last`:case`first`:{let e=m(0);if(!e.length)return null;if(!Y(e[0]))return r===`last`?e[e.length-1]:e[0];let n=null,i=0;for(let a of e){let e=we(a,t);(n===null||(r===`last`?e>=i:e<i))&&(n=a,i=e)}return n}case`best`:case`least`:{let e=null,i=0;return Ie(m(0),t,n,a[1],(t,n)=>{t=Q(t),t!==null&&(e===null||(r===`best`?t>i:t<i))&&(e=n,i=t)}),e}case`distinct`:{let e=new Set;return Ie(m(0),t,n,a[1],t=>{t!=null&&t!==``&&e.add(Y(t)?t.c+`:`+t.id:String(t).toLowerCase())}),e.size}case`rank`:{let e=null;for(let t=n;t&&!e;t=t.up)e=t.it;if(!e)return null;let r=null,i=[];return Ie(m(0),t,n,a[1],(t,n)=>{t=Q(t)||0,i.push(t),Y(n)&&n.id===e.id&&(r=t)}),r===null?null:1+i.filter(e=>e>r).length}case`run`:return Re(a[0],a[1]&&f(1)||0,t,n,n.day).n;case`longest`:return Re(a[0],a[1]&&f(1)||0,t,n,t.today).best;case`days`:return Ae(a[0][0]===`v`&&/^(week|month|year)$/.test(a[0][1])?a[0][1]:f(0),t,n.day);case`past`:{let e=f(0)||0;for(let r=n;r;r=r.up)if(r.box&&r.it){let n=X(r.it,t);return!!n&&n<=r.day&&n>u(r.day,-e)}return null}case`mine`:return Be(a[0][1],t,n);case`open`:return Ve(a[0][1],t);case`since`:{let e=d(0);return s(e)?(l(t.today)-l(e))*1440:typeof e==`number`?t.now/i-e:null}case`until`:{let e=h(d(0));return e?l(e)-l(t.today):null}case`ago`:{let e=h(d(0));return e?l(t.today)-l(e):null}case`day`:return h(d(0));case`clock`:return p(d(0));case`weekday`:{let e=h(d(0));return e?c(e).toLocaleDateString(`en-GB`,{weekday:`long`}):null}case`month`:{let e=h(d(0));return e?c(e).toLocaleDateString(`en-GB`,{month:`long`}):null}case`usual`:case`steady`:{let e=[];if(Ie(m(0),t,n,a[1],t=>{let n=p(t);n!==null&&e.push(n)}),!e.length)return null;let i=0,o=0;e.forEach(e=>{i+=Math.sin(e/1440*2*Math.PI),o+=Math.cos(e/1440*2*Math.PI)});let s=(Math.atan2(i,o)/(2*Math.PI)*1440+1440)%1440;return r===`usual`?s:e.reduce((e,t)=>{let n=Math.abs(t-s);return e+Math.min(n,1440-n)},0)/e.length}case`round`:{let e=f(0),t=a[1]&&f(1)||0;if(e===null)return null;if(t>3)return Math.round(e/t)*t;let n=10**Math.max(0,t);return Math.round(e*n)/n}case`floor`:{let e=f(0);return e===null?null:Math.floor(e+1e-9)}case`ceil`:{let e=f(0);return e===null?null:Math.ceil(e-1e-9)}case`abs`:{let e=f(0);return e===null?null:Math.abs(e)}case`sqrt`:{let e=f(0);return e===null||e<0?null:Math.sqrt(e)}case`sin`:{let e=f(0);return e===null?null:Math.sin(e)}case`clamp`:{let e=f(0),t=f(1),n=f(2);return e===null?null:Math.max(t===null?e:t,Math.min(n===null?e:n,e))}case`if`:return Z(d(0))?d(1):a[2]?d(2):null;case`pct`:{let e=f(0),t=f(1);return e===null||!t?0:e/t*100}case`nth`:{let e=m(0),t=f(1);return e.length&&t!==null?e[(Math.floor(t)%e.length+e.length)%e.length]:null}case`has`:{let e=d(0),n=d(1);return Array.isArray(e)?e.some(e=>De(e,n,t)):typeof e==`string`&&typeof n==`string`&&e.toLowerCase().includes(n.toLowerCase())}case`plural`:{let e=f(0);return e===null?null:F(e,d(1))}case`lower`:{let e=d(0);return e===null?null:(Y(e)?Ee(e,t):String(e)).toLowerCase()}case`group`:return He(d(0),a[1][1],t)}return null}function Re(e,t,n,r,i){let a={n:0,best:0},o=new Map,s=ze(n);if(!s)return a;for(let c=0;s<=i&&c<1500&&n.left>0;c++,s=u(s,1)){if(Z($(e,n,{it:null,up:r,day:s}))){++a.n>a.best&&(a.best=a.n);continue}if(s===n.today)break;let i=d(s),c=o.get(i)||0;a.n&&c<t?o.set(i,c+1):a.n=0}return a}function ze(e){if(e._first!==void 0)return e._first;let t=s(e.S.born)?e.S.born:null;for(let n in e.P.keep)e.byDay(n).forEach((n,r)=>{r<=e.today&&(!t||r<t)&&(t=r)});let n=u(e.today,-1499);return e._first=t&&t<n?n:t}function Be(t,n,r){for(let i=r;i;i=i.up){if(!i.it||!i.it.c)continue;let r=n.P.keep[t].fields.filter(e=>(e.k===`of`||e.k===`many`)&&e.to===i.it.c);if(!r.length)continue;let a=`*`+t+`|`+i.it.c+`.`+i.it.id;if(n.memo.has(a))return n.memo.get(a);let o=i.it.id,s=n.all(t).filter(t=>r.some(n=>{let r=e(t.r,n.id)?t.r[n.id]:null;return n.k===`of`?r===o:Array.isArray(r)&&r.some(e=>e&&e.id===o)}));return n.memo.set(a,s),s}return[]}function Ve(e,t){let n=t.P.keep[e],r=n.fields.find(e=>e.k===`start`),i=n.fields.find(e=>e.k===`stop`);if(!r||!i)return null;let a=t.all(e);for(let e=a.length-1;e>=0;e--)if(typeof a[e].r[r.id]==`number`&&!a[e].r[i.id])return a[e];return null}function He(e,t,n){if(Y(e)&&(e=Ee(e,n)),typeof e!=`string`)return null;let r=n.P.lists[t],i=` `+e.toLowerCase().replace(/[^a-z]+/g,` `)+` `,a=null,o=0;for(let e of r.rows){let t=String(e[r.cols[0]]||``).toLowerCase();t.length>o&&(i.includes(` `+t+` `)||i.includes(` `+t+`s `)||i.includes(` `+t+`es `))&&(a=e.group,o=t.length)}return a}let Ue=(e,t,n,r,i)=>{let a=y(e);return a.e?null:$(a.a,t,{it:n||null,up:null,day:i||t.day,vars:r})},We=e=>{let t={};for(let n in e){let r=e[n];t[n]=Y(r)?{t:`thing`,c:r.c}:Array.isArray(r)?Y(r[0])?{t:`list`,c:r[0].c}:{t:`lines`}:typeof r==`number`?K():s(r)?{t:`date`}:{t:`text`}}return t},Ge=new Map,Ke=(e,t,n,r,i)=>{let a=t+``+(r||``)+``+(i?JSON.stringify(We(i)):``);if(Ge.has(a))return Ge.get(a);let o=null;try{o=q(e,n,{c:r||null,up:null,vars:i?We(i):void 0},[])}catch{o=null}return _(Ge,a,o)},qe=(e,t,n,r)=>{let i=y(e);return i.e?null:Ke(i.a,e,t,n,r)};function Je(e,t,n,r,i){if(e=String(e??``),e.includes(``)){let a=[];return e.split(``).forEach(e=>{let o=Ye(e,t,n,r,i,!0);o.length&&a.push(...a.length?[[`, `,0]]:[],...o)}),a}return Ye(e,t,n,r,i,!1)}function Ye(e,t,n,r,i,a){let o=S(e);if(o.e)return[];let s=[],c=0,l=0;return o.parts.forEach((a,o)=>{if(typeof a==`string`){s.push([a,0]);return}c++;let u=B($(a[0],t,{it:n||null,up:null,day:i||t.day,vars:r}),a[0],a[1],t.P),d=a[1]?null:Ke(a[0],e+``+o,t.P,n?n.c:null,r),f=L(u,a[1],t,d&&d.f);f.length?l++:a[0][0]!==`if`&&(d&&(d.t===`num`||d.t===`date`)||a[1])&&f.push([`–`,0]),s.push(...f)}),c&&(a?l<c:!l)?[]:s}return{Bad:n,bad:r,own:e,isObj:t,ymd:o,isDay:s,dayDate:c,dayNum:l,addDays:u,weekOf:d,span:Oe,clockOf:p,MIN:i,parse:g,treeOf:y,readTpl:S,readField:ee,goodFmt:j,show:L,outOf:B,plural:F,manyOf:re,readShape:se,paint:oe,PAINTS:ie,KINDS:C,RESERVED:ce,FN:W,kindOf:q,kindFor:qe,fieldOf:pe,fieldKind:_e,Thing:xe,isThing:Y,Cx:Se,work:$,get:Te,dayOf:X,whenOf:we,titleOf:Ee,same:De,truthy:Z,num:Q,value:Ue,words:(e,t,n,r,i)=>Je(e,t,n,r,i).map(e=>e[0]).join(``).replace(/\s+/g,` `).replace(/\s+([,.])/g,`$1`).trim(),pieces:Je,openOne:Ve,mine:Be,groupOf:He,setting:Fe,tidy:D,spaced:T,capital:w,hm:N,dayWords:P,inWords:te,p2:a}})(),_=`// The plan core (22 December 2026): reads a description of an app and nothing else. No screens here.
//
// A description is data the AI writes: what is kept, how it adds up, which screens show it, how it looks. This file
//   1. reads the small formula language ("sum(feeds[day], ml)") with its own reader: never eval, never new Function;
//   2. reads the short words a field, a drawing and a format are written in;
//   3. says what kind of answer a formula gives, so a wrong one is found before anything runs;
//   4. works formulas out over what the person has saved, with a limit on how much work one drawing of a screen may do.
// src/lib/planapp.ts checks a whole description with it, kit/plan/engine.js draws with it on the phone, and tests/plan.py
// throws broken and hostile descriptions at both. FORMAT.md is what the AI is told.
const PlanCore = (function () {
  'use strict';

  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  class Bad extends Error {}
  const bad = (why) => { throw new Bad(why); };

  /* ------------------------------------------------------------------ days and times */
  // Moments are saved in milliseconds and read in formulas as minutes, so the time between two of them is in minutes.
  const MIN = 6e4;
  const p2 = (n) => ('0' + n).slice(-2);
  const ymd = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const isDay = (v) => typeof v === 'string' && /^\\d{4}-\\d\\d-\\d\\d$/.test(v);
  const dayDate = (k) => { const p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  const dayNum = (k) => { const p = k.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); };
  const addDays = (k, n) => { const d = dayDate(k); d.setDate(d.getDate() + Math.round(n)); return ymd(d); };
  const weekOf = (k) => addDays(k, -((dayDate(k).getDay() + 6) % 7)); // the Monday
  const minsOfDay = (at) => { const d = new Date(at * MIN); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; };
  const clockOf = (v) => (typeof v !== 'number' ? null : v > 1e5 ? minsOfDay(v) : ((v % 1440) + 1440) % 1440);

  /* ------------------------------------------------------------------ formulas: reading */
  // What can be written: numbers, 'words', names, + - * / %, = != < > <= >=, and or not, a ? b : c, a ?? b, name(...),
  // thing.field, list[test]. A tree of small arrays comes out; nothing is ever run as code.
  const MAX_LEN = 320, MAX_NODES = 110, MAX_DEEP = 24;
  const JOIN = { and: 'and', or: 'or', not: 'not' };
  function lex(src) {
    if (typeof src !== 'string') bad('a formula must be words');
    if (src.length > MAX_LEN) bad('a formula is too long (over ' + MAX_LEN + ' letters)');
    const out = [];
    let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\\s/.test(c)) { i++; continue; }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        const m = /^(\\d+(\\.\\d+)?|\\.\\d+)/.exec(src.slice(i));
        out.push(['n', parseFloat(m[0])]); i += m[0].length; continue;
      }
      if (c === "'") {
        let s = '', j = i + 1, shut = false;
        for (; j < src.length; j++) {
          if (src[j] === '\\\\' && j + 1 < src.length) { s += src[++j]; continue; }
          if (src[j] === "'") { shut = true; break; }
          s += src[j];
        }
        if (!shut) bad('words in quotes are not closed in "' + src.slice(0, 60) + '"');
        out.push(['s', s]); i = j + 1; continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))[0], low = m.toLowerCase();
        out.push(own(JOIN, low) ? ['o', JOIN[low]] : ['v', m]); i += m.length; continue;
      }
      const two = src.slice(i, i + 2);
      if (two === '??' || two === '<=' || two === '>=' || two === '!=') { out.push(['o', two]); i += 2; continue; }
      if (two === '==') { out.push(['o', '=']); i += 2; continue; }
      if (two === '&&') { out.push(['o', 'and']); i += 2; continue; }
      if (two === '||') { out.push(['o', 'or']); i += 2; continue; }
      if (c === '!') { out.push(['o', 'not']); i++; continue; }
      if (c === '\\u2212') { out.push(['o', '-']); i++; continue; }
      if (c === '\\u00d7') { out.push(['o', '*']); i++; continue; }
      if ('+-*/%<>=()[],.?:'.includes(c)) { out.push(['o', c]); i++; continue; }
      bad('"' + c + '" cannot be used in a formula ("' + src.slice(0, 60) + '")');
    }
    return out;
  }
  function parse(src) {
    const t = lex(src);
    let i = 0, nodes = 0, deep = 0;
    const node = (...a) => { if (++nodes > MAX_NODES) bad('a formula does too much at once ("' + src.slice(0, 40) + '")'); return a; };
    const is = (v) => i < t.length && t[i][0] === 'o' && t[i][1] === v;
    const take = (v) => { if (is(v)) { i++; return true; } return false; };
    const need = (v) => { if (!take(v)) bad('"' + v + '" is missing in "' + src.slice(0, 60) + '"'); };
    const down = (f) => { if (++deep > MAX_DEEP) bad('a formula is nested too deep'); const r = f(); deep--; return r; };
    const expr = () => down(() => {
      const c = orr();
      if (take('?')) { const a = expr(); need(':'); const b = expr(); return node('if', c, a, b); }
      return c;
    });
    const orr = () => { let a = and(); while (take('or')) a = node('op', 'or', a, and()); return a; };
    const and = () => { let a = nott(); while (take('and')) a = node('op', 'and', a, nott()); return a; };
    const nott = () => (take('not') ? node('not', down(nott)) : cmp());
    const cmp = () => {
      const a = els();
      for (const o of ['<=', '>=', '!=', '=', '<', '>']) if (take(o)) return node('op', o, a, els());
      return a;
    };
    const els = () => { let a = add(); while (take('??')) a = node('op', '??', a, add()); return a; };
    const add = () => { let a = mul(); for (;;) { if (take('+')) a = node('op', '+', a, mul()); else if (take('-')) a = node('op', '-', a, mul()); else return a; } };
    const mul = () => { let a = un(); for (;;) { if (take('*')) a = node('op', '*', a, un()); else if (take('/')) a = node('op', '/', a, un()); else if (take('%')) a = node('op', '%', a, un()); else return a; } };
    const un = () => (take('-') ? node('neg', down(un)) : post());
    const post = () => {
      let a = prim();
      for (;;) {
        if (take('.')) { const n = t[i++]; if (!n || n[0] !== 'v') bad('a name is missing after "." in "' + src.slice(0, 60) + '"'); a = node('.', a, n[1]); }
        else if (take('[')) { const f = expr(); need(']'); a = node('[', a, f); }
        else return a;
      }
    };
    const prim = () => {
      const x = t[i++];
      if (!x) bad('"' + src.slice(0, 60) + '" stops too early');
      if (x[0] === 'n') return node('n', x[1]);
      if (x[0] === 's') return node('s', x[1]);
      if (x[0] === 'v') {
        if (x[1] === 'past' && t[i] && t[i][0] === 'n') return node('call', 'past', [node('n', t[i++][1])]);
        if (take('(')) {
          const args = [];
          if (!take(')')) { do args.push(expr()); while (take(',')); need(')'); }
          return node('call', x[1], args);
        }
        return node('v', x[1]);
      }
      if (x[1] === '(') { const e = expr(); need(')'); return e; }
      bad('"' + x[1] + '" is out of place in "' + src.slice(0, 60) + '"');
    };
    if (!t.length) bad('a formula is empty');
    const tree = expr();
    if (i < t.length) bad('"' + src.slice(0, 60) + '" goes on after it should have ended');
    return tree;
  }
  const keepIn = (m, k, v) => { if (m.size > 5000) m.clear(); m.set(k, v); return v; };
  const trees = new Map();
  const treeOf = (src) => {
    const r = trees.get(src); if (r) return r;
    try { return keepIn(trees, src, { a: parse(src) }); } catch (e) { return keepIn(trees, src, { e: e instanceof Bad ? e.message : 'not a formula' }); }
  };

  // Words with formulas in them: "Fed {since(at)|hm} ago". Read into pieces: words, or [formula, format].
  const splitBar = (s) => { // the last | that is not inside quotes and not ||
    let q = false, bar = -1;
    for (let k = 0; k < s.length; k++) { if (s[k] === '\\\\' && q) { k++; continue; } if (s[k] === "'") q = !q; else if (s[k] === '|' && !q) { if (s[k + 1] === '|') { k++; continue; } bar = k; } }
    return bar < 0 ? [s.trim(), ''] : [s.slice(0, bar).trim(), s.slice(bar + 1).trim()];
  };
  const tpls = new Map();
  function readTpl(src) {
    const had = tpls.get(src); if (had) return had;
    const r = { parts: [], e: '' };
    let i = 0, word = '';
    while (i < src.length) {
      if (src[i] !== '{') { word += src[i++]; continue; }
      let j = i + 1, q = false;
      for (; j < src.length; j++) { if (src[j] === '\\\\' && q) { j++; continue; } if (src[j] === "'") q = !q; else if (src[j] === '}' && !q) break; }
      if (j >= src.length) { r.e = 'a { is not closed in "' + src.slice(0, 60) + '"'; break; }
      const [f, fmt] = splitBar(src.slice(i + 1, j));
      if (word) { r.parts.push(word); word = ''; }
      const tr = treeOf(f);
      if (tr.e) { r.e = tr.e; break; }
      if (!goodFmt(fmt)) { r.e = '"' + fmt.slice(0, 20) + '" is not a way to write a number'; break; }
      r.parts.push([tr.a, fmt]);
      i = j + 1;
    }
    if (word && !r.e) r.parts.push(word);
    return keepIn(tpls, src, r);
  }

  /* ------------------------------------------------------------------ fields, written in a few words */
  // "Which side: pick Left | Right | Bottle"   "num? ml 10..300 step 10 quick 60 90 120 if side = 'Bottle'"
  // "= water / flour * 100 | 0%" (worked out, never typed). A ? after the kind means it may be left empty.
  const KINDS = ['text', 'note', 'pick', 'picks', 'num', 'money', 'mins', 'rate', 'yes', 'at', 'date', 'time', 'of', 'many', 'lines', 'photo', 'start', 'stop'];
  const capital = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const spaced = (id) => capital(id.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, (m, a, b) => a + ' ' + b.toLowerCase()));
  // Words for the screen: one line, no hidden characters, and no web addresses (a description holds none).
  const ADDRESS = /\\b(?:https?|ftp|wss?):\\/\\/\\S*|\\bwww\\.\\S+|\\b(?:javascript|vbscript)\\s*:|\\bdata:[a-z]+\\/\\S*/gi;
  function tidy(v, max) {
    let s = typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '';
    s = s.slice(0, 2000).replace(/[\\u0000-\\u001f\\u007f-\\u009f\\u200b-\\u200f\\u2028-\\u202e\\u2060-\\u206f\\ufeff]/g, ' ').replace(ADDRESS, '').replace(/\\s+/g, ' ').trim();
    if (s.length > max) { s = s.slice(0, max); const c = s.charCodeAt(s.length - 1); if (c >= 0xd800 && c <= 0xdbff) s = s.slice(0, -1); s = s.trim(); }
    return s;
  }
  const unquote = (s) => s.replace(/^'([\\s\\S]*)'$/, '$1');
  const startsKind = (x) => /^=/.test(x) || (KINDS.includes((/^[a-z]+/.exec(x) || [''])[0]) && /^[a-z]+(\\?|\\s|$)/.test(x));
  function readField(id, src) {
    if (typeof src !== 'string' || !src.trim()) bad('the field "' + id + '" says nothing');
    if (src.length > 900) bad('the field "' + id + '" is too long');
    let s = src.trim(), label = '';
    if (!startsKind(s)) {
      const m = /^([^:|=]{1,48}):\\s*([\\s\\S]+)$/.exec(s);
      if (m && startsKind(m[2].trim())) { label = tidy(m[1], 40); s = m[2].trim(); }
    }
    if (!startsKind(s)) bad('the field "' + id + '" has no kind (such as text, pick, num, money, date): "' + src.slice(0, 40) + '"');
    const f = { id: id, label: label || spaced(id), k: '', opt: false };
    if (s[0] === '=') {
      f.k = 'calc'; [f.f, f.fmt] = splitBar(s.slice(1));
      const tr = treeOf(f.f); if (tr.e) bad(tr.e);
      if (!goodFmt(f.fmt)) bad('"' + f.fmt.slice(0, 20) + '" is not a way to write a number');
      return f;
    }
    f.k = /^[a-z]+/.exec(s)[0]; s = s.slice(f.k.length);
    if (s[0] === '?') { f.opt = true; s = s.slice(1); }
    s = ' ' + s.trim();
    // the parts that may end any field, read from the end: "if <test>", "is <usual answer>", "from <list>"
    const cut = (re, fn) => { const m = re.exec(s); if (m) { s = s.slice(0, m.index); fn(m[1].trim()); } };
    cut(/\\sif\\s([\\s\\S]+)$/, (x) => {
      let tr = treeOf(x); const m = tr.e && /^([\\s\\S]+?)\\sis\\s+([^|]+)$/.exec(x); // "if side = 'Bottle' is last": either way round will do
      if (m && !treeOf(m[1]).e) { f.is = unquote(m[2].trim()); x = m[1].trim(); tr = treeOf(x); }
      if (tr.e) bad(tr.e); f.when = x;
    });
    cut(/\\sis\\s+([^|]+)$/, (x) => { f.is = unquote(x); });
    cut(/\\sfrom\\s+([A-Za-z_][A-Za-z0-9_]*)\\s*$/, (x) => { f.from = x; });
    s = s.trim();
    if (f.k === 'pick' || f.k === 'picks') {
      f.opts = [];
      s.split('|').forEach((o) => { o = tidy(o, 40); if (o === '+') f.more = true; else if (o && !f.opts.includes(o)) f.opts.push(o); });
      f.opts = f.opts.slice(0, 24);
      if (!f.opts.length && !f.more && !f.from) bad('"' + id + '" has nothing to pick from');
      if (!f.opts.length) f.more = true;
    } else if (f.k === 'num' || f.k === 'money' || f.k === 'mins') {
      const m = /(-?\\d+(?:\\.\\d+)?)\\s*\\.\\.\\s*(-?\\d+(?:\\.\\d+)?)/.exec(s);
      if (m) { f.lo = +m[1]; f.hi = +m[2]; if (f.hi <= f.lo) bad('"' + id + '" goes from ' + f.lo + ' to ' + f.hi); s = s.replace(m[0], ' '); }
      const q = /\\bquick((?:\\s+-?\\d+(?:\\.\\d+)?)+)/.exec(s);
      if (q) { f.quick = q[1].trim().split(/\\s+/).map(Number).slice(0, 6); s = s.replace(q[0], ' '); }
      const st = /\\bstep\\s+(\\d+(?:\\.\\d+)?)/.exec(s);
      if (st) { f.step = Math.max(0.01, +st[1]); s = s.replace(st[0], ' '); }
      if (/\\bsigned\\b/.test(s)) { f.signed = true; s = s.replace(/\\bsigned\\b/, ' '); }
      const u = tidy(s, 14);
      if (f.k === 'money') f.unit = /^[£$€]$/.test(u) ? u : '£'; else if (f.k === 'num' && u) f.unit = u;
    } else if (f.k === 'rate') {
      const m = /^(\\d+)?\\s*([\\s\\S]*)$/.exec(s); f.max = Math.max(3, Math.min(10, +(m[1] || 5)));
      f.ends = (m[2] || '').split('|').map((x) => tidy(x, 14)).filter(Boolean).slice(0, 2);
    } else if (f.k === 'of' || f.k === 'many') {
      const m = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(s); if (!m) bad('"' + id + '" does not say what it is one of'); f.to = m[1];
    } else if (f.k === 'text' || f.k === 'note' || f.k === 'lines') { const h = tidy(unquote(s), 60); if (h) f.hint = h; }
    return f;
  }

  /* ------------------------------------------------------------------ formats */
  // hm 2h 14m · timer 12:04 · clock 22:45 · day Tue 15 Dec · date 15 December · in "in 12 days" · ago · days · % · £ · 0.0 kg · +£0
  const FMT = /^([+]?)([£$€]?)(0(?:\\.0{1,2})?)?\\s*(%|[^\\d%+£$€{}|<>][^{}|<>]{0,14})?$/;
  const goodFmt = (s) => !s || /^(hm|timer|clock|day|date|in|ago|days)$/.test(s) || (FMT.test(s) && s.length < 20);
  const commas = (n, dp) => n.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const hm = (m) => { const neg = m < 0 ? '\\u2212' : ''; m = Math.round(Math.abs(m)); const h = Math.floor(m / 60), r = m % 60; return h ? [[neg + h, 0], ['h', 1]].concat(r ? [[' ' + r, 0], ['m', 1]] : []) : [[neg + r, 0], ['m', 1]]; };
  function dayWords(k, today, long) {
    const n = dayNum(k) - dayNum(today);
    if (!long && n === 0) return 'Today'; if (!long && n === -1) return 'Yesterday'; if (!long && n === 1) return 'Tomorrow';
    const o = long ? { day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' };
    if (k.slice(0, 4) !== today.slice(0, 4) && Math.abs(n) > 200) o.year = 'numeric';
    return dayDate(k).toLocaleDateString('en-GB', o).replace(',', '');
  }
  const inWords = (n) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 0 ? 'in ' + commas(n, 0) + ' days' : commas(-n, 0) + ' days ago');
  const agoWords = (m) => (m < 1 ? 'just now' : m < 60 ? Math.floor(m) + ' min ago' : m < 1440 ? hm(m).map((x) => x[0]).join('') + ' ago' : m < 2880 ? 'yesterday' : Math.floor(m / 1440) + ' days ago');
  const plural = (n, w) => {
    n = Math.round(n * 10) / 10; w = String(w || '');
    if (n === 1) return '1 ' + w;
    return commas(n, n % 1 ? 1 : 0) + ' ' + manyOf(w);
  };
  const manyOf = (w) => (/^(sheep|fish|species|series)$/i.test(w) ? w : /(s|x|z|ch|sh)$/i.test(w) ? w + 'es' : /[^aeiou]y$/i.test(w) ? w.slice(0, -1) + 'ies' : w + 's');
  const tidyDp = (a) => (a % 1 ? (Math.abs((a * 10) % 1) < 0.001 || Math.abs((a * 10) % 1) > 0.999 || a >= 10 ? 1 : 2) : 0);
  // The pieces of a value for the screen: [words, is a unit]. Units are set smaller beside a big number.
  function show(v, fmt, cx, f) {
    if (v === null || v === undefined || (typeof v === 'number' && !isFinite(v))) return [];
    fmt = fmt || (f && f.fmt) || '';
    if (isThing(v)) return [[titleOf(v, cx), 0]];
    if (Array.isArray(v)) { const w = v.map((x) => (isThing(x) ? titleOf(x, cx) : typeof x === 'object' ? '' : String(x))).filter(Boolean); return w.length ? [[w.slice(0, 12).join(', '), 0]] : []; }
    if (typeof v === 'boolean') return [[v ? 'Yes' : 'No', 0]];
    if (typeof v === 'string') {
      if (!isDay(v)) return v ? [[v, 0]] : [];
      const n = dayNum(v) - dayNum(cx.today);
      if (fmt === 'date') return [[dayWords(v, cx.today, true), 0]];
      if (fmt === 'in') return [[inWords(n), 0]];
      if (fmt === 'ago') return [[inWords(n), 0]];
      return [[dayWords(v, cx.today), 0]];
    }
    if (!fmt && f) {
      if (f.k === 'money') fmt = (f.signed ? '+' : '') + f.unit;
      else if (f.k === 'mins') fmt = 'hm';
      else if (f.k === 'at' || f.k === 'start' || f.k === 'stop' || f.k === 'time' || f.k === 'now') fmt = 'clock';
      else if (f.k === 'rate') return [[commas(v, v % 1 ? 1 : 0), 0], ['/' + f.max, 1]];
      else if (f.k === 'num' && f.unit) { const a = Math.abs(v); return [[(v < 0 ? '\\u2212' : f.signed && v > 0 ? '+' : '') + commas(a, tidyDp(a)), 0], [(f.unit === '%' ? '' : ' ') + f.unit, 1]]; }
    }
    if (fmt === 'hm') return hm(v);
    if (fmt === 'timer') { const s = Math.max(0, Math.floor(v * 60)), h = Math.floor(s / 3600); return [[(h ? h + ':' + p2(Math.floor((s % 3600) / 60)) : Math.floor(s / 60)) + ':' + p2(s % 60), 0]]; }
    if (fmt === 'clock') { const c = Math.round(clockOf(v)) % 1440; return [[p2(Math.floor(c / 60)) + ':' + p2(c % 60), 0]]; }
    if (fmt === 'day' || fmt === 'date') return v > 1e5 ? [[dayWords(ymd(new Date(v * MIN)), cx.today, fmt === 'date'), 0]] : [[commas(v, 0), 0]];
    if (fmt === 'in') return [[inWords(v > 1e5 ? dayNum(ymd(new Date(v * MIN))) - dayNum(cx.today) : Math.round(v)), 0]];
    if (fmt === 'days') return [[plural(Math.round(v), 'day'), 0]];
    if (fmt === 'ago') return [[agoWords(v > 1e5 ? cx.now / MIN - v : v), 0]];
    const m = FMT.exec(fmt) || ['', '', '', '', ''], a = Math.abs(v);
    const dp = m[3] ? (m[3].split('.')[1] || '').length : m[2] ? (Math.abs(a - Math.round(a)) < 0.005 ? 0 : 2) : m[4] === '%' ? 0 : tidyDp(a);
    const n = commas(+a.toFixed(dp), dp), nil = +a.toFixed(dp) === 0, sign = nil ? '' : v < 0 ? '\\u2212' : m[1] ? '+' : '';
    const out = m[2] ? [[sign + m[2], 1], [n, 0]] : [[sign + n, 0]];
    if (m[4]) out.push([m[4] === '%' ? '%' : ' ' + m[4].trim(), 1]);
    return out;
  }

  // "saved / target" written with % is a share of one, so it is shown out of a hundred; pct(a, b) is out of a hundred already.
  // Without this a half read as "1%", which is the kind of wrong number nobody notices.
  const hundred = (t) => (t[0] === 'n' && t[1] === 100) || (t[0] === 'op' && t[1] === '*' && (hundred(t[2]) || hundred(t[3])));
  function ofOne(t, P, deep) {
    if (deep > 6) return false; const in1 = (x) => ofOne(x, P, deep + 1);
    if (t[0] === 'v' && own(P.nums, t[1])) { const q = treeOf(P.nums[t[1]]); return !q.e && in1(q.a); }
    if (t[0] === 'op') return t[1] === '/' ? !hundred(t[2]) && !hundred(t[3]) : t[1] === '??' && in1(t[2]);
    if (t[0] === 'if') return in1(t[2]) || in1(t[3]);
    return t[0] === 'call' && /^(avg|min|max|clamp|round)$/.test(t[1]) && t[2].some(in1);
  }
  const outOf = (v, tree, fmt, P) => (typeof v === 'number' && /%$/.test(fmt || '') && tree && ofOne(tree, P, 0) ? v * 100 : v);

  /* ------------------------------------------------------------------ drawings, as shapes in words */
  // "circle 120 80 20 accent breathe"   "path M0 160 Q90 130 190 150 V200 H0Z ink/.2"   "rect 0 {200-120*full} 90 200 #e9c98f in jar"
  const PATHY = /^[MmLlHhVvCcSsQqTtAaZz0-9.,-]+$/;
  const PAINTS = ['accent', 'ink', 'quiet', 'page', 'card', 'soft', 'second', 'line', 'good', 'warn', 'bad', 'white', 'black', 'band', 'none'];
  const LIFE = ['sway', 'swing', 'bob', 'twinkle', 'breathe', 'blink', 'heave', 'wave', 'orbit'];
  const NEEDS = { rect: 4, circle: 3, oval: 4, line: 4, text: 2, path: 0, beads: 2 };
  function bits(s) { // split at spaces, keeping {formulas} and 'words' whole
    const out = []; let w = '', q = false, b = 0;
    for (const c of s) {
      if (c === "'" && !b) q = !q;
      if (!q && c === '{') b++;
      if (!q && c === '}') b--;
      if (/\\s/.test(c) && !q && b <= 0) { if (w) out.push(w); w = ''; } else w += c;
    }
    if (w) out.push(w);
    return out;
  }
  function paint(x) {
    const m = /^(#[0-9a-f]{3}(?:[0-9a-f]{3})?|[a-z]+)(?:\\/(\\d*\\.?\\d+))?$/i.exec(x || ''); if (!m) return null;
    const c = m[1].toLowerCase(); if (c[0] !== '#' && !PAINTS.includes(c)) return null;
    return [c, m[2] ? Math.max(0, Math.min(1, +m[2])) : 1];
  }
  function readShape(src) {
    if (typeof src !== 'string' || src.length > 1400) bad('a shape is not words, or is too long');
    const w = bits(src.trim()); let i = 0;
    const s = { k: w[i++], n: [], a: {} };
    if (s.k === 'clip') { s.name = w[i++]; if (!/^[a-z][a-z0-9]{0,12}$/.test(s.name || '')) bad('a clip has no name'); s.clip = true; s.k = w[i++]; }
    if (!own(NEEDS, s.k)) bad('"' + String(s.k).slice(0, 20) + '" is not a shape (rect, circle, oval, line, path, beads, text, clip)');
    const num = (x) => {
      if (/^-?(\\d+\\.?\\d*|\\.\\d+)$/.test(x || '')) return Math.max(-5000, Math.min(5000, +x));
      const m = /^\\{([\\s\\S]+)\\}$/.exec(x || ''); if (m) { const tr = treeOf(m[1]); if (tr.e) bad(tr.e); return { f: m[1] }; }
      return bad('a number is missing in the shape "' + src.slice(0, 40) + '"');
    };
    for (let k = 0; k < NEEDS[s.k]; k++) s.n.push(num(w[i++]));
    if (s.k === 'text') { const m = /^'([\\s\\S]*)'$/.exec(w[i++] || ''); if (!m) bad('a text shape has no words in quotes'); const r = readTpl(m[1]); if (r.e) bad(r.e); s.words = m[1].slice(0, 120); s.size = num(w[i++]); }
    if (s.k === 'rect' && /^(\\d|\\{|\\.)/.test(w[i] || '')) s.r = num(w[i++]);
    if (s.k === 'path' || s.k === 'beads') { let d = ''; while (i < w.length && PATHY.test(w[i])) d += (d ? ' ' : '') + w[i++]; if (!/^[Mm]/.test(d)) bad('a path must start with M in "' + src.slice(0, 40) + '"'); s.d = d; }
    if (s.clip) return s;
    s.fill = paint(w[i]); if (s.fill) i++; else if (s.k === 'line') s.fill = ['none', 1]; else bad('a shape has no colour in "' + src.slice(0, 40) + '"');
    while (i < w.length) {
      const a = w[i++];
      if (a === 'stroke') { const p = paint(w[i++]); if (!p) bad('stroke needs a colour'); s.a.stroke = p; s.a.sw = num(w[i++]); }
      else if (a === 'move') s.a.move = [num(w[i++]), num(w[i++])];
      else if (a === 'turn') s.a.turn = [num(w[i++]), num(w[i++]), num(w[i++])];
      else if (a === 'grow') s.a.grow = [num(w[i++]), num(w[i++]), num(w[i++])];
      else if (a === 'op') s.a.op = num(w[i++]);
      else if (a === 'if') s.a.show = num(w[i++]);
      else if (a === 'lit') { s.a.lit = num(w[i++]); const p = paint(w[i]); if (p) { s.a.off = p; i++; } }
      else if (a === 'in') { s.a.clip = w[i++]; if (!/^[a-z][a-z0-9]{0,12}$/.test(s.a.clip || '')) bad('"in" needs the name of a clip'); }
      else if (a === 'mid' || a === 'end') s.a.anchor = a === 'mid' ? 'middle' : 'end';
      else if (a === 'bold') s.a.bold = true;
      else if (LIFE.includes(a)) s.a.life = a;
      else bad('"' + a.slice(0, 20) + '" is not something a shape can do');
    }
    return s;
  }

  /* ------------------------------------------------------------------ what kind of answer a formula gives (checked before anything runs) */
  // P is a cleaned description: keep {id: {one, map, fields, day, name}}, lists {id: {cols, rows}}, nums {id: formula}, setMap {id: field}.
  const FN = { // what a formula can do, with the fewest and most things in its brackets
    count: [1, 1], sum: [2, 2], avg: [2, 2], max: [1, 6], min: [1, 6], last: [1, 1], first: [1, 1], best: [2, 2], least: [2, 2], distinct: [2, 2], rank: [2, 2],
    run: [1, 2], longest: [1, 2], days: [1, 1], past: [1, 1], mine: [1, 1], open: [1, 1],
    since: [1, 1], until: [1, 1], ago: [1, 1], day: [1, 1], clock: [1, 1], weekday: [1, 1], month: [1, 1], usual: [2, 2], steady: [2, 2],
    round: [1, 2], floor: [1, 1], ceil: [1, 1], abs: [1, 1], sqrt: [1, 1], sin: [1, 1], clamp: [3, 3], if: [2, 3], pct: [2, 2],
    nth: [2, 2], len: [1, 1], has: [2, 2], plural: [2, 2], group: [2, 2], lower: [1, 1],
  };
  const PERIODS = ['day', 'week', 'month', 'year', 'sofar', 'all'];
  const RESERVED = PERIODS.concat(['now', 'today', 'shown', 'none', 'true', 'false', 'yes', 'no', 'me', 'these', 'and', 'or', 'not', 'past', 'n', 'it']);
  const N = (f) => ({ t: 'num', f: f || null });
  const MINS = { k: 'mins' }, isAt = (z) => !!z.f && /^(at|start|stop)$/.test(z.f.k), isNow = (z) => !!z.f && z.f.k === 'now';
  const either = (x, y) => (x.t === y.t ? (x.f ? x : y.f ? y : x) : x.t === 'none' ? y : y.t === 'none' ? x : { t: 'any' });
  function fieldOf(P, c, id) {
    if (own(P.keep, c)) return own(P.keep[c].map, id) ? P.keep[c].map[id] : null;
    if (own(P.lists, c)) return id === 'group' ? { id: id, k: 'text' } : id === 'star' ? { id: id, k: 'yes' } : P.lists[c].cols.includes(id) ? { id: id, k: 'any' } : null;
    return null;
  }
  // What each sum and worked-out field gives is kept once found: a sum made of a sum made of a sum, seventy deep and used
  // twice each time, would otherwise be read more times than there are seconds in a year.
  const known = new WeakMap();
  const once = (P, key, fn) => { let m = known.get(P); if (!m) known.set(P, (m = new Map())); if (!m.has(key)) m.set(key, fn()); return m.get(key); };
  const nameOf = (P, c) => (own(P.keep, c) ? P.keep[c].one : c);
  // sc: {c: the kind of thing in hand, up: the scope outside it, box: inside [ ], vars: extra names}
  function kindOf(a, P, sc, seen) {
    const go = (x) => kindOf(x, P, sc, seen);
    switch (a[0]) {
      case 'n': return N();
      case 's': return { t: 'text' };
      case 'neg': return go(a[1]);
      case 'not': go(a[1]); return { t: 'yes' };
      case 'if': go(a[1]); return either(go(a[2]), go(a[3]));
      case 'op': {
        const x = go(a[2]), y = go(a[3]), o = a[1];
        if (o === 'and' || o === 'or') return { t: 'yes' };
        if (o === '=' || o === '!=' || o === '<' || o === '>' || o === '<=' || o === '>=') { if (x.t === 'list' || x.t === 'days' || y.t === 'list' || y.t === 'days') bad('a whole list is compared; count or sum it first'); return { t: 'yes' }; }
        if (o === '??') return x.t === 'none' ? y : x;
        for (const z of [x, y]) if (z.t === 'list' || z.t === 'days' || z.t === 'lines') bad('a whole list is used as a number; count or sum it first');
        if (o === '+' && (x.t === 'text' || y.t === 'text')) return { t: 'text' };
        for (const z of [x, y]) if (z.t === 'thing') bad('a whole ' + nameOf(P, z.c) + ' is used as a number; ask for one of its parts, as in x.part');
        for (const z of [x, y]) if (z.t === 'text') bad('words are used as a number');
        if (x.t === 'date' && y.t === 'date') return N();
        if (x.t === 'date' || y.t === 'date') return { t: 'date', f: null };
        if (o === '+' || o === '-') {
          if ((isAt(x) || isNow(x)) && (isAt(y) || isNow(y))) return N(MINS);
          if (isAt(x) || isNow(x) || isAt(y) || isNow(y)) return N({ k: 'at' });
          return N(x.f || y.f);
        }
        return N();
      }
      case 'v': return nameKind(a[1], P, sc, seen);
      case '.': {
        const x = go(a[1]);
        if (x.t === 'any' || x.t === 'none') return { t: 'any' };
        if (x.t !== 'thing') bad('".' + a[2] + '" is asked of something that has no parts');
        const f = fieldOf(P, x.c, a[2]); if (!f) bad('a ' + nameOf(P, x.c) + ' has no "' + a[2] + '"');
        return fieldKind(f, P, x.c, seen);
      }
      case '[': {
        const x = go(a[1]);
        if (x.t === 'days') { kindOf(a[2], P, { c: null, up: sc }, seen); return x; }
        if (x.t !== 'list') bad('[ ] comes after a list, as in ' + (Object.keys(P.keep)[0] || 'things') + '[day]');
        if (a[2][0] === 'n') bad('[ ] holds a test, not a place in the list; use nth, last or first');
        kindOf(a[2], P, { c: x.c, up: sc, box: true }, seen);
        return x;
      }
      case 'call': return callKind(a, P, sc, seen);
    }
    return { t: 'any' };
  }
  function fieldKind(f, P, c, seen) {
    if (f.k === 'calc') {
      const key = c + '.' + f.id; seen = seen || [];
      if (seen.includes(key)) bad('"' + f.id + '" is worked out from itself');
      return once(P, '.' + key, () => { const r = kindOf(treeOf(f.f).a, P, { c: c, up: null }, seen.concat(key)); return f.fmt ? { t: r.t, f: { k: 'calc', fmt: f.fmt }, c: r.c } : r; });
    }
    if (/^(num|money|mins|rate|at|start|stop|time)$/.test(f.k)) return N(f);
    if (f.k === 'date') return { t: 'date', f: f };
    if (f.k === 'yes') return { t: 'yes' };
    if (f.k === 'of') return { t: 'thing', c: f.to };
    if (f.k === 'many') return { t: 'list', c: f.to, many: true };
    if (f.k === 'lines' || f.k === 'picks') return { t: 'lines' };
    return { t: f.k === 'any' ? 'any' : 'text' };
  }
  // A sum with a name ("what this child has had spent on them") is about the nearest thing in hand that it says something
  // about: inside max(subjects, tot) that is each subject in turn, not the one whose row is being drawn. (22 December: every
  // bar in the revision app read as full, because each subject was held against itself.) What it says something about is
  // found by reading it once with that kind of thing in hand and noting whether the thing was used.
  let touch = false;
  function leans(P, id, c, seen) {
    return once(P, '~' + id + '|' + c, () => { const was = touch; touch = false; let r = false; try { const t = treeOf(P.nums[id]); if (!t.e) { kindOf(t.a, P, { c: c, up: null, root: true }, (seen || []).concat(id)); r = touch; } } catch (e) { r = false; } touch = was; return r; });
  }
  function nameKind(id, P, sc, seen) {
    for (let s = sc; s; s = s.up) {
      if (s.vars && own(s.vars, id)) return s.vars[id];
      if (s.c) { const f = fieldOf(P, s.c, id); if (f || id === 'n') { if (s.root) touch = true; return f ? fieldKind(f, P, s.c, seen) : N(); } }
    }
    if (id === 'me') { let c = null; for (let s = sc; s; s = s.up) if (s.c) { c = s.c; if (s.root) touch = true; } if (!c) bad('"me" is used where there is no thing in hand'); return { t: 'thing', c: c }; }
    if (id === 'now') return N({ k: 'now' });
    if (id === 'today' || id === 'shown') return { t: 'date' };
    if (id === 'none') return { t: 'none' };
    if (id === 'true' || id === 'false' || id === 'yes' || id === 'no') return { t: 'yes' };
    if (PERIODS.includes(id)) { let s = sc; while (s && !s.box) s = s.up; if (!s) bad('"' + id + '" is only used inside [ ], as in ' + (Object.keys(P.keep)[0] || 'things') + '[' + id + ']'); return { t: 'yes' }; }
    if (own(P.nums, id)) {
      seen = seen || []; if (seen.includes(id)) bad('"' + id + '" is worked out from itself');
      let c = null, vars; for (let s = sc; s; s = s.up) { if (!c && s.c && leans(P, id, s.c, seen)) { c = s.c; if (s.root) touch = true; } if (s.vars) vars = Object.assign({}, s.vars, vars); }
      const tr = treeOf(P.nums[id]); if (tr.e) bad(tr.e);
      return once(P, id + '|' + (c || '') + '|' + (vars ? JSON.stringify(vars) : ''), () => kindOf(tr.a, P, { c: c, up: null, vars: vars }, seen.concat(id)));
    }
    if (own(P.setMap, id)) return fieldKind(P.setMap[id], P, null, seen);
    if (own(P.keep, id) || own(P.lists, id)) return { t: 'list', c: id };
    return bad('nothing is called "' + id + '"');
  }
  function callKind(a, P, sc, seen) {
    const f = a[1], g = a[2], go = (x) => kindOf(x, P, sc, seen);
    if (!own(FN, f)) bad('"' + f + '( )" is not something a formula can do');
    if (g.length < FN[f][0] || g.length > FN[f][1]) bad('"' + f + '( )" was given ' + g.length + (g.length === 1 ? ' thing' : ' things') + ', and takes ' + FN[f][0] + (FN[f][1] > FN[f][0] ? ' to ' + FN[f][1] : ''));
    const list = (x) => { const k = go(x); if (k.t !== 'list' && k.t !== 'days' && k.t !== 'lines') bad('"' + f + '( )" needs a list first'); return k; };
    const inside = (k, x) => kindOf(x, P, k.t === 'list' ? { c: k.c, up: sc } : { c: null, up: sc, vars: k.t === 'lines' ? { it: { t: 'text' } } : undefined }, seen);
    const perDay = (x) => kindOf(x, P, { c: null, up: sc }, seen);
    const isSpan = (x) => x[0] === 'v' && /^(week|month|year)$/.test(x[1]);
    switch (f) {
      case 'count': list(g[0]); return N();
      case 'len': go(g[0]); return N();
      case 'sum': case 'avg': { const v = inside(list(g[0]), g[1]); if (!/^(num|any|yes|none)$/.test(v.t)) bad('"' + f + '( )" needs a number to add up'); return N(v.f && !isAt(v) && !isNow(v) ? v.f : null); }
      case 'max': case 'min': {
        const k = go(g[0]);
        if ((k.t === 'list' || k.t === 'days') && g.length === 2) return inside(k, g[1]);
        let out = k; g.forEach((x) => { const y = go(x); if (y.t === 'list' || y.t === 'days') bad('"' + f + '( )" of a list needs the number to look at: ' + f + '(' + (Object.keys(P.keep)[0] || 'list') + ', number)'); if (!out.f && y.f) out = y; });
        return out;
      }
      case 'last': case 'first': case 'best': case 'least': { const k = list(g[0]); if (g[1]) inside(k, g[1]); return k.t === 'list' ? { t: 'thing', c: k.c } : k.t === 'lines' ? { t: 'text' } : { t: 'any' }; }
      case 'distinct': case 'rank': inside(list(g[0]), g[1]); return N();
      case 'run': case 'longest': perDay(g[0]); if (g[1]) go(g[1]); return N();
      case 'days': if (!isSpan(g[0])) { const k = go(g[0]); if (k.t !== 'num' && k.t !== 'any') bad('days( ) takes a number, week, month or year'); } return { t: 'days' };
      case 'past': go(g[0]); return { t: 'yes' };
      case 'mine': case 'open': {
        const c = g[0][0] === 'v' ? g[0][1] : ''; if (!own(P.keep, c)) bad(f + '( ) takes the name of something kept');
        if (f === 'open') { if (!P.keep[c].fields.some((x) => x.k === 'stop')) bad('open( ) is for things with a start and a stop, and ' + c + ' has none'); return { t: 'thing', c: c }; }
        let ok = false; for (let s = sc; s && !ok; s = s.up) if (s.c) { ok = P.keep[c].fields.some((x) => (x.k === 'of' || x.k === 'many') && x.to === s.c); if (ok && s.root) touch = true; }
        if (!ok) bad('mine(' + c + ') is used where nothing in hand has ' + c + ' of its own');
        return { t: 'list', c: c };
      }
      case 'since': go(g[0]); return N(MINS);
      case 'until': case 'ago': go(g[0]); return N();
      case 'day': go(g[0]); return { t: 'date' };
      case 'clock': go(g[0]); return N({ k: 'time' });
      case 'usual': inside(list(g[0]), g[1]); return N({ k: 'time' });
      case 'steady': inside(list(g[0]), g[1]); return N(MINS);
      case 'weekday': case 'month': case 'plural': case 'lower': g.forEach(go); return { t: 'text' };
      case 'group': go(g[0]); if (g[1][0] !== 'v' || !own(P.lists, g[1][1])) bad('group( ) takes a word and the name of a built-in list'); return { t: 'text' };
      case 'round': case 'floor': case 'ceil': case 'abs': case 'clamp': { const k = go(g[0]); g.slice(1).forEach(go); if (k.t === 'list' || k.t === 'thing') bad('"' + f + '( )" needs a number'); return k.t === 'num' ? k : N(); }
      case 'pct': g.forEach(go); return N({ k: 'calc', fmt: '0%' });
      case 'sqrt': case 'sin': go(g[0]); return N();
      case 'nth': { const k = list(g[0]); go(g[1]); return k.t === 'lines' ? { t: 'text' } : k.t === 'list' ? { t: 'thing', c: k.c } : { t: 'any' }; }
      case 'has': g.forEach(go); return { t: 'yes' };
      case 'if': go(g[0]); return either(go(g[1]), g[2] ? go(g[2]) : { t: 'none' });
    }
    return { t: 'any' };
  }

  /* ------------------------------------------------------------------ working a formula out */
  // A thing on the screen: {c: what kind, id, r: what is saved for it, n: how many (in a "many" field)}.
  class Thing { constructor(c, id, r, n) { this.c = c; this.id = id; this.r = r; if (n !== undefined) this.n = n; } }
  const isThing = (v) => v instanceof Thing;
  // Steps one drawing of the screen may take: far more than years of entries need, and a stop for a formula that never ends.
  const WORK = 4e6;
  class Cx {
    constructor(P, S, now) { this.P = P; this.S = S; this.now = now || Date.now(); this.today = ymd(new Date(this.now)); this.day = this.today; this.left = WORK; this.memo = new Map(); this.cols = new Map(); this.idx = new Map(); this.ids = new Map(); }
    all(c) {
      let out = this.cols.get(c); if (out) return out; out = [];
      if (own(this.P.keep, c)) out = (Array.isArray(this.S.e[c]) ? this.S.e[c] : []).map((r) => new Thing(c, r.id, r));
      else if (own(this.P.lists, c)) out = this.P.lists[c].rows.map((r) => new Thing(c, r.id, r));
      this.cols.set(c, out); return out;
    }
    byDay(c) {
      let m = this.idx.get(c); if (m) return m; m = new Map();
      this.all(c).forEach((x) => { const d = dayOf(x, this); if (d) { const l = m.get(d); if (l) l.push(x); else m.set(d, [x]); } });
      this.idx.set(c, m); return m;
    }
    find(c, id) { let m = this.ids.get(c); if (!m) { m = new Map(); this.all(c).forEach((x) => m.set(x.id, x)); this.ids.set(c, m); } return m.get(id) || null; }
  }
  const dayField = (P, c) => (own(P.keep, c) && P.keep[c].day ? P.keep[c].map[P.keep[c].day] : null);
  function dayOf(x, cx) {
    const f = dayField(cx.P, x.c); if (!f) return null;
    const v = f.k === 'calc' ? get(x, f.id, cx) : x.r[f.id];
    if (isDay(v)) return v;
    return typeof v === 'number' && isFinite(v) ? ymd(new Date(f.k === 'calc' ? v * MIN : v)) : null;
  }
  function whenOf(x, cx) { // a number to put things in order by: the moment or the day, then when it was written down
    const f = dayField(cx.P, x.c), t = +(x.r.t || 0) / 1e14; if (!f) return t;
    const v = f.k === 'calc' ? get(x, f.id, cx) : x.r[f.id];
    if (isDay(v)) return dayNum(v) * 1440 + t;
    if (typeof v === 'number') return (f.k === 'calc' ? v : v / MIN) + t;
    const o = cx.P.keep[x.c].fields.find((q) => q.k === 'start'); // still running: placed by when it started
    return o && typeof x.r[o.id] === 'number' ? x.r[o.id] / MIN + t : t;
  }
  function get(x, id, cx) {
    if (id === 'n' && x.n !== undefined) return x.n;
    if (own(cx.P.lists, x.c)) { const v = own(x.r, id) ? x.r[id] : null; return v === '' ? null : v; }
    const f = fieldOf(cx.P, x.c, id); if (!f) return null;
    if (f.k === 'calc') {
      const key = '.' + x.c + '.' + x.id + '.' + id + '|' + cx.day; if (cx.memo.has(key)) return cx.memo.get(key);
      cx.memo.set(key, null); const v = work(treeOf(f.f).a, cx, { it: x, up: null, day: cx.day }); cx.memo.set(key, v); return v;
    }
    const v = own(x.r, id) ? x.r[id] : null;
    if (v === undefined || v === null || v === '') return null;
    if (f.k === 'at' || f.k === 'start' || f.k === 'stop') return typeof v === 'number' && isFinite(v) ? v / MIN : null;
    if (f.k === 'of') return typeof v === 'string' ? cx.find(f.to, v) : null;
    if (f.k === 'many') return (Array.isArray(v) ? v : []).map((q) => { const y = q && cx.find(f.to, q.id); return y ? new Thing(y.c, y.id, y.r, +q.n || 1) : null; }).filter(Boolean);
    if (f.k === 'photo') return v ? 'photo' : null;
    return v;
  }
  function titleOf(x, cx) {
    if (own(cx.P.lists, x.c)) return String(x.r[cx.P.lists[x.c].cols[0]] || '');
    const K = cx.P.keep[x.c]; if (!K) return '';
    const t = K.name && x.r[K.name]; if (typeof t === 'string' && t) return t;
    const l = K.fields.find((f) => f.k === 'of'); if (l) { const y = get(x, l.id, cx); if (isThing(y)) return titleOf(y, cx); }
    return capital(K.one);
  }
  function same(a, b, cx) {
    if (a === null || a === undefined) return b === null || b === undefined;
    if (b === null || b === undefined) return false;
    if (isThing(a) && isThing(b)) return a.id === b.id && a.c === b.c;
    if (isThing(a)) return same(titleOf(a, cx), b, cx);
    if (isThing(b)) return same(a, titleOf(b, cx), cx);
    if (Array.isArray(a)) return a.some((x) => same(x, b, cx));
    if (typeof a === 'boolean' || typeof b === 'boolean') return truthy(a) === truthy(b);
    if (typeof a === 'string' && typeof b === 'string') return a.trim().toLowerCase() === b.trim().toLowerCase();
    return a === b;
  }
  const truthy = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v !== '' && v !== 'No' : !!v);
  const num = (v) => (typeof v === 'number' ? (isFinite(v) ? v : null) : typeof v === 'boolean' ? (v ? 1 : 0) : null);
  // The first and last day a period word covers, round the day being shown.
  function span(p, day) {
    if (p === 'week') { const a = weekOf(day); return [a, addDays(a, 6)]; }
    if (p === 'month') return [day.slice(0, 8) + '01', day.slice(0, 8) + '31'];
    if (p === 'year') return [day.slice(0, 5) + '01-01', day.slice(0, 5) + '12-31'];
    if (p === 'sofar') return ['0000-00-00', day]; // everything up to the day shown, for a running total
    return [day, day];
  }
  function inPeriod(x, p, day, cx) { if (p === 'all') return true; const d = dayOf(x, cx); if (!d) return false; const s = span(p, day); return d >= s[0] && d <= s[1]; }
  function dayList(what, cx, day) { // days(7): the seven days up to the one shown; days(month): the month's days so far
    const out = []; let from, to = day;
    if (typeof what === 'string') { const s = span(what, day); from = s[0]; to = s[1] < cx.today ? s[1] : cx.today < from ? s[1] : cx.today; if (!isDay(to) || dayNum(to) - dayNum(from) > 366) to = day; if (what === 'month') { const last = addDays(addDays(from, 31).slice(0, 8) + '01', -1); if (to > last) to = last; } }
    else from = addDays(day, 1 - Math.max(0, Math.min(400, Math.round(what || 0))));
    for (let d = from, i = 0; d <= to && i < 400; i++, d = addDays(d, 1)) out.push({ _day: d });
    out.days = true; return out;
  }
  // [week and side = 'Left']: the period comes from an index of days, so years of entries stay quick
  function pickPeriod(a) {
    if (a[0] === 'v' && PERIODS.includes(a[1])) return [a[1], null];
    if (a[0] === 'op' && a[1] === 'and') {
      const l = pickPeriod(a[2]); if (l) return [l[0], l[1] ? ['op', 'and', l[1], a[3]] : a[3]];
      const r = pickPeriod(a[3]); if (r) return [r[0], r[1] ? ['op', 'and', a[2], r[1]] : a[2]];
    }
    return null;
  }
  const shadowed = (id, cx, sc) => { for (let s = sc; s; s = s.up) if (s.it && s.it.c && fieldOf(cx.P, s.it.c, id)) return true; return false; };
  // sc: {it: the thing in hand, up: the scope outside it, day: the day being shown, box: inside [ ], vars: extra names}
  function work(a, cx, sc) {
    if (--cx.left < 0) return null;
    switch (a[0]) {
      case 'n': case 's': return a[1];
      case 'neg': { const v = num(work(a[1], cx, sc)); return v === null ? null : -v; }
      case 'not': return !truthy(work(a[1], cx, sc));
      case 'if': return truthy(work(a[1], cx, sc)) ? work(a[2], cx, sc) : work(a[3], cx, sc);
      case 'op': return op(a, cx, sc);
      case 'v': return named(a[1], cx, sc);
      case '.': { const x = work(a[1], cx, sc); return isThing(x) ? get(x, a[2], cx) : null; }
      case '[': {
        const src = a[1], per = src[0] === 'v' && own(cx.P.keep, src[1]) && !shadowed(src[1], cx, sc) ? pickPeriod(a[2]) : null;
        let list, rest = a[2];
        if (per && per[0] !== 'all') {
          const ix = cx.byDay(src[1]); rest = per[1]; list = [];
          if (per[0] === 'day') list = ix.get(sc.day) || [];
          else { const s = span(per[0], sc.day); ix.forEach((l, d) => { if (d >= s[0] && d <= s[1]) for (const x of l) list.push(x); }); }
        } else list = work(src, cx, sc);
        if (!Array.isArray(list) || !rest) return Array.isArray(list) ? list : null;
        const out = list.filter((x) => truthy(x && x._day ? work(rest, cx, { it: null, up: sc, day: x._day }) : work(rest, cx, { it: x, up: sc, day: sc.day, box: true })));
        if (list.days) out.days = true;
        return out;
      }
      case 'call': return call(a, cx, sc);
    }
    return null;
  }
  function op(a, cx, sc) {
    const o = a[1];
    if (o === 'and') return truthy(work(a[2], cx, sc)) && truthy(work(a[3], cx, sc));
    if (o === 'or') return truthy(work(a[2], cx, sc)) || truthy(work(a[3], cx, sc));
    const x = work(a[2], cx, sc);
    if (o === '??') return x === null || x === undefined || x === '' ? work(a[3], cx, sc) : x;
    const y = work(a[3], cx, sc);
    if (o === '=') return same(x, y, cx);
    if (o === '!=') return !same(x, y, cx);
    if (o === '<' || o === '>' || o === '<=' || o === '>=') {
      const both = typeof x === 'string' && typeof y === 'string', p = both ? x : num(x), q = both ? y : num(y);
      if (p === null || q === null) return false;
      return o === '<' ? p < q : o === '>' ? p > q : o === '<=' ? p <= q : p >= q;
    }
    if (isDay(x) || isDay(y)) {
      if (isDay(x) && isDay(y)) return o === '-' ? dayNum(x) - dayNum(y) : null;
      const n = num(isDay(x) ? y : x); if (n !== null && (o === '+' || o === '-')) return addDays(isDay(x) ? x : y, Math.max(-40000, Math.min(40000, o === '-' ? -n : n)));
    }
    if (o === '+' && (typeof x === 'string' || typeof y === 'string')) { const s = (v) => (v === null || v === undefined ? '' : isThing(v) ? titleOf(v, cx) : String(v)); return s(x) + s(y); }
    const p = num(x), q = num(y); if (p === null || q === null) return null;
    const r = o === '+' ? p + q : o === '-' ? p - q : o === '*' ? p * q : !q ? null : o === '/' ? p / q : ((p % q) + q) % q;
    return r === null || !isFinite(r) ? null : r;
  }
  function named(id, cx, sc) {
    for (let s = sc; s; s = s.up) {
      if (s.vars && own(s.vars, id)) return s.vars[id];
      if (s.it && s.it.c) { if (id === 'n' && s.it.n !== undefined) return s.it.n; if (fieldOf(cx.P, s.it.c, id)) return get(s.it, id, cx); }
    }
    if (id === 'now') return cx.now / MIN;
    if (id === 'today') return cx.today;
    if (id === 'shown') return sc.day;
    if (id === 'none') return null;
    if (id === 'true' || id === 'yes') return true;
    if (id === 'false' || id === 'no') return false;
    if (id === 'me') { let me = null; for (let s = sc; s; s = s.up) if (s.it) me = s.it; return me; }
    if (PERIODS.includes(id)) { for (let s = sc; s; s = s.up) if (s.box && s.it) return inPeriod(s.it, id, s.day, cx); return null; }
    if (own(cx.P.nums, id)) {
      let me = null, vars; for (let s = sc; s; s = s.up) { if (!me && s.it && s.it.c && leans(cx.P, id, s.it.c)) me = s.it; if (s.vars) vars = Object.assign({}, s.vars, vars); }
      const key = vars ? '' : id + '|' + sc.day + '|' + (me ? me.c + '.' + me.id : '');
      if (key && cx.memo.has(key)) return cx.memo.get(key);
      if (key) cx.memo.set(key, null); // a number that leads back to itself reads as nothing rather than going round for ever
      const v = work(treeOf(cx.P.nums[id]).a, cx, { it: me, up: null, day: sc.day, vars: vars });
      if (key) cx.memo.set(key, v);
      return v;
    }
    if (own(cx.P.setMap, id)) return setting(id, cx);
    if (own(cx.P.keep, id) || own(cx.P.lists, id)) return cx.all(id);
    return null;
  }
  function setting(id, cx) {
    const f = cx.P.setMap[id], v = own(cx.S.set, id) ? cx.S.set[id] : null;
    if (v !== undefined && v !== null && v !== '') return f.k === 'at' ? v / MIN : f.k === 'of' ? cx.find(f.to, v) : v;
    return f.usual === undefined ? null : f.usual;
  }
  function each(L, cx, sc, a, fn) {
    for (const x of L) {
      if (cx.left < 0) return;
      fn(x && x._day ? work(a, cx, { it: null, up: sc, day: x._day }) : work(a, cx, isThing(x) ? { it: x, up: sc, day: sc.day } : { it: null, up: sc, day: sc.day, vars: { it: x } }), x);
    }
  }
  function call(a, cx, sc) {
    const f = a[1], g = a[2], v = (i) => work(g[i], cx, sc), n = (i) => num(v(i)), L = (i) => { const x = v(i); return Array.isArray(x) ? x : []; };
    const toDay = (x) => (isDay(x) ? x : typeof x === 'number' ? ymd(new Date(x * MIN)) : null);
    switch (f) {
      case 'count': return L(0).length;
      case 'len': { const x = v(0); return x === null ? 0 : x.length || 0; }
      case 'sum': { let t = 0; each(L(0), cx, sc, g[1], (x) => { x = num(x); if (x !== null) t += x; }); return t; }
      case 'avg': { let t = 0, k = 0; each(L(0), cx, sc, g[1], (x) => { x = num(x); if (x !== null) { t += x; k++; } }); return k ? t / k : null; }
      case 'max': case 'min': {
        let b = null; const see = (x) => { if (x === null || x === undefined || typeof x === 'object' || typeof x === 'boolean') return; if (b === null || (f === 'max' ? x > b : x < b)) b = x; };
        const x0 = v(0); if (Array.isArray(x0)) { if (g[1]) each(x0, cx, sc, g[1], see); return b; }
        see(x0); for (let i = 1; i < g.length; i++) see(v(i)); return b;
      }
      case 'last': case 'first': { const l = L(0); if (!l.length) return null; if (!isThing(l[0])) return f === 'last' ? l[l.length - 1] : l[0]; let b = null, bw = 0; for (const x of l) { const w = whenOf(x, cx); if (b === null || (f === 'last' ? w >= bw : w < bw)) { b = x; bw = w; } } return b; }
      case 'best': case 'least': { let b = null, bw = 0; each(L(0), cx, sc, g[1], (y, x) => { y = num(y); if (y !== null && (b === null || (f === 'best' ? y > bw : y < bw))) { b = x; bw = y; } }); return b; }
      case 'distinct': { const s = new Set(); each(L(0), cx, sc, g[1], (y) => { if (y !== null && y !== undefined && y !== '') s.add(isThing(y) ? y.c + ':' + y.id : String(y).toLowerCase()); }); return s.size; }
      case 'rank': { let me = null; for (let s = sc; s && !me; s = s.up) me = s.it; if (!me) return null; let my = null; const all = []; each(L(0), cx, sc, g[1], (y, x) => { y = num(y) || 0; all.push(y); if (isThing(x) && x.id === me.id) my = y; }); return my === null ? null : 1 + all.filter((y) => y > my).length; }
      case 'run': return runs(g[0], g[1] ? n(1) || 0 : 0, cx, sc, sc.day).n;
      case 'longest': return runs(g[0], g[1] ? n(1) || 0 : 0, cx, sc, cx.today).best;
      case 'days': return dayList(g[0][0] === 'v' && /^(week|month|year)$/.test(g[0][1]) ? g[0][1] : n(0), cx, sc.day);
      case 'past': { const k = n(0) || 0; for (let s = sc; s; s = s.up) if (s.box && s.it) { const d = dayOf(s.it, cx); return !!d && d <= s.day && d > addDays(s.day, -k); } return null; }
      case 'mine': return mine(g[0][1], cx, sc);
      case 'open': return openOne(g[0][1], cx);
      case 'since': { const x = v(0); return isDay(x) ? (dayNum(cx.today) - dayNum(x)) * 1440 : typeof x === 'number' ? cx.now / MIN - x : null; }
      case 'until': { const d = toDay(v(0)); return d ? dayNum(d) - dayNum(cx.today) : null; }
      case 'ago': { const d = toDay(v(0)); return d ? dayNum(cx.today) - dayNum(d) : null; }
      case 'day': return toDay(v(0));
      case 'clock': return clockOf(v(0));
      case 'weekday': { const d = toDay(v(0)); return d ? dayDate(d).toLocaleDateString('en-GB', { weekday: 'long' }) : null; }
      case 'month': { const d = toDay(v(0)); return d ? dayDate(d).toLocaleDateString('en-GB', { month: 'long' }) : null; }
      case 'usual': case 'steady': { // the middle of some times of day, going round midnight, and how far from it they usually are
        const xs = []; each(L(0), cx, sc, g[1], (y) => { const c = clockOf(y); if (c !== null) xs.push(c); }); if (!xs.length) return null;
        let s = 0, c = 0; xs.forEach((m) => { s += Math.sin((m / 1440) * 2 * Math.PI); c += Math.cos((m / 1440) * 2 * Math.PI); });
        const u = ((Math.atan2(s, c) / (2 * Math.PI)) * 1440 + 1440) % 1440; if (f === 'usual') return u;
        return xs.reduce((t, m) => { const d = Math.abs(m - u); return t + Math.min(d, 1440 - d); }, 0) / xs.length;
      }
      case 'round': { const x = n(0), d = g[1] ? n(1) || 0 : 0; if (x === null) return null; if (d > 3) return Math.round(x / d) * d; const p = Math.pow(10, Math.max(0, d)); return Math.round(x * p) / p; }
      case 'floor': { const x = n(0); return x === null ? null : Math.floor(x + 1e-9); }
      case 'ceil': { const x = n(0); return x === null ? null : Math.ceil(x - 1e-9); }
      case 'abs': { const x = n(0); return x === null ? null : Math.abs(x); }
      case 'sqrt': { const x = n(0); return x === null || x < 0 ? null : Math.sqrt(x); }
      case 'sin': { const x = n(0); return x === null ? null : Math.sin(x); }
      case 'clamp': { const x = n(0), l = n(1), h = n(2); return x === null ? null : Math.max(l === null ? x : l, Math.min(h === null ? x : h, x)); }
      case 'if': return truthy(v(0)) ? v(1) : g[2] ? v(2) : null;
      case 'pct': { const x = n(0), y = n(1); return x === null || !y ? 0 : (x / y) * 100; }
      case 'nth': { const l = L(0), i = n(1); return l.length && i !== null ? l[((Math.floor(i) % l.length) + l.length) % l.length] : null; }
      case 'has': { const l = v(0), x = v(1); if (Array.isArray(l)) return l.some((y) => same(y, x, cx)); return typeof l === 'string' && typeof x === 'string' ? l.toLowerCase().includes(x.toLowerCase()) : false; }
      case 'plural': { const x = n(0); return x === null ? null : plural(x, v(1)); }
      case 'lower': { const x = v(0); return x === null ? null : (isThing(x) ? titleOf(x, cx) : String(x)).toLowerCase(); }
      case 'group': return groupOf(v(0), g[1][1], cx);
    }
    return null;
  }
  // Days in a row that pass a test, up to a day: { n: the run then, best: the longest one }. Today not done yet never breaks it.
  // "forgive" lets that many days of each week, Monday to Sunday, be missed: they add nothing and break nothing. It counts from
  // the first day on, just as UI.streak in kit/v1/kit.js does, so one of our own apps and a described one never give two
  // answers for the same days (kit/plan/sums.mjs holds the two against each other).
  function runs(a, forgive, cx, sc, to) {
    const r = { n: 0, best: 0 }, used = new Map(); let d = firstDay(cx); if (!d) return r;
    for (let i = 0; d <= to && i < 1500 && cx.left > 0; i++, d = addDays(d, 1)) {
      if (truthy(work(a, cx, { it: null, up: sc, day: d }))) { if (++r.n > r.best) r.best = r.n; continue; }
      if (d === cx.today) break;
      const w = weekOf(d), had = used.get(w) || 0;
      if (r.n && had < forgive) used.set(w, had + 1); else r.n = 0;
    }
    return r;
  }
  function firstDay(cx) { // the day the app was first used, or the earliest thing written down since
    if (cx._first !== undefined) return cx._first;
    let m = isDay(cx.S.born) ? cx.S.born : null;
    for (const c in cx.P.keep) cx.byDay(c).forEach((l, d) => { if (d <= cx.today && (!m || d < m)) m = d; });
    const far = addDays(cx.today, -1499); return (cx._first = m && m < far ? far : m);
  }
  function mine(c, cx, sc) { // the presents of this child, the sessions of this subject
    for (let s = sc; s; s = s.up) {
      if (!s.it || !s.it.c) continue;
      const l = cx.P.keep[c].fields.filter((f) => (f.k === 'of' || f.k === 'many') && f.to === s.it.c); if (!l.length) continue;
      const key = '*' + c + '|' + s.it.c + '.' + s.it.id; if (cx.memo.has(key)) return cx.memo.get(key);
      const id = s.it.id, out = cx.all(c).filter((x) => l.some((f) => { const v = own(x.r, f.id) ? x.r[f.id] : null; return f.k === 'of' ? v === id : Array.isArray(v) && v.some((q) => q && q.id === id); }));
      cx.memo.set(key, out); return out;
    }
    return [];
  }
  function openOne(c, cx) { // the one that has started and not stopped (a feed, a night)
    const K = cx.P.keep[c], a = K.fields.find((f) => f.k === 'start'), b = K.fields.find((f) => f.k === 'stop'); if (!a || !b) return null;
    const l = cx.all(c); for (let i = l.length - 1; i >= 0; i--) if (typeof l[i].r[a.id] === 'number' && !l[i].r[b.id]) return l[i];
    return null;
  }
  function groupOf(w, list, cx) { // which part of a built-in list a word belongs to: "2 red onions" is Fruit and veg
    if (isThing(w)) w = titleOf(w, cx); if (typeof w !== 'string') return null;
    const l = cx.P.lists[list], s = ' ' + w.toLowerCase().replace(/[^a-z]+/g, ' ') + ' '; let hit = null, len = 0;
    for (const r of l.rows) { const k = String(r[l.cols[0]] || '').toLowerCase(); if (k.length > len && (s.includes(' ' + k + ' ') || s.includes(' ' + k + 's ') || s.includes(' ' + k + 'es '))) { hit = r.group; len = k.length; } }
    return hit;
  }

  /* ------------------------------------------------------------------ what a screen asks for: a value, and words with values in them */
  const value = (src, cx, it, vars, day) => { const t = treeOf(src); return t.e ? null : work(t.a, cx, { it: it || null, up: null, day: day || cx.day, vars: vars }); };
  const kindsOf = (vars) => { const o = {}; for (const k in vars) { const v = vars[k]; o[k] = isThing(v) ? { t: 'thing', c: v.c } : Array.isArray(v) ? (isThing(v[0]) ? { t: 'list', c: v[0].c } : { t: 'lines' }) : typeof v === 'number' ? N() : isDay(v) ? { t: 'date' } : { t: 'text' }; } return o; };
  const kinds = new Map();
  const kindOfTree = (tree, src, P, c, vars) => { // cached: the same words are drawn again and again
    const key = src + '\\u0001' + (c || '') + '\\u0001' + (vars ? JSON.stringify(kindsOf(vars)) : ''); if (kinds.has(key)) return kinds.get(key);
    let k = null; try { k = kindOf(tree, P, { c: c || null, up: null, vars: vars ? kindsOf(vars) : undefined }, []); } catch (e) { k = null; }
    return keepIn(kinds, key, k);
  };
  const kindFor = (src, P, c, vars) => { const t = treeOf(src); return t.e ? null : kindOfTree(t.a, src, P, c, vars); };
  // The words, in pieces [words, is a unit]. When every formula in them comes out empty there is nothing to say: [].
  // Words given as a list (closed.js joins it with \\ue000) are read one by one, and one with nothing to show in it is left out: "Left, 90 ml".
  function pieces(src, cx, it, vars, day) {
    src = String(src == null ? '' : src);
    if (src.includes('\\ue000')) { const out = []; src.split('\\ue000').forEach((s) => { const p = pieces1(s, cx, it, vars, day, true); if (p.length) out.push(...(out.length ? [[', ', 0]] : []), ...p); }); return out; }
    return pieces1(src, cx, it, vars, day, false);
  }
  function pieces1(src, cx, it, vars, day, whole) {
    const t = readTpl(src); if (t.e) return [];
    const out = []; let asked = 0, got = 0;
    t.parts.forEach((p, i) => {
      if (typeof p === 'string') { out.push([p, 0]); return; }
      asked++;
      const v = outOf(work(p[0], cx, { it: it || null, up: null, day: day || cx.day, vars: vars }), p[0], p[1], cx.P);
      const k = p[1] ? null : kindOfTree(p[0], src + '\\u0002' + i, cx.P, it ? it.c : null, vars);
      const s = show(v, p[1], cx, k && k.f); if (s.length) got++; else if (p[0][0] !== 'if' && ((k && (k.t === 'num' || k.t === 'date')) || p[1])) s.push(['\\u2013', 0]); // a number that is not there yet reads as a dash; "a ? b : none" chose to say nothing
      out.push(...s);
    });
    return asked && (whole ? got < asked : !got) ? [] : out;
  }
  const words = (src, cx, it, vars, day) => pieces(src, cx, it, vars, day).map((p) => p[0]).join('').replace(/\\s+/g, ' ').replace(/\\s+([,.])/g, '$1').trim();

  return { Bad, bad, own, isObj, ymd, isDay, dayDate, dayNum, addDays, weekOf, span, clockOf, MIN, parse, treeOf, readTpl, readField, goodFmt, show, outOf, plural, manyOf, readShape, paint, PAINTS, KINDS, RESERVED, FN, kindOf, kindFor, fieldOf, fieldKind, Thing, isThing, Cx, work, get, dayOf, whenOf, titleOf, same, truthy, num, value, words, pieces, openOne, mine, groupOf, setting, tidy, spaced, capital, hm, dayWords, inWords, p2 };
})();
export { PlanCore };
`,v=`// The plan engine (22 December 2026): draws and runs an app from a checked description (src/lib/planapp.ts puts it in the page
// as data, in <script type="application/json" id="plan">). Everything here is ours and ships inside Everything; the
// description only says what to keep, what adds up to what, which blocks to show and how it looks. Built on kit/v1.
//
// How it works: every block turns the saved things into words of HTML (all escaped here), a screen is drawn again after
// every change, and only what is different is touched on the page (morph), so numbers, bars and drawings move to their new
// place instead of the screen blinking. Taps go through one listener and a list of named actions.
(async function () {
  'use strict';
  const C = PlanCore, UI = window.UI, doc = document, root = doc.documentElement, host = window.host || {};
  const $ = (id) => doc.getElementById(id);
  const esc = UI.esc, icon = (n, c) => UI.icon(n, c);
  const uid = () => Math.random().toString(36).slice(2, 10);
  const P = JSON.parse($('plan').textContent);
  P.setMap = {}; P.set.forEach((f) => { P.setMap[f.id] = f; });
  for (const c in P.keep) { const K = P.keep[c]; K.map = {}; K.fields.forEach((f) => { K.map[f.id] = f; }); }
  const L = P.look, KEY = 'plan';

  /* ================================================================== what is saved */
  let S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  const fresh = !C.isObj(S);
  const sound = (s) => { // whatever was saved, made safe to read: lists of things with an id each
    const o = C.isObj(s) ? s : {}, out = { v: 1, born: C.isDay(o.born) ? o.born : C.ymd(new Date()), set: C.isObj(o.set) ? o.set : {}, e: {}, picks: C.isObj(o.picks) ? o.picks : {}, own: C.isObj(o.own) ? o.own : {}, asked: o.asked === true };
    for (const c in P.keep) out.e[c] = (C.isObj(o.e) && Array.isArray(o.e[c]) ? o.e[c] : []).filter((x) => C.isObj(x) && typeof x.id === 'string');
    for (const c in (C.isObj(o.e) ? o.e : {})) if (!out.e[c] && Array.isArray(o.e[c])) out.e[c] = o.e[c]; // kept for later: a part a change took out may come back
    return out;
  };
  S = sound(S);
  const save = () => UI.store.set(KEY, S);
  // Example content, for a design review only (as data-demo is for the hand-made apps). "@-2 07:15" is a moment two days ago.
  if (fresh && $('demo')) {
    try {
      const d = JSON.parse($('demo').textContent), base = C.ymd(new Date());
      const at = (v) => { const m = typeof v === 'string' && /^@(-?\\d+)(?: (\\d\\d):(\\d\\d))?$/.exec(v); if (!m) return v; const k = C.addDays(base, +m[1]); return m[2] ? C.dayDate(k).getTime() + (+m[2] * 60 + +m[3]) * 6e4 : k; };
      Object.assign(S.set, d.set || {}); for (const k in S.set) S.set[k] = at(S.set[k]);
      for (const c in d.e || {}) if (P.keep[c]) S.e[c] = d.e[c].map((x, i) => { const o = { id: x.id || c + i, t: Date.now() - (d.e[c].length - i) * 1000 }; for (const k in x) o[k] = Array.isArray(x[k]) ? x[k].map((y) => (C.isObj(y) ? y : at(y))) : at(x[k]); return o; });
      S.asked = true; S.born = d.born ? at(d.born) : S.born; if (d.picks) S.picks = d.picks;
    } catch (e) { /* no example */ }
  }
  if (fresh) save();

  /* ================================================================== the numbers on the screen now */
  const U = { day: null, week: 0, month: 0, chip: {}, find: {}, seg: {}, all: {}, stack: [] }; // where they are looking: never saved
  let cx = new C.Cx(P, S);
  const newCx = () => { cx = new C.Cx(P, S); cx.day = U.day && U.day !== cx.today ? U.day : cx.today; };
  const V = (src, it, vars, day) => (src === undefined || src === null || src === '' ? null : typeof src === 'number' ? src : C.value(String(src), cx, it, vars, day));
  const num = (src, it, vars, day) => C.num(V(src, it, vars, day));
  const yes = (src, it, vars) => src === undefined || C.truthy(V(src, it, vars));
  const html = (ps) => ps.map((p) => (p[1] ? '<small>' + esc(p[0].trim()) + '</small>' : esc(p[0]))).join('');
  const pcs = (src, it, vars, day) => C.pieces(src, cx, it, vars, day);
  const H = (src, it, vars, day) => html(pcs(src, it, vars, day));
  const W = (src, it, vars, day) => esc(C.words(src, cx, it, vars, day));
  const plain = (ps) => ps.map((p) => p[0]).join('').trim();
  const say = (v, fmt, f) => plain(C.show(v, fmt, cx, f));
  const sayOf = (src, v, fmt, f) => say(C.outOf(v, C.treeOf(String(src)).a, fmt, P), fmt, f); // a share of one, written with %, is shown out of a hundred
  const cls = (...a) => a.filter(Boolean).join(' ');
  const kindF = (src, c, vars) => { const k = C.kindFor(String(src), P, c, vars); return k && k.f; };

  /* ================================================================== colours of their words */
  const dark = root.hasAttribute('data-dark');
  function hsl(h, s, l) { const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return '#' + [f(0), f(8), f(4)].map((x) => ('0' + x.toString(16)).slice(-2)).join(''); }
  function hueOf(hex) { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex) || [0, '50', '70', 'c0'], r = parseInt(m[1], 16) / 255, g = parseInt(m[2], 16) / 255, b = parseInt(m[3], 16) / 255, x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n; if (!d) return [0, 0]; return [(x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60, d / (1 - Math.abs(x + n - 1) || 1)]; }
  const seed = root.getAttribute('data-seed') || '#3a5bdc', base = hueOf(seed), vivid = Math.max(0.26, Math.min(0.46, base[1] || 0.4));
  // A set of colours that belong together: the seed's own first, then others round the wheel at the same strength.
  const WHEEL = [0, 200, 40, 150, 285, 95, 330, 235, 120, 20].map((o) => hsl((base[0] + o) % 360, vivid, dark ? 0.66 : 0.46));
  const wordHue = new Map();
  function hue(word, i) {
    const w = String(word == null ? '' : word), k = w.toLowerCase(); if (P.colors[k]) return P.colors[k];
    if (i === undefined) { if (!wordHue.has(k)) { let n = 0; for (const f of allPicks) { const j = f.opts.findIndex((o) => o.toLowerCase() === k); if (j >= 0) { n = j; wordHue.set(k, WHEEL[n % 10]); break; } } if (!wordHue.has(k)) { for (let q = 0; q < k.length; q++) n = (n * 31 + k.charCodeAt(q)) % 997; wordHue.set(k, WHEEL[n % 10]); } } return wordHue.get(k); }
    return WHEEL[i % 10];
  }
  const allPicks = []; for (const c in P.keep) P.keep[c].fields.forEach((f) => { if (f.opts) allPicks.push(f); });
  const hueFor = (x) => { // one colour for a thing: its own pick field's colour, else its place in the list
    if (C.isThing(x) && P.keep[x.c]) { const i = S.e[x.c].findIndex((r) => r.id === x.id); return P.colors[C.titleOf(x, cx).toLowerCase()] || WHEEL[(i < 0 ? 0 : i) % 10]; }
    return hue(C.isThing(x) ? C.titleOf(x, cx) : x);
  };

  /* ================================================================== changing only what is different */
  const tpl = (s) => { const t = doc.createElement('template'); t.innerHTML = s; return t.content; };
  function morph(real, was, now) { // was and now are the words of HTML before and after, as trees; real is what is on the page
    if (was.nodeType !== now.nodeType || was.nodeName !== now.nodeName) { real.replaceWith(now.cloneNode(true)); return; }
    if (now.nodeType === 3) { if (was.data !== now.data) real.data = now.data; return; }
    if (now.nodeType === 1) {
      for (const a of now.attributes) if (was.getAttribute(a.name) !== a.value) { real.setAttribute(a.name, a.value); if (a.name === 'value' && 'value' in real && doc.activeElement !== real) real.value = a.value; if (a.name === 'class' && real._cls) real.className += ' ' + real._cls; }
      for (const a of Array.from(was.attributes)) if (!now.hasAttribute(a.name)) real.removeAttribute(a.name);
    }
    kids(real, was, now);
  }
  function kids(real, was, now) {
    const a = Array.from(was.childNodes), b = Array.from(now.childNodes), r = Array.from(real.childNodes).filter((x) => !(x.classList && x.classList.contains('ui-seg-thumb')));
    if (a.length === r.length) {
      const key = (n) => (n.nodeType === 1 ? n.getAttribute('data-k') : null);
      if (a.length === b.length && a.every((x, i) => key(x) === key(b[i]))) { a.forEach((x, i) => { if (!x.isEqualNode(b[i])) morph(r[i], x, b[i]); }); return; }
      if (b.length && b.every(key)) { // a list of things: keep the ones that stay, bring in the new, let the rest go
        const old = new Map(); a.forEach((x, i) => { if (key(x)) old.set(key(x), [r[i], x]); else r[i].remove(); });
        b.forEach((n) => { const h = old.get(key(n)); if (h) { old.delete(key(n)); if (!h[1].isEqualNode(n)) { const at = h[0]; morph(at, h[1], n); } real.appendChild(h[0].isConnected ? h[0] : real.querySelector('[data-k="' + CSS.escape(key(n)) + '"]') || n.cloneNode(true)); } else { const c = n.cloneNode(true); c.classList.add('pl-new'); real.appendChild(c); } });
        old.forEach((h) => h[0].remove()); return;
      }
    }
    real.replaceChildren(...b.map((n) => n.cloneNode(true)));
  }
  function put(el, s) { if (!el || el._h === s) return false; const now = tpl(s); if (el._v) kids(el, el._v, now); else el.replaceChildren(now.cloneNode(true)); el._v = now; el._h = s; return true; }

  /* ================================================================== taps */
  const ACTS = new Map();
  const on = (key, fn) => { ACTS.set(key, fn); return ' data-a="' + esc(key) + '"'; };
  doc.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-a]'); if (!b || b.disabled) return; const f = ACTS.get(b.getAttribute('data-a')); if (f) { f(b, e); } });
  // rows that swipe to delete are given their swipe the moment a finger lands on one
  doc.addEventListener('pointerdown', (e) => { const w = e.target.closest && e.target.closest('.ui-swipe[data-del]'); if (w && !w._sw) { w._sw = 1; UI.swipeRow(w, () => { const p = w.getAttribute('data-del').split('/'); remove(p[0], p[1]); }); } }, true);
  const note = (w) => UI.toast(w, { ms: 1400 + w.length * 40 }); // a word with nothing to undo is gone as soon as it has been read, so it never sits over the next button
  const buzz = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* no buzz */ } };

  /* ================================================================== changing what is saved, always with Undo */
  function change(words, fn, quiet) {
    const was = JSON.stringify(S); fn(); newCx(); save(); paint();
    if (!quiet && words) UI.toast(words, { undo: () => { S = sound(JSON.parse(was)); newCx(); save(); paint(); } });
    return was;
  }
  const rawOf = (f, v) => { // a worked-out value, the way it is saved
    if (v === null || v === undefined || v === '') return null;
    if (f.k === 'at' || f.k === 'start' || f.k === 'stop') return typeof v === 'number' ? (v > 1e5 ? Math.round(v * C.MIN) : null) : C.isDay(v) ? C.dayDate(v).getTime() + 432e5 : null;
    if (f.k === 'date') return C.isDay(v) ? v : typeof v === 'number' && v > 1e5 ? C.ymd(new Date(v * C.MIN)) : null;
    if (f.k === 'of') { if (C.isThing(v)) return v.id; const s = String(v).trim().toLowerCase(), h = cx.all(f.to).find((x) => x.id === v || C.titleOf(x, cx).toLowerCase() === s); return h ? h.id : null; }
    if (f.k === 'yes') return C.truthy(v);
    if (f.k === 'num' || f.k === 'money' || f.k === 'mins' || f.k === 'rate' || f.k === 'time') { const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^\\d.\\-]/g, '')); return isFinite(n) ? n : null; }
    if (f.k === 'lines' || f.k === 'picks') return Array.isArray(v) ? v.map(String) : String(v).split(/\\s*[;\\n]\\s*/).filter(Boolean);
    if (f.k === 'many') return Array.isArray(v) ? v.map((x) => ({ id: x.id, n: x.n || 1 })) : null;
    return C.isThing(v) ? C.titleOf(v, cx) : String(v);
  };
  const given = (c, w, it) => { const o = {}; for (const k in w || {}) { const f = P.keep[c].map[k]; if (!f) continue; const v = w[k]; o[k] = rawOf(f, typeof v === 'string' && v[0] === '=' ? V(v.slice(1), it) : v); } return o; };
  const lastRaw = (c) => { const l = S.e[c]; return l.length ? l[l.length - 1] : null; };
  function blank(c, preset, it) { // a new thing with what can be known already: now, today, the usual answer, or the last one
    const K = P.keep[c], o = Object.assign({}, preset), prev = lastRaw(c), day = cx.day;
    K.fields.forEach((f) => {
      if (o[f.id] !== undefined && o[f.id] !== null) return;
      if (f.is !== undefined) { if (f.is === 'last') { if (prev && prev[f.id] !== undefined) o[f.id] = prev[f.id]; } else if (f.is === 'now' && f.k === 'time') { const d = new Date(); o[f.id] = d.getHours() * 60 + d.getMinutes(); } else if (/^= ?/.test(f.is)) o[f.id] = rawOf(f, C.value(f.is.replace(/^= ?/, ''), cx, it)); else if (f.is === 'today') o[f.id] = cx.today; else o[f.id] = rawOf(f, /^(num|money|mins|rate|time)$/.test(f.k) ? parseFloat(f.is) : f.is); }
      else if (f.k === 'at' && !f.opt) o[f.id] = day === cx.today ? Date.now() : C.dayDate(day).getTime() + 432e5;
      else if (f.k === 'date' && f.id === K.day && !f.opt && !K.ahead) o[f.id] = day;
    });
    return o;
  }
  const lacking = (c, o) => P.keep[c].fields.filter((f) => !f.opt && !/^(calc|at|start|stop|yes|note|photo|lines|picks|many)$/.test(f.k) && (o[f.id] === undefined || o[f.id] === null || o[f.id] === '') && (!f.when || C.truthy(C.value(f.when, cx, new C.Thing(c, '_', o)))));
  function add(c, o, words, then) { // written down at once, or, when something still has to be said, asked for first
    if (lacking(c, o).length) return form(c, null, o, then);
    const r = Object.assign({ id: uid(), t: Date.now() }, o); buzz();
    change(words || C.capital(P.keep[c].one) + ' added', () => { S.e[c].push(r); });
    cheer(); if (then) then(r); return r;
  }
  function remove(c, id) { const r = S.e[c].find((x) => x.id === id); if (!r) return; change(C.capital(P.keep[c].one) + ' deleted', () => { S.e[c] = S.e[c].filter((x) => x.id !== id); }); }
  function patch(c, id, o, words, quiet) { const r = S.e[c].find((x) => x.id === id); if (!r) return; change(words, () => { Object.assign(r, o); r.u = Date.now(); }, quiet); }

  /* ================================================================== what a button can do */
  // act: {log|add|start|stop|edit|go|import|gather|calm|timer|set|show|share: …, with, label, icon, hint, if, toast}
  function run(a, it) {
    if (!a) return;
    if (a.log) { const o = given(a.log, a.with, it); return add(a.log, blank(a.log, o, it), a.toast ? C.words(a.toast, cx, it) : a.label ? C.words(a.label, cx, it) : ''); }
    if (a.add) return P.keep[a.add].from && !a.with ? choose(a.add, it) : form(a.add, null, blank(a.add, given(a.add, a.with, it), it));
    if (a.start) {
      const c = a.start, K = P.keep[c], st = K.fields.find((f) => f.k === 'start').id, open = C.openOne(c, cx), o = blank(c, given(c, a.with, it), it); o[st] = Date.now(); buzz();
      return change(a.toast ? C.words(a.toast, cx, it) : C.capital(K.one) + ' started', () => { if (open) finish(open); S.e[c].push(Object.assign({ id: uid(), t: Date.now() }, o)); });
    }
    if (a.stop) {
      const c = a.stop, K = P.keep[c], open = C.openOne(c, cx); if (!open) return note('Nothing is running'); buzz();
      const o = given(c, a.with, it); change('', () => { finish(open); Object.assign(open.r, o); }, true);
      const ask = K.fields.some((f) => f.k !== 'calc' && f.k !== 'start' && f.k !== 'stop' && (open.r[f.id] === undefined || open.r[f.id] === null) && f.k !== 'photo' && (!f.when || C.truthy(C.value(f.when, cx, open))));
      if (ask && a.ask !== false) return form(c, open.id, null, null, a.after || 'How was it?');
      return note(a.toast ? C.words(a.toast, cx, it) : C.capital(K.one) + ' saved');
    }
    if (a.edit) { const x = V(a.edit, it); if (!C.isThing(x) || !P.keep[x.c]) return note(a.none || 'Nothing to change yet'); if (a.with) { const o = given(x.c, a.with, x); if (a.ask) return form(x.c, x.id, o); return patch(x.c, x.id, o, a.toast ? C.words(a.toast, cx, x) : 'Saved'); } return form(x.c, x.id); }
    if (a.go) return open(a.go);
    if (a.import) return bring(a.import);
    if (a.gather) return gather(a.gather, it);
    if (a.calm) return calm(a, it);
    if (a.timer) return timer(a, it);
    if (a.show) return telly(a.show);
    if (a.set) return change(a.toast ? C.words(a.toast, cx, it) : 'Saved', () => { for (const k in a.set) { const f = P.setMap[k]; if (f) S.set[k] = rawOf(f, typeof a.set[k] === 'string' && a.set[k][0] === '=' ? V(a.set[k].slice(1), it) : a.set[k]); } });
  }
  function finish(x) { const K = P.keep[x.c]; x.r[K.fields.find((f) => f.k === 'stop').id] = Date.now(); }
  const running = (c) => C.openOne(c, cx);

  /* ================================================================== drawings made of shapes */
  const NS = 'http://www.w3.org/2000/svg';
  const PAINT = { accent: 'var(--accent)', ink: 'var(--ink)', quiet: 'var(--ink2)', page: 'var(--bg)', card: 'var(--surface)', soft: 'var(--accent-soft)', second: 'var(--second)', line: 'var(--line)', good: 'var(--good)', warn: 'var(--warn)', bad: 'var(--bad)', white: '#fff', black: '#000', band: 'var(--band)', none: 'none' };
  const nn = (v, it) => { const n = typeof v === 'number' ? v : v && v.f ? num(v.f, it) : 0; return n === null || n === undefined || !isFinite(n) ? 0 : Math.round(n * 100) / 100; };
  const pathLen = new Map();
  function along(d, n) { const k = d + n; if (pathLen.has(k)) return pathLen.get(k); const p = doc.createElementNS(NS, 'path'); p.setAttribute('d', d); let out = []; try { const len = p.getTotalLength(); for (let i = 0; i < n; i++) { const q = p.getPointAtLength(n > 1 ? (len * i) / (n - 1) : 0); out.push([Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10]); } } catch (e) { out = []; } pathLen.set(k, out); return out; }
  function art(id, it, extra) {
    const A = P.art[id]; if (!A) return '';
    let defs = '', out = '';
    const col = (p, at) => at + '="' + (p[0][0] === '#' ? p[0] : PAINT[p[0]]) + '"' + (p[1] < 1 ? ' ' + at + '-opacity="' + p[1] + '"' : '');
    A.shapes.forEach((s, i) => {
      const a = s.a, n = s.n.map((v) => nn(v, it));
      const geo = s.k === 'rect' ? '<rect x="' + n[0] + '" y="' + n[1] + '" width="' + Math.max(0, n[2]) + '" height="' + Math.max(0, n[3]) + '"' + (s.r ? ' rx="' + nn(s.r, it) + '"' : '') : s.k === 'circle' ? '<circle cx="' + n[0] + '" cy="' + n[1] + '" r="' + Math.max(0, n[2]) + '"' : s.k === 'oval' ? '<ellipse cx="' + n[0] + '" cy="' + n[1] + '" rx="' + Math.max(0, n[2]) + '" ry="' + Math.max(0, n[3]) + '"' : s.k === 'line' ? '<line x1="' + n[0] + '" y1="' + n[1] + '" x2="' + n[2] + '" y2="' + n[3] + '"' : s.k === 'path' ? '<path d="' + s.d + '"' : '';
      if (s.clip) { defs += '<clipPath id="pc-' + id + '-' + s.name + '">' + geo + '/></clipPath>'; return; }
      if (a.show !== undefined && !(a.show && a.show.f ? C.truthy(V(a.show.f, it)) : a.show)) return;
      const st = (a.stroke ? ' ' + col(a.stroke, 'stroke') + ' stroke-width="' + nn(a.sw, it) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (a.op !== undefined ? ' opacity="' + nn(a.op, it) + '"' : '');
      const life = a.life ? ' class="ui-' + a.life + '"' : '';
      let g = '';
      if (s.k === 'beads') { const pts = along(s.d, Math.max(1, Math.min(120, Math.round(n[0])))), lit = a.lit === undefined ? 1 : nn(a.lit, it), off = a.off || ['line', 1]; g = pts.map((q, j) => { const l = (j + 0.999) / pts.length <= lit + 0.001; return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + n[1] + '" ' + col(l ? s.fill : off, 'fill') + (l && a.life ? ' class="ui-' + a.life + '" style="animation-delay:-' + ((j * 7) % 40) / 10 + 's"' : '') + '/>'; }).join(''); g = '<g' + st + '>' + g + '</g>'; }
      else if (s.k === 'text') g = '<text x="' + n[0] + '" y="' + n[1] + '" font-size="' + nn(s.size, it) + '"' + (a.anchor ? ' text-anchor="' + a.anchor + '"' : '') + (a.bold ? ' font-weight="700"' : '') + ' ' + col(s.fill, 'fill') + st + life + '>' + W(s.words, it) + '</text>';
      else g = geo + ' ' + col(s.fill, 'fill') + st + life + '/>';
      const t = []; if (a.move) t.push('translate(' + nn(a.move[0], it) + 'px,' + nn(a.move[1], it) + 'px)'); if (a.turn) t.push('translate(' + nn(a.turn[1], it) + 'px,' + nn(a.turn[2], it) + 'px) rotate(' + nn(a.turn[0], it) + 'deg) translate(' + -nn(a.turn[1], it) + 'px,' + -nn(a.turn[2], it) + 'px)'); if (a.grow) t.push('translate(' + nn(a.grow[1], it) + 'px,' + nn(a.grow[2], it) + 'px) scale(' + Math.max(0, nn(a.grow[0], it)) + ') translate(' + -nn(a.grow[1], it) + 'px,' + -nn(a.grow[2], it) + 'px)');
      if (t.length) g = '<g class="pl-mv" style="transform:' + t.join(' ') + '">' + g + '</g>';
      if (a.clip) g = '<g clip-path="url(#pc-' + id + '-' + a.clip + ')">' + g + '</g>';
      out += g;
    });
    return '<svg class="pl-art' + (extra ? ' ' + extra : '') + '" viewBox="0 0 ' + A.w + ' ' + A.h + '" preserveAspectRatio="' + (A.at === 'behind' ? 'xMidYMid slice' : 'xMidYMid meet') + '" aria-hidden="true" data-art>' + (defs ? '<defs>' + defs + '</defs>' : '') + out + '</svg>';
  }

  /* ================================================================== the blocks */
  const B = {};
  const lab = (b, it) => (b.label ? '<p class="pl-lab">' + W(b.label, it) + '</p>' : '');
  const sub = (b, it) => { const s = b.sub ? W(b.sub, it) : ''; return s ? '<p class="pl-sub">' + s + '</p>' : ''; };
  const sizeOf = (n) => (n <= 5 ? '' : n <= 8 ? ' l2' : n <= 12 ? ' l3' : n <= 20 ? ' l4' : ' l5');
  const tone = (b, it) => { if (!b.tone) return ''; const t = V(b.tone, it); return typeof t === 'string' && /^(good|warn|bad|quiet)$/.test(t) ? ' t-' + t : ''; };
  const bar = (f, t) => { const v = Math.max(0, Math.min(1, f || 0)); return '<div class="pl-meter' + (t || '') + (f > 1.0001 ? ' over' : '') + '"><i style="width:' + (v * 100).toFixed(1) + '%"></i></div>'; };
  function button(a, key, it, extra) {
    if (a.if !== undefined && !yes(a.if, it)) return '';
    const l = a.label ? W(a.label, it) : 'Go', h = a.hint ? W(a.hint, it) : '', hot = a.hot === undefined ? '' : yes(a.hot, it) ? ' is-hot' : ' is-cool';
    return '<button type="button" class="' + cls('pl-btn', extra, hot.trim()) + '"' + on(key, () => run(a, it)) + '>' + (a.icon ? icon(a.icon) : '') + '<span class="pl-btl">' + l + '</span>' + (h ? '<small>' + h + '</small>' : '') + '</button>';
  }

  // Nobody starts at nought (Julian, 22 December; here since the 24th): while nothing has been put in at all, no big 0, £0 or 0%.
  const nought = (w) => /^[^\\d]{0,2}0([.,]0+)?\\s*(%|[a-z]{0,8})?$/i.test(w.trim()) && !Object.keys(P.keep).some((c) => cx.all(c).length);
  B.big = (b, k, it) => {
    const p = pcs(b.big, it), w = plain(p);
    if (!w || w === '\\u2013' || nought(w)) return lab(b, it) && b.empty ? '<p class="pl-none">' + W(b.empty, it) + '</p>' : '<p class="pl-none">' + W(b.empty || 'Nothing here yet', it) + '</p>';
    const words = !/\\d/.test(w) || (w.length > 14 && /[a-z]{4}/i.test(w)); // "Beat 40 seconds standing" is a sentence with a number in it, and may take two lines
    return '<div class="pl-big' + tone(b, it) + '">' + lab(b, it) + '<p class="pl-num' + sizeOf(w.length) + (words ? ' is-words' : '') + '"' + (words ? '' : ' data-roll') + '>' + html(p) + '</p>' + sub(b, it) + (b.meter !== undefined ? bar(num(b.meter, it), tone(b, it)) : '') + '</div>';
  };
  B.ring = (b, k, it) => {
    const f = Math.max(0, num(b.ring, it) || 0), v = Math.min(1, f), as = b.as || 'ring', p = pcs(b.in || '', it), w = plain(p); let g = '';
    const R = 88, sw = as === 'ticks' ? 0 : 15, arcs = as === 'arc' ? 0.75 : 1, len = 2 * Math.PI * R;
    if (as === 'ticks') for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * Math.PI - Math.PI / 2, x = Math.cos(a), y = Math.sin(a); g += '<line x1="' + (100 + x * 78).toFixed(1) + '" y1="' + (100 + y * 78).toFixed(1) + '" x2="' + (100 + x * 94).toFixed(1) + '" y2="' + (100 + y * 94).toFixed(1) + '" class="' + ((i + 0.5) / 48 <= v ? 'on' : '') + '"/>'; }
    else g = '<circle class="t" cx="100" cy="100" r="' + R + '" stroke-width="' + sw + '" stroke-dasharray="' + (len * arcs).toFixed(1) + ' ' + len.toFixed(1) + '"/><circle class="b" cx="100" cy="100" r="' + R + '" stroke-width="' + sw + '" stroke-dasharray="' + (v < 0.004 ? 0 : len * arcs * v).toFixed(1) + ' ' + len.toFixed(1) + '"' + (v < 0.004 ? ' style="opacity:0"' : '') + '/>';
    return '<div class="pl-ringw' + tone(b, it) + (f > 1.0001 && b.over ? ' over' : '') + '"><div class="pl-ring as-' + as + '"><svg viewBox="0 0 200 200" aria-hidden="true">' + g + '</svg><div class="pl-ringin"><p class="pl-num' + sizeOf(w.length + 2) + '" data-roll>' + (nought(w) ? '\\u2013' : html(p)) + '</p>' + lab(b, it) + '</div></div>' + sub(b, it) + '</div>';
  };
  // A count shown as things: tally marks, dots, squares.
  B.marks = (b, k, it) => {
    const n = Math.max(0, Math.round(num(b.marks, it) || 0)), of = Math.max(0, Math.round(num(b.of, it) || 0)), as = b.as || 'dots', all = Math.min(60, Math.max(n, of)); let g = '';
    if (as === 'tally') {
      const groups = Math.ceil(all / 5) || 1, per = groups > 3 ? 4 : 3, rows = Math.ceil(groups / per), H1 = 84;
      for (let i = 0; i < all; i++) { const q = Math.floor(i / 5), j = i % 5, x = (q % per) * 108 + 10, y = Math.floor(q / per) * (H1 + 24) + 6, c = i < n ? (of && i >= of ? 'over' : 'on') : ''; const wob = [0, 2, -1, 1][j] || 0; g += j < 4 ? '<path class="' + c + '" d="M' + (x + j * 20 + 4) + ' ' + (y + wob + 2) + ' l' + (wob - 1) + ' ' + (H1 - 6) + '"/>' : '<path class="' + c + '" d="M' + (x - 8) + ' ' + (y + H1 - 14) + ' L' + (x + 78) + ' ' + (y + 12) + '"/>'; }
      return '<div class="pl-marks as-tally' + tone(b, it) + '">' + lab(b, it) + '<svg viewBox="0 0 ' + (Math.min(groups, per) * 108 - 6) + ' ' + (rows * (H1 + 24) - 10) + '" style="max-width:' + Math.min(groups, per) * 104 + 'px" aria-hidden="true" data-art>' + g + '</svg>' + sub(b, it) + '</div>';
    }
    for (let i = 0; i < all; i++) g += '<i class="' + (i < n ? (of && i >= of ? 'over' : 'on') : '') + '"></i>';
    return '<div class="pl-marks as-' + as + tone(b, it) + '">' + lab(b, it) + '<div class="pl-mk' + (all > 20 ? ' many' : '') + '">' + g + '</div>' + sub(b, it) + '</div>';
  };
  B.figures = (b, k, it) => {
    const cell = b.figures.map((f) => { const p0 = pcs(f[0], it), p = nought(plain(p0)) ? [] : p0, w = plain(p) || '\\u2013'; return [w, '<div class="pl-fig"><b data-roll>' + (p.length ? html(p) : '\\u2013') + '</b><span>' + W(f[1], it) + '</span></div>']; });
    const long = Math.max(...cell.map((c) => c[0].length)), wide = Math.max(...b.figures.map((f) => C.words(f[1], cx, it).length)) > ([0, 40, 24, 15, 11, 8][b.figures.length] || 8); // a label too long for its place under the number: the figures stand as lines instead
    return '<div class="pl-figs n' + b.figures.length + (b.as || wide ? ' as-' + (b.as || 'rows') : '') + (long > (b.figures.length > 3 ? 5 : 7) ? ' is-long' : '') + (cell.reduce((t, c) => t + c[0].length, 0) > 24 ? ' is-xlong' : '') + '">' + cell.map((c) => c[1]).join('') + '</div>';
  };
  B.meter = (b, k, it) => {
    const f = num(b.meter, it), l = b.left ? W(b.left, it) : '', r = b.right ? W(b.right, it) : '';
    return '<div class="pl-mt' + tone(b, it) + '">' + lab(b, it) + bar(f, tone(b, it)) + (l || r ? '<div class="pl-mtx"><span>' + l + '</span><span>' + r + '</span></div>' : '') + '</div>';
  };
  // What matters now: the first lines whose test holds.
  B.say = (b, k, it) => {
    const l = b.say.filter((s) => s.if === undefined || yes(s.if, it)).map((s) => [s, W(s.words, it)]).filter((s) => s[1]).slice(0, b.show || 1);
    return l.map(([s, w], i) => '<div class="pl-say' + (s.tone ? ' t-' + s.tone : '') + (s.do ? ' has-do' : '') + '">' + (s.icon ? '<span class="pl-sayi">' + icon(s.icon) + '</span>' : '') + '<p>' + w + '</p>' + (s.do ? '<button type="button" class="pl-saydo"' + on(k + '.' + i, () => run(s.do, it)) + '>' + W(s.do.label || 'Do it', it) + '</button>' : '') + '</div>').join('');
  };
  B.tip = (b) => { const l = cx.all(b.tip); if (!l.length) return ''; const c = P.lists[b.tip].cols, x = l[(C.dayNum(cx.today) + (U.seg[b.tip] || 0)) % l.length]; return '<div class="pl-tip"><p><b>' + esc(x.r[c[0]]) + '</b>' + (c[1] && x.r[c[1]] ? '<span>' + esc(x.r[c[1]]) + '</span>' : '') + '</p><button type="button" class="pl-more"' + on('tip.' + b.tip, () => { U.seg[b.tip] = (U.seg[b.tip] || 0) + 1; paint(); }) + '>Another</button></div>'; };
  B.art = (b, k, it) => '<div class="pl-artb" data-bleed>' + art(b.art, it) + '</div>';
  B.buttons = (b, k, it) => { const as = b.as || 'row', h = b.buttons.map((a, i) => button(a, k + '.' + i, it, as === 'round' ? 'rnd' : as === 'big' ? 'big' : '')).filter(Boolean); const many = as === 'row' && h.length > 1 && b.buttons.some((a) => (a.if === undefined || yes(a.if, it)) && C.words(a.label || '', cx, it).length > (h.length > 2 ? 7 : 13) - (a.icon ? 2 : 0)); return h.length ? '<div class="pl-btns as-' + as + ' n' + h.length + (many ? ' is-long' : '') + '">' + h.join('') + '</div>' : ''; };
  B.links = (b) => '<div class="pl-links">' + b.links.map((id) => { const s = P.screens.find((x) => x.id === id); return s ? '<button type="button" class="pl-link"' + on('go.' + id, () => open(id)) + '>' + icon(s.icon) + '<span><b>' + W(s.title) + '</b>' + (s.under ? '<small>' + W(s.under) + '</small>' : '') + '</span>' + icon('forward', 'ui-chev') + '</button>' : ''; }).join('') + '</div>';
  // One tap writes one down: a button for each answer of a field, with how many there have been that day.
  B.taps = (b, k, it) => {
    const c = b.taps, f = P.keep[c].map[b.by], opts = f ? f.opts : [''];
    return '<div class="pl-taps n' + opts.length + '">' + opts.map((o, i) => {
      const l = f ? cx.byDay(c).get(cx.day) || [] : cx.byDay(c).get(cx.day) || [], n = l.filter((x) => !f || C.same(x.r[f.id], o, cx)).length;
      return '<button type="button" class="pl-tap" style="--h:' + hue(o || P.keep[c].one, f ? undefined : 0) + '"' + on(k + '.' + i, () => { const w = given(c, b.with, it); if (f) w[f.id] = o; add(c, blank(c, w, it), (o || C.capital(P.keep[c].one)) + ' added'); }) + ' aria-label="Add ' + esc(o || P.keep[c].one) + '"><b data-roll>' + n + '</b><span>' + esc(o || C.capital(P.keep[c].many)) + '</span>' + icon('add') + '</button>';
    }).join('') + '</div>';
  };

  /* ---------- time: a week, a month, a chart, the hours, a day as a line */
  const pickDay = (d) => { U.day = d === cx.today || d === U.day ? null : d; newCx(); paint(); };
  B.week = (b, k, it) => {
    const as = b.as || 'rings', mon = C.weekOf(C.addDays(cx.today, (U.week || 0) * 7)), end = b.end === 'today' && !U.week, from = end ? C.addDays(cx.today, -6) : mon; let max = 0; const vals = [];
    for (let i = 0; i < 7; i++) { const d = C.addDays(from, i), v = d > cx.today && !b.ahead ? null : num(b.week, it, null, d); vals.push([d, v]); if (v !== null && v > max) max = v; }
    const goal = b.goal !== undefined ? num(b.goal, it) : as === 'bars' ? max : 1;
    return '<div class="pl-week as-' + as + '" data-swipe="week">' + vals.map(([d, v], i) => {
      const f = v === null ? null : goal ? v / goal : 0, c = 2 * Math.PI * 17, dd = C.dayDate(d), fut = d > cx.today, sel = d === cx.day, ok = f !== null && f >= 0.999 && (b.limit ? f <= 1.0001 : true), nil = f === null || (as !== 'dots' && !f);
      const w = 'SMTWTFS'[dd.getDay()], nm = dd.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      const inner = as === 'rings' ? '<span class="ui-wring"><svg viewBox="0 0 38 38"><circle class="t" cx="19" cy="19" r="17"/><circle class="b" cx="19" cy="19" r="17" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - Math.max(0, Math.min(1, f || 0)))).toFixed(1) + '"' + (f ? '' : ' style="opacity:0"') + '/></svg><i>' + dd.getDate() + '</i></span>'
        : as === 'bars' ? '<span class="pl-wbar"><em style="height:' + (nil ? 0 : Math.max(6, Math.min(100, (v / (Math.max(max, goal) || 1)) * 100))).toFixed(0) + '%"></em></span><i>' + dd.getDate() + '</i>'
        : '<span class="pl-wdot' + (f === null || fut || d < S.born ? '' : b.limit ? (f > 1.0001 ? ' hi' : ' ok') : ok ? ' ok' : f > 0 ? ' some' : ' no') + '"><i>' + dd.getDate() + '</i></span>';
      return '<button type="button" class="ui-wday pl-wd' + (sel ? ' sel' : '') + (d === cx.today ? ' today' : '') + (fut ? ' fut' : '') + (f === null ? ' none' : '') + '"' + (fut && !b.ahead ? ' disabled' : '') + ' aria-label="' + nm + '"' + on(k + '.' + i, () => pickDay(d)) + '><b>' + w + '</b>' + inner + '</button>';
    }).join('') + '</div>';
  };
  const short = (v) => { const a = Math.abs(v), s = v < 0 ? '\\u2212' : ''; return s + (a >= 1e4 ? Math.round(a / 1e3) + 'k' : a >= 1e3 ? (a / 1e3).toFixed(1).replace(/\\.0$/, '') + 'k' : String(Math.round(a))); };
  const lookMonth = (n) => { U.month += n; const d = C.dayDate(cx.today); U.day = U.month ? C.ymd(new Date(d.getFullYear(), d.getMonth() + U.month + 1, 0)) : null; newCx(); paint(); };
  const lookWeek = (n) => { U.week += n; U.day = U.week ? C.addDays(C.weekOf(cx.today), U.week * 7 + 6) : null; newCx(); paint(); };
  const moDate = () => { const d = C.dayDate(cx.today); return new Date(d.getFullYear(), d.getMonth() + (U.month || 0), 1); };
  const mover = (k, words, back, forward) => '<div class="pl-mover"><button type="button" class="ui-iconbtn bare" aria-label="Before"' + on(k + '.<', () => back()) + '>' + icon('back') + '</button><b>' + words + '</b><button type="button" class="ui-iconbtn bare" aria-label="After"' + (forward ? on(k + '.>', () => forward()) : ' disabled') + '>' + icon('forward') + '</button></div>';
  B.month = (b, k, it) => {
    const m = moDate(), first = C.ymd(m), lead = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), as = b.as || 'dots', f = kindF(b.month, it && it.c), vals = []; let top = 0;
    for (let i = 0; i < days; i++) { const d = C.addDays(first, i), v = d > cx.today && !b.ahead ? null : num(b.month, it, null, d); vals.push([d, v]); if (v !== null) top = Math.max(top, Math.abs(v)); }
    const goal = b.goal !== undefined ? num(b.goal, it) : top, c = b.of && P.keep[b.of] ? b.of : null;
    let cells = ''; for (let i = 0; i < lead; i++) cells += '<span class="pl-md is-off"></span>';
    vals.forEach(([d, v]) => {
      const has = v !== null && v !== 0, q = has && goal ? Math.min(1, Math.abs(v) / goal) : 0, side = as === 'money' ? (has ? (v > 0 ? ' up' : ' down') : '') : has ? ' on' : '', n = c ? (cx.byDay(c).get(d) || []).length : 0;
      cells += '<button type="button" class="pl-md' + side + (d === cx.today ? ' today' : '') + (d > cx.today ? ' fut' : '') + '" style="--q:' + (0.16 + q * 0.6).toFixed(2) + '"' + on(k + '.' + d, () => daySheet(d, c)) + (d > cx.today && !b.ahead ? ' disabled' : '') + ' aria-label="' + C.dayWords(d, cx.today, true) + (has ? ', ' + esc(sayOf(b.month, v, b.fmt, f)) : '') + '"><i>' + C.dayDate(d).getDate() + '</i>' + (as === 'money' || as === 'number' ? '<b>' + (has ? esc(short(v)) : n ? '0' : '') + '</b>' : '') + '</button>';
    });
    if (as === 'money' || as === 'number') for (let i = lead + days; i % 7; i++) cells += '<span class="pl-md is-off"></span>';
    const name = m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    return '<div class="pl-month as-' + as + '" data-swipe="month">' + mover(k, name, () => lookMonth(-1), U.month < (b.ahead ? 24 : 0) ? () => lookMonth(1) : null) + '<div class="pl-mw">' + 'MTWTFSS'.split('').map((x) => '<i>' + x + '</i>').join('') + '</div><div class="pl-mg">' + cells + '</div></div>';
  };
  // The stretches of time a chart is cut into: the last 7 days, 12 weeks, 6 months.
  function stretches(over) {
    const m = /^(\\d+)\\s*(day|week|month)?s?$/.exec(String(over || '7')) || [0, 7, 'day'], n = Math.max(2, Math.min(m[2] === 'month' ? 24 : m[2] === 'week' ? 26 : 92, +m[1])), out = [];
    for (let i = n - 1; i >= 0; i--) {
      if (m[2] === 'week') { const a = C.addDays(C.weekOf(cx.day), -7 * i), e = C.addDays(a, 6); out.push({ day: e > cx.today ? cx.today : e, from: a, to: e, label: C.dayDate(a).getDate() + ' ' + C.dayDate(a).toLocaleDateString('en-GB', { month: 'short' }), now: i === 0 }); }
      else if (m[2] === 'month') { const d = C.dayDate(cx.day), q = new Date(d.getFullYear(), d.getMonth() - i, 1), e = C.ymd(new Date(d.getFullYear(), d.getMonth() - i + 1, 0)); out.push({ day: e > cx.today ? cx.today : e, from: C.ymd(q), to: e, label: q.toLocaleDateString('en-GB', { month: 'short' }), now: i === 0 }); }
      else { const d = C.addDays(cx.day, -i); out.push({ day: d, from: d, to: d, long: C.dayDate(d).getDate() + ' ' + C.dayDate(d).toLocaleDateString('en-GB', { month: 'short' }), label: n <= 7 ? C.dayDate(d).toLocaleDateString('en-GB', { weekday: 'narrow' }) : String(C.dayDate(d).getDate()), now: d === cx.today }); }
    }
    return out;
  }
  const nice = (v) => { if (!(v > 0)) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), q = v / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; };
  B.chart = (b, k, it) => {
    const as = b.as || 'bars', c = b.of, f = b.fmt ? null : kindF(Array.isArray(b.chart) ? b.chart[0] : b.chart, c || (it && it.c)), T = (v) => sayOf(b.chart, v, b.fmt, f), W1 = 340, Hh = b.height || 150;
    if (as === 'range') return rangeChart(b, k, it, c);
    let pts = [];
    if (c && !b.by) { const l = (V(b.where ? c + '[' + b.where + ']' : c, it) || []).map((x) => [C.whenOf(x, cx), num(b.chart, x), x]).filter((x) => x[1] !== null).sort((x, y) => x[0] - y[0]).slice(-(+b.over || 60)); pts = l.map((x) => ({ x: x[0], v: x[1], label: C.dayOf(x[2], cx) ? C.dayWords(C.dayOf(x[2], cx), cx.today, true).replace(/ (\\w{3})\\w*$/, ' $1') : '' })); }
    else pts = stretches(b.over).map((s, i) => { let parts = null, v; if (c && b.by) { parts = groupsOf((V(c + (b.where ? '[' + b.where + ']' : ''), it) || []).filter((x) => { const d = C.dayOf(x, cx); return d && d >= s.from && d <= s.to; }), b.by, b.chart); v = parts.reduce((t, g) => t + g.v, 0); } else v = s.from > cx.today ? null : num(b.chart, it, null, s.day); return { x: i, v: v, label: s.label, long: s.long, now: s.now, parts: parts, day: s.day }; });
    const vs = pts.map((p) => p.v).filter((v) => v !== null), goal = b.goal !== undefined ? num(b.goal, it) : null, band = b.band ? b.band.map((x) => num(x, it)) : null;
    if (!vs.length || !vs.some((v) => v)) return '<p class="pl-nochart">' + W(b.empty || 'Your chart starts with the first one you log.', it) + '</p>';
    if (as === 'line' || as === 'area' || as === 'steps') return lineChart(pts.filter((p) => p.v !== null), goal, band, T, Hh, as, k);
    let hi = Math.max(0, goal || 0, ...vs), lo = Math.min(0, ...vs); if (hi === lo) hi = 1; const sp = hi - lo, zero = (hi / sp) * 100, every = pts.length > 14 ? Math.ceil(pts.length / 6) : pts.length > 8 ? 2 : 1;
    const cols = pts.map((p) => { const h = p.v === null ? 0 : (Math.abs(p.v) / sp) * 100; return '<span class="pl-col' + (p.now ? ' now' : '') + (p.v < 0 ? ' neg' : '') + (goal && b.limit && p.v > goal ? ' over' : '') + '"><i style="' + (p.v < 0 ? 'top:' + zero.toFixed(1) : 'bottom:' + (100 - zero).toFixed(1)) + '%;height:' + h.toFixed(1) + '%">' + (p.parts ? p.parts.map((g) => '<em style="flex:' + g.v + ';background:' + g.hue + '"></em>').join('') : '') + '</i></span>'; }).join('');
    const key = c && b.by ? legend(groupsOf(V(c + (b.where ? '[' + b.where + ']' : ''), it) || [], b.by, b.chart)) : '';
    return '<div class="pl-chart as-' + as + (lo < 0 ? ' has-neg' : '') + '"><div class="pl-plot" style="height:' + Hh + 'px;--n:' + pts.length + '">' + (goal !== null && goal > 0 ? '<i class="pl-goal" style="bottom:' + (((goal - lo) / sp) * 100).toFixed(1) + '%"><span>' + esc(T(goal)) + '</span></i>' : '<i class="pl-goal is-top" style="bottom:100%"><span>' + esc(T(hi)) + '</span></i>') + (lo < 0 ? '<i class="pl-zero" style="top:' + zero.toFixed(1) + '%"></i>' : '') + cols + '</div><div class="pl-xs">' + pts.map((p, i) => '<span>' + ((pts.length - 1 - i) % every === 0 ? esc(p.label) : '') + '</span>').join('') + '</div>' + key + '</div>';
  };
  const legend = (g) => (g.length > 1 ? '<div class="pl-legend">' + g.slice(0, 6).map((x) => '<span><i style="background:' + x.hue + '"></i>' + esc(x.name) + '</span>').join('') + '</div>' : '');
  function groupsOf(l, by, val) { // things put together by an answer, biggest first
    const m = new Map(); l.forEach((x) => { let w = V(by, x); (Array.isArray(w) ? w : [w]).forEach((y) => { if (y === null || y === undefined || y === '') return; const n = C.isThing(y) ? C.titleOf(y, cx) : typeof y === 'boolean' ? (y ? 'Yes' : 'No') : String(y), g = m.get(n); if (g) g.these.push(x); else m.set(n, { name: n, these: [x], hue: C.isThing(y) ? hueFor(y) : hue(n) }); }); });
    const out = Array.from(m.values()); out.forEach((g) => { g.v = val && /\\bthese\\b/.test(val) ? num(val, null, { these: g.these }) || 0 : val ? g.these.reduce((t, x) => t + (num(val, x) || 0), 0) : g.these.length; });
    return out.sort((a, b) => b.v - a.v);
  }
  function lineChart(pts, goal, band, T, Hh, as, k) {
    const W1 = 340, pr = 44, pb = 22, pt = 12, vs = pts.map((p) => p.v).concat(goal !== null ? [goal] : [], band || []); let lo = Math.min(...vs), hi = Math.max(...vs); const pad = (hi - lo || Math.abs(hi) * 0.1 || 1) * 0.14; lo -= pad; hi += pad;
    const x0 = pts[0].x, x1 = pts[pts.length - 1].x, X = (x) => (x1 === x0 ? (W1 - pr) / 2 : 4 + ((x - x0) / (x1 - x0)) * (W1 - pr - 10)), Y = (v) => pt + (1 - (v - lo) / (hi - lo)) * (Hh - pt - pb);
    const q = pts.map((p) => [X(p.x), Y(p.v)]); let d = 'M' + q[0][0].toFixed(1) + ' ' + q[0][1].toFixed(1);
    for (let i = 1; i < q.length; i++) { if (L.charts === 'sharp' || as === 'steps') d += as === 'steps' ? ' H' + q[i][0].toFixed(1) + ' V' + q[i][1].toFixed(1) : ' L' + q[i][0].toFixed(1) + ' ' + q[i][1].toFixed(1); else { const a = q[i - 2] || q[i - 1], b0 = q[i - 1], c = q[i], e = q[i + 1] || c; d += ' C' + (b0[0] + (c[0] - a[0]) / 6).toFixed(1) + ' ' + (b0[1] + (c[1] - a[1]) / 6).toFixed(1) + ' ' + (c[0] - (e[0] - b0[0]) / 6).toFixed(1) + ' ' + (c[1] - (e[1] - b0[1]) / 6).toFixed(1) + ' ' + c[0].toFixed(1) + ' ' + c[1].toFixed(1); } }
    const l = q[q.length - 1], st = nice((hi - lo) / 4), marks = []; for (let v = Math.ceil(lo / st) * st; v <= hi && marks.length < 6; v += st) marks.push(+v.toFixed(6));
    const grid = marks.map((v) => '<line class="g" x1="0" x2="' + (W1 - pr + 2) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/><text x="' + (W1 - pr + 8) + '" y="' + (Y(v) + 4).toFixed(1) + '">' + esc(T(v)) + '</text>').join('');
    return '<div class="pl-line as-' + as + '"><svg viewBox="0 0 ' + W1 + ' ' + Hh + '" role="img" aria-label="A line over time">' + (band ? '<rect class="band" x="0" width="' + (W1 - pr + 2) + '" y="' + Y(band[1]).toFixed(1) + '" height="' + Math.max(0, Y(band[0]) - Y(band[1])).toFixed(1) + '"/>' : '') + grid + (goal !== null ? '<line class="goal" x1="0" x2="' + (W1 - pr + 2) + '" y1="' + Y(goal).toFixed(1) + '" y2="' + Y(goal).toFixed(1) + '"/>' : '') + (as === 'area' && q.length > 1 ? '<path class="fill" d="' + d + ' V' + (Hh - pb) + ' H' + q[0][0].toFixed(1) + 'Z"/>' : '') + (q.length > 1 ? '<path class="ln" d="' + d + '"/>' : '') + (q.length <= 24 ? q.map((p) => '<circle class="pt" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.4"/>').join('') : '') + '<circle class="end" cx="' + l[0].toFixed(1) + '" cy="' + l[1].toFixed(1) + '" r="4.6"/><text class="x" x="4" y="' + (Hh - 5) + '">' + esc(pts[0].long || pts[0].label) + '</text>' + (pts.length > 1 ? '<text class="x" text-anchor="end" x="' + (W1 - pr) + '" y="' + (Hh - 5) + '">' + esc(pts[pts.length - 1].long || pts[pts.length - 1].label) + '</text>' : '') + '</svg></div>';
  }
  function rangeChart(b, k, it, c) { // from and to on a clock: bedtime at the top, getting up at the bottom, one column a day
    const n = +b.over || 7, days = []; for (let i = n - 1; i >= 0; i--) days.push(C.addDays(cx.day === cx.today ? cx.today : cx.day, -i));
    const off = (v) => ((C.clockOf(v) - 18 * 60 + 1440) % 1440) / 60, bars = []; let lo = 24, hi = 0;
    days.forEach((d, i) => (cx.byDay(c).get(d) || []).forEach((x) => { const a = num(b.chart[0], x), z = num(b.chart[1], x); if (a === null || z === null) return; const s = off(a), e = s + (z - a) / 60; bars.push([i, s, e, x]); lo = Math.min(lo, s); hi = Math.max(hi, e); }));
    if (!bars.length) return '<p class="pl-nochart">' + W(b.empty || 'Your chart starts with the first one you log.', it) + '</p>';
    lo = Math.floor(lo); hi = Math.ceil(hi); const step = hi - lo > 9 ? 3 : 2, lines = []; for (let h = Math.ceil(lo / step) * step; h <= hi; h += step) lines.push(h);
    const pc = (h) => ((h - lo) / (hi - lo)) * 100;
    return '<div class="pl-range"><div class="pl-rplot" style="height:' + (b.height || 176) + 'px;--n:' + n + '">' + lines.map((h) => '<i class="pl-rl" style="top:' + pc(h).toFixed(1) + '%"><span>' + C.p2((18 + h) % 24) + ':00</span></i>').join('') + '<div class="pl-rcols">' + days.map((d, i) => { const l = bars.filter((q) => q[0] === i), c1 = 'pl-rcol' + (d === cx.today ? ' now' : ''); return (l.length ? '<button type="button" class="' + c1 + '" aria-label="' + esc(C.dayWords(d, cx.today, true)) + '"' + on(k + '.' + d, () => (l.length > 1 ? daySheet(d, c) : tapRow(l[0][3]))) + '>' : '<span class="' + c1 + '">') + l.map((q) => '<i style="top:' + pc(q[1]).toFixed(1) + '%;height:' + (pc(q[2]) - pc(q[1])).toFixed(1) + '%"></i>').join('') + (l.length ? '</button>' : '</span>'); }).join('') + '</div></div><div class="pl-xs pl-rx" style="--n:' + n + '">' + days.map((d) => '<span>' + C.dayDate(d).toLocaleDateString('en-GB', { weekday: 'narrow' }) + '</span>').join('') + '</div></div>';
  }
  B.hours = (b, k, it) => { // when in the day it happens
    const l = V(b.hours, it) || [], h = new Array(24).fill(0); l.forEach((x) => { const f = P.keep[x.c].fields.find((q) => q.k === 'at' || q.k === 'start'), v = f && C.get(x, f.id, cx); if (typeof v === 'number') h[Math.floor(C.clockOf(v) / 60) % 24]++; });
    const top = Math.max(...h); if (!top) return '<p class="pl-nochart">' + W(b.empty || 'This fills in as you log.', it) + '</p>';
    let best = 0, sum = 0; for (let i = 0; i < 24; i++) { const s = h[i] + h[(i + 1) % 24]; if (s > sum) { sum = s; best = i; } }
    return '<div class="pl-hours"><p class="pl-hsay">Mostly between <b>' + C.p2(best) + ':00</b> and <b>' + C.p2((best + 2) % 24) + ':00</b></p><div class="pl-hrs">' + h.map((v, i) => '<i class="' + (i === best || i === (best + 1) % 24 ? 'on' : '') + '" style="height:' + (v ? Math.max(8, (v / top) * 100) : 3).toFixed(0) + '%"></i>').join('') + '</div><div class="pl-hx"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div></div>';
  };
  B.ribbon = (b, k, it) => { // one day as a line of 24 hours
    const now = cx.day === cx.today ? C.clockOf(cx.now / C.MIN) / 14.4 : null; let any = false;
    const rows = b.ribbon.map((c, j) => { const K = P.keep[c], sF = K.fields.find((f) => f.k === 'start') || K.fields.find((f) => f.k === 'at'), eF = K.fields.find((f) => f.k === 'stop'), pf = K.fields.find((f) => f.k === 'pick'); return '<div class="pl-rib">' + (cx.byDay(c).get(cx.day) || []).map((x) => { const s = C.get(x, sF.id, cx); if (s === null) return ''; any = true; const e = eF ? C.get(x, eF.id, cx) || cx.now / C.MIN : s, a = C.clockOf(s) / 14.4, w = Math.max(1.1, Math.min(100 - a, (e - s) / 14.4)); return '<i style="left:' + a.toFixed(2) + '%;width:' + w.toFixed(2) + '%;background:' + (pf ? hue(x.r[pf.id]) : WHEEL[j]) + '"></i>'; }).join('') + (now !== null ? '<u style="left:' + now.toFixed(2) + '%"></u>' : '') + '</div>'; }).join('');
    return any || b.always ? '<div class="pl-ribs">' + rows + '<div class="pl-hx"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div></div>' : '';
  };

  /* ---------- lists of things */
  let onPage = null;
  const shown = (x, b) => { // how a thing reads in a list: its name, a line under it, and something on the right
    const K = P.keep[x.c] || P.lists[x.c], r = b.row || K.row; let t, s, v;
    if (r) { t = W(r[0], x); s = r[1] ? W(r[1], x) : ''; v = r[2] ? W(r[2], x) : ''; } else if (P.keep[x.c]) { const f = K.fields.filter((q) => q.id !== K.name && !/^(photo|note|lines|calc|start|stop)$/.test(q.k)); t = ''; s = f.slice(0, 2).map((q) => plain(C.show(C.get(x, q.id, cx), '', cx, q))).filter(Boolean).map(esc).join(', '); v = ''; }
    return { t: t || esc(C.titleOf(x, cx)), s: s === onPage ? '' : s || '', v: v || '' }; // on a thing's own page a line that only says its name again is left out
  };
  function mark(x, b) { // what sits at the left of a row
    const K = P.keep[x.c] || P.lists[x.c], m = b.mark || K.mark; if (!m || m === 'none') return '';
    const [kind, arg] = m.split(' ');
    if (kind === 'letter') return '<span class="pl-mark let" style="--h:' + hueFor(x) + '">' + esc(C.capital(C.titleOf(x, cx)).slice(0, 1)) + '</span>';
    if (kind === 'icon') return '<span class="pl-mark ico">' + icon(arg) + '</span>';
    if (kind === 'dot') { const v = V(arg, x); return '<span class="pl-mark dot" style="--h:' + (C.isThing(v) ? hueFor(v) : hue(v)) + '"></span>'; }
    if (kind === 'photo') { const v = x.r[arg]; return typeof v === 'string' && /^data:image\\//.test(v) ? '<span class="pl-mark pho"><img alt="" src="' + esc(v) + '"></span>' : '<span class="pl-mark let" style="--h:' + hueFor(x) + '">' + esc(C.capital(C.titleOf(x, cx)).slice(0, 1)) + '</span>'; }
    if (kind === 'number') { const v = H('{' + arg + '}', x); return '<span class="pl-mark no">' + v + '</span>'; }
    if (kind === 'ring') { const f = Math.max(0, Math.min(1, num(m.slice(5), x) || 0)), c = 2 * Math.PI * 15; return '<span class="pl-mark rng"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="t" cx="18" cy="18" r="15"/><circle class="b" cx="18" cy="18" r="15" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg></span>'; }
    return '';
  }
  // Ticked off: a yes field of its own, or one written down for it (ever, or this day, week, month or year: "checks day").
  const marks1 = (x, b) => (V('mine(' + b.tick + ')' + (b.per ? '[' + b.per + ']' : ''), x) || []);
  const ticked = (x, b) => { const t = b.tick; return !t ? false : P.keep[x.c] && P.keep[x.c].map[t] ? C.truthy(C.get(x, t, cx)) : P.keep[t] ? marks1(x, b).length > 0 : false; };
  function tick(x, b) {
    const t = b.tick; buzz();
    if (P.keep[x.c] && P.keep[x.c].map[t]) return patch(x.c, x.id, { [t]: !C.truthy(x.r[t]) }, C.truthy(x.r[t]) ? 'Not done' : 'Done');
    const had = marks1(x, b), l = P.keep[t].fields.find((f) => f.k === 'of' && f.to === x.c);
    if (had.length) return b.per === 'day' ? change('Not done', () => { S.e[t] = S.e[t].filter((r) => r.id !== had[had.length - 1].id); }) : tapRow(x);
    add(t, blank(t, { [l.id]: x.id }), C.titleOf(x, cx) + (b.per === 'day' ? ' done' : ' ticked off'));
  }
  function row(x, b, k, i) {
    const r = shown(x, b), t = b.tick, on1 = t && ticked(x, b), f = b.bar ? num(b.bar, x) : null, star = b.star && C.truthy(V(b.star, x)), nav = P.keep[x.c] ? P.keep[x.c].page : P.lists[x.c].page, del = P.keep[x.c] && b.keep !== true;
    const id = k + '.' + x.id, main = (t ? '<button type="button" class="pl-tick' + (on1 ? ' on' : '') + '" aria-pressed="' + on1 + '" aria-label="' + (on1 ? 'Done: ' : 'Tick off ') + esc(C.titleOf(x, cx)) + '"' + on(id + '.t', () => tick(x, b)) + '><span>' + icon('done') + '</span></button>' : '') +
      (opens(x, b) ? '<button type="button" class="pl-rowb' + (f !== null ? ' has-bar' : '') + '"' + on(id, () => tapRow(x, b)) + '>' : '<div class="pl-rowb' + (f !== null ? ' has-bar' : '') + '">') + mark(x, b) + '<span class="pl-rm"><span class="pl-rt">' + r.t + (star ? '<em class="pl-star">' + esc(b.starword || 'Rare') + '</em>' : '') + '</span>' + (r.s ? '<span class="pl-rs">' + r.s + '</span>' : '') + '</span>' + (r.v ? '<span class="pl-rv">' + r.v + '</span>' : '') + (nav ? icon('forward', 'ui-chev') : '') + (f !== null ? bar(f) : '') + (opens(x, b) ? '</button>' : '</div>');
    const c1 = 'pl-row' + (on1 ? ' is-done' : '') + (star ? ' is-star' : '');
    return del ? '<div class="ui-swipe pl-sw" data-k="' + esc(x.id) + '" data-del="' + x.c + '/' + esc(x.id) + '"><button type="button" class="ui-swipe-act" tabindex="-1">Delete</button><div class="ui-swipe-row ' + c1 + '">' + main + '</div></div>' : '<div class="' + c1 + '" data-k="' + esc(x.id) + '">' + main + '</div>';
  }
  function tapRow(x, b) { const K = P.keep[x.c] || P.lists[x.c]; if (K.page) return page(x); if (P.keep[x.c]) return form(x.c, x.id); if (K.cols.length > 1) return about(x); if (b && b.tick && P.keep[b.tick]) return tick(x, b); }
  const opens = (x, b) => !!P.keep[x.c] || !!P.lists[x.c].page || P.lists[x.c].cols.length > 1 || !!(b.tick && P.keep[b.tick]);
  function about(x) { // everything a built-in list says about one of its things
    const L1 = P.lists[x.c], sh = $('sh-more'), part1 = (c) => { const v = x.r[c]; if (v === null || v === undefined || v === '') return ''; const l = String(v).split(/;\\s*/).filter(Boolean); return '<h3>' + esc(C.spaced(c)) + '</h3>' + (l.length > 1 ? '<ol class="pl-how">' + l.map((q) => '<li>' + esc(C.capital(q.trim())) + '</li>').join('') + '</ol>' : '<p>' + esc(C.capital(String(v))) + '</p>'); };
    [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; });
    put(part(sh, 'head'), '<span></span><h2>' + esc(C.titleOf(x, cx)) + '</h2><button type="button" class="ui-navbtn strong"' + on('i.x', () => UI.close('sh-more')) + '>Done</button>');
    put(part(sh, 'body'), '<div class="pl-howsh">' + (x.r.group ? '<p class="pl-lab">' + esc(x.r.group) + '</p>' : '') + L1.cols.slice(1).filter((c) => typeof x.r[c] !== 'number').map(part1).join('') + '</div>'); UI.sheet('sh-more');
  }
  const order = (l, s) => { if (!s) return l; const neg = s[0] === '-', f = neg ? s.slice(1) : s; const v = new Map(l.map((x) => [x, V(f, x)])), key = (q) => (C.isThing(q) ? C.titleOf(q, cx) : q); return l.slice().sort((a, b) => { let p = key(v.get(a)), q = key(v.get(b)); if (p === null || p === undefined) return q === null || q === undefined ? 0 : 1; if (q === null || q === undefined) return -1; if (typeof p === 'boolean') p = +p; if (typeof q === 'boolean') q = +q; const c = typeof p === 'string' ? p.localeCompare(q) : p - q; return neg ? -c : c; }); };
  B.list = (b, k, it) => {
    let l = V(b.list, it); if (!Array.isArray(l)) l = []; l = l.filter((x) => C.isThing(x)); const kk = kindFor1(b.list, it), c = kk && kk.c, K = P.keep[c] || P.lists[c] || {}, whole = l.length;
    l = b.sort ? order(l, b.sort) : P.keep[c] && K.day ? l.slice().sort((x, y) => (K.ahead ? C.whenOf(x, cx) - C.whenOf(y, cx) : C.whenOf(y, cx) - C.whenOf(x, cx))) : l;
    let top = '';
    if (b.search && (whole > 5 || U.find[k])) top += '<label class="pl-find">' + icon('search') + '<input type="search" placeholder="' + esc(b.search === true ? 'Search' : b.search) + '" data-find="' + esc(k) + '" value="' + esc(U.find[k] || '') + '" autocomplete="off"></label>';
    if (b.chips) { // narrow it to one answer, or to a test with a name
      const opts = [['All', null]].concat(b.chips.map((x) => (Array.isArray(x) ? x : null)).filter(Boolean)); const f = b.chips.length === 1 && typeof b.chips[0] === 'string' ? b.chips[0] : null;
      if (f) { const seen = []; l.forEach((x) => { const v = V(f, x), n = C.isThing(v) ? C.titleOf(v, cx) : v; if (typeof n === 'string' && n && !seen.includes(n)) seen.push(n); }); seen.forEach((n) => opts.push([n, n])); }
      const cur = U.chip[k] || 'All'; if (opts.length > 2) top += '<div class="ui-chips scroll pl-chips">' + opts.map((o, i) => '<button type="button" class="ui-chip' + (o[0] === cur ? ' on' : '') + '"' + on(k + '.c' + i, () => { U.chip[k] = o[0]; U.all[k] = false; paint(); }) + '>' + esc(o[0]) + '</button>').join('') + '</div>';
      const o = opts.find((q) => q[0] === cur); if (o && o[1]) l = l.filter((x) => (f ? C.same(V(f, x), o[1], cx) : C.truthy(V(o[1], x))));
    }
    const q = (U.find[k] || '').trim().toLowerCase(); if (q) l = l.filter((x) => { const s = tpl(shown(x, b).t + ' ' + shown(x, b).s).textContent.toLowerCase(); return s.includes(q) || String(C.titleOf(x, cx)).toLowerCase().includes(q); });
    const canAdd = b.add !== false && P.keep[c] && !b.quiet && plus !== c, addKey = k + '.add', doAdd = () => run({ add: c, with: C.isObj(b.add) ? b.add : it && P.keep[c].fields.find((f) => f.k === 'of' && f.to === it.c) ? { [P.keep[c].fields.find((f) => f.k === 'of' && f.to === it.c).id]: it } : undefined }, it);
    const adder = canAdd && (!b.title || !l.length) && !(b.add === undefined && b.noadd) ? '<button type="button" class="pl-addrow"' + on(addKey, doAdd) + '>' + icon('add') + '<span>' + esc(typeof b.add === 'string' ? b.add : 'Add ' + aAn(K.one)) + '</span></button>' : '';
    if (!l.length) return top + '<div class="pl-empty">' + (b.art && !whole ? art(b.art, it, 'sm') : '') + '<p>' + (q || (b.chips && whole) ? 'Nothing matches' : W(b.empty || 'No ' + (K.many || 'things') + ' yet', it)) + '</p></div>' + (q ? '' : adder || (first && plus === c && !whole ? firstDo() : ''));
    const max = b.first && !U.all[k] && !q ? b.first : 400, cut = l.length > max; const seenL = l.slice(0, max);
    const st = b.as || L.rows; let out = '';
    if (b.group) {
      const gs = [], m = new Map(); seenL.forEach((x) => { let g = b.group === 'day' || b.group === 'month' ? C.dayOf(x, cx) : V(b.group, x); if (b.group === 'month' && g) g = g.slice(0, 7); const n = C.isThing(g) ? C.titleOf(g, cx) : typeof g === 'boolean' ? (g ? 'Yes' : 'No') : g === null || g === undefined || g === '' ? 'Other' : String(g); if (!m.has(n)) { m.set(n, []); gs.push(n); } m.get(n).push(x); });
      if (b.order) gs.sort((x, y) => { const i = b.order.indexOf(x), j = b.order.indexOf(y); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
      out = gs.map((g) => { const xs = m.get(g), w = b.group === 'month' && /^\\d{4}-\\d\\d$/.test(g) ? C.dayDate(g + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : C.isDay(g) ? C.dayWords(g, cx.today) : g; const right = b.gsum ? W(b.gsum, null, { these: xs }, C.isDay(g) ? g : undefined) : b.tick ? xs.filter((x) => ticked(x, b)).length + ' of ' + xs.length : ''; return '<div class="pl-group" data-k="' + esc(g) + '"><div class="pl-gh"><h3>' + esc(w) + '</h3><span>' + right + '</span></div><div class="pl-rows as-' + st + '">' + xs.map((x, i) => row(x, b, k, i)).join('') + '</div></div>'; }).join('');
    } else out = '<div class="pl-rows as-' + st + '">' + seenL.map((x, i) => row(x, b, k, i)).join('') + '</div>';
    if (cut) out += '<button type="button" class="pl-all"' + on(k + '.all', () => { U.all[k] = true; paint(); }) + '>Show all ' + l.length + '</button>';
    if (!b.title && adder) out += adder;
    return top + '<div class="pl-listw">' + out + '</div>';
  };
  const kindFor1 = (src, it, vars) => C.kindFor(String(src), P, it ? it.c : null, vars);
  const aAn = (w) => (/^(?!uni|us[aeu]|ute|uku|eu|ewe|on(?:e|ce)\\b)[aeiou]|^(?:hour|honest|heir)/i.test(w || '') ? 'an ' : 'a ') + (w || 'thing'); // an urge, an hour, and a unit
  B.tops = (b, k, it) => { // which comes up most, or adds up to most
    const l = V(b.tops, it) || [], g = groupsOf(l, b.by, b.value), kk = kindFor1(b.tops, it), f = b.fmt || !b.value ? null : /\\bthese\\b/.test(b.value) ? (C.kindFor(b.value, P, null, { these: l }) || {}).f : kindF(b.value, kk && kk.c), top = Math.max(...g.map((x) => Math.abs(x.v)), 0), all = g.reduce((t, x) => t + Math.max(0, x.v), 0);
    if (!g.length) return '<p class="pl-nochart">' + W(b.empty || 'This fills in as you log.', it) + '</p>';
    const T = (v) => (b.value ? sayOf(b.value, v, b.fmt, f) : String(v)), max = b.first || 6;
    if (b.as === 'ring') { const R = 70, len = 2 * Math.PI * R; let at = 0; const arcs = g.slice(0, 8).map((x) => { const p = all ? Math.max(0, x.v) / all : 0, s = '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke-width="30" style="stroke:' + x.hue + '" stroke-dasharray="' + Math.max(0, len * p - 2.5).toFixed(1) + ' ' + len.toFixed(1) + '" stroke-dashoffset="' + (-len * at).toFixed(1) + '"/>'; at += p; return s; }).join(''); return '<div class="pl-pie"><svg viewBox="0 0 200 200" aria-hidden="true">' + arcs + '</svg><div>' + g.slice(0, 6).map((x) => '<p><i style="background:' + x.hue + '"></i><span>' + esc(x.name) + '</span><b>' + esc(T(x.v)) + '</b></p>').join('') + '</div></div>'; }
    return '<div class="pl-tops">' + g.slice(0, max).map((x) => '<div class="pl-top1' + (x.v < 0 ? ' neg' : '') + '" data-k="' + esc(x.name) + '"><span>' + esc(x.name) + '</span><b>' + esc(T(x.v)) + '</b><i><em style="width:' + (top ? (Math.abs(x.v) / top) * 100 : 0).toFixed(1) + '%;background:' + (x.v < 0 ? 'var(--bad)' : P.colors[x.name.toLowerCase()] || 'var(--accent)') + '"></em></i></div>').join('') + '</div>';
  };
  // A score table: a row for each, a column for each round, one column worth double, the total and the place.
  const totalOf = (b, x) => (b.total ? num(b.total, x) || 0 : b.cols.reduce((t, f) => t + (num(f, x) || 0) * (b.double && +V(b.double, x) === b.cols.indexOf(f) + 1 ? 2 : 1), 0));
  const placed = (b, it) => { const l = (V(b.table, it) || []).map((x) => ({ x: x, v: totalOf(b, x), tie: b.tie ? num(b.tie, x) : null })).sort((p, q) => q.v - p.v || (p.tie === null ? 1e9 : p.tie) - (q.tie === null ? 1e9 : q.tie)); l.forEach((r, i) => { const p = l[i - 1]; r.place = p && p.v === r.v && (p.tie === r.tie || p.tie === null || r.tie === null) ? p.place : i + 1; }); return l; };
  B.table = (b, k, it) => {
    const l = placed(b, it), kk = kindFor1(b.table, it), c = kk && kk.c, K = P.keep[c]; const heads1 = '<div class="pl-tr pl-th"><span></span><span></span>' + b.cols.map((f, i) => '<span>' + (i + 1) + '</span>').join('') + '<span>All</span></div>';
    // nobody in yet: the board is already ruled, so it looks like the board it will be
    if (!l.length) return '<div class="pl-table is-ghost" style="--n:' + b.cols.length + '" aria-hidden="true">' + heads1 + [1, 2, 3, 4, 5].map((n) => '<div class="pl-tr"><span class="pl-tp">' + n + '</span><span class="pl-tn"></span>' + b.cols.map(() => '<span class="nil">\\u00b7</span>').join('') + '<b></b></div>').join('') + '</div><div class="pl-empty"><p>' + W(b.empty || 'No ' + K.many + ' yet', it) + '</p></div>';
    const any = l.some((r) => r.v);
    return '<div class="pl-table" style="--n:' + b.cols.length + '">' + heads1 + l.map((r) => '<button type="button" class="pl-tr" data-k="' + esc(r.x.id) + '"' + on(k + '.' + r.x.id, () => tapRow(r.x)) + '><span class="pl-tp">' + (any ? r.place : '') + '</span><span class="pl-tn">' + esc(C.titleOf(r.x, cx)) + '</span>' + b.cols.map((f, i) => { const v = num(f, r.x), d = b.double && +V(b.double, r.x) === i + 1; return '<span class="' + (d ? 'dbl' : '') + (v === null ? ' nil' : '') + '">' + (v === null ? (d ? '\\u00d72' : '\\u00b7') : esc(say(v))) + '</span>'; }).join('') + '<b>' + esc(say(r.v)) + '</b></button>').join('') + '</div>' + (b.rounds !== false ? '<div class="pl-rounds"><p class="pl-lab">' + W(b.enter || 'Put in the scores for', it) + '</p><div class="ui-chips scroll">' + b.cols.map((f, i) => { const done = l.every((r) => num(f, r.x) !== null); return '<button type="button" class="ui-chip pl-rchip' + (done ? ' is-in' : '') + '"' + on(k + '.r' + i, () => scores(b, i, it)) + '>' + esc((b.word || 'Round') + ' ' + (i + 1)) + '</button>'; }).join('') + '</div></div>' : '');
  };
  // A week of days to fill: dinners, outfits, lessons. Each day holds a link to something of theirs.
  const weekDays = () => { const m = C.addDays(C.weekOf(cx.today), 7 * U.week); return [0, 1, 2, 3, 4, 5, 6].map((i) => C.addDays(m, i)); };
  B.days = (b, k, it) => {
    const c = b.days, K = P.keep[c], lf = K.map[b.by], ds = weekDays(), nm = U.week === 0 ? 'This week' : U.week === 1 ? 'Next week' : U.week === -1 ? 'Last week' : C.dayDate(ds[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' to ' + C.dayDate(ds[6]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const filled = ds.filter((d) => (cx.byDay(c).get(d) || []).length).length;
    return '<div class="pl-days">' + mover(k, esc(nm), () => { U.week--; paint(); }, U.week < 8 ? () => { U.week++; paint(); } : null) + '<div class="pl-dl">' + ds.map((d) => {
      const dd = C.dayDate(d), xs = cx.byDay(c).get(d) || [], h = '<span class="pl-dd' + (d === cx.today ? ' today' : '') + '"><b>' + dd.toLocaleDateString('en-GB', { weekday: 'short' }) + '</b><i>' + dd.getDate() + '</i></span>';
      return '<div class="pl-dr' + (d === cx.today ? ' today' : '') + (d < cx.today ? ' past' : '') + '" data-k="' + d + '">' + (xs.length ? xs.map((x) => { const r = shown(x, b); return '<button type="button" class="pl-db"' + on(k + '.' + d + '.' + x.id, () => slot(b, d, x)) + '>' + h + '<span class="pl-rm"><span class="pl-rt">' + r.t + '</span>' + (r.s ? '<span class="pl-rs">' + r.s + '</span>' : '') + '</span>' + (r.v ? '<span class="pl-rv">' + r.v + '</span>' : '') + '</button>'; }).join('') : '<button type="button" class="pl-db is-empty"' + on(k + '.' + d, () => slot(b, d, null)) + '>' + h + '<span class="pl-rm"><span class="pl-rt">' + W(b.empty || 'Add ' + aAn(K.one), it) + '</span></span>' + icon('add') + '</button>') + '</div>';
    }).join('') + '</div><div class="pl-btns as-row n2">' + (filled < 7 ? '<button type="button" class="pl-btn"' + on(k + '.fill', () => fillWeek(b, ds)) + '>' + icon('shuffle') + '<span class="pl-btl">' + (filled ? 'Fill the gaps' : 'Fill the week') + '</span></button>' : '') + '<button type="button" class="pl-btn is-cool"' + on(k + '.menu', () => weekMenu(b, ds)) + '>' + icon('repeat') + '<span class="pl-btl">Repeat a week</span></button></div></div>';
  };
  // A week of jobs, each with its day and a tick. One that was missed (its day has gone and it is not ticked) is where the part's one setting
  // puts it: on the next day with the least on it, on today, or where it was. Nothing saved is changed by that: it is worked out each time
  // the screen is drawn, and only a tap ("Tick off", or a new day in its own form) writes anything down (22 December 2026).
  function planned(b) {
    const c = b.plan, K = P.keep[c], at = new Map(), late = [], put1 = (d, x, was) => { if (!at.has(d)) at.set(d, []); at.get(d).push({ x: x, was: was }); };
    cx.all(c).forEach((x) => { const d = x.r[K.day]; if (!C.isDay(d)) return; if (d < cx.today && !C.truthy(x.r[b.done]) && b.missed !== 'stay') late.push([d, x]); else put1(d, x, null); });
    late.sort((p, q) => (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : (p[1].r.t || 0) - (q[1].r.t || 0))).forEach(([was, x]) => {
      let day = cx.today; if (b.missed === 'next') { let few = 1e9; for (let i = 0; i < 7; i++) { const d = C.addDays(cx.today, i), n = (at.get(d) || []).length; if (n < few) { few = n; day = d; } if (!n) break; } }
      put1(day, x, was);
    });
    return at;
  }
  B.plan = (b, k, it) => {
    const c = b.plan, K = P.keep[c], ds = weekDays(), at = planned(b), nm = U.week === 0 ? 'This week' : U.week === 1 ? 'Next week' : U.week === -1 ? 'Last week' : C.dayDate(ds[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' to ' + C.dayDate(ds[6]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const all = ds.reduce((n, d) => n + (at.get(d) || []).length, 0), before = ds.map((d) => (cx.byDay(c).get(C.addDays(d, -7)) || [])), had = before.reduce((n, l) => n + l.length, 0);
    const turn = (n) => { U.week += n; paint(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; app.querySelectorAll('.pl-plan .pl-dl').forEach((e) => e.animate([{ opacity: 0, transform: 'translateX(' + n * 28 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' })); }; // the other week comes in from its own side
    const flip = (q, d) => { const yes1 = C.truthy(q.x.r[b.done]); buzz(); patch(c, q.x.id, yes1 ? { [b.done]: false } : { [b.done]: true, [K.day]: q.was ? cx.today : q.x.r[K.day] }, yes1 ? 'Not done' : 'Done'); if (!yes1) cheer(); };
    return '<div class="pl-days pl-plan">' + mover(k, esc(nm), () => turn(-1), U.week < 8 ? () => turn(1) : null) + '<div class="pl-dl">' + ds.map((d) => {
      const dd = C.dayDate(d), l = at.get(d) || [];
      return '<div class="pl-dr' + (d === cx.today ? ' today' : '') + (d < cx.today ? ' past' : '') + '" data-k="' + d + '"><span class="pl-dd' + (d === cx.today ? ' today' : '') + '"><b>' + dd.toLocaleDateString('en-GB', { weekday: 'short' }) + '</b><i>' + dd.getDate() + '</i></span><div class="pl-pjs">' + l.map((q) => {
        const r = shown(q.x, b), on1 = C.truthy(q.x.r[b.done]), id = k + '.' + q.x.id, t = C.titleOf(q.x, cx);
        return '<div class="pl-row' + (on1 ? ' is-done' : '') + '" data-k="' + esc(q.x.id) + '"><button type="button" class="pl-tick' + (on1 ? ' on' : '') + '" aria-pressed="' + on1 + '" aria-label="' + (on1 ? 'Done: ' : 'Tick off ') + esc(t) + '"' + on(id + '.t', () => flip(q, d)) + '><span>' + icon('done') + '</span></button><button type="button" class="pl-rowb"' + on(id, () => tapRow(q.x)) + '><span class="pl-rm"><span class="pl-rt">' + r.t + '</span>' + (q.was ? '<span class="pl-rs">Moved from ' + esc(C.dayDate(q.was).toLocaleDateString('en-GB', C.dayNum(cx.today) - C.dayNum(q.was) < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'long' })) + '</span>' : r.s ? '<span class="pl-rs">' + r.s + '</span>' : '') + '</span>' + (r.v ? '<span class="pl-rv">' + r.v + '</span>' : '') + '</button></div>';
      }).join('') + (l.length ? '' : '<p class="pl-pno">' + (d < cx.today ? 'Nothing planned' : W(b.empty || 'Free', it)) + '</p>') + '</div>' + (d < cx.today ? '' : '<button type="button" class="pl-padd" aria-label="Add on ' + dd.toLocaleDateString('en-GB', { weekday: 'long' }) + '"' + on(k + '.' + d, () => form(c, null, blank(c, { [K.day]: d }))) + '>' + icon('add') + '</button>') + '</div>';
    }).join('') + '</div>' + (!all && had && U.week >= 0 ? '<div class="pl-btns as-row n1"><button type="button" class="pl-btn"' + on(k + '.same', () => change('Week copied', () => { before.forEach((l, i) => l.forEach((x) => S.e[c].push(Object.assign({}, x.r, { id: uid(), t: Date.now(), [K.day]: ds[i], [b.done]: false })))); })) + '>' + icon('repeat') + '<span class="pl-btl">Same as the week before</span></button></div>' : '') + '</div>';
  };
  // Today's few, worked out: the ones with the highest score, chosen once in the morning so ticking one never moves the rest.
  function picksOf(b, k) {
    const key = k + '|' + cx.day, l = V(b.picks) || [], n = Math.max(1, Math.min(8, num(b.take) || 3)); let p = S.picks[key];
    if (!p || !Array.isArray(p.ids)) p = { ids: [], done: {} };
    let ids = p.ids.filter((id) => l.some((x) => x.id === id));
    if (ids.length < n) { const more = l.filter((x) => !ids.includes(x.id)).map((x) => [x, num(b.score, x) || 0]).sort((x, y) => y[1] - x[1]).map((x) => x[0].id); ids = ids.concat(more).slice(0, n); }
    if (ids.length && (ids.length !== p.ids.length || ids.some((x, i) => x !== p.ids[i]))) { p = { ids: ids, done: p.done || {} }; S.picks[key] = p; const old = Object.keys(S.picks); if (old.length > 60) old.slice(0, old.length - 60).forEach((q) => { delete S.picks[q]; }); save(); }
    return { p: p, l: ids.map((id) => l.find((x) => x.id === id)).filter(Boolean) };
  }
  B.picks = (b, k, it) => {
    const { p, l } = picksOf(b, k); if (!l.length) return '<div class="pl-empty"><p>' + W(b.empty || 'Nothing to plan from yet', it) + '</p></div>';
    const done = l.filter((x) => p.done[x.id]).length;
    return '<div class="pl-picks as-' + L.rows + '">' + l.map((x, i) => { const r = shown(x, b), d = p.done[x.id], why = b.why ? W(b.why, x) : ''; return '<div class="pl-pick' + (d ? ' is-done' : '') + '" data-k="' + esc(x.id) + '"><button type="button" class="pl-tick' + (d ? ' on' : '') + '" aria-pressed="' + !!d + '" aria-label="' + (d ? 'Done: ' : 'Tick off ') + esc(C.titleOf(x, cx)) + '"' + on(k + '.' + x.id + '.t', () => pickDone(b, k, x)) + '><span>' + icon('done') + '</span></button><span class="pl-rm">' + '<span class="pl-rt">' + r.t + '</span>' + (r.s ? '<span class="pl-rs">' + r.s + '</span>' : '') + (why && !d ? '<span class="pl-why">' + why + '</span>' : '') + '</span>' + (r.v ? '<span class="pl-rv">' + r.v + '</span>' : '') + (b.mins && !d ? '<button type="button" class="pl-play" aria-label="Start ' + esc(C.titleOf(x, cx)) + '"' + on(k + '.' + x.id + '.p', () => timer({ timer: b.mins, title: C.titleOf(x, cx), note: tpl(r.s).textContent, done: () => pickDone(b, k, x, true) }, x)) + '>' + icon('play') + '</button>' : '') + '</div>'; }).join('') + (done === l.length ? '<p class="pl-well">' + W(b.done || 'That is today done.', it) + '</p>' : '') + '</div>';
  };
  function pickDone(b, k, x, sure) {
    const key = k + '|' + cx.day, p = S.picks[key]; buzz();
    if (p.done[x.id] && !sure) return change('Not done', () => { const id = p.done[x.id]; delete p.done[x.id]; if (b.log) S.e[b.log] = S.e[b.log].filter((r) => r.id !== id); });
    if (p.done[x.id]) return;
    const o = b.log ? blank(b.log, given(b.log, b.with, x), x) : null; if (b.log) { const l = P.keep[b.log].fields.find((f) => f.k === 'of' && f.to === x.c); if (l) o[l.id] = x.id; }
    change(C.titleOf(x, cx) + ' done', () => { const id = uid(); p.done[x.id] = id; if (b.log) S.e[b.log].push(Object.assign({ id: id, t: Date.now() }, o)); }); cheer();
  }
  // A guided session: one from each part of a built-in list, turning over each time, with why and how, and what was lifted last.
  function stepsOf(b, it) {
    const n = b.log ? cx.all(b.log).length : 0, out = [], c = b.session;
    b.parts.forEach((q) => { if (q.if !== undefined && !yes(q.if, it)) return; const l = cx.all(c).filter((x) => !q.where || C.truthy(V(q.where, x))); const t = Math.max(1, Math.min(l.length, num(q.take, it) || 1)); for (let i = 0; i < t && l.length; i++) { const x = l[(n * t + i) % l.length]; if (!out.some((s) => s.x.id === x.id)) out.push({ x: x, part: q.name || '', sets: Math.max(1, Math.round(num(q.sets, x) || 1)), reps: q.reps !== undefined ? num(q.reps, x) : null, mins: q.mins !== undefined ? num(q.mins, x) : null, rest: q.rest !== undefined ? num(q.rest, x) || 0 : 0 }); } });
    return out;
  }
  B.session = (b, k, it) => {
    const l = stepsOf(b, it), R = b.row || []; if (!l.length) return '<div class="pl-empty"><p>' + W(b.empty || 'Nothing in this session yet', it) + '</p></div>';
    const done = b.log && (cx.byDay(b.log).get(cx.today) || []).length;
    const go = '<button type="button" class="pl-btn big' + (done ? ' is-cool' : '') + '"' + on(k + '.go', () => player(b, l, it)) + '>' + icon('play') + '<span class="pl-btl">' + W(done ? 'Do it again' : b.start || 'Start', it) + '</span></button>';
    return '<div class="pl-sess">' + go + '<ol class="pl-steps">' + l.map((s, i) => '<li data-k="' + esc(s.x.id) + '"><button type="button" class="pl-step"' + on(k + '.' + i, () => howSheet(s, b)) + '><span class="pl-sn">' + (i + 1) + '</span><span class="pl-rm"><span class="pl-rt">' + (R[0] ? W(R[0], s.x) : esc(C.titleOf(s.x, cx))) + '</span><span class="pl-rs">' + (R[1] ? W(R[1], s.x) : esc(s.part)) + '</span></span><span class="pl-rv">' + s.sets + (s.reps ? ' \\u00d7 ' + s.reps : s.mins ? ' \\u00d7 ' + say(s.mins, 'hm') : '') + '</span></button></li>').join('') + '</ol></div>';
  };
  B.goals = (b, k, it) => { // places on the way, each reached once
    const v = num(b.goals, it) || 0, at = b.at, nx = at.findIndex((x) => v < x), i = nx < 0 ? at.length : nx, prev = i ? at[i - 1] : 0, f = nx < 0 ? 1 : (v - prev) / (at[i] - prev), T = (n) => (b.unit ? C.plural(n, b.unit) : say(n, b.fmt)), from = Math.max(0, Math.min(at.length - 5, i - 2)), five = b.as === 'all' ? at : at.slice(from, from + 5);
    return '<div class="pl-goals">' + (nx < 0 ? '<p class="pl-gn">Every one reached</p>' : '<p class="pl-gn"><b>' + esc(T(Math.ceil((at[i] - v) * 10) / 10)) + '</b> to go to ' + esc(T(at[i])) + '</p>' + bar(f)) + '<div class="pl-gs">' + five.map((x) => '<span class="' + (v >= x ? 'on' : x === at[i] ? 'next' : '') + '"><i>' + (v >= x ? icon('done') : esc(x >= 1e4 ? x / 1e3 + 'k' : String(x))) + '</i><small>' + esc(T(x)) + '</small></span>').join('') + '</div></div>';
  };
  B.photos = (b, k, it) => { // then and now, and every one in between
    const c = b.photos, f = P.keep[c].fields.find((q) => q.k === 'photo').id, l = cx.all(c).filter((x) => /^data:image\\//.test(x.r[f] || '')).sort((x, y) => C.whenOf(x, cx) - C.whenOf(y, cx)), one = (x, w) => '<button type="button" class="pl-ph"' + on(k + '.' + x.id, () => tapRow(x)) + '><img alt="" src="' + esc(x.r[f]) + '"><span>' + w + '</span></button>';
    const adder = host.photo ? '<button type="button" class="pl-addrow"' + on(k + '.add', () => shoot(c, f)) + '>' + icon('camera') + '<span>Add a photo</span></button>' : '';
    if (!l.length) return '<div class="pl-empty">' + (b.art ? art(b.art, it, 'sm') : '') + '<p>' + W(b.empty || 'The first photo is the one the rest are held against.', it) + '</p></div>' + adder;
    const a = l[0], z = l[l.length - 1], d = (x) => esc(C.dayWords(C.dayOf(x, cx) || cx.today, cx.today, true)); return '<div class="pl-pair">' + one(a, d(a)) + (l.length > 1 ? one(z, d(z)) : '') + '</div>' + adder;
  };
  async function shoot(c, f) { let p = null; try { p = await host.photo(); } catch (e) { p = null; } if (!p || typeof p.thumb !== 'string') return; add(c, blank(c, { [f]: p.thumb }), 'Photo added'); }

  /* ================================================================== screens */
  let plus = ''; // what the + button of the screen being drawn adds
  // What the first screen is for, as a button as well, for as long as there is nothing there yet: under the words that say so, or at the
  // end of the screen. A small + in the corner is not enough to go on (22 December 2026: one grey line, and nothing to do).
  let first = null;
  const firstDo = () => { const a = first, c = a.add || a.log || a.start || a.import; first = null; return '<div class="pl-btns as-row n1 is-first"><button type="button" class="pl-btn"' + on('first', () => run(a)) + '>' + icon(a.icon || 'add') + '<span class="pl-btl">' + W(a.label || (a.import ? 'Bring them in' : P.keep[c] ? (a.start ? 'Start ' : 'Add ') + aAn(P.keep[c].one) : 'Start')) + '</span></button></div>'; };
  const asked = (l) => (l || []).some((b) => (b.kind === 'buttons' || b.kind === 'taps' || b.kind === 'photos' || b.kind === 'plan') && (b.if === undefined || yes(b.if))); // the screen has buttons of its own
  const app = $('app'), block = (b, k, it) => { const f = B[b.kind]; if (!f || (b.if !== undefined && !yes(b.if, it))) return ''; let h = ''; try { h = f(b, k, it); } catch (e) { h = ''; report(e); } return h; };
  let told = false; const report = (e) => { if (!told) { told = true; setTimeout(() => { throw e; }, 0); } }; // one fault is passed on, and never stops the rest of the screen
  function head(b, k, it) {
    if (!b.title) return ''; let r = '';
    if (b.kind === 'list') { const kk = kindFor1(b.list, it), c = kk && kk.c; if (b.more) r = '<button type="button" class="pl-hb"' + on(k + '.more', () => open(b.more)) + '>' + esc(b.moreword || 'See all') + '</button>'; else if (P.keep[c] && b.add !== false && !b.quiet && plus !== c) { const v = V(b.list, it); if (Array.isArray(v) && v.length) { const link = it && P.keep[c].fields.find((f) => f.k === 'of' && f.to === it.c); r = '<button type="button" class="pl-hb"' + on(k + '.hadd', () => run({ add: c, with: C.isObj(b.add) ? b.add : link ? { [link.id]: it } : undefined }, it)) + '>' + icon('add', 'sm') + 'Add</button>'; } } }
    else if (b.more) r = '<button type="button" class="pl-hb"' + on(k + '.more', () => open(b.more)) + '>' + esc(b.moreword || 'See all') + '</button>';
    if (!r && b.right) { const w = W(b.right, it); if (w) r = '<span class="pl-hr">' + w + '</span>'; }
    return '<div class="pl-h"><h2>' + W(b.title, it) + '</h2>' + r + '</div>';
  }
  const blocks = (l, k, it) => (l || []).map((b, i) => { const key = k + '.' + i, h = block(b, key, it); return h ? '<section class="pl-b pl-b-' + b.kind + (b.wide ? ' is-wide' : '') + '" data-k="' + key + '">' + head(b, key, it) + h + '</section>' : ''; }).join('');
  const tabbed = L.nav === 'tabs' || L.nav === 'float', main = P.screens.filter((s) => !s.off);
  const isTab = (s) => (tabbed || L.nav === 'top') && main.includes(s);
  function topRow(s, first) {
    const top = L.nav === 'top' && isTab(s), t = s.title && !top ? W(s.title) : '', u = s.under ? W(s.under) : '', others = L.nav === 'icons' && first ? main.slice(1) : [];
    const acts = others.map((o) => '<button type="button" class="ui-roundbtn" aria-label="' + W(o.title) + '"' + on('go.' + o.id, () => open(o.id)) + '>' + icon(o.icon) + '</button>').join('') + (first || isTab(s) ? '<button type="button" class="ui-roundbtn pl-gear" aria-label="Settings"' + on('go.set', () => openSet()) + '>' + icon('settings') + '</button>' : '');
    const seg = L.nav === 'top' && isTab(s) ? '<div class="pl-topnav"><div class="ui-seg" role="tablist">' + main.map((o) => '<button type="button" role="tab" class="' + (o === s ? 'on' : '') + '" aria-selected="' + (o === s) + '"' + on('go.' + o.id, () => open(o.id)) + '>' + W(o.tab || o.title) + '</button>').join('') + '</div></div>' : '';
    if (!t && !u && !seg && !acts) return '';
    return '<header class="pl-top' + (!t && !u ? ' no-title' : '') + (!others.length ? ' gear-only' : '') + '"><div class="pl-tt">' + (t ? '<h1 class="ui-largetitle">' + t + '</h1>' : '') + (u ? '<p class="pl-date">' + u + '</p>' : '') + '</div><div class="pl-acts">' + acts + '</div></header>' + seg;
  }
  const backTo = () => (cx.day !== cx.today ? '<div class="pl-back"><button type="button" class="ui-chip on"' + on('today', () => { U.day = null; U.week = 0; U.month = 0; newCx(); paint(); }) + '>' + esc(C.dayWords(cx.day, cx.today, true)) + ', back to today</button></div>' : '');
  function shell() {
    let h = '';
    P.screens.forEach((s, i) => {
      const first = i === 0, tab = isTab(s) || first, push = !tab;
      h += '<section class="ui-screen pl-scr' + (tabbed && isTab(s) ? ' has-tabbar' : '') + (s.dock ? ' has-dock' : '') + '" id="s-' + s.id + '" data-frame="' + (first || s.frame || s.lead.length || (isTab(s) && (L.frame === 'band' || L.frame === 'sheet')) ? s.frame || L.frame : 'page') + '"' + (first ? '' : ' hidden') + '>' + (push ? navBar(s.id) : '') + '<div class="ui-scroll"><div class="pl-in"><div data-part="corner" class="pl-corner"></div><div data-part="ask"></div><div data-part="lead"></div><div data-part="body" class="pl-body"></div></div></div>' + (s.dock ? '<div class="pl-dock" data-part="dock"></div>' : '') +
        (s.add && !s.dock ? (L.nav === 'float' && isTab(s) ? '<button type="button" class="ui-tabadd fill"' : '<button type="button" class="ui-fab"') + ' aria-label="' + esc(s.add.label || 'Add') + '"' + on('fab.' + s.id, () => run(s.add)) + '>' + icon(s.add.icon || 'add') + '</button>' : '') +
        (tabbed && isTab(s) ? '<nav class="ui-tabbar' + (L.nav === 'float' ? ' float' + (s.add ? ' with-add' : '') : '') + '" role="tablist">' + main.map((o) => '<button type="button" class="ui-tab' + (o === s ? ' on' : '') + '" role="tab" aria-selected="' + (o === s) + '"' + on('go.' + o.id, () => open(o.id)) + '>' + icon(o.icon) + '<span>' + esc(C.words(o.tab || o.title, cx)) + '</span></button>').join('') + '</nav>' : '') + '</section>';
    });
    ['pg1', 'pg2', 'pg3'].forEach((id) => { h += '<section class="ui-screen pl-scr" id="' + id + '" data-frame="page" hidden>' + navBar(id, true) + '<div class="ui-scroll"><div class="pl-in"><div data-part="lead"></div><div data-part="body" class="pl-body"></div></div></div></section>'; });
    h += '<section class="ui-screen pl-scr" id="play" data-frame="page" hidden>' + navBar('play') + '<div class="ui-scroll"><div class="pl-in" data-part="body"></div></div><div class="pl-dock" data-part="dock"></div></section>';
    h += '<section class="ui-screen ui-settings pl-scr" id="set" data-sub="Kept on this phone" hidden>' + navBar('set') + '<div class="ui-scroll"><div class="pl-in"><h1 class="ui-largetitle pl-seth">Settings</h1><div data-part="body"></div></div></div></section>';
    app.innerHTML = h;
    const sheet = (id, l) => '<div class="ui-sheet" id="' + id + '" role="dialog" aria-label="' + l + '" hidden><div class="ui-sheet-grab"></div><div class="ui-sheet-head" data-part="head"></div><div class="ui-sheet-body"><div class="ui-pad" data-part="body"></div></div></div>';
    doc.body.insertAdjacentHTML('beforeend', sheet('sh-form', 'Details') + sheet('sh-pick', 'Choose') + sheet('sh-day', 'A day') + sheet('sh-more', 'More'));
  }
  // data-rd-off: the small title is out of sight until the large one has scrolled away, and the kit took it for words nobody can read and
  // showed it, so both stood there (22 December 2026).
  const navBar = (id, edit) => '<header class="ui-nav"><div class="ui-nav-l"><button type="button" class="ui-navbtn back" aria-label="Back"' + on('back', () => goBack()) + '>' + icon('back') + '</button></div><div class="ui-nav-title" data-rd-off data-part="title"></div><div class="ui-nav-r" data-part="acts"></div></header>';
  const part = (el, n) => el.querySelector('[data-part="' + n + '"]');
  // The screen that slides in has to be the last one on the page, or the one it covers is painted over it: from a child's own
  // page to Money in, say, which was made before it.
  const rise = (id) => { app.appendChild($(id)); UI.push(id); };
  function goBack() { const t = UI.top(); if (t === 'play') stopPlay(); if (/^pg/.test(t)) U.stack.pop(); UI.pop(); paint(); }
  function open(id) {
    if (id === 'set') return openSet(); const s = P.screens.find((x) => x.id === id); if (!s) return; U.day = null; U.week = 0; U.month = 0; newCx();
    if (isTab(s) || s === P.screens[0]) { U.stack = []; draw(id); UI.show('s-' + id); } else { draw(id); rise('s-' + id); } fit();
  }
  function draw(id) {
    const s = P.screens.find((x) => x.id === id), el = $('s-' + id), home = s === P.screens[0], top = isTab(s) || home; if (!el) return;
    plus = (s.add && (s.add.add || s.add.log)) || ''; const none = home && !Object.keys(P.keep).some((c) => S.e[c].length);
    first = home && s.add && !(S.e[plus] || []).length && !asked([...s.lead, ...s.blocks, ...(s.dock || [])]) ? s.add : null;
    const A = s.art && P.art[s.art], lead = blocks(s.lead, id + '.L'), a = A ? art(s.art, null) : ''; let head1 = top ? topRow(s, home) : '';
    // where the lead hangs in the middle of the screen, the buttons still belong in the screen's own corners
    const corner = el.getAttribute('data-frame') === 'dock' && /class="pl-top no-title"/.test(head1); put(part(el, 'corner'), corner ? head1 : ''); if (corner) head1 = '';
    put(part(el, 'ask'), home ? askCard() : '');
    const at = A ? A.at : '';
    put(part(el, 'lead'), head1 || lead || a ? '<div class="pl-lead' + (lead || a ? '' : ' only-top') + (at ? ' at-' + at : '') + '"' + (A && at !== 'right' ? ' style="--ar:' + (A.w / A.h).toFixed(3) + '"' : '') + '>' + (at === 'behind' || at === 'top' ? a : '') + '<div class="pl-leadin">' + head1 + (at === 'centre' ? a : '') + (at === 'right' ? '<div class="pl-two"><div>' + lead + '</div>' + a + '</div>' : lead) + '</div>' + (at === 'under' ? a : '') + '</div>' : '');
    put(part(el, 'body'), backTo() + blocks(s.blocks, id + '.B') + (L.nav === 'links' && home && main.length > 1 ? '<section class="pl-b" data-k="links">' + B.links({ links: main.slice(1).map((x) => x.id) }) + '</section>' : '') + (first && none ? '<section class="pl-b" data-k="first">' + firstDo() + '</section>' : '')); first = null;
    if (s.dock) put(part(el, 'dock'), blocks(s.dock, id + '.D'));
    if (!top) put(part(el, 'title'), W(s.title));
  }
  // A number or a sentence is set as big as its count of letters allows (sizeOf), and that is a guess: in another type, beside a drawing
  // or in one of the frames the same letters are wider, and they ran off the edge of a small phone (22 December 2026). So each is
  // measured where it stands and made smaller until it fits, with the words beside it. One on a screen that is not showing waits.
  function fit() {
    app.querySelectorAll('.pl-big > .pl-num').forEach((n) => {
      n.style.fontSize = ''; n.style.overflowWrap = ''; const box = n.parentNode.getBoundingClientRect(); if (!box.width) return; const r = doc.createRange(); r.selectNodeContents(n);
      for (let i = 0; i < 4; i++) {
        const t = r.getBoundingClientRect(), edge = Math.max(t.right, ...Array.from(n.parentNode.children).map((e) => e.getBoundingClientRect().right)), over = Math.max(edge - box.right, box.left - t.left); if (over <= 0.5 || !t.width) return;
        n.style.fontSize = Math.max(18, Math.floor((parseFloat(getComputedStyle(n).fontSize) * Math.max(30, t.width - over)) / t.width)) + 'px';
      }
      n.style.overflowWrap = 'anywhere';
    });
    // A screen a few points too long gives a little when it is dragged, which feels broken. A drawing over or under the lead then stands
    // a little smaller, by a third at most (22 December 2026: a sentence that ran to two lines in the evening made one 24 too long).
    app.querySelectorAll('.pl-lead.at-top > .pl-art, .pl-lead.at-under > .pl-art').forEach((a) => {
      a.style.height = ''; const sc = a.closest('.ui-scroll'); if (!sc || !sc.clientHeight) return;
      const over = sc.scrollHeight - sc.clientHeight, h = a.getBoundingClientRect().height; if (over > 0 && over < 60 && over <= h / 3) a.style.height = h - over + 'px';
    });
  }
  // A swipe from the left edge goes back by itself (the kit does it), so what is open is read from the kit, never remembered.
  const pages = () => { U.stack.length = Math.min(U.stack.length, UI.stack().filter((id) => /^pg/.test(id)).length); if (PL && !UI.stack().includes('play')) stopPlay(); };
  function page(x) { // a thing's own page: a child with their presents, a bird with its sightings
    pages(); const n = U.stack.length + 1; if (n > 3) return; U.stack.push({ c: x.c, id: x.id }); drawPage(n - 1); rise('pg' + n); fit();
  }
  function drawPage(i) {
    const at = U.stack[i], el = $('pg' + (i + 1)), x = cx.find(at.c, at.id), K = P.keep[at.c] || P.lists[at.c]; if (!x) { if (UI.top() === 'pg' + (i + 1)) { U.stack.length = i; UI.pop(); } return; }
    put(part(el, 'title'), esc(C.titleOf(x, cx)));
    put(part(el, 'acts'), P.keep[at.c] ? '<button type="button" class="ui-navbtn"' + on('edit.' + i, () => form(at.c, at.id)) + '>Edit</button>' : '');
    const u = K.under ? W(K.under, x) : ''; plus = '';
    put(part(el, 'lead'), '<div class="pl-lead is-page"><div class="pl-leadin"><header class="pl-top gear-only"><div class="pl-tt"><h1 class="ui-largetitle">' + esc(C.titleOf(x, cx)) + '</h1>' + (u ? '<p class="pl-date">' + u + '</p>' : '') + '</div></header></div></div>');
    onPage = esc(C.titleOf(x, cx)); put(part(el, 'body'), blocks(K.page, 'pg' + i + '.' + at.id, x)); onPage = null;
  }
  function paint() { // everything on the stack of screens, so the one behind is right when they come back to it
    if (!C.isDay(U.day) || U.day > C.addDays(C.ymd(new Date()), 800)) U.day = null; newCx(); pages();
    UI.stack().forEach((id) => { if (id.slice(0, 2) === 's-') draw(id.slice(2)); else if (id === 'set') drawSet(); }); U.stack.forEach((q, i) => drawPage(i));
    if (F) drawForm(); const sd = $('sh-day'); if (sd && sd.classList.contains('is-open') && U.sheetDay) drawDay();
    fit();
  }

  /* ================================================================== a few things first */
  function askCard() {
    if (S.asked || !P.ask) return '';
    const a = P.ask, rows = a.rows.map((r, i) => (r.set ? '<div class="pl-f">' + '<span class="pl-fl">' + esc(P.setMap[r.set].label) + '</span>' + setCtl(P.setMap[r.set], 'ask.' + i) + '</div>' : r.add ? '<div class="pl-f"><span class="pl-fl">' + W(r.label || C.capital(P.keep[r.add].many)) + '</span>' + (S.e[r.add].length ? '<div class="pl-had">' + cx.all(r.add).map((x) => '<span>' + esc(C.titleOf(x, cx)) + '</span>').join('') + '</div>' : '') + '<button type="button" class="pl-btn is-cool"' + on('ask.' + i, () => run({ add: r.add })) + '>' + icon('add') + '<span class="pl-btl">' + W(r.button || 'Add ' + aAn(P.keep[r.add].one)) + '</span></button></div>' : '')).join('');
    return '<div class="pl-ask"><h2>' + W(a.title || 'A few things first') + '</h2>' + (a.say ? '<p>' + W(a.say) + '</p>' : '') + rows + '<button type="button" class="pl-btn"' + on('ask.go', () => shut()) + '><span class="pl-btl">' + W(a.button || 'Done') + '</span></button></div>';
  }
  function shut() { // the card of first questions folds away, then the screen is drawn without it
    const el = doc.querySelector('.pl-ask'), done = () => { if (!S.asked) change('', () => { S.asked = true; }, true); };
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    el.style.height = el.offsetHeight + 'px'; void el.offsetWidth; el.classList.add('is-going'); el.style.height = el.style.opacity = el.style.marginTop = el.style.marginBottom = el.style.paddingTop = el.style.paddingBottom = '0'; setTimeout(done, 290);
  }
  // A setting's own control: taps where there is a choice, a box where there is not.
  function setCtl(f, k) {
    const v = C.setting(f.id, cx), put1 = (x) => change('', () => { S.set[f.id] = x; }, true);
    if (f.k === 'pick') return '<div class="' + (f.opts.length <= 3 && f.opts.join('').length < 34 ? 'ui-seg' : 'ui-chips') + '">' + f.opts.map((o, i) => '<button type="button" class="' + (f.opts.length <= 3 && f.opts.join('').length < 34 ? '' : 'ui-chip') + (C.same(v, o, cx) ? ' on' : '') + '"' + on(k + '.' + i, () => put1(o)) + '>' + esc(o) + '</button>').join('') + '</div>';
    if (f.k === 'picks') { const l = Array.isArray(v) ? v : []; return '<div class="ui-chips">' + f.opts.map((o, i) => '<button type="button" class="ui-chip' + (l.includes(o) ? ' on' : '') + '" aria-pressed="' + l.includes(o) + '"' + on(k + '.' + i, () => put1(l.includes(o) ? l.filter((x) => x !== o) : l.concat(o))) + '>' + esc(o) + '</button>').join('') + '</div>'; }
    if (f.k === 'yes') return '<button type="button" class="ui-switch" role="switch" aria-checked="' + C.truthy(v) + '" aria-label="' + esc(f.label) + '"' + on(k, () => put1(!C.truthy(v))) + '></button>';
    if (f.k === 'num' || f.k === 'mins' || f.k === 'money' || f.k === 'rate') { const st = f.step || (f.k === 'mins' ? 15 : 1), go = (d) => { const n = Math.round(((C.num(v) === null ? (f.lo || 0) - (d > 0 ? d : 0) : v) + d) * 100) / 100; put1(Math.max(f.lo === undefined ? 0 : f.lo, Math.min(f.hi === undefined ? 1e7 : f.hi, n))); }; return '<div class="pl-step2"><button type="button" class="ui-iconbtn" aria-label="Less"' + on(k + '.-', () => go(-st)) + '>' + icon('minus') + '</button><label>' + (f.k === 'mins' ? '<b>' + esc(say(v, 'hm') || '\\u2013') + '</b>' : (f.k === 'money' ? '<span>' + esc(f.unit) + '</span>' : '') + '<input inputmode="decimal" data-set="' + f.id + '" value="' + (v === null ? '' : v) + '" aria-label="' + esc(f.label) + '" placeholder="\\u2013" style="width:' + (Math.max(1, String(v === null ? '' : v).length) * 0.66 + 0.5).toFixed(2) + 'em">' + (f.unit && f.k !== 'money' ? '<span>' + esc(f.unit) + '</span>' : '')) + '</label><button type="button" class="ui-iconbtn" aria-label="More"' + on(k + '.+', () => go(st)) + '>' + icon('add') + '</button></div>'; }
    if (f.k === 'date') return '<input class="ui-input" type="date" data-set="' + f.id + '" value="' + (C.isDay(v) ? v : '') + '" aria-label="' + esc(f.label) + '">';
    if (f.k === 'time') return '<input class="ui-input" type="time" data-set="' + f.id + '" value="' + (typeof v === 'number' ? C.p2(Math.floor(v / 60)) + ':' + C.p2(Math.round(v % 60)) : '') + '" aria-label="' + esc(f.label) + '">';
    return '<input class="ui-input" type="text" data-set="' + f.id + '" value="' + esc(v === null ? '' : v) + '" placeholder="' + esc(f.hint || '') + '" aria-label="' + esc(f.label) + '" autocomplete="off">';
  }
  doc.addEventListener('change', (e) => {
    const t = e.target, id = t.getAttribute && t.getAttribute('data-set'); if (!id) return; const f = P.setMap[id]; let v = t.value;
    if (f.k === 'time') v = /^\\d\\d:\\d\\d/.test(v) ? +v.slice(0, 2) * 60 + +v.slice(3, 5) : null; else if (f.k === 'num' || f.k === 'money') { v = parseFloat(String(v).replace(/[^\\d.\\-]/g, '')); if (!isFinite(v)) v = null; else v = Math.max(f.lo === undefined ? -1e9 : f.lo, Math.min(f.hi === undefined ? 1e9 : f.hi, v)); } else if (f.k === 'date') v = C.isDay(v) ? v : null; else v = C.tidy(v, 200);
    change('', () => { S.set[id] = v; }, true);
  });
  doc.addEventListener('input', (e) => { const k = e.target.getAttribute && e.target.getAttribute('data-find'); if (k) { U.find[k] = e.target.value; clearTimeout(findT); findT = setTimeout(paint, 120); } }); let findT = 0;

  /* ================================================================== writing one down, or changing it */
  let F = null; const Fs = [];
  function form(c, id, preset, then, title) {
    const r = id ? S.e[c].find((x) => x.id === id) : null; if (id && !r) return;
    if (F) Fs.push(F); F = { c: c, id: id || null, d: Object.assign({}, r || {}, preset || {}), then: then, title: title, more: false }; delete F.d.id;
    const sh = $('sh-form'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; e.replaceChildren(); }); drawForm(); UI.sheet('sh-form', { onClose: () => { if (!$('sh-form').classList.contains('is-open')) { F = null; Fs.length = 0; } } });
  }
  const draft = () => new C.Thing(F.c, F.id || '_new', Object.assign({ id: F.id || '_new' }, F.d));
  function drawForm() {
    const K = P.keep[F.c], sh = $('sh-form'), x = draft(), save1 = cx; cx = new C.Cx(P, S); cx.day = U.day || cx.today;
    const vis = K.fields.filter((f) => f.k !== 'calc' && (!f.when || C.truthy(C.value(f.when, cx, x)))), calc = K.fields.filter((f) => f.k === 'calc');
    const lead = vis.find((f) => (f.k === 'num' || f.k === 'money') && !f.opt), small = vis.filter((f) => f.opt && !(F.d[f.id] !== undefined && F.d[f.id] !== null && F.d[f.id] !== '')).slice(2), hide = !F.more && !F.title && small.length > 1 && vis.length > 5; // the first two that may be left empty are shown, the rest wait behind "Add more"
    put(part(sh, 'head'), '<button type="button" class="ui-navbtn"' + on('f.x', () => closeForm()) + '>Cancel</button><h2>' + esc(F.title || (F.id ? C.capital(K.one) : 'Add ' + aAn(K.one))) + '</h2><button type="button" class="ui-navbtn strong"' + on('f.ok', () => saveForm()) + '>Save</button>');
    const show1 = vis.filter((f) => !hide || !small.includes(f)).map((f) => fieldCtl(f, x, f === lead)).join('');
    const worked = calc.map((f) => [f, C.show(C.get(x, f.id, cx), f.fmt, cx, (C.fieldKind(f, P, F.c, []) || {}).f)]).filter((w) => w[1].length && plain(w[1]) !== '\\u2013').map((w) => '<p><span>' + esc(w[0].label) + '</span><b>' + html(w[1]) + '</b></p>').join('');
    put(part(sh, 'body'), '<div class="pl-form">' + show1 + (worked ? '<div class="pl-worked">' + worked + '</div>' : '') + (hide ? '<button type="button" class="pl-all"' + on('f.more', () => { F.more = true; drawForm(); }) + '>Add more</button>' : '') + (F.id ? '<button type="button" class="ui-btn danger block pl-del"' + on('f.del', () => { const f = F; closeForm(); const at = U.stack[U.stack.length - 1]; if (at && at.id === f.id) goBack(); remove(f.c, f.id); }) + '>Delete</button>' : '') + '</div>');
    cx = save1;
  }
  function closeForm() { if (Fs.length) { F = Fs.pop(); const sh = $('sh-form'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; }); drawForm(); return; } F = null; UI.close('sh-form'); }
  const setF = (f, v) => { F.d[f.id] = v; drawForm(); };
  const learned = (f) => { const k = F.c + '.' + f.id, l = Array.isArray(S.own[k]) ? S.own[k] : [], used = S.e[F.c].map((r) => r[f.id]).filter((v) => typeof v === 'string' && v && !f.opts.includes(v)); return Array.from(new Set(l.concat(used))).slice(0, 24); };
  function fieldCtl(f, x, big) {
    const v = F.d[f.id], k = 'f.' + f.id, wrap = (inner, side) => '<div class="pl-f' + (side ? ' is-side' : '') + '" data-k="' + f.id + '" data-field="' + f.id + '"><span class="pl-fl">' + esc(f.label) + (f.opt && !side ? '<i>if you like</i>' : '') + '</span>' + inner + '</div>';
    if (f.k === 'pick' || f.k === 'picks') {
      const opts = (f.from ? cx.all(f.from).map((r) => C.titleOf(r, cx)) : f.opts).concat(f.more ? learned(f) : []), many = f.k === 'picks', l = many ? (Array.isArray(v) ? v : []) : null, is = (o) => (many ? l.includes(o) : v === o), tap = (o) => setF(f, many ? (is(o) ? l.filter((q) => q !== o) : l.concat(o)) : is(o) && f.opt ? null : o), seg = !many && !f.more && !f.opt && opts.length <= 4 && opts.join('').length < 30;
      return wrap('<div class="' + (seg ? 'ui-seg' : 'ui-chips') + '">' + opts.map((o, i) => '<button type="button" class="' + (seg ? '' : 'ui-chip') + (is(o) ? ' on' : '') + '" aria-pressed="' + is(o) + '"' + on(k + '.' + i, () => tap(o)) + '>' + esc(o) + '</button>').join('') + (f.more ? '<button type="button" class="ui-chip pl-own"' + on(k + '.+', () => { F.typing = f.id; drawForm(); const i = doc.querySelector('[data-own="' + f.id + '"]'); if (i) i.focus(); }) + '>' + icon('add', 'sm') + 'Your own</button>' : '') + '</div>' + (F.typing === f.id ? '<div class="pl-ownr"><input class="ui-input" type="text" data-own="' + f.id + '" placeholder="Type it, then Add" maxlength="40" autocomplete="off"><button type="button" class="ui-btn md"' + on(k + '.own', () => { const i = doc.querySelector('[data-own="' + f.id + '"]'), w = C.tidy(i && i.value, 40); if (!w) return UI.need(i, 'Type it first'); const q = F.c + '.' + f.id; S.own[q] = Array.from(new Set((Array.isArray(S.own[q]) ? S.own[q] : []).concat(w))).slice(-24); save(); F.typing = null; tap(w); }) + '>Add</button></div>' : ''));
    }
    if (f.k === 'num' || f.k === 'money' || f.k === 'mins') {
      const st = f.step || (f.k === 'mins' ? 5 : f.k === 'money' ? 1 : 1), go = (d) => { let n = (C.num(v) === null ? (f.lo !== undefined && d > 0 ? f.lo - d : 0) : v) + d; n = Math.round(n * 100) / 100; setF(f, Math.max(f.lo === undefined ? (f.signed ? -1e9 : 0) : f.lo, Math.min(f.hi === undefined ? 1e9 : f.hi, n))); }, unit = f.k === 'mins' ? 'min' : f.k === 'money' ? '' : f.unit || '', pre = f.k === 'money' ? f.unit : '';
      return wrap('<div class="pl-nf' + (big ? ' is-big' : '') + '"><button type="button" class="ui-iconbtn" aria-label="Less"' + on(k + '.-', () => go(-st)) + '>' + icon('minus') + '</button><label>' + (pre ? '<span>' + esc(pre) + '</span>' : '') + '<input type="text" inputmode="decimal" data-num="' + f.id + '" value="' + (C.num(v) === null ? '' : v) + '" placeholder="0" aria-label="' + esc(f.label) + '" autocomplete="off" style="width:' + Math.max(1.4, String(C.num(v) === null ? '0' : v).length * 0.62 + 0.3) + 'em">' + (unit ? '<span>' + esc(unit) + '</span>' : '') + '</label><button type="button" class="ui-iconbtn" aria-label="More"' + on(k + '.+', () => go(st)) + '>' + icon('add') + '</button></div>' + (f.quick ? '<div class="ui-chips pl-quick">' + f.quick.map((q, i) => '<button type="button" class="ui-chip' + (v === q ? ' on' : '') + '"' + on(k + '.q' + i, () => setF(f, q)) + '>' + esc(say(q, f.k === 'mins' ? 'hm' : '', f)) + '</button>').join('') + '</div>' : ''));
    }
    if (f.k === 'rate') { const n = f.max <= 5 ? f.max : 0; return wrap((n ? '<div class="pl-rate">' + Array.from({ length: n }, (q, i) => '<button type="button" class="' + (v === i + 1 ? 'on' : '') + '" aria-pressed="' + (v === i + 1) + '" aria-label="' + (i + 1) + ' of ' + n + '"' + on(k + '.' + i, () => setF(f, i + 1)) + '>' + (i + 1) + '</button>').join('') + '</div>' : '<div class="pl-slide"><input type="range" min="1" max="' + f.max + '" step="1" data-range="' + f.id + '" value="' + (v || Math.round(f.max / 2)) + '" aria-label="' + esc(f.label) + '"><b>' + (v || '\\u2013') + '</b></div>') + (f.ends && f.ends.length === 2 ? '<div class="pl-ends"><span>' + esc(f.ends[0]) + '</span><span>' + esc(f.ends[1]) + '</span></div>' : '')); }
    if (f.k === 'yes') return wrap('<button type="button" class="ui-switch" role="switch" aria-checked="' + C.truthy(v) + '" aria-label="' + esc(f.label) + '"' + on(k, () => setF(f, !C.truthy(v))) + '></button>', true);
    if (f.k === 'at' || f.k === 'start' || f.k === 'stop') { const d = typeof v === 'number' ? new Date(v) : null; return wrap('<input class="pl-when" type="datetime-local" data-at="' + f.id + '" value="' + (d ? C.ymd(d) + 'T' + C.p2(d.getHours()) + ':' + C.p2(d.getMinutes()) : '') + '" aria-label="' + esc(f.label) + '">', true); }
    if (f.k === 'date') { const q = P.keep[F.c].ahead || f.id !== P.keep[F.c].day ? [['Today', 0], ['Tomorrow', 1], ['In a week', 7]] : [['Today', 0], ['Yesterday', -1]]; return wrap('<div class="ui-chips pl-dates">' + q.map((o, i) => '<button type="button" class="ui-chip' + (v === C.addDays(cx.today, o[1]) ? ' on' : '') + '"' + on(k + '.' + i, () => setF(f, C.addDays(cx.today, o[1]))) + '>' + o[0] + '</button>').join('') + '</div><input class="ui-input" type="date" data-date="' + f.id + '" value="' + (C.isDay(v) ? v : '') + '" aria-label="' + esc(f.label) + '">'); }
    if (f.k === 'time') return wrap('<input class="pl-when" type="time" data-time="' + f.id + '" value="' + (typeof v === 'number' ? C.p2(Math.floor(v / 60)) + ':' + C.p2(Math.round(v % 60)) : '') + '" aria-label="' + esc(f.label) + '">', true);
    if (f.k === 'of') {
      const l = cx.all(f.to), cur = l.find((r) => r.id === v), T = P.keep[f.to], few = l.length <= 8;
      if (few) return wrap('<div class="ui-chips">' + l.map((r) => '<button type="button" class="ui-chip' + (r.id === v ? ' on' : '') + '" aria-pressed="' + (r.id === v) + '"' + on(k + '.' + r.id, () => setF(f, r.id === v && f.opt ? null : r.id)) + '>' + esc(C.titleOf(r, cx)) + '</button>').join('') + (T ? '<button type="button" class="ui-chip pl-own"' + on(k + '.+', () => { const back = F; form(f.to, null, blank(f.to, {}), (r) => { back.d[f.id] = r.id; }); }) + '>' + icon('add', 'sm') + esc('New ' + T.one) + '</button>' : '') + '</div>');
      return wrap('<button type="button" class="pl-choose"' + on(k + '.go', () => pickOne({ title: f.label, list: f.to, pick: (r) => { UI.close('sh-pick'); setF(f, r.id); } })) + '><span>' + (cur ? esc(C.titleOf(cur, cx)) : 'Choose') + '</span>' + icon('forward', 'ui-chev') + '</button>');
    }
    if (f.k === 'many') { const l = Array.isArray(v) ? v : [], T = P.keep[f.to] || P.lists[f.to], step = (id, d) => { const o = l.map((q) => (q.id === id ? { id: id, n: (q.n || 1) + d } : q)).filter((q) => q.n > 0); setF(f, o); }; return wrap('<div class="pl-many">' + l.map((q) => { const r = cx.find(f.to, q.id); return r ? '<div class="pl-mr" data-k="' + esc(q.id) + '"><span>' + esc(C.titleOf(r, cx)) + '</span><div class="pl-qs"><button type="button" class="ui-iconbtn" aria-label="One fewer"' + on(k + '.' + q.id + '-', () => step(q.id, -1)) + '>' + icon('minus') + '</button><b>' + (q.n || 1) + '</b><button type="button" class="ui-iconbtn" aria-label="One more"' + on(k + '.' + q.id + '+', () => step(q.id, 1)) + '>' + icon('add') + '</button></div></div>' : ''; }).join('') + '<button type="button" class="pl-addrow"' + on(k + '.add', () => pickOne({ title: f.label, list: f.to, stay: true, has: (r) => (F.d[f.id] || []).some((q) => q.id === r.id), fresh: P.keep[f.to] ? () => { UI.close('sh-pick'); const back = F; form(f.to, null, blank(f.to, {}), (r) => { back.d[f.id] = (back.d[f.id] || []).concat({ id: r.id, n: 1 }); }); } : null, pick: (r) => { const o = F.d[f.id] || [], h = o.find((q) => q.id === r.id); setF(f, h ? o.filter((q) => q.id !== r.id) : o.concat({ id: r.id, n: 1 })); } })) + '>' + icon('add') + '<span>' + esc('Add ' + (T.many || f.to)) + '</span></button></div>'); }
    if (f.k === 'lines') return wrap('<textarea class="ui-input" data-lines="' + f.id + '" rows="' + Math.max(3, Math.min(8, (Array.isArray(v) ? v.length : 0) + 1)) + '" placeholder="' + esc(f.hint || 'One on each line') + '" aria-label="' + esc(f.label) + '">' + esc((Array.isArray(v) ? v : []).join('\\n')) + '</textarea>');
    if (f.k === 'photo') return host.photo || v ? wrap('<div class="pl-phf">' + (typeof v === 'string' && /^data:image\\//.test(v) ? '<img alt="" src="' + esc(v) + '">' : '') + (host.photo ? '<button type="button" class="ui-btn gray md"' + on(k, async () => { let p = null; const f0 = F; try { p = await host.photo(); } catch (e) { p = null; } if (p && typeof p.thumb === 'string' && F === f0) setF(f, p.thumb); }) + '>' + icon('camera') + (v ? 'Change it' : 'Take or choose one') + '</button>' : '') + (v ? '<button type="button" class="ui-btn plain md"' + on(k + '.x', () => setF(f, null)) + '>Remove</button>' : '') + '</div>') : '';
    if (f.k === 'note') return wrap('<textarea class="ui-input" data-text="' + f.id + '" rows="3" placeholder="' + esc(f.hint || 'Anything worth remembering') + '" aria-label="' + esc(f.label) + '">' + esc(v || '') + '</textarea>');
    return wrap('<input class="ui-input" type="text" data-text="' + f.id + '" value="' + esc(v == null ? '' : v) + '" placeholder="' + esc(f.hint || '') + '" aria-label="' + esc(f.label) + '" autocomplete="off" maxlength="120">');
  }
  doc.addEventListener('input', (e) => { // typing goes into the draft; what is worked out from it follows at once
    if (!F || !e.target.getAttribute) return; const t = e.target, A = (n) => t.getAttribute('data-' + n); let id;
    if ((id = A('num'))) { const n = parseFloat(t.value.replace(',', '.').replace(/[^\\d.\\-]/g, '')); F.d[id] = isFinite(n) ? n : null; t.style.width = Math.max(1.4, t.value.length * 0.62 + 0.3) + 'em'; }
    else if ((id = A('text'))) F.d[id] = t.value; else if ((id = A('lines'))) F.d[id] = t.value.split('\\n').map((x) => x.trim()).filter(Boolean).slice(0, 80);
    else if ((id = A('range'))) F.d[id] = +t.value; else return;
    clearTimeout(typeT); typeT = setTimeout(() => { if (F) drawForm(); }, 250);
  }); let typeT = 0;
  doc.addEventListener('change', (e) => { if (!F || !e.target.getAttribute) return; const t = e.target, A = (n) => t.getAttribute('data-' + n); let id; if ((id = A('at'))) { const n = Date.parse(t.value); F.d[id] = isFinite(n) ? n : null; } else if ((id = A('date'))) F.d[id] = C.isDay(t.value) ? t.value : null; else if ((id = A('time'))) F.d[id] = /^\\d\\d:\\d\\d/.test(t.value) ? +t.value.slice(0, 2) * 60 + +t.value.slice(3, 5) : null; else return; drawForm(); });
  function saveForm() {
    const f0 = F, K = P.keep[F.c], miss = lacking(F.c, F.d)[0];
    if (miss) { const w = doc.querySelector('#sh-form [data-field="' + miss.id + '"]'); return UI.need(w && w.querySelector('input:not([type=range]), textarea') || w, miss.label + ' is still empty'); }
    const d = {}; K.fields.forEach((f) => { let v = F.d[f.id]; if (v === undefined || f.k === 'calc') return; if (typeof v === 'string' && f.k !== 'photo') v = C.tidy(v, f.k === 'note' ? 2000 : 200); d[f.id] = v === '' ? null : v; });
    let r; const nested = Fs.length > 0;
    if (F.id) { const id = F.id; closeForm(); patch(f0.c, id, d, 'Saved'); r = S.e[f0.c].find((x) => x.id === id); }
    else { r = Object.assign({ id: uid(), t: Date.now() }, d); closeForm(); change(C.capital(K.one) + ' added', () => { S.e[f0.c].push(r); }, nested); }
    if (f0.then) { f0.then(r); if (F) drawForm(); } cheer();
  }

  /* ---------- choosing from a list, with search */
  let Q = null;
  function pickOne(o) { Q = Object.assign({ find: '' }, o); const sh = $('sh-pick'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; e.replaceChildren(); }); drawPick(); UI.sheet('sh-pick', { onClose: () => { Q = null; } }); }
  function drawPick() {
    if (!Q) return; const sh = $('sh-pick'), T = P.keep[Q.list] || P.lists[Q.list], q = Q.find.trim().toLowerCase(), l = (Q.items || cx.all(Q.list)).filter((x) => !q || C.titleOf(x, cx).toLowerCase().includes(q)), gs = new Map(); l.forEach((x) => { const g = P.lists[x.c] ? x.r.group || '' : ''; if (!gs.has(g)) gs.set(g, []); gs.get(g).push(x); });
    put(part(sh, 'head'), '<button type="button" class="ui-navbtn"' + on('q.x', () => UI.close('sh-pick')) + '>' + (Q.stay ? '' : 'Cancel') + '</button><h2>' + esc(Q.title) + '</h2>' + (Q.stay ? '<button type="button" class="ui-navbtn strong"' + on('q.ok', () => UI.close('sh-pick')) + '>Done</button>' : '<span></span>'));
    const all = Q.items || cx.all(Q.list), one = (x) => { const r = shown(x, { row: P.lists[x.c] ? P.lists[x.c].row : P.keep[x.c].row }), h = Q.has && Q.has(x); return '<button type="button" class="pl-prow' + (h ? ' on' : '') + '" data-k="' + esc(x.id) + '"' + on('q.' + x.c + '.' + x.id, () => { Q.pick(x); drawPick(); }) + '><span class="pl-rm"><span class="pl-rt">' + r.t + '</span>' + (r.s ? '<span class="pl-rs">' + r.s + '</span>' : '') + '</span>' + icon(h ? 'done' : 'add') + '</button>'; };
    put(part(sh, 'body'), (all.length > 7 ? '<label class="pl-find">' + icon('search') + '<input type="search" data-pickfind="1" placeholder="Search" value="' + esc(Q.find) + '" autocomplete="off"></label>' : '') + (Q.fresh ? '<button type="button" class="pl-addrow"' + on('q.new', () => Q.fresh()) + '>' + icon('add') + '<span>' + esc(Q.freshword || 'Something else') + '</span></button>' : '') + (l.length ? Array.from(gs).map(([g, xs]) => (g ? '<div class="pl-gh"><h3>' + esc(g) + '</h3></div>' : '') + '<div class="pl-prows">' + xs.slice(0, 200).map(one).join('') + '</div>').join('') : '<div class="pl-empty"><p>' + (q ? 'Nothing matches' : 'Nothing here yet') + '</p></div>'));
  }
  doc.addEventListener('input', (e) => { if (Q && e.target.getAttribute && e.target.getAttribute('data-pickfind')) { Q.find = e.target.value; drawPick(); } });
  function fromRow(c, x, extra) { const K = P.keep[c], o = Object.assign({}, extra); K.fields.forEach((f) => { if (f.k === 'of' && f.to === x.c) o[f.id] = x.id; else if (f.id === K.name && f.k === 'text') o[f.id] = C.titleOf(x, cx); else if (C.own(x.r, f.id) && f.k !== 'calc') o[f.id] = rawOf(f, x.r[f.id]); else if (f.id === 'group' && x.r.group) o[f.id] = x.r.group; }); return o; }
  function choose(c, it, extra, then) { // adding something we have a list for: pick from it, or type your own
    const K = P.keep[c]; pickOne({ title: 'Add ' + aAn(K.one), list: K.from, freshword: 'Type my own', fresh: () => { UI.close('sh-pick'); form(c, null, blank(c, extra || {}, it), then); }, pick: (x) => { UI.close('sh-pick'); add(c, blank(c, fromRow(c, x, extra), it), C.titleOf(x, cx) + ' added', then); } });
  }

  /* ---------- a day's things */
  function daySheet(d, c) { U.sheetDay = { d: d, c: c }; const sh = $('sh-day'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; }); drawDay(); UI.sheet('sh-day'); }
  function drawDay() {
    const { d, c } = U.sheetDay, sh = $('sh-day'), cs = c ? [c] : Object.keys(P.keep).filter((q) => P.keep[q].day);
    put(part(sh, 'head'), '<span></span><h2>' + esc(C.dayWords(d, cx.today)) + '</h2><button type="button" class="ui-navbtn strong"' + on('d.x', () => UI.close('sh-day')) + '>Done</button>');
    put(part(sh, 'body'), cs.map((q) => { const l = cx.byDay(q).get(d) || []; return '<div class="pl-dgroup" data-k="' + q + '">' + (cs.length > 1 ? '<div class="pl-gh"><h3>' + esc(C.capital(P.keep[q].many)) + '</h3></div>' : '') + (l.length ? '<div class="pl-rows as-lines">' + l.map((x, i) => row(x, {}, 'day.' + q, i)).join('') + '</div>' : '<div class="pl-empty"><p>No ' + esc(P.keep[q].many) + ' this day</p></div>') + '<button type="button" class="pl-addrow"' + on('d.add.' + q, () => { const was = cx.day; cx.day = d; const o = blank(q, {}); cx.day = was; form(q, null, o); }) + '>' + icon('add') + '<span>Add ' + esc(aAn(P.keep[q].one)) + '</span></button></div>'; }).join(''));
  }

  /* ---------- a week to plan */
  function slot(b, d, x) {
    const c = b.days, K = P.keep[c], lf = K.map[b.by], T = P.keep[lf.to], put1 = (r) => { const o = { [K.day]: d, [lf.id]: r.id }; change(C.titleOf(new C.Thing(lf.to, r.id, r.r || r), cx) + (x ? ' instead' : ' added'), () => { if (x) Object.assign(S.e[c].find((q) => q.id === x.id), o); else S.e[c].push(Object.assign({ id: uid(), t: Date.now() }, blank(c, o))); }); };
    if (x) return more(C.titleOf(x, cx), [['Swap it for another', 'swap', () => slotPick(b, d, x, put1)], ['Open it', 'forward', () => { const y = C.get(x, lf.id, cx); if (y) tapRow(y); }], ['Move to the day before', 'back', () => patch(c, x.id, { [K.day]: C.addDays(d, -1) }, 'Moved')], ['Move to the day after', 'forward', () => patch(c, x.id, { [K.day]: C.addDays(d, 1) }, 'Moved')], ['Take it off', 'delete', () => remove(c, x.id)]]);
    slotPick(b, d, null, put1);
  }
  function slotPick(b, d, x, put1) {
    const lf = P.keep[b.days].map[b.by], T = P.keep[lf.to], have = new Set(cx.all(lf.to).map((q) => C.titleOf(q, cx).toLowerCase())), ideas = T.from ? cx.all(T.from).filter((q) => !have.has(C.titleOf(q, cx).toLowerCase())) : [], mine = order(cx.all(lf.to), b.score ? '-' + b.score : null);
    pickOne({ title: C.dayWords(d, cx.today), list: lf.to, items: mine.concat(ideas), freshword: 'Type my own', fresh: () => { UI.close('sh-pick'); form(lf.to, null, blank(lf.to, {}), (r) => put1(r)); }, pick: (r) => { UI.close('sh-pick'); if (r.c === lf.to) return put1(r); const n = Object.assign({ id: uid(), t: Date.now() }, blank(lf.to, fromRow(lf.to, r))); S.e[lf.to].push(n); newCx(); put1(n); } });
  }
  function fillWeek(b, ds) { // the empty days, from their own first and then our ideas, the ones not had for longest first
    const c = b.days, K = P.keep[c], lf = K.map[b.by], T = P.keep[lf.to], week = new Set(); ds.forEach((d) => (cx.byDay(c).get(d) || []).forEach((x) => week.add(x.r[lf.id])));
    let own1 = cx.all(lf.to).filter((x) => !week.has(x.id) && (!b.only || C.truthy(V(b.only, x)))); own1 = b.score ? order(own1, '-' + b.score) : own1.slice().sort((x, y) => lastUse(c, lf, x) - lastUse(c, lf, y));
    const have = new Set(cx.all(lf.to).map((q) => C.titleOf(q, cx).toLowerCase())), ideas = T.from ? cx.all(T.from).filter((q) => !have.has(C.titleOf(q, cx).toLowerCase()) && (!b.only || C.truthy(V(b.only, q)))) : [], pool = own1.concat(ideas); if (!pool.length) return note('Add a few ' + T.many + ' first'); let i = 0, n = 0;
    change('', () => { ds.forEach((d) => { if (d < cx.today || (cx.byDay(c).get(d) || []).length || i >= pool.length) return; let r = pool[i++], id = r.id; if (r.c !== lf.to) { const o = Object.assign({ id: uid(), t: Date.now() }, blank(lf.to, fromRow(lf.to, r))); S.e[lf.to].push(o); id = o.id; } S.e[c].push(Object.assign({ id: uid(), t: Date.now() }, blank(c, { [K.day]: d, [lf.id]: id }))); n++; }); }, true);
    note(n ? C.plural(n, 'day') + ' filled' : 'Every day to come is full already');
  }
  const lastUse = (c, lf, x) => cx.all(c).reduce((m, r) => (r.r[lf.id] === x.id ? Math.max(m, C.whenOf(r, cx)) : m), 0);
  function weekMenu(b, ds) {
    const c = b.days, K = P.keep[c], lf = K.map[b.by], weeks = []; for (let i = 1; i <= 12; i++) { const m = C.addDays(ds[0], -7 * i), l = [0, 1, 2, 3, 4, 5, 6].map((j) => (cx.byDay(c).get(C.addDays(m, j)) || [])[0]); if (l.filter(Boolean).length > 2) weeks.push([m, l]); }
    if (!weeks.length) return note('Once a week is planned you can repeat it here');
    more('Repeat a week', weeks.slice(0, 6).map(([m, l]) => [C.dayDate(m).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), 'repeat', () => change('Week copied', () => { l.forEach((x, j) => { if (!x) return; const d = C.addDays(ds[0], j); S.e[c] = S.e[c].filter((r) => r[K.day] !== d); S.e[c].push(Object.assign({}, x.r, { id: uid(), t: Date.now(), [K.day]: d })); }); }), l.filter(Boolean).map((x) => C.titleOf(x, cx)).slice(0, 4).join(', ')]));
  }
  function more(title, l) { const sh = $('sh-more'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; }); put(part(sh, 'head'), '<span></span><h2>' + esc(title) + '</h2><button type="button" class="ui-navbtn"' + on('m.x', () => UI.close('sh-more')) + '>Close</button>'); put(part(sh, 'body'), '<div class="pl-menu">' + l.map((m, i) => '<button type="button" class="pl-mi' + (m[1] === 'delete' ? ' bad' : '') + '"' + on('m.' + i, () => { UI.close('sh-more'); setTimeout(m[2], 60); }) + '>' + icon(m[1]) + '<span><b>' + esc(m[0]) + '</b>' + (m[3] ? '<small>' + esc(m[3]) + '</small>' : '') + '</span></button>').join('') + '</div>'); UI.sheet('sh-more'); }
  // Put what is planned onto a list: every line of every dinner this week, the same thing once, with how many need it.
  function gather(g, it) {
    const src = V(g.from, it) || [], K = P.keep[g.to], add1 = new Map(); src.forEach((x) => { const y = g.of ? V(g.of, x) : x; if (!C.isThing(y)) return; const l = V(g.lines, y); (Array.isArray(l) ? l : []).forEach((w) => { w = C.isThing(w) ? C.titleOf(w, cx) : String(w).trim(); if (!w) return; const m = /^(\\d+(?:\\.\\d+)?)\\s*(kg|g|ml|l)?\\s+(.+)$/i.exec(w), big = m && /^(kg|l)$/i.test(m[2] || ''), u = m && m[2] ? (/g$/i.test(m[2]) ? 'g' : 'ml') : '', k = (m ? u + ' ' + m[3] : w).toLowerCase(), q = m ? +m[1] * (big ? 1000 : 1) : 0, h = add1.get(k), who = C.titleOf(y, cx); if (h) { h.q += q; h.n++; if (!h.who.includes(who)) h.who.push(who); } else add1.set(k, { w: m ? m[3] : w, u: u, q: q, n: 1, who: [who] }); }); });
    add1.forEach((x) => { x.w = !x.q ? x.w : (x.u && x.q >= 1000 ? Math.round(x.q / 10) / 100 + (x.u === 'g' ? 'kg' : 'l') : Math.round(x.q * 100) / 100 + x.u) + ' ' + x.w; x.who = x.who.length > 2 ? x.who.length + ' ' + P.keep[g.from.split(/[^A-Za-z0-9_]/)[0]].many.split(' ')[0] : x.who.join(' and '); });
    const have = new Set(cx.all(g.to).filter((x) => !g.done || !C.truthy(x.r[g.done])).map((x) => C.titleOf(x, cx).toLowerCase())), nw = Array.from(add1.values()).filter((x) => !have.has(x.w.toLowerCase()));
    if (!add1.size) return note(g.none || 'Plan something first'); if (!nw.length) return note('It is all on the list already');
    change(C.plural(nw.length, 'thing') + ' put on the list', () => { nw.forEach((x) => { const o = blank(g.to, {}); o[K.name] = x.w; if (g.by && K.map[g.by]) o[g.by] = x.who; S.e[g.to].push(Object.assign({ id: uid(), t: Date.now() }, o)); }); });
  }

  /* ---------- scores for a round, and the board for the big telly */
  function scores(b, i, it) {
    const f = b.cols[i], kk = kindFor1(b.table, it), c = kk.c, F1 = P.keep[c].map[f], step = F1.step || 1, sh = $('sh-more'), go = () => { newCx(); const l = V(b.table, it); put(part(sh, 'body'), '<div class="pl-scores">' + l.map((x) => { const v = num(f, x), d = b.double && +V(b.double, x) === i + 1; return '<div class="pl-sc" data-k="' + esc(x.id) + '"><span>' + esc(C.titleOf(x, cx)) + (d ? '<em>Counts double</em>' : '') + '</span><div class="pl-qs"><button type="button" class="ui-iconbtn" aria-label="Less"' + on('sc.' + x.id + '-', () => set1(x, Math.max(F1.lo || 0, (v === null ? 1 : v) - step))) + '>' + icon('minus') + '</button><b>' + (v === null ? '\\u2013' : esc(say(v))) + '</b><button type="button" class="ui-iconbtn" aria-label="More"' + on('sc.' + x.id + '+', () => set1(x, Math.min(F1.hi === undefined ? 999 : F1.hi, (v === null ? (F1.lo || 0) - step + (F1.lo ? 0 : 1) * step : v) + step))) + '>' + icon('add') + '</button></div></div>'; }).join('') + '</div>'); }, set1 = (x, v) => { change('', () => { S.e[c].find((r) => r.id === x.id)[f] = v; }, true); go(); };
    [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; }); put(part(sh, 'head'), '<span></span><h2>' + esc((b.word || 'Round') + ' ' + (i + 1)) + '</h2><button type="button" class="ui-navbtn strong"' + on('sc.x', () => UI.close('sh-more')) + '>Done</button>'); go(); UI.sheet('sh-more');
  }
  function telly(id) { // the table alone, as big as the screen: turned on its side, or on a television
    let b = null; P.screens.forEach((s) => [].concat(s.lead || [], s.blocks || []).forEach((q) => { if (q.kind === 'table' && !b) b = q; })); if (!b) return; const l = placed(b), el = doc.createElement('div'); el.className = 'pl-telly'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Leaderboard');
    el.innerHTML = '<div class="pl-tvh"><b>' + esc(C.words(P.screens[0].title || P.name, cx)) + '</b><button type="button" class="ui-iconbtn" aria-label="Close">' + icon('close') + '</button></div><div class="pl-tvl" style="--n:' + Math.max(4, l.length) + '">' + l.map((r) => '<div class="' + (r.place === 1 && r.v ? 'first' : '') + '"><i>' + (r.v ? r.place : '') + '</i><span>' + esc(C.titleOf(r.x, cx)) + '</span><b>' + esc(say(r.v)) + '</b></div>').join('') + '</div>';
    el.querySelector('button').onclick = () => { el.classList.remove('is-in'); setTimeout(() => el.remove(), 240); }; doc.body.appendChild(el); void el.offsetWidth; el.classList.add('is-in'); try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); } catch (e) { /* the screen may sleep */ }
  }

  /* ================================================================== things that run: a countdown, a calm minute, a session */
  let PL = null, plT = 0; const chime = () => { try { const A = window.AudioContext || window.webkitAudioContext, a = new A(), t = a.currentTime; [660, 880].forEach((h, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = h; g.gain.setValueAtTime(0.0001, t + i * 0.22); g.gain.exponentialRampToValueAtTime(0.18, t + i * 0.22 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.22 + 0.5); o.connect(g); g.connect(a.destination); o.start(t + i * 0.22); o.stop(t + i * 0.22 + 0.55); }); } catch (e) { /* no sound */ } };
  function startPlay(p) { PL = p; const el = $('play'); ['body', 'dock', 'title', 'acts'].forEach((n) => { const e = part(el, n); e._h = null; e._v = null; }); el.setAttribute('data-mode', p.mode); drawPlay(); rise('play'); clearInterval(plT); plT = setInterval(drawPlay, 250); }
  function stopPlay() { clearInterval(plT); PL = null; }
  const leave = () => { stopPlay(); UI.pop(); paint(); };
  function timer(a, it) { const m = num(a.timer, it) || 25; startPlay({ mode: 'timer', end: Date.now() + m * 6e4, total: m * 6e4, title: a.title || (a.label ? C.words(a.label, cx, it) : 'Timer'), note: a.note || '', done: a.done || (() => { if (a.then) run(a.then, it); }) }); }
  function calm(a, it) { const m = num(a.calm, it) || 10, why = a.why && P.keep[a.why] ? cx.all(a.why) : []; startPlay({ mode: 'calm', end: Date.now() + m * 6e4, total: m * 6e4, t0: Date.now(), title: a.title || 'Ride it out', lines: a.lines || [], why: why.length ? C.titleOf(why[Math.floor(Math.random() * why.length)], cx) : '', a: a, it: it }); }
  function drawPlay() {
    if (!PL) return; const el = $('play'), p = PL, now = Date.now(), B1 = part(el, 'body'), D = part(el, 'dock');
    if (p.mode === 'timer') {
      const left = p.paused ? p.left : Math.max(0, p.end - now), f = 1 - left / p.total, c = 2 * Math.PI * 92; put(part(el, 'title'), esc(p.title));
      if (!left && !p.over) { p.over = true; chime(); }
      put(B1, '<div class="pl-play1"><p class="pl-lab">' + esc(p.note) + '</p><div class="pl-ring as-ring pl-tring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="t" cx="100" cy="100" r="92" stroke-width="9"/><circle class="b" cx="100" cy="100" r="92" stroke-width="9" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg><div class="pl-ringin"><p class="pl-num l2">' + esc(say(left / 6e4 + 0.0083, 'timer')) + '</p><p class="pl-lab">' + (p.over ? 'Time is up' : p.paused ? 'Paused' : 'left') + '</p></div></div></div>');
      put(D, '<div class="pl-btns as-row n2">' + (p.over ? '' : '<button type="button" class="pl-btn is-cool"' + on('pl.p', () => { if (PL.paused) { PL.end = Date.now() + PL.left; PL.paused = false; } else { PL.left = Math.max(0, PL.end - Date.now()); PL.paused = true; } drawPlay(); }) + '>' + icon(p.paused ? 'play' : 'pause') + '<span class="pl-btl">' + (p.paused ? 'Carry on' : 'Pause') + '</span></button>') + '<button type="button" class="pl-btn"' + on('pl.ok', () => { const d = PL.done; leave(); d(); }) + '>' + icon('done') + '<span class="pl-btl">Done</span></button></div>');
    } else if (p.mode === 'calm') {
      const s = (now - p.t0) / 1000, cyc = s % 10, inn = cyc < 4, left = Math.max(0, p.end - now); put(part(el, 'title'), esc(p.title));
      put(B1, '<div class="pl-calm"><p class="pl-calmw">' + (inn ? 'Breathe in' : 'And slowly out') + '</p><div class="pl-breath" data-glow><i class="' + (inn ? 'in' : '') + '"></i></div><p class="pl-num l3">' + esc(say(left / 6e4, 'timer')) + '</p><p class="pl-calms">' + esc(p.lines.length ? p.lines[Math.floor(s / 20) % p.lines.length] : 'It passes, usually in a few minutes.') + '</p>' + (p.why ? '<p class="pl-calmy">' + esc(p.why) + '</p>' : '') + '</div>');
      put(D, '<div class="pl-btns as-stack n2"><button type="button" class="pl-btn"' + on('pl.ok', () => { const q = PL; leave(); if (q.a.done) run(q.a.done, q.it); }) + '>' + icon('done') + '<span class="pl-btl">' + esc(p.a.done && p.a.done.label ? C.words(p.a.done.label, cx) : 'It passed') + '</span></button>' + (p.a.else ? '<button type="button" class="pl-btn is-cool"' + on('pl.no', () => { const q = PL; leave(); run(q.a.else, q.it); }) + '><span class="pl-btl">' + esc(C.words(p.a.else.label || 'It got me', cx)) + '</span></button>' : '') + '</div>');
    } else drawSession(el, p, now, B1, D);
  }
  /* a session, step by step: what, how many, how, what was lifted last time, and the rest between sets */
  const hisW = (b, x) => { if (!b.lifts) return null; const K = P.keep[b.lifts], l = C.mine(b.lifts, cx, { it: x, up: null, day: cx.day }), n = K.fields.find((f) => f.k === 'num'); const q = l.filter((y) => typeof y.r[n.id] === 'number').sort((y, z) => C.whenOf(z, cx) - C.whenOf(y, cx))[0]; return q ? q.r[n.id] : null; };
  function player(b, steps, it) { startPlay({ mode: 'session', b: b, it: it, steps: steps.map((s) => Object.assign({ kg: b.lifts ? hisW(b, s.x) : null, last: b.lifts ? hisW(b, s.x) : null, done: 0 }, s)), i: 0, t0: Date.now(), rest: 0 }); }
  function drawSession(el, p, now, B1, D) {
    const s = p.steps[p.i], n = p.steps.length, cols = P.lists[p.b.session].cols, how = p.b.how && cols.includes(p.b.how) ? String(s.x.r[p.b.how] || '') : '', why = p.b.why && cols.includes(p.b.why) ? String(s.x.r[p.b.why] || '') : '', rest = p.rest > now ? Math.ceil((p.rest - now) / 1000) : 0, F1 = p.b.lifts ? P.keep[p.b.lifts].fields.find((f) => f.k === 'num') : null; if (p.rest && !rest) { p.rest = 0; chime(); buzz(); }
    put(part(el, 'title'), (p.i + 1) + ' of ' + n);
    put(B1, '<div class="pl-pl"><div class="pl-dots">' + p.steps.map((q, i) => '<i class="' + (i < p.i ? 'on' : i === p.i ? 'now' : '') + '"></i>').join('') + '</div><h1 class="ui-title1">' + esc(C.titleOf(s.x, cx)) + '</h1>' + (why ? '<p class="pl-plwhy">' + esc(why) + '</p>' : '') + '<div class="pl-sets">' + Array.from({ length: s.sets }, (q, i) => '<span class="' + (i < s.done ? 'on' : i === s.done ? 'now' : '') + '"><b>' + (s.reps ? s.reps : s.mins ? say(s.mins, 'hm') : i + 1) + '</b><small>Set ' + (i + 1) + '</small></span>').join('') + '</div>' + (F1 ? '<div class="pl-nf"><button type="button" class="ui-iconbtn" aria-label="Less"' + on('pl.k-', () => { s.kg = Math.max(0, (s.kg || 0) - (F1.step || 2.5)); drawPlay(); }) + '>' + icon('minus') + '</button><label><b>' + (s.kg === null ? '\\u2013' : esc(say(s.kg))) + (F1.unit ? '<span>' + esc(F1.unit) + '</span>' : '') + '</b></label><button type="button" class="ui-iconbtn" aria-label="More"' + on('pl.k+', () => { s.kg = (s.kg || 0) + (F1.step || 2.5); drawPlay(); }) + '>' + icon('add') + '</button></div><p class="pl-pllast">' + (s.last === null ? 'Start light: the last two should feel hard' : 'Last time ' + esc(say(s.last, '', F1))) + '</p>' : '') + (how ? '<ol class="pl-how">' + how.split(/;\\s*/).map((h) => '<li>' + esc(C.capital(h.trim())) + '</li>').join('') + '</ol>' : '') + '</div>');
    const doneAll = s.done >= s.sets, lastStep = p.i === n - 1;
    put(D, (rest ? '<div class="pl-rest"><span>Rest</span><b>' + esc(say(rest / 60, 'timer')) + '</b><button type="button" class="pl-more"' + on('pl.skip', () => { p.rest = 0; drawPlay(); }) + '>Skip</button></div>' : '') + '<button type="button" class="pl-btn big"' + on('pl.next', () => { buzz(); if (s.done < s.sets) { s.done++; if (s.done < s.sets || !lastStep) p.rest = s.rest ? Date.now() + s.rest * 1000 : 0; } if (s.done >= s.sets) { if (lastStep) return endSession(); p.i++; $('play').querySelector('.ui-scroll').scrollTop = 0; } drawPlay(); }) + '>' + icon('done') + '<span class="pl-btl">' + (doneAll ? 'Next' : s.done === s.sets - 1 && lastStep ? 'Finish' : 'Set ' + (s.done + 1) + ' done') + '</span></button>');
  }
  function endSession() {
    const p = PL, b = p.b; leave(); change(b.finish ? C.words(b.finish, cx) : 'Session saved', () => {
      if (b.log) { const o = blank(b.log, given(b.log, b.with, p.it)), K = P.keep[b.log], m = K.fields.find((f) => f.k === 'mins'); if (m) o[m.id] = Math.max(1, Math.round((Date.now() - p.t0) / 6e4)); S.e[b.log].push(Object.assign({ id: uid(), t: Date.now() }, o)); }
      if (b.lifts) { const K = P.keep[b.lifts], l = K.fields.find((f) => f.k === 'of'), n = K.fields.find((f) => f.k === 'num'), r = K.fields.find((f) => f.k === 'num' && f !== n); p.steps.forEach((s) => { if (s.kg === null || !s.done) return; const o = blank(b.lifts, { [l.id]: s.x.id, [n.id]: s.kg }); if (r && s.reps) o[r.id] = s.reps; S.e[b.lifts].push(Object.assign({ id: uid(), t: Date.now() }, o)); }); }
    }); cheer(true);
  }
  function howSheet(s, b) { const cols = P.lists[b.session].cols, g = (c) => (c && cols.includes(c) ? String(s.x.r[c] || '') : ''), sh = $('sh-more'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; }); put(part(sh, 'head'), '<span></span><h2>' + esc(C.titleOf(s.x, cx)) + '</h2><button type="button" class="ui-navbtn strong"' + on('h.x', () => UI.close('sh-more')) + '>Done</button>'); put(part(sh, 'body'), '<div class="pl-howsh">' + (g(b.why) ? '<h3>Why it is here</h3><p>' + esc(g(b.why)) + '</p>' : '') + (g(b.how) ? '<h3>How to do it</h3><ol class="pl-how">' + g(b.how).split(/;\\s*/).map((h) => '<li>' + esc(C.capital(h.trim())) + '</li>').join('') + '</ol>' : '') + '</div>'); UI.sheet('sh-more'); }

  /* ---------- a moment when something is reached: small paper squares, once */
  function cheer(sure) {
    if (!P.cheer && !sure) return; let hit = !!sure;
    if (P.cheer && !hit) { const v = num(P.cheer), was = S.top || 0; if (v !== null && v >= 1 && was < 1) hit = true; S.top = v || 0; save(); } else if (P.cheer) S.top = num(P.cheer) || 0;
    if (!hit || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = doc.createElement('div'); el.className = 'pl-cheer'; el.setAttribute('aria-hidden', 'true'); let h = ''; for (let i = 0; i < 36; i++) h += '<i style="left:' + (4 + Math.random() * 92).toFixed(0) + '%;background:' + WHEEL[i % 5] + ';animation-delay:' + (Math.random() * 0.35).toFixed(2) + 's;--x:' + (Math.random() * 80 - 40).toFixed(0) + 'px;--r:' + (Math.random() * 720 - 360).toFixed(0) + 'deg"></i>'; el.innerHTML = h; doc.body.appendChild(el); setTimeout(() => el.remove(), 2200);
  }

  /* ================================================================== settings, and their things in and out */
  function openSet() { drawSet(); rise('set'); }
  function drawSet() {
    const el = part($('set'), 'body'), rows = P.set.filter((f) => !f.hidden), imp = Object.keys(P.keep).filter((c) => P.keep[c].import && typeof host.importRows === 'function'), any = Object.keys(P.keep).some((c) => S.e[c].length);
    const side = (f) => f.k === 'yes';
    put(part($('set'), 'title'), 'Settings');
    put(el, (rows.length ? '<div class="ui-section pl-setl">' + rows.map((f) => '<div class="pl-f' + (side(f) ? ' is-side' : '') + '" data-k="' + f.id + '"><span class="pl-fl">' + esc(f.label) + '</span>' + setCtl(f, 'set.' + f.id) + '</div>').join('') + '</div>' : '') + '<div class="ui-section"><div class="ui-list">' + imp.map((c) => '<button type="button" class="ui-row"' + on('imp.' + c, () => bring(c)) + '><span class="ui-row-main"><span class="ui-row-title">Bring in ' + esc(P.keep[c].many) + '</span><span class="ui-row-sub">' + W(P.keep[c].import) + '</span></span></button>').join('') + '<button type="button" class="ui-row"' + on('copy', () => copyAll()) + '><span class="ui-row-main"><span class="ui-row-title">Copy everything as a spreadsheet</span></span></button>' + '<button type="button" class="ui-row danger"' + (any ? ' data-confirm="Everything you have written down here. You can undo it straight after."' : '') + on('wipe', () => { if (!any) return note('There is nothing to delete yet'); change('Everything deleted', () => { for (const c in P.keep) S.e[c] = []; S.picks = {}; }); }) + '><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button></div></div>' + (P.foot ? '<p class="ui-footnote pl-foot">' + W(P.foot) + '</p>' : ''));
  }
  const IMPORT = { num: 'number', money: 'number', mins: 'number', rate: 'number', at: 'date', date: 'date' };
  async function bring(c) {
    const K = P.keep[c], fs = K.fields.filter((f) => !/^(calc|photo|note|many|of|yes|lines|start|stop)$/.test(f.k)).slice(0, 8); if (typeof host.importRows !== 'function') return note('Open this in Everything to bring rows in');
    let r = null; try { r = await host.importRows({ what: 'your ' + K.many, from: C.words(K.import || '', cx), fields: fs.map((f) => ({ id: f.id, label: f.label, type: IMPORT[f.k] || 'text', need: !f.opt })) }); } catch (e) { r = null; }
    if (r && Array.isArray(r.rows)) take(c, r.rows, true);
  }
  function take(c, rows, tell) { // rows from outside: the ones already here are left out
    const K = P.keep[c], key = (o) => K.fields.filter((f) => f.k !== 'calc').map((f) => (o[f.id] === undefined || o[f.id] === null ? '' : f.k === 'at' ? Math.round(o[f.id] / 6e4) : JSON.stringify(o[f.id]))).join('|'), have = new Set(S.e[c].map(key)), nw = [];
    rows.slice(0, 20000).forEach((r) => { if (!C.isObj(r)) return; const o = {}; K.fields.forEach((f) => { let v = C.own(r, f.id) ? r[f.id] : null; if (v === null || v === undefined || v === '') return; if (f.k === 'at') { const n = Date.parse(String(v).length <= 10 ? v + 'T12:00' : v); v = isFinite(n) ? n : null; } else if (f.k === 'date') v = String(v).slice(0, 10); else v = rawOf(f, v); if (f.k === 'date' && !C.isDay(v)) return; if (v !== null) o[f.id] = v; }); if (!Object.keys(o).length) return; const full = blank(c, o), k = key(full); if (have.has(k)) return; have.add(k); nw.push(Object.assign({ id: uid(), t: Date.now() + nw.length }, full)); });
    if (!nw.length) { if (tell) note('Nothing new in that'); return; }
    change(tell ? C.plural(nw.length, K.one) + ' brought in' : '', () => { S.e[c] = S.e[c].concat(nw); }, !tell);
  }
  function copyAll() {
    const out = []; for (const c in P.keep) { const l = cx.all(c); if (!l.length) continue; const fs = P.keep[c].fields.filter((f) => f.k !== 'photo'); out.push(C.capital(P.keep[c].many), fs.map((f) => f.label).join('\\t')); l.forEach((x) => out.push(fs.map((f) => plain(C.show(C.get(x, f.id, cx), f.k === 'at' || f.k === 'start' || f.k === 'stop' ? 'day' : '', cx, (C.fieldKind(f, P, c, []) || {}).f)).replace(/\\s+/g, ' ')).join('\\t'))); out.push(''); }
    if (!out.length) return note('There is nothing to copy yet'); const text = out.join('\\n'); let ok = false; const ta = doc.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; doc.body.appendChild(ta); ta.select(); try { ok = doc.execCommand('copy'); } catch (e) { ok = false; } ta.remove();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => note('Copied'), () => note(ok ? 'Copied' : 'It could not be copied here')); else note(ok ? 'Copied' : 'It could not be copied here');
  }

  /* ================================================================== start */
  let sx = null, sy = 0, sk = ''; // a swipe across a week or a month goes to the one before or after
  doc.addEventListener('touchstart', (e) => { const w = e.target.closest && e.target.closest('[data-swipe]'); sx = null; if (w) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; sk = w.getAttribute('data-swipe'); } }, { passive: true });
  doc.addEventListener('touchend', (e) => { if (sx === null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return; const n = dx < 0 ? 1 : -1; if (U[sk] + n > 0) return; if (sk === 'month') lookMonth(n); else lookWeek(n); }, { passive: true });
  shell(); newCx();
  // What they typed in or pasted while it was made says which list it is for (placeRows in src/lib/plans.ts). Without that it went to the
  // first one there is, and what did not fit there was gone (22 December 2026).
  if (Array.isArray(host.imported)) { const c = Object.keys(P.keep).find((q) => P.keep[q].import) || Object.keys(P.keep)[0]; if (fresh) host.imported.forEach((r) => { if (r && Array.isArray(r.rows)) take(typeof r.to === 'string' && C.own(P.keep, r.to) ? r.to : c, r.rows, false); }); }
  // Its settings are drawn at the start too: the kit puts the app's own card before the first group it finds there, and with none yet that
  // was Report and Remove, at the foot (22 December 2026).
  P.screens.forEach((s) => draw(s.id)); drawSet(); UI.show('s-' + P.screens[0].id); fit();
  addEventListener('resize', fit); if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fit); // its own type can arrive a moment after the first drawing
  // Clocks: every second while something is being timed, else three times a minute; and a new day starts by itself.
  let beat = 0; setInterval(() => { if (doc.hidden) return; if (PL) return pages(); beat++; const live = Object.keys(P.keep).some((c) => P.keep[c].fields.some((f) => f.k === 'stop') && running(c)); if (live || beat % 20 === 0) paint(); }, 1000);
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden) paint(); });
  window.PLAN = { state: () => JSON.parse(JSON.stringify(S)), open: open }; // for the tests: what is saved, and a way to a screen
})();
`,y=`/* The plan engine's looks (22 December 2026). The engine (engine.js) draws the same blocks for every description; how they
   look comes from here, by a handful of words in the description's "look": frame, nav, rows, heads, charts, corners, edge,
   pattern, align, weight, density, font and colours. Each word changes the bones of the page (where the lead sits, how a
   list is built, how a heading is set), not only its colour, so two apps with the same blocks need not look like sisters.
   Everything here sits on kit/v1, whose own styles are in a layer, so what is said here wins. */

:root { --second: var(--accent); --band: var(--accent); --num: 700; --lh: 1; --tight: -.035em; --at: var(--accent); }
.ui-app { background: var(--bg); }
.pl-in { min-height: 100%; display: flex; flex-direction: column; }
.pl-scr .ui-scroll { padding-bottom: calc(28px + var(--safe-bottom)); }
.pl-scr.has-tabbar .ui-scroll { padding-bottom: calc(92px + var(--safe-bottom)); }
.pl-body { padding: 0 var(--side); }
.pl-b { margin-top: var(--gap-out); position: relative; }
.pl-body > .pl-b:first-child { margin-top: 26px; }
.pl-lead + .pl-body:empty { display: none; }

/* ---------- the top of a screen ---------- */
.pl-lead { position: relative; }
.pl-leadin { position: relative; z-index: 1; padding: calc(var(--safe-top) + 14px) var(--side) 0; }
.in-strip .pl-leadin { padding-top: 6px; }
.pl-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; min-height: 44px; }
.pl-tt { min-width: 0; flex: 1; }
.pl-date { margin: 2px 0 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.pl-acts { display: flex; gap: 8px; flex: none; }
.pl-acts .ui-roundbtn { background: var(--fill); box-shadow: none; width: 44px; height: 44px; }
.in-strip .pl-top.gear-only .pl-acts { display: none; }
.in-strip .pl-top.no-title.gear-only { display: none; }
.pl-top.no-title { min-height: 0; }
.pl-topnav { margin: 10px 0 0; }
.pl-topnav .ui-seg button { height: 36px; font-size: 15px; }
.pl-lead .pl-b { margin-top: 22px; }
.pl-lead .pl-top + .pl-b { margin-top: 18px; }
.pl-lead.is-page .pl-leadin { padding-top: 0; }
.pl-back { padding-top: 14px; display: flex; }
.ui-screen > .ui-nav { background: var(--bg); }

/* With no title, the round buttons take the corner and the lead starts beside them; a drawing on the right makes room. */
.pl-lead:not(.is-page) .pl-top.no-title:not(.gear-only) { position: relative; z-index: 3; height: 0; justify-content: flex-end; top: calc(var(--side) - 14px); } .in-strip .pl-lead:not(.is-page) .pl-top.no-title:not(.gear-only) { top: calc(var(--side) - 6px); }
.pl-corner { position: relative; z-index: 3; height: 0; } .pl-corner .pl-top { height: 0; padding: calc(var(--safe-top) + var(--side)) var(--side) 0; } .pl-corner .pl-tt { display: none; } .pl-corner .pl-acts { flex: 1; justify-content: space-between; }
.pl-top.no-title:not(.gear-only) .pl-tt { display: none; } .pl-top.no-title:not(.gear-only) ~ .pl-two > .pl-art { margin-top: 50px; }

/* ---------- headings of parts: big | small | rule ---------- */
.pl-h { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.pl-h h2 { margin: 0; font: 700 22px/28px var(--ui-display); letter-spacing: -.018em; min-width: 0; }
.pl-hb { flex: none; display: inline-flex; align-items: center; gap: 3px; min-height: 44px; margin: -8px 0; font: 600 15px/20px var(--ui-font); color: var(--at); }
.pl-hb svg.ui-i { width: 17px; height: 17px; stroke-width: 2.4; }
.pl-hr { flex: none; font: 400 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.pl-hr small { font-size: 1em; }
[data-heads="small"] .pl-h h2 { font: 600 15px/20px var(--ui-font); letter-spacing: -.005em; color: var(--ink2); }
[data-heads="small"] .pl-h { margin-bottom: 8px; }
[data-heads="rule"] .pl-h { border-top: 2px solid var(--ink); padding-top: 8px; margin-bottom: 8px; }
[data-heads="rule"] .pl-h h2 { font: 700 17px/22px var(--ui-display); letter-spacing: -.01em; }

.ui-tab.on { color: var(--at); } .ui-tabbar svg { pointer-events: none; }
.pl-lab { margin: 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.pl-sub { margin: 0; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.pl-none { margin: 0; font: 400 17px/24px var(--ui-font); color: var(--ink2); }

/* ---------- one number, as big as it can be ---------- */
.pl-num { margin: 0; font-family: var(--ui-display); font-weight: var(--num); font-size: 80px; line-height: 1; letter-spacing: var(--tight); font-variant-numeric: tabular-nums; color: var(--ink); white-space: nowrap; }
.pl-num small { font-size: 28px; font-weight: 600; letter-spacing: -.01em; margin-left: .12em; color: inherit; }
.pl-num small:first-child { margin: 0; } .pl-num.l3 small, .pl-ring .pl-num small { font-size: 22px; } .pl-num.l4 small, .pl-num.l5 small { font-size: 17px; } .pl-num.l2 { font-size: 68px; } .pl-num.l3 { font-size: 52px; } .pl-num.l4 { font-size: 38px; } .pl-num.l5 { font-size: 28px; }
.pl-num.is-words { white-space: normal; line-height: 1.12; text-wrap: balance; letter-spacing: -.02em; }
.pl-num.is-words.l4, .pl-num.is-words.l5 { font-size: 32px; }
.pl-big .pl-lab { margin-bottom: 6px; } .pl-big .pl-lab:has(+ .pl-num:not(.l2, .l3, .l4, .l5, .is-words)) { margin-bottom: 14px; } .pl-big .pl-sub { margin-top: 10px; } .pl-big .pl-meter { margin-top: 16px; }
.t-good .pl-num, .t-good.pl-say .pl-sayi { color: color-mix(in oklab, var(--good) 80%, var(--ink)); }
.t-warn .pl-num, .t-warn.pl-say .pl-sayi { color: color-mix(in oklab, var(--warn) 78%, var(--ink)); }
.t-bad .pl-num, .t-bad.pl-say .pl-sayi { color: color-mix(in oklab, var(--bad) 82%, var(--ink)); }

/* ---------- a bar that fills ---------- */
.pl-meter { height: 10px; border-radius: 5px; background: var(--fill2); overflow: hidden; }
.pl-meter i { display: block; height: 100%; border-radius: 5px; background: var(--accent); transition: width 520ms var(--ease); }
.pl-meter.over i, .pl-meter.t-bad i { background: var(--bad); } .pl-meter.t-good i { background: var(--good); } .pl-meter.t-warn i { background: var(--warn); }
.pl-mt .pl-lab { margin-bottom: 8px; }
.pl-mtx { display: flex; justify-content: space-between; gap: 12px; margin-top: 8px; font: 400 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.pl-mtx small { font-size: 1em; }

/* ---------- a ring ---------- */
.pl-ringw { display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
.pl-ring { position: relative; width: min(248px, 66vw); aspect-ratio: 1; display: grid; }
.pl-ring > * { grid-area: 1 / 1; }
.pl-ring svg { width: 100%; height: 100%; overflow: visible; transform: rotate(-90deg); }
.pl-ring.as-arc svg { transform: rotate(135deg); } .pl-ring.as-ticks svg { transform: none; }
.pl-ring circle { fill: none; stroke-linecap: round; } .pl-ring .t { stroke: var(--fill2); } .pl-ring .b { stroke: var(--accent); transition: stroke-dasharray 640ms var(--ease); }
.pl-ring line { stroke: var(--fill2); stroke-width: 3.4; stroke-linecap: round; transition: stroke 300ms linear; } .pl-ring line.on { stroke: var(--accent); }
.pl-ringin { place-self: center; display: grid; justify-items: center; gap: 4px; max-width: 74%; }
.pl-ring .pl-num { font-size: 56px; } .pl-ring .pl-num.l2 { font-size: 46px; } .pl-ring .pl-num.l3 { font-size: 36px; } .pl-ring .pl-num.l4, .pl-ring .pl-num.l5 { font-size: 28px; }
.t-warn .pl-ring .b { stroke: var(--warn); } .t-bad .pl-ring .b, .pl-ringw.over .pl-ring .b { stroke: var(--bad); } .t-good .pl-ring .b { stroke: var(--good); }

/* ---------- a count, as things ---------- */
.pl-marks .pl-lab { margin-bottom: 14px; } .pl-marks .pl-sub { margin-top: 16px; }
.pl-marks svg { display: block; width: 100%; overflow: visible; }
.as-tally path { fill: none; stroke: var(--line); stroke-width: 7; stroke-linecap: round; transition: stroke 300ms linear; }
.as-tally path.on { stroke: var(--ink); } .as-tally path.over { stroke: var(--bad); }
.pl-mk { display: flex; flex-wrap: wrap; gap: 8px; }
.pl-mk i { width: 30px; height: 30px; border-radius: 50%; background: var(--fill2); transition: background 300ms linear; } .pl-mk.many i { width: 16px; height: 16px; } .pl-mk.many { gap: 6px; }
.as-squares .pl-mk i { border-radius: min(var(--r-field), 6px); } .pl-mk i.on { background: var(--accent); } .pl-mk i.over { background: var(--bad); }

/* ---------- figures in a row ---------- */
.pl-figs { display: flex; }
.pl-fig { flex: 1; min-width: 0; } .pl-fig + .pl-fig { padding-left: 14px; margin-left: 14px; border-left: 1px solid var(--line); }
.pl-fig b { display: block; font-family: var(--ui-display); font-weight: var(--num); font-size: 28px; line-height: 32px; letter-spacing: -.02em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.pl-fig b small { font-size: 17px; font-weight: 600; letter-spacing: 0; }
.pl-fig span { display: block; margin-top: 2px; font: 400 13px/17px var(--ui-font); color: var(--ink2); text-wrap: balance; }
.pl-figs.is-long .pl-fig { flex: 1 1 auto; } .pl-figs.n4 .pl-fig b, .pl-figs.is-long .pl-fig b { font-size: 22px; line-height: 28px; } .pl-figs.is-xlong .pl-fig b { font-size: 17px; line-height: 24px; } .pl-figs.n4:not(.as-rows) .pl-fig + .pl-fig, .pl-figs.n5:not(.as-rows) .pl-fig + .pl-fig { padding-left: 10px; margin-left: 10px; }
.pl-figs.as-rows { display: block; } .pl-figs.as-rows .pl-fig { display: flex; flex-direction: row-reverse; align-items: baseline; justify-content: space-between; gap: 16px; padding: 10px 0; margin: 0; border: 0; border-top: 1px solid var(--line); }
.pl-figs.as-rows .pl-fig:last-child { border-bottom: 1px solid var(--line); } .pl-figs.as-rows .pl-fig b { font-size: 20px; line-height: 24px; } .pl-figs.as-rows .pl-fig span { margin: 0; font-size: 17px; line-height: 22px; } .pl-figs.as-rows .pl-fig span::first-letter { text-transform: uppercase; }

/* ---------- what matters now ---------- */
.pl-say { display: flex; align-items: center; gap: 12px; } .pl-say + .pl-say { margin-top: 14px; }
.pl-say p { margin: 0; flex: 1; font: 500 17px/23px var(--ui-font); }
.pl-sayi { flex: none; width: 24px; display: grid; place-items: center; color: var(--ink2); }
.pl-saydo { flex: none; min-height: 36px; padding: 0 16px; border-radius: var(--r-btn); background: var(--fill); font: 600 15px/20px var(--ui-font); }
.pl-tip { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; } .pl-tip p { margin: 0; } .pl-tip b { display: block; font: 600 17px/23px var(--ui-font); } .pl-tip span { display: block; margin-top: 2px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.pl-more { flex: none; min-height: 28px; font: 600 15px/20px var(--ui-font); color: var(--at); }

/* ---------- buttons ---------- */
.pl-btns { display: flex; gap: 10px; } .pl-btns.as-stack, .pl-btns.as-big, .pl-btns.is-long { flex-direction: column; }
.pl-btn { position: relative; flex: 1; min-width: 0; min-height: 50px; padding: 0 16px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border-radius: var(--r-btn); background: var(--accent); color: var(--accent-ink); font: 600 17px/22px var(--ui-font); transition: transform var(--t-tick) var(--ease), opacity var(--t-tick) linear, background 240ms linear; }
.pl-btn:active, .pl-tap:active, .pl-saydo:active, .pl-addrow:active, .pl-choose:active { transform: scale(.97); transition-duration: 60ms; }
.pl-btn.is-cool { background: var(--fill); color: var(--ink); } .pl-btn .pl-btl { white-space: nowrap; }
.pl-btn small { font: 400 13px/17px var(--ui-font); opacity: .86; }
.pl-btn.big { min-height: 58px; width: 100%; font-size: 20px; }
.pl-btns.as-stack .pl-btn, .pl-btns.as-big .pl-btn, .pl-btns.is-long .pl-btn { width: 100%; flex: none; }
/* thumb buttons: tall, one-handed, in a row at the bottom of the screen */
.pl-btns.as-round .pl-btn { flex-direction: column; gap: 5px; min-height: 112px; border-radius: 30px; font: 600 20px/24px var(--ui-font); padding: 12px 6px; } .pl-btns.as-round .pl-btn svg.ui-i { width: 28px; height: 28px; } .pl-btns.as-round .pl-btn small { text-align: center; }
.pl-dock { flex: none; position: relative; z-index: 3; padding: 12px var(--side) calc(18px + var(--safe-bottom)); background: var(--bg); }
.pl-dock .pl-b + .pl-b { margin-top: 12px; } .pl-dock .pl-b:first-child, .pl-dock .pl-b { margin-top: 0; }
.pl-links { display: block; } .pl-link { display: flex; width: 100%; align-items: center; gap: 14px; text-align: left; padding: 14px 0; border-top: 1px solid var(--line); } .pl-link:last-child { border-bottom: 1px solid var(--line); }
.pl-link > svg.ui-i:first-child { width: 24px; height: 24px; color: var(--at); } .pl-link span { flex: 1; min-width: 0; } .pl-link b { display: block; font: 600 17px/22px var(--ui-font); } .pl-link small { display: block; font: 400 15px/20px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.ui-chev { color: var(--ink3); width: 15px !important; height: 15px !important; stroke-width: 2.4 !important; flex: none; }
.pl-link:active, .pl-rowb:active { opacity: .55; }
/* one tap writes one down */
.pl-taps { display: grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: 10px; }
.pl-tap { position: relative; min-height: 88px; padding: 12px; text-align: left; border-radius: var(--r-card); background: color-mix(in oklab, var(--h) 16%, var(--surface)); display: flex; flex-direction: column; justify-content: space-between; transition: transform var(--t-tick) var(--ease); }
.pl-tap b { font-family: var(--ui-display); font-weight: var(--num); font-size: 28px; line-height: 30px; letter-spacing: -.02em; font-variant-numeric: tabular-nums; } .pl-tap span { font: 500 15px/19px var(--ui-font); } .pl-tap svg.ui-i { position: absolute; top: 12px; right: 12px; width: 18px; height: 18px; color: var(--ink2); }

/* ---------- a week ---------- */
.pl-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); touch-action: pan-y; margin: 0 -5px; }
.pl-wd { min-height: 62px; } .pl-wd > b { color: var(--ink2); font-weight: 500; }
.pl-wd.fut { opacity: 1; } .pl-wd.fut i, .pl-wd.fut > b { color: var(--ink3); }
.pl-week.as-bars .pl-wd { gap: 6px; } .pl-wbar { height: 64px; width: 100%; display: flex; align-items: flex-end; justify-content: center; } .pl-wbar em { width: 62%; background: color-mix(in oklab, var(--accent) 42%, var(--bg)); border-radius: 5px; transition: height 520ms var(--ease); }
.pl-week.as-bars .pl-wd.sel .pl-wbar em { background: var(--accent); } .pl-week.as-bars i { font: 500 13px/16px var(--ui-font); font-style: normal; font-variant-numeric: tabular-nums; }
.pl-wdot { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: transparent; box-shadow: inset 0 0 0 1.5px var(--line); } .pl-wdot i { font: 600 15px/1 var(--ui-font); font-style: normal; font-variant-numeric: tabular-nums; }
.pl-wdot.ok { background: var(--accent); box-shadow: none; } .pl-wdot.ok i { color: var(--accent-ink); } .pl-wdot.some { background: var(--accent-soft); box-shadow: none; } .pl-wdot.hi { background: var(--bad-soft); box-shadow: none; } .pl-wdot.hi i { color: color-mix(in oklab, var(--bad) 80%, var(--ink)); }
.pl-week.as-dots .pl-wd.sel .pl-wdot { outline: 2px solid var(--ink); outline-offset: 2px; }

/* ---------- a month ---------- */
.pl-mover { display: flex; align-items: center; justify-content: space-between; margin: 0 -10px 6px; } .pl-mover b { font: 600 17px/22px var(--ui-font); } .pl-mover .ui-iconbtn { width: 44px; height: 44px; } .pl-mover .ui-iconbtn[disabled] { opacity: .3; }
.pl-mw, .pl-mg { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); } .pl-mw i { font: 500 12px/16px var(--ui-font); font-style: normal; text-align: center; color: var(--ink3); padding-bottom: 6px; }
.pl-md { position: relative; min-height: 46px; display: grid; place-items: center; font-variant-numeric: tabular-nums; } .pl-md i { font: 500 15px/1 var(--ui-font); font-style: normal; } .pl-md.fut i { color: var(--ink3); }
.as-dots .pl-md i, .as-heat .pl-md i { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; } .as-dots .pl-md.on i { background: var(--accent); color: var(--accent-ink); font-weight: 600; } .as-dots .pl-md.today i { box-shadow: inset 0 0 0 1.5px var(--ink); }
.as-heat .pl-mg { gap: 3px; } .as-heat .pl-md i { width: 100%; height: 44px; border-radius: min(var(--r-field), 8px); background: var(--fill); } .as-heat .pl-md.on i { background: color-mix(in oklab, var(--accent) calc(var(--q) * 60%), var(--bg)); } .as-heat .pl-md.today i { box-shadow: inset 0 0 0 2px var(--ink); } .as-heat .pl-md.fut i { background: transparent; }
/* money and numbers: one table of cells with shared lines, the amount in each */
.as-money .pl-mg, .as-number .pl-mg { gap: 1px; padding: 1px; background: var(--line); } .as-money .pl-mw, .as-number .pl-mw { gap: 1px; padding: 0 1px; }
.as-money .pl-md, .as-number .pl-md { min-height: 56px; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 8px; padding-top: 8px; background: var(--bg); }
.as-money .pl-md i, .as-number .pl-md i { font: 400 13px/14px var(--ui-font); color: var(--ink2); } .as-money .pl-md.fut i, .as-number .pl-md.fut i { color: var(--ink3); }
.as-money .pl-md b, .as-number .pl-md b { font: 600 15px/18px var(--ui-font); letter-spacing: -.03em; white-space: nowrap; }
.as-money .pl-md.up { background: color-mix(in oklab, var(--good) calc(var(--q) * 62%), var(--bg)); } .as-money .pl-md.down { background: color-mix(in oklab, var(--bad) calc(var(--q) * 56%), var(--bg)); } .as-money .pl-md.up i, .as-money .pl-md.down i, .as-number .pl-md.on i { color: var(--ink); }
.as-number .pl-md.on { background: color-mix(in oklab, var(--accent) calc(var(--q) * 60%), var(--bg)); } .as-money .pl-md.today, .as-number .pl-md.today { box-shadow: inset 0 0 0 2px var(--ink); }

/* ---------- charts ---------- */
.pl-nochart { margin: 0; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.pl-chart { --gap: 7px; padding-top: 14px; } .pl-plot { position: relative; display: flex; gap: var(--gap); border-bottom: 1px solid var(--line); }
.pl-col { position: relative; flex: 1; min-width: 0; } .pl-col i { position: absolute; left: 0; right: 0; min-height: 0; display: flex; flex-direction: column-reverse; overflow: hidden; border-radius: 6px 6px 0 0; background: color-mix(in oklab, var(--accent) 52%, var(--bg)); transition: height 520ms var(--ease), bottom 520ms var(--ease), top 520ms var(--ease); }
.pl-col.now i { background: var(--accent); } .pl-col.neg i { border-radius: 0 0 6px 6px; background: var(--bad); } .has-neg .pl-col i { background: var(--good); } .has-neg .pl-col.neg i { background: var(--bad); } .pl-col.over i { background: var(--bad); }
.pl-col em { display: block; min-height: 0; } .pl-col em + em { border-bottom: 1.5px solid var(--bg); }
[data-charts="square"] .pl-col i { border-radius: 0; } [data-charts="square"] .pl-chart { --gap: 3px; } [data-charts="thin"] .pl-col i { left: 50%; right: auto; width: 6px; margin-left: -3px; border-radius: 3px; }
.pl-goal { position: absolute; left: 0; right: 0; border-top: 1.5px dashed var(--ink3); font-style: normal; z-index: 1; pointer-events: none; } .pl-goal.is-top { border-top: 1px solid var(--line); } .pl-goal span { position: absolute; right: 0; bottom: 3px; font: 500 12px/16px var(--ui-font); color: var(--ink2); background: var(--bg); padding: 0 4px; }
.pl-zero { position: absolute; left: 0; right: 0; border-top: 1px solid var(--ink3); }
.pl-xs { display: flex; gap: var(--gap, 7px); margin-top: 6px; } .pl-xs span { flex: 1; min-width: 0; display: flex; justify-content: center; white-space: nowrap; font: 500 12px/16px var(--ui-font); color: var(--ink2); } .pl-chart .pl-xs span:last-child { justify-content: safe center; direction: rtl; unicode-bidi: plaintext; }
.pl-legend { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 12px; } .pl-legend span { display: inline-flex; align-items: center; gap: 6px; font: 400 13px/18px var(--ui-font); color: var(--ink2); } .pl-legend i { width: 9px; height: 9px; border-radius: 3px; }
.pl-line svg { display: block; width: 100%; overflow: visible; } .pl-line text { fill: var(--ink2); font: 500 12px var(--ui-font); font-variant-numeric: tabular-nums; } .pl-line .g { stroke: var(--line); stroke-width: 1; } .pl-line .goal { stroke: var(--ink3); stroke-width: 1.5; stroke-dasharray: 5 5; } .pl-line .band { fill: var(--accent); opacity: .12; }
.pl-line .ln { fill: none; stroke: var(--accent); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; } .pl-line .fill { fill: var(--accent); opacity: .14; } .pl-line .pt { fill: var(--bg); stroke: var(--accent); stroke-width: 1.5; } .pl-line .end { fill: var(--accent); stroke: var(--bg); stroke-width: 2; }
/* from and to on a clock, one column a day */
.pl-range { margin-right: -4px; } .pl-rplot { position: relative; } .pl-rl { position: absolute; left: 32px; right: 0; border-top: 1px solid var(--line); font-style: normal; } .pl-rl span { position: absolute; left: -32px; top: -8px; font: 500 12px/16px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.pl-rcols { position: absolute; inset: 0 0 0 32px; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); } .pl-rcol { position: relative; } .pl-rcol i { position: absolute; left: 50%; width: min(22px, 70%); transform: translateX(-50%); border-radius: 11px; background: color-mix(in oklab, var(--accent) 58%, var(--bg)); transition: top 520ms var(--ease), height 520ms var(--ease); } .pl-rcol.now i { background: var(--accent); } button.pl-rcol:active { opacity: .6; }
.pl-rx { margin-left: 32px; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 0; margin-top: 8px; }
.pl-hsay { margin: 0 0 12px; font: 400 17px/23px var(--ui-font); }
.pl-hrs { display: flex; align-items: flex-end; gap: 3px; height: 72px; } .pl-hrs i { flex: 1; background: color-mix(in oklab, var(--accent) 34%, var(--bg)); border-radius: 3px 3px 0 0; } .pl-hrs i.on { background: var(--accent); }
.pl-hx { display: flex; justify-content: space-between; margin-top: 6px; font: 500 12px/16px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.pl-rib { position: relative; height: 26px; border-radius: 8px; background: var(--fill); overflow: hidden; } .pl-rib + .pl-rib { margin-top: 6px; } .pl-rib i { position: absolute; top: 0; bottom: 0; border-radius: 3px; min-width: 4px; } .pl-rib u { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: var(--ink); }

/* ---------- lists: lines | cards | group | tiles | index | table ---------- */
.pl-find { display: flex; align-items: center; gap: 8px; height: 44px; margin-bottom: 12px; padding: 0 12px; border-radius: var(--r-field); background: var(--fill); } .pl-find svg.ui-i { color: var(--ink2); width: 19px; height: 19px; } .pl-find input { flex: 1; min-width: 0; align-self: stretch; border: 0; outline: 0; background: none; color: var(--ink); -webkit-appearance: none; appearance: none; } .pl-find input::placeholder { color: var(--ink2); opacity: 1; }
.pl-chips { margin-bottom: 10px !important; }
/* the kit measures where a row of chips starts, and a page still sliding in gives it the wrong answer: ours is fixed */
.pl-scr .ui-chips.scroll { padding-left: var(--side) !important; padding-right: var(--side) !important; }
.pl-row { display: flex; align-items: stretch; gap: 0; position: relative; }
.pl-rowb { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; min-height: 52px; padding: var(--row-pad) 0; text-align: left; transition: opacity var(--t-tick) linear; }
.pl-rm { flex: 1; min-width: 0; display: block; } .pl-rt { display: block; font: 500 17px/22px var(--ui-font); text-wrap: balance !important; } .pl-rs { display: block; margin-top: 1px; font: 400 15px/20px var(--ui-font); color: var(--ink2); text-wrap: pretty !important; } .pl-rs small, .pl-rt small, .pl-rv small { font-size: 1em; }
.pl-rv { flex: none; font: 500 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.pl-rowb.has-bar { flex-wrap: wrap; row-gap: 9px; } .pl-rowb > .pl-meter { flex: 0 0 100%; height: 7px; }
.pl-star { display: inline-block; margin-left: 8px; font: 600 13px/18px var(--ui-font); font-style: normal; color: color-mix(in oklab, var(--second) 72%, var(--ink)); }
.pl-tick { flex: none; width: 44px; display: grid; align-items: center; justify-items: start; } .pl-tick span { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 2px var(--ink3); transition: background var(--t-tick) linear, transform var(--t-row) var(--ease); } .pl-tick svg.ui-i { width: 17px; height: 17px; stroke-width: 2.8; opacity: 0; color: var(--accent-ink); }
.pl-tick.on span { background: var(--accent); box-shadow: none; } .pl-tick.on svg.ui-i { opacity: 1; } .pl-tick:active span { transform: scale(.86); }
[data-corners="sharp"] .pl-tick span { border-radius: 4px; }
.pl-row.is-done .pl-rt { color: var(--ink2); }
.pl-mark { flex: none; display: grid; place-items: center; width: 38px; height: 38px; } .pl-mark.let { border-radius: var(--r-chip); background: color-mix(in oklab, var(--h) 22%, var(--surface)); font: 700 17px/1 var(--ui-display); color: color-mix(in oklab, var(--h) 52%, var(--ink)); } .pl-mark.dot { width: 12px; } .pl-mark.dot::before { content: ""; width: 12px; height: 12px; border-radius: 50%; background: var(--h); } .pl-mark.ico { width: 26px; color: var(--at); } .pl-mark.no { font: 700 20px/1 var(--ui-display); font-variant-numeric: tabular-nums; } .pl-mark.pho img { width: 46px; height: 46px; border-radius: min(var(--r-field), 10px); object-fit: cover; display: block; } .pl-mark.pho { width: 46px; height: 46px; } .pl-mark.rng circle { fill: none; stroke-width: 4; } .pl-mark.rng .t { stroke: var(--fill2); } .pl-mark.rng .b { stroke: var(--accent); stroke-linecap: round; } .pl-mark.rng svg { width: 36px; height: 36px; transform: rotate(-90deg); }
/* a row has a fill only while it is being swiped: at rest its words sit on the page, not in a box of their own */
.pl-sw { overflow: hidden; } .pl-sw .ui-swipe-row { background: transparent; } .pl-sw.is-sw .ui-swipe-row { background: var(--bg); }
.pl-rows.as-lines > * + *::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 1px; background: var(--line); z-index: 2; }
.pl-rows.as-lines > * { position: relative; }
.pl-rows.as-group { background: var(--surface); border-radius: var(--r-list); overflow: hidden; } .pl-rows.as-group .is-sw .ui-swipe-row { background: var(--surface); } .pl-rows.as-group .pl-row { padding: 0 16px; } .pl-rows.as-group > * { position: relative; } .pl-rows.as-group > * + *::before { content: ""; position: absolute; top: 0; left: 16px; right: 0; height: 1px; background: var(--line); z-index: 2; }
.pl-rows.as-cards { display: grid; gap: 10px; } .pl-rows.as-cards > * { border-radius: var(--r-card); } .pl-rows.as-cards .pl-row { background: var(--surface); padding: 4px 16px; border-radius: var(--r-card); } .pl-rows.as-cards .pl-rowb { min-height: 60px; }  .pl-rows.as-cards .pl-rt { font: 600 17px/22px var(--ui-display); letter-spacing: -.01em; }
.pl-rows.as-tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } .pl-rows.as-tiles .pl-row { background: var(--surface); border-radius: var(--r-card); height: 100%; } .pl-rows.as-tiles .pl-rowb { flex-direction: column; align-items: flex-start; justify-content: flex-start; padding: 14px; gap: 8px; } .pl-rows.as-tiles .pl-rm { width: 100%; } .pl-rows.as-tiles .ui-chev { display: none; } .pl-rows.as-tiles .pl-tick { order: 2; margin: 0; } .pl-rows.as-tiles > .ui-swipe { border-radius: var(--r-card); }
/* a book's index: a name, dots, and where to find it */
.pl-rows.as-index .pl-rowb { min-height: 44px; padding: 7px 0; gap: 8px; align-items: baseline; } .pl-rows.as-index .pl-rm { display: flex; align-items: baseline; gap: 8px; } .pl-rows.as-index .pl-rt { flex: none; max-width: calc(100% - 26px); font-size: 20px; line-height: 24px; font-weight: 400; } .pl-rows.as-index .pl-rm::after { content: ""; flex: 1; min-width: 16px; border-bottom: 1.5px dotted var(--ink3); transform: translateY(-4px); } .pl-rows.as-index .pl-rs { display: none; } .pl-rows.as-index .pl-rv { font-size: 17px; color: var(--ink2); } .pl-rows.as-index .ui-chev { display: none; } .pl-rows.as-index .is-done .pl-rt { color: var(--ink); font-weight: 700; } .pl-rows.as-index .pl-tick { align-self: center; }
.pl-rows.as-table .pl-rowb { min-height: 44px; padding: 8px 0; } .pl-rows.as-table .pl-rt { font: 500 15px/20px var(--ui-font); } .pl-rows.as-table .pl-rs { font-size: 13px; line-height: 17px; } .pl-rows.as-table .pl-rv { font-size: 15px; font-weight: 600; } .pl-rows.as-table > * { position: relative; } .pl-rows.as-table > * + *::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 1px; background: var(--line); z-index: 2; } .pl-rows.as-table { border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.pl-group + .pl-group { margin-top: 24px; } .pl-gh { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 4px 0 6px; } .pl-gh h3 { margin: 0; font: 600 15px/20px var(--ui-font); } .pl-gh span { font: 400 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; } .pl-gh span small { font-size: 1em; }
.pl-addrow { display: flex; align-items: center; gap: 10px; min-height: 48px; margin-top: 8px; font: 600 17px/22px var(--ui-font); color: var(--at); transition: transform var(--t-tick) var(--ease); transform-origin: left center; } .pl-addrow svg.ui-i { width: 20px; height: 20px; stroke-width: 2.3; }
.pl-all { display: block; min-height: 44px; margin-top: 4px; font: 600 15px/20px var(--ui-font); color: var(--at); }
.pl-empty { padding: 6px 0 4px; } .pl-empty p { margin: 0; font: 400 17px/24px var(--ui-font); color: var(--ink2); } .pl-empty .pl-art { width: 132px; margin-bottom: 14px; }
.pl-new { animation: pl-in 320ms var(--ease) both; } @keyframes pl-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }

/* ---------- most first ---------- */
.pl-top1 { display: grid; grid-template-columns: 1fr auto; gap: 5px 12px; align-items: baseline; padding: 7px 0; } .pl-top1 span { font: 500 17px/22px var(--ui-font); min-width: 0; } .pl-top1 b { font: 600 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; } .pl-top1 i { grid-column: 1 / -1; height: 7px; border-radius: 4px; background: var(--fill); overflow: hidden; } .pl-top1 em { display: block; height: 100%; border-radius: 4px; min-width: 4px; }
.pl-pie { display: grid; grid-template-columns: minmax(0, 132px) minmax(0, 1fr); gap: 20px; align-items: center; } .pl-pie svg { width: 100%; transform: rotate(-90deg); } .pl-pie p { margin: 0; display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: 8px; align-items: center; padding: 4px 0; font: 400 15px/20px var(--ui-font); } .pl-pie p i { width: 10px; height: 10px; border-radius: 3px; } .pl-pie p b { font-weight: 600; font-variant-numeric: tabular-nums; }

/* ---------- a score table ---------- */
.pl-tr { display: grid; grid-template-columns: 18px minmax(0, 1fr) repeat(var(--n), 24px) 38px; align-items: center; gap: 0 2px; width: 100%; min-height: 48px; text-align: left; border-top: 1px solid var(--line); font-variant-numeric: tabular-nums; } .pl-tr > * { text-align: center; } .pl-th { min-height: 28px; border: 0; } .pl-th span { font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.pl-tn { text-align: left !important; overflow-wrap: anywhere; font: 600 17px/20px var(--ui-font); padding-right: 6px; } .pl-tp { font: 500 15px/20px var(--ui-font); color: var(--ink2); text-align: left !important; } .pl-tr b { font: 700 20px/24px var(--ui-display); text-align: right; } .pl-tr > span:not(.pl-tn):not(.pl-tp) { font-size: 15px; } .pl-tr .nil { color: var(--ink2); } .pl-tr .dbl { height: 24px; display: grid; place-items: center; border-radius: 6px; background: var(--accent); color: var(--accent-ink); font-weight: 700; } button.pl-tr:active { opacity: .6; }
.is-ghost + .pl-empty { padding-top: 16px; } .pl-tr > span.dbl:not(.pl-tn) { margin: 0 -1px; } .pl-tr > span.dbl.nil:not(.pl-tn) { color: var(--accent-ink); font-size: 13px; } .pl-rounds { margin-top: 20px; } .pl-rounds .ui-chips { margin-top: 4px; } .pl-rchip.is-in { background: var(--accent-soft); color: color-mix(in oklab, var(--accent) 60%, var(--ink)); }
.pl-sc { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 60px; border-top: 1px solid var(--line); } .pl-sc:first-child { border: 0; } .pl-sc > span { font: 500 17px/22px var(--ui-font); min-width: 0; } .pl-sc em { display: block; font: 600 13px/17px var(--ui-font); font-style: normal; color: var(--at); }
.pl-qs { display: inline-flex; align-items: center; gap: 6px; flex: none; } .pl-qs b { min-width: 40px; text-align: center; font: 700 20px/24px var(--ui-display); font-variant-numeric: tabular-nums; }
.pl-telly { position: fixed; inset: 0; z-index: 80; background: var(--bg); color: var(--ink); display: flex; flex-direction: column; padding: calc(16px + var(--safe-top)) 24px calc(16px + var(--safe-bottom)); opacity: 0; transition: opacity 220ms linear; } .pl-telly.is-in { opacity: 1; } .pl-tvh { display: flex; align-items: center; justify-content: space-between; } .pl-tvh b { font: 700 28px/34px var(--ui-display); }
.pl-tvl { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; } .pl-tvl div { flex: 1; max-height: 120px; display: grid; grid-template-columns: 1.2em 1fr auto; gap: 14px; align-items: center; border-top: 1px solid var(--line); font: 700 clamp(17px, min(calc(46vh / var(--n)), 6.2vw), 72px)/1.1 var(--ui-display); } .pl-tvl div:first-child { border: 0; } .pl-tvl i { font-style: normal; color: var(--ink2); } .pl-tvl .first b, .pl-tvl .first i { color: var(--at); }

/* ---------- a week to fill ---------- */
.pl-dr { position: relative; } .pl-dr + .pl-dr { border-top: 1px solid var(--line); } .pl-db { display: flex; width: 100%; align-items: center; gap: 14px; min-height: 58px; text-align: left; } .pl-db:active { opacity: .6; }
.pl-dd { flex: none; width: 44px; text-align: center; } .pl-dd b { display: block; font: 500 13px/16px var(--ui-font); color: var(--ink2); } .pl-dd i { display: block; font: 700 22px/26px var(--ui-display); font-style: normal; font-variant-numeric: tabular-nums; } .pl-dr.today .pl-dd { background: var(--accent); border-radius: min(var(--r-btn), 12px); padding: 3px 0; } .pl-dr.today .pl-dd b, .pl-dr.today .pl-dd i { color: var(--accent-ink); }
.pl-dr.past .pl-rt, .pl-dr.past .pl-dd i { color: var(--ink2); } .pl-db.is-empty .pl-rt { color: var(--ink2); font-weight: 400; } .pl-db.is-empty svg.ui-i { color: var(--ink2); width: 20px; height: 20px; } .pl-days > .pl-btns { margin-top: 18px; }
.pl-plan .pl-dr { display: flex; gap: 10px; align-items: flex-start; padding: 8px 0; } .pl-plan .pl-dd { padding: 3px 0; } .pl-pjs { flex: 1; min-width: 0; } .pl-pjs .pl-rowb { min-height: 48px; padding: 4px 0; } .pl-pjs .pl-pno { margin: 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); min-height: 48px; display: flex; align-items: center; } .pl-padd { flex: none; width: 44px; height: 48px; display: grid; place-items: center; color: var(--at); }

/* ---------- today's few, and a guided session ---------- */
.pl-pick { display: flex; align-items: center; gap: 4px; min-height: 64px; padding: 10px 0; position: relative; } .pl-pick + .pl-pick { border-top: 1px solid var(--line); } .pl-pick .pl-rm { padding-left: 2px; } .pl-why { display: block; margin-top: 3px; font: 500 13px/18px var(--ui-font); color: color-mix(in oklab, var(--at) 82%, var(--ink)); } .pl-pick .pl-rv { font-size: 15px; color: var(--ink2); padding-left: 8px; } .pl-play { flex: none; width: 44px; height: 44px; margin-left: 8px; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: color-mix(in oklab, var(--accent) 80%, var(--ink)); } .pl-play svg.ui-i { width: 18px; height: 18px; } .pl-play:active { transform: scale(.92); } .pl-pick.is-done .pl-rt { color: var(--ink2); } .pl-well { margin: 12px 0 0; font: 600 17px/23px var(--ui-font); color: color-mix(in oklab, var(--good) 74%, var(--ink)); }
.pl-picks.as-cards { display: grid; gap: 10px; } .pl-picks.as-cards .pl-pick { background: var(--surface); border: 0; border-radius: var(--r-card); padding: 12px 14px 12px 16px; }
.pl-steps { list-style: none; margin: 12px 0 0; padding: 0; } .pl-steps li + li { border-top: 1px solid var(--line); } .pl-step { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 62px; padding: 10px 0; text-align: left; } .pl-step:active { opacity: .6; } .pl-sn { flex: none; width: 28px; font: 700 22px/28px var(--ui-display); color: var(--at); font-variant-numeric: tabular-nums; }

/* ---------- on the way ---------- */
.pl-gn { margin: 0 0 10px; font: 400 17px/23px var(--ui-font); } .pl-gn b { font-weight: 700; } .pl-gs { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); margin-top: 16px; } .pl-gs span { display: grid; justify-items: center; gap: 6px; } .pl-gs i { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); font: 600 13px/1 var(--ui-font); font-style: normal; color: var(--ink2); } .pl-gs .on i { background: var(--accent); color: var(--accent-ink); } .pl-gs .next i { background: transparent; box-shadow: inset 0 0 0 2px var(--accent); color: var(--ink); } .pl-gs small { font: 400 12px/16px var(--ui-font); color: var(--ink2); text-align: center; } .pl-gs svg.ui-i { width: 20px; height: 20px; stroke-width: 2.6; }
.pl-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } .pl-ph { text-align: left; } .pl-ph img { width: 100%; aspect-ratio: 3 / 4; object-fit: cover; display: block; border-radius: min(var(--r-card), 18px); } .pl-ph span { display: block; margin-top: 6px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }

/* ---------- drawings ---------- */
.ui-swing { transform-box: fill-box; transform-origin: 50% 0; animation: pl-swing 5.2s ease-in-out infinite alternate; } .ui-swing:nth-of-type(even) { animation-duration: 6.4s; animation-direction: alternate-reverse; } @keyframes pl-swing { from { transform: rotate(-2.6deg); } to { transform: rotate(2.6deg); } } .ui-still .ui-swing { animation: none; }
.pl-art { display: block; width: 100%; height: auto; overflow: visible; pointer-events: none; } .pl-mv { transition: transform 700ms var(--ease); } .pl-art rect, .pl-art circle, .pl-art ellipse, .pl-art path { transition: fill 400ms linear; }
.pl-artb { margin: 0 calc(-1 * var(--side)); } .pl-artb .pl-art { width: 100%; } .pl-art text { font-family: var(--ui-display); letter-spacing: -.01em; }
.pl-lead > .pl-art { position: absolute; z-index: 0; left: 0; right: 0; top: 0; } .pl-lead.at-behind > .pl-art { inset: 0; width: 100%; height: 100%; overflow: hidden; }
.pl-lead.at-top > .pl-art { position: relative; } .pl-lead.at-top .pl-leadin { padding-top: 0; position: static; } .pl-lead.at-top .pl-leadin > * { position: relative; z-index: 1; } .pl-lead.at-under > .pl-art { position: relative; margin-top: 18px; } .pl-lead.at-centre .pl-leadin > .pl-art { width: min(300px, 78vw); margin: 10px auto 0; }
/* beside a drawing there is less room, so numbers are a step smaller */
.pl-two .pl-num { font-size: 62px; } .pl-two .pl-num.l2 { font-size: 40px; } .pl-two .pl-num.l3, .pl-two .pl-num.l4 { font-size: 28px; white-space: normal; } .pl-two .pl-num.l5 { font-size: 22px; white-space: normal; } .pl-two .pl-num.l2 small { font-size: 22px; }
.pl-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 44%); gap: 12px; align-items: center; } .pl-two > .pl-art { max-height: 220px; } .pl-two > div > .pl-b:first-child { margin-top: 12px; }

/* ================================================================== the bones of a screen */
/* page: the lead on the page itself (nothing more to say). align: middle puts it in the middle. */
[data-align="middle"] .pl-lead:not(.is-page) .pl-big, [data-align="middle"] .pl-lead:not(.is-page) .pl-marks, [data-align="middle"] .pl-lead:not(.is-page) .pl-ringw { text-align: center; }
[data-align="middle"] .pl-lead:not(.is-page) .pl-say { justify-content: center; } [data-align="middle"] .pl-lead:not(.is-page) .pl-say:not(.has-do) p { flex: 0 1 auto; min-width: 0; text-align: center; }

/* band: the lead on a block of colour that runs edge to edge from the top of the screen */
.pl-scr[data-frame="band"] .pl-lead, .pl-scr[data-frame="scene"] .pl-lead {
  --ink: var(--b-ink); --ink2: var(--b-ink2); --ink3: var(--b-ink2); --line: var(--b-line); --fill: var(--b-fill); --fill2: var(--b-fill2); --accent: var(--b-accent); --accent-ink: var(--b-accent-ink); --accent-soft: var(--b-fill2); --at: var(--b-ink); --surface: var(--b-fill); --bg: var(--band); --good: var(--b-good); --warn: var(--b-warn); --bad: var(--b-bad);
  background: var(--band); color: var(--ink); padding-bottom: 26px;
}
.pl-scr[data-frame="band"] .pl-lead.only-top { padding-bottom: 18px; }
.pl-scr[data-frame="band"] .pl-body > .pl-b:first-child { margin-top: 28px; }
[data-pattern="gingham"] .pl-scr[data-frame="band"] .pl-lead { background-image: linear-gradient(90deg, var(--b-weave) 50%, transparent 50%), linear-gradient(var(--b-weave) 50%, transparent 50%); background-size: 36px 36px; }
[data-pattern="stripe"] .pl-scr[data-frame="band"] .pl-lead { background-image: repeating-linear-gradient(90deg, var(--b-weave) 0 14px, transparent 14px 28px); }
[data-pattern="rules"] .ui-screen { background-image: repeating-linear-gradient(transparent 0 31px, var(--fill) 31px 32px); background-attachment: local; }
[data-pattern="grid"] .pl-scr[data-frame] { background-image: linear-gradient(var(--fill) 1px, transparent 1px), linear-gradient(90deg, var(--fill) 1px, transparent 1px); background-size: 22px 22px; background-position: -1px -1px; }
/* the bottom edge of a band: straight, or cut to a shape. Never rounded corners at one end and square at the other (Julian on the quit app) */
[data-edge="scallop"] .pl-scr[data-frame="band"] .pl-lead { padding-bottom: 38px; -webkit-mask: radial-gradient(18px at 50% calc(100% - 18px), #000 98%, transparent) 0 0 / 36px 100%, linear-gradient(#000 0 0) 0 0 / 100% calc(100% - 18px) no-repeat; mask: radial-gradient(18px at 50% calc(100% - 18px), #000 98%, transparent) 0 0 / 36px 100%, linear-gradient(#000 0 0) 0 0 / 100% calc(100% - 18px) no-repeat; }
[data-edge="zigzag"] .pl-scr[data-frame="band"] .pl-lead { padding-bottom: 36px; -webkit-mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 28px 100%; mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 28px 100%; }
[data-edge="wave"] .pl-scr[data-frame="band"] .pl-lead { padding-bottom: 52px; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 390 40' preserveAspectRatio='none'%3E%3Cpath d='M0 0H390V16C356 34 322 38 286 30C240 20 214 6 168 12C118 18 84 40 40 36C24 34 10 28 0 22Z'/%3E%3C/svg%3E") bottom / 100% 40px no-repeat, linear-gradient(#000 0 0) top / 100% calc(100% - 39.5px) no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 390 40' preserveAspectRatio='none'%3E%3Cpath d='M0 0H390V16C356 34 322 38 286 30C240 20 214 6 168 12C118 18 84 40 40 36C24 34 10 28 0 22Z'/%3E%3C/svg%3E") bottom / 100% 40px no-repeat, linear-gradient(#000 0 0) top / 100% calc(100% - 39.5px) no-repeat; }

/* scene: the drawing is the top of the screen, with the words over its open part */
.pl-scr[data-frame="scene"] .pl-lead { min-height: min(54vh, 400px); display: flex; flex-direction: column; padding-bottom: 0; } .pl-scr[data-frame="scene"] .pl-leadin { flex: 1; display: flex; flex-direction: column; } .pl-scr[data-frame="scene"] .pl-lead.at-behind .pl-b:last-child { margin-top: auto; margin-bottom: 10px; }
/* the words keep to the open part of the scene */
.pl-scr[data-frame="scene"] .pl-lead .pl-none, .pl-scr[data-frame="scene"] .pl-lead .pl-sub { max-width: 60%; text-wrap: balance; }

/* dock: one thing in the middle of the screen, and what the thumb needs at the bottom */
.pl-scr[data-frame="dock"] .pl-in { justify-content: space-between; } .pl-scr[data-frame="dock"] .pl-lead { flex: 1; display: flex; flex-direction: column; justify-content: center; } .pl-scr[data-frame="dock"] .pl-leadin { display: flex; flex-direction: column; justify-content: center; flex: 1; } .pl-scr[data-frame="dock"] .pl-top { flex: none; } .pl-scr[data-frame="dock"] .pl-lead.at-top .pl-leadin { flex: 1; }
.pl-scr[data-frame="dock"] .pl-lead.at-top > .pl-art { margin-top: 26px; }
.pl-scr[data-frame="dock"] .pl-body > .pl-b { margin-top: 20px; } .pl-scr[data-frame="dock"] .ui-scroll { padding-bottom: 10px; }

/* label: a printed label stuck on the page, everything on ruled lines */
.pl-scr[data-frame="label"] .pl-leadin { margin: 6px var(--side) 0; padding: 14px 16px 16px; background: var(--surface); }
.in-strip .pl-scr[data-frame="label"] .pl-leadin { padding-top: 14px; } .pl-scr[data-frame="label"] .pl-lead.at-behind { padding-bottom: 0; }

/* ledger: an accounts book: close lines, figures on the right, nothing floating */
.pl-scr[data-frame="ledger"] .pl-b { margin-top: 22px; } .pl-scr[data-frame="ledger"] .pl-lead .pl-big { display: grid; grid-template-columns: 1fr auto; align-items: end; gap: 2px 16px; } .pl-scr[data-frame="ledger"] .pl-lead .pl-big .pl-num { grid-column: 1; grid-row: 1 / 3; font-size: 44px; } .pl-scr[data-frame="ledger"] .pl-lead .pl-big .pl-lab { grid-column: 2; grid-row: 1; margin: 0; text-align: right; } .pl-scr[data-frame="ledger"] .pl-lead .pl-big .pl-sub { grid-column: 2; grid-row: 2; margin: 0; text-align: right; }

/* index: the first page of a reference book: the name set large in the middle between two rules */
.pl-scr[data-frame="index"] .pl-top { justify-content: center; } .pl-scr[data-frame="index"] .pl-lead .pl-big { display: flex; align-items: baseline; gap: 12px; } .pl-scr[data-frame="index"] .pl-lead .pl-big .pl-lab { order: 2; margin: 0; font-size: 20px; line-height: 24px; color: var(--ink); } .pl-scr[data-frame="index"] .pl-two .pl-big { flex-direction: column; gap: 0; } .pl-scr[data-frame="index"] .pl-two .pl-big .pl-lab { margin-top: 14px; }
.pl-scr[data-frame="index"] .pl-lead .pl-num { font-size: 92px; letter-spacing: -.045em; font-weight: 400; }

/* board: the whole screen is the board: big plain words and a table */
.pl-scr[data-frame="board"] .pl-leadin { padding-bottom: 4px; } .pl-scr[data-frame="board"] .pl-top { justify-content: center; } .pl-scr[data-frame="board"] .pl-tt { text-align: center; } .pl-scr[data-frame="board"] .pl-top.gear-only .pl-tt { padding: 0; }
.pl-scr[data-frame="board"] .pl-tr { min-height: 54px; } .pl-scr[data-frame="board"] .pl-tn { font: 400 20px/24px var(--ui-display); } .pl-scr[data-frame="board"] .pl-lead.at-top .pl-leadin { padding-top: 0; } .pl-scr[data-frame="board"] .pl-lead.at-top .pl-top { margin: -84px 78px 0; justify-content: center; min-height: 78px; align-items: center; } .pl-scr[data-frame="board"] .pl-lead .pl-say { justify-content: center; } .pl-scr[data-frame="board"] .pl-lead .pl-say p { flex: none; max-width: 100%; text-align: center; } .pl-scr[data-frame="board"] .pl-tr b { font-size: 28px; font-weight: 400; }

/* sheet: the whole screen in one colour, and everything after the lead on one big card that overlaps it. All four corners of
   the card are round: a sheet that ran to the bottom of the screen was round at one end and square at the other. */
.pl-scr[data-frame="sheet"] .pl-lead { --ink: var(--b-ink); --ink2: var(--b-ink2); --ink3: var(--b-ink2); --line: var(--b-line); --fill: var(--b-fill); --fill2: var(--b-fill2); --accent: var(--b-accent); --accent-ink: var(--b-accent-ink); --accent-soft: var(--b-fill2); --at: var(--b-ink); --surface: var(--b-fill); --bg: var(--band); --good: var(--b-good); --warn: var(--b-warn); --bad: var(--b-bad); color: var(--ink); padding-bottom: 24px; }
.pl-scr[data-frame="sheet"] { background: var(--band); }
.pl-scr[data-frame="sheet"] .pl-body { position: relative; z-index: 2; margin: 0 8px; padding: 0 calc(var(--side) - 8px) 26px; background: var(--bg); border-radius: min(var(--r-card), 28px); flex: 1; } .pl-scr[data-frame="sheet"] .pl-body > .pl-b:first-child { margin-top: 0; padding-top: 22px; }

/* cut corners, for metal and badges */
[data-cut] .pl-btn, [data-cut] .pl-rows.as-cards > *, [data-cut] .pl-saydo, [data-cut] .pl-tap, [data-cut] .ui-roundbtn, [data-cut] .ui-fab, [data-cut] .ui-chip { border-radius: 0; --c: 12px; clip-path: polygon(var(--c) 0, 100% 0, 100% calc(100% - var(--c)), calc(100% - var(--c)) 100%, 0 100%, 0 var(--c)); box-shadow: none; } [data-cut] .ui-chip, [data-cut] .ui-roundbtn, [data-cut] .pl-saydo { --c: 8px; } [data-cut] .pl-rows.as-cards .pl-row { border-radius: 0; } [data-cut] .pl-meter, [data-cut] .pl-meter i { border-radius: 0; height: 12px; } [data-cut] .pl-meter i { height: 100%; } [data-cut] .pl-mark.let { border-radius: 0; }

/* how heavy the numbers and names are */
[data-weight="light"] { --num: 300; --tight: -.045em; } [data-weight="regular"] { --num: 400; --tight: -.03em; } [data-weight="heavy"] { --num: 800; --tight: -.05em; }
[data-weight="light"] .pl-num small, [data-weight="regular"] .pl-num small { font-weight: 400; } [data-weight="regular"] .ui-largetitle, [data-weight="regular"] .pl-h h2 { font-weight: 400; } [data-weight="light"] .ui-largetitle { font-weight: 300; } [data-weight="light"] .pl-h h2 { font-weight: 500; } [data-weight="heavy"] .ui-largetitle, [data-weight="heavy"] .pl-h h2 { font-weight: 800; letter-spacing: -.035em; } [data-weight="heavy"] .ui-largetitle { font-size: 40px; line-height: 44px; } [data-weight="heavy"] .pl-btn { font-weight: 700; }
[data-mono] { --tight: -.06em; } [data-mono] .pl-num { font-size: 60px; } [data-mono] .pl-num.l2 { font-size: 50px; } [data-mono] .pl-num.l3 { font-size: 36px; } [data-mono] .pl-num.l4 { font-size: 28px; } [data-mono] .pl-two .pl-num { font-size: 58px; } [data-mono] .pl-two .pl-num.l2 { font-size: 36px; } [data-mono] .pl-two .pl-num.l3 { font-size: 22px; } [data-mono] .pl-rt, [data-mono] .pl-say p, [data-mono] .pl-rv { font-size: 15px; }

/* A sentence is set like one in every frame, every type and beside every drawing. At the size of a number in the index frame, or in a typewriter
   font beside a drawing, it ran off the edge of a small phone (22 December 2026). Whatever is still too wide, the engine makes smaller. */
.pl-scr[data-frame] .pl-lead .pl-num.is-words.l4, .pl-scr[data-frame] .pl-lead .pl-num.is-words.l5 { font-size: 32px; letter-spacing: -.02em; }
.pl-scr[data-frame] .pl-lead .pl-two .pl-num.is-words.l4 { font-size: 28px; } .pl-scr[data-frame] .pl-lead .pl-two .pl-num.is-words.l5 { font-size: 22px; }
[data-mono] .pl-two .pl-num.l4, [data-mono] .pl-two .pl-num.l5 { font-size: 22px; } [data-mono] .pl-scr[data-frame] .pl-lead .pl-two .pl-num.is-words { font-size: 20px; }
.pl-scr[data-frame="index"] .pl-lead .pl-big:has(> .is-words) { flex-direction: column; gap: 4px; } .pl-scr[data-frame="index"] .pl-lead .pl-big:has(> .is-words) .pl-lab { order: 0; }
.pl-empty + .pl-btns.is-first { margin-top: 12px; } .pl-btns.is-first .pl-btn { flex: 0 1 auto; padding: 0 22px; }

/* ---------- a few things first ---------- */
.pl-ask { margin: calc(var(--safe-top) + 14px) var(--side) 6px; padding: 18px; border-radius: var(--r-card); background: var(--surface); } .in-strip .pl-ask { margin-top: 6px; } .pl-ask h2 { margin: 0; font: 700 22px/28px var(--ui-display); letter-spacing: -.018em; } .pl-ask > p { margin: 4px 0 0; font: 400 15px/21px var(--ui-font); color: var(--ink2); } .pl-ask .pl-f { margin-top: 18px; } .pl-ask > .pl-btn { width: 100%; margin-top: 20px; }
.pl-ask.is-going { overflow: hidden; transition: height 280ms var(--ease), opacity 180ms linear, margin 280ms var(--ease), padding 280ms var(--ease); }
.pl-had { display: flex; flex-wrap: wrap; gap: 6px 14px; padding: 2px 0 10px; } .pl-had span { font: 600 17px/22px var(--ui-font); }

/* ---------- writing one down ---------- */
.pl-form { padding-top: 4px; } .pl-f + .pl-f { margin-top: 20px; } .pl-fl { display: flex; align-items: baseline; gap: 8px; margin-bottom: 8px; font: 500 15px/20px var(--ui-font); color: var(--ink); } .pl-fl i { font: 400 13px/18px var(--ui-font); font-style: normal; color: var(--ink2); }
.pl-f.is-side { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 44px; } .pl-f.is-side .pl-fl { margin: 0; font-size: 17px; line-height: 22px; font-weight: 400; } .pl-f .ui-seg button { height: 38px; font-size: 15px; } .pl-f .ui-chip { height: 40px; }
.pl-nf { display: flex; align-items: center; justify-content: center; gap: 14px; } .pl-nf label { display: inline-flex; align-items: baseline; justify-content: center; gap: 6px; min-width: 130px; } .pl-nf label span { font: 500 17px/22px var(--ui-font); color: var(--ink2); } .pl-nf label b span { margin-left: 6px; letter-spacing: 0; } .pl-nf input, .pl-nf label b { border: 0; outline: 0; background: none; padding: 0; text-align: center; min-width: 1.4em; font: 700 34px/40px var(--ui-display); letter-spacing: -.03em; font-variant-numeric: tabular-nums; color: var(--ink); height: 44px; } .pl-nf.is-big input { font-size: 54px; line-height: 60px; height: 64px; } .pl-nf input::placeholder { color: var(--ink3); opacity: 1; } .pl-nf .ui-iconbtn, .pl-qs .ui-iconbtn, .pl-step2 .ui-iconbtn { width: 44px; height: 44px; flex: none; }
.pl-quick { justify-content: center; margin-top: 12px; }
.pl-rate { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 8px; } .pl-rate button { height: 52px; border-radius: var(--r-field); background: var(--fill); font: 600 20px/24px var(--ui-display); font-variant-numeric: tabular-nums; transition: background var(--t-tick) linear, color var(--t-tick) linear; } .pl-rate button.on { background: var(--accent); color: var(--accent-ink); } .pl-ends { display: flex; justify-content: space-between; margin-top: 6px; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.pl-slide { display: flex; align-items: center; gap: 14px; } .pl-slide input { flex: 1; min-width: 0; height: 44px; accent-color: var(--accent); } .pl-slide b { flex: none; min-width: 34px; text-align: right; font: 700 28px/32px var(--ui-display); font-variant-numeric: tabular-nums; }
.pl-when { border: 0; outline: 0; background: var(--fill); color: var(--ink); min-height: 44px; padding: 0 12px; border-radius: var(--r-field); font: 500 17px/22px var(--ui-font); -webkit-appearance: none; appearance: none; } .pl-dates { margin-bottom: 8px; } .pl-choose { display: flex; width: 100%; align-items: center; justify-content: space-between; min-height: 48px; padding: 0 14px; border-radius: var(--r-field); background: var(--fill); text-align: left; }
.pl-ownr { display: flex; gap: 8px; margin-top: 10px; } .pl-ownr .ui-input { flex: 1; min-width: 0; } .pl-own svg.ui-i { width: 16px; height: 16px; } .pl-mr { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 56px; border-top: 1px solid var(--line); } .pl-mr:first-child { border: 0; } .pl-mr > span { font: 500 17px/22px var(--ui-font); min-width: 0; } .pl-phf { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; } .pl-phf img { width: 84px; height: 84px; object-fit: cover; border-radius: 12px; } .pl-worked { margin-top: 22px; border-top: 1px solid var(--line); padding-top: 10px; } .pl-worked p { display: flex; justify-content: space-between; gap: 14px; margin: 0; padding: 5px 0; font: 400 17px/22px var(--ui-font); color: var(--ink2); } .pl-worked b { color: var(--ink); font-weight: 600; font-variant-numeric: tabular-nums; } .pl-worked small { font-size: 1em; } .pl-del { margin-top: 26px; }
.pl-prow { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 50px; padding: 8px 0; text-align: left; border-top: 1px solid var(--line); } .pl-prows .pl-prow:first-child { border: 0; } .pl-prow svg.ui-i { color: var(--ink3); width: 20px; height: 20px; } .pl-prow.on svg.ui-i { color: var(--at); } .pl-prow:active, .pl-mi:active { opacity: .55; } #sh-pick .pl-gh { padding-top: 16px; }
.pl-mi { display: flex; width: 100%; align-items: center; gap: 14px; min-height: 54px; text-align: left; border-top: 1px solid var(--line); } .pl-mi:first-child { border: 0; } .pl-mi svg.ui-i { color: var(--ink2); } .pl-mi b { display: block; font: 500 17px/22px var(--ui-font); } .pl-mi small { display: block; font: 400 15px/20px var(--ui-font); color: var(--ink2); } .pl-mi.bad b, .pl-mi.bad svg.ui-i { color: color-mix(in oklab, var(--bad) 86%, var(--ink)); } .pl-dgroup + .pl-dgroup { margin-top: 22px; } .ui-sheet .pl-sw.is-sw .ui-swipe-row { background: var(--surface2); } :root[data-dark] .ui-sheet .pl-sw.is-sw .ui-swipe-row { background: var(--surface); } .pl-howsh h3 { margin: 18px 0 6px; font: 600 15px/20px var(--ui-font); color: var(--ink2); } .pl-howsh h3:first-child { margin-top: 0; } .pl-howsh p { margin: 0; }

/* ---------- a countdown, a calm minute, a session ---------- */
#play .pl-in { padding: 6px var(--side) 0; } .pl-play1 { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; text-align: center; } .pl-tring { width: min(300px, 78vw); } .pl-tring .pl-num.l2 { font-size: 62px; }
.pl-calm { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; text-align: center; gap: 12px; } .pl-calmw { margin: 0; font: 600 22px/28px var(--ui-display); } .pl-breath { width: 220px; height: 220px; display: grid; place-items: center; } .pl-breath i { width: 100%; height: 100%; border-radius: 50%; background: var(--accent-soft); transform: scale(.5); transition: transform 6s cubic-bezier(.4, 0, .4, 1); } .pl-breath i.in { transform: scale(1); transition-duration: 4s; } .pl-calms { margin: 0; font: 400 17px/24px var(--ui-font); color: var(--ink2); max-width: 300px; min-height: 48px; } .pl-calmy { margin: 0; font: 600 20px/26px var(--ui-display); max-width: 300px; }
.pl-dots { display: flex; gap: 5px; } .pl-dots i { flex: 1; height: 5px; border-radius: 3px; background: var(--fill2); } .pl-dots i.on { background: var(--accent); } .pl-dots i.now { background: var(--ink); } .pl-pl { display: flex; flex-direction: column; gap: 18px; } .pl-pl h1 { margin-top: 4px; } .pl-plwhy { margin: -10px 0 0; font: 400 17px/24px var(--ui-font); color: var(--ink2); } .pl-pllast { margin: -10px 0 0; text-align: center; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.pl-sets { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 8px; } .pl-sets span { display: grid; justify-items: center; align-content: center; min-height: 72px; border-radius: var(--r-field); background: var(--fill); } .pl-sets b { font: 700 22px/28px var(--ui-display); font-variant-numeric: tabular-nums; } .pl-sets small { font: 400 13px/17px var(--ui-font); color: var(--ink2); } .pl-sets .on { background: var(--accent); color: var(--accent-ink); } .pl-sets .on small { color: inherit; } .pl-sets .now { box-shadow: inset 0 0 0 2px var(--ink); background: transparent; }
.pl-how { margin: 0; padding: 0 0 0 22px; font: 400 17px/24px var(--ui-font); } .pl-how li + li { margin-top: 6px; } .pl-how li::marker { color: var(--ink2); font-variant-numeric: tabular-nums; } .pl-rest { display: flex; align-items: center; gap: 12px; padding: 0 0 12px; font: 500 17px/22px var(--ui-font); } .pl-rest b { flex: 1; font: 700 22px/28px var(--ui-display); font-variant-numeric: tabular-nums; }
.pl-cheer { position: fixed; inset: 0; z-index: 70; pointer-events: none; overflow: hidden; } .pl-cheer i { position: absolute; top: -16px; width: 9px; height: 14px; border-radius: 2px; animation: pl-fall 1.7s cubic-bezier(.3, .2, .6, 1) both; } @keyframes pl-fall { to { transform: translate(var(--x), 106vh) rotate(var(--r)); } }

/* ---------- settings ---------- */
.pl-setl { padding: 0 var(--side); } .pl-setl .pl-f { padding: 14px 0; } .pl-setl .pl-f + .pl-f { margin: 0; border-top: 1px solid var(--line); } .pl-step2 { display: flex; align-items: center; justify-content: space-between; gap: 10px; } .pl-step2 label { display: inline-flex; align-items: baseline; gap: 5px; justify-content: center; min-width: 96px; } .pl-step2 label b, .pl-step2 input { font: 700 22px/28px var(--ui-display); font-variant-numeric: tabular-nums; } .pl-step2 input { min-width: 1.6em; border: 0; outline: 0; background: none; text-align: center; height: 44px; padding: 0; color: var(--ink); } .pl-step2 label span { font: 400 15px/20px var(--ui-font); color: var(--ink2); } .pl-foot { padding: 14px var(--side) 0; } #set .pl-seth { padding: 0 var(--side); }
/* In Everything, Report and Remove come after this, and they follow straight on: as tall as the screen, it left a hole above them (22 December 2026). */
#set .pl-in { min-height: 0; }

@media (max-width: 380px) { .pl-rows.as-index .pl-rt { font-size: 17px; } .pl-scr[data-frame="board"] .pl-tn { font-size: 17px; } .as-money .pl-md b, .as-number .pl-md b { font-size: 13px; } }
/* a small phone: the same things, closer together */
@media (max-height: 700px) { .pl-scr[data-frame="dock"] .pl-lead.at-top > .pl-art { max-height: 21vh; margin-top: 10px; } .pl-scr[data-frame="dock"] .pl-body > .pl-b { margin-top: 14px; } .pl-dock { padding-bottom: calc(12px + var(--safe-bottom)); } }
@media (max-height: 700px) { .pl-num { font-size: 68px; } .pl-num.l2 { font-size: 58px; } .pl-ring { width: min(212px, 60vw); } .pl-btns.as-round .pl-btn { min-height: 92px; } .pl-scr[data-frame="scene"] .pl-lead { min-height: 340px; } }
@media (prefers-reduced-motion: reduce) { .pl-new, .pl-cheer i, .ui-swing { animation: none; } .pl-breath i { transform: scale(.8) !important; } }
`,b=`settings add lock close back forward down home calendar chart done delete edit search bell profile more share star starfill speaker shuffle undo cards learn test match flame import play timer check x list book sliders copy clock drop leaf moon sun dumbbell heart walk nosmoke glass phone target bed pill pen camera barcode scan mic scale fork minus bolt chat barbell kettlebell machine pulley person trophy medal repeat pause history people game tv music briefcase cloud snow cup luggage cart umbrella tree fir wallet receipt car gift shirt swap flag`.split(` `),x=[`system`,`onest`,`plex`,`archivo`,`familjen`,`newsreader`,`sourceserif`,`ebgaramond`,`youngserif`,`plexmono`,`commit`,`nunito`,`fredoka`],S={frame:[`page`,`band`,`sheet`,`scene`,`dock`,`label`,`ledger`,`index`,`board`],nav:[`tabs`,`float`,`top`,`icons`,`links`,`none`],rows:[`lines`,`cards`,`group`,`tiles`,`index`,`table`],heads:[`big`,`small`,`rule`],charts:[`soft`,`square`,`thin`,`sharp`],corners:[`soft`,`round`,`sharp`,`cut`],edge:[`flat`,`scallop`,`zigzag`,`wave`],pattern:[`none`,`gingham`,`stripe`,`grid`,`rules`],align:[`left`,`middle`],weight:[`bold`,`heavy`,`regular`,`light`],density:[`regular`,`airy`,`compact`]},C=/^[a-zA-Z][a-zA-Z0-9_]{0,23}$/,w=new Set([`constructor`,`prototype`,`toString`,`valueOf`,`hasOwnProperty`,`isPrototypeOf`,`toLocaleString`,`__proto__`,...g.RESERVED]),T=e=>C.test(e)&&!w.has(e),E=g.isObj,D=e=>Array.isArray(e)?e:e==null?[]:[e],O=e=>g.bad(e),k=e=>e instanceof g.Bad?e.message:`it could not be read`;function ee(e){let t=e.slice(Math.max(0,e.indexOf(`{`))),n=[],r=``,i=-1,a=e=>{e===`,`?i=r.length:e.trim()&&(i=-1),r+=e},o=()=>{i>=0&&(r=r.slice(0,i)),i=-1};for(let i=0;i<t.length;i+=1){let s=t[i];if(s===`"`){let e=i+1;for(;e<t.length&&t[e]!==`"`;)e+=t[e]===`\\`?2:1;a(t.slice(i,e+1).replace(/[\u0000-\u001f]+/g,` `)),i=e}else if(s===`/`&&t[i+1]===`*`)i=t.indexOf(`*/`,i)<0?t.length:t.indexOf(`*/`,i)+1;else if(s===`/`&&t[i+1]===`/`)i=t.indexOf(`
`,i)<0?t.length:t.indexOf(`
`,i);else if(s===`{`||s===`[`)n.push(s===`{`?`}`:`]`),a(s);else if(s===`}`||s===`]`){if(o(),n.pop()!==s)return e;if(a(s),!n.length)return r}else a(s)}return o(),n.length<=2&&/[}\]"]\s*$/.test(r)?r+n.reverse().join(``):e}function A(e){if(E(e))return e;typeof e!=`string`&&O(`there is no description`);let t=e.replace(/^\s*(?:<!--[\s\S]*?-->\s*)+/,``);t.length>8e4&&O(`the description is far too long`);let n=t.indexOf(`{`),r=t.lastIndexOf(`}`);(n<0||r<=n)&&O(`the description is not JSON`);let i=null;try{i=JSON.parse(t.slice(n,r+1))}catch(e){try{i=JSON.parse(ee(t.slice(n)))}catch{O(`the description is not JSON (`+String(e.message||e).slice(0,90)+`)`)}}return E(i)?i:O(`the description is not JSON`)}var j=/^#[0-9a-f]{6}$/i,M=e=>{let t=typeof e==`string`?e.trim().toLowerCase():``;return j.test(t)?t:/^#[0-9a-f]{3}$/.test(t)?`#`+t.slice(1).replace(/./g,e=>e+e):``},N=(e,t,n)=>`#`+[1,3,5].map(r=>Math.round(parseInt(e.slice(r,r+2),16)*(1-n)+parseInt(t.slice(r,r+2),16)*n).toString(16).padStart(2,`0`)).join(``),P=(e,n,r,i)=>{let a=e;for(let o=0;o<=1.001;o+=.05)if(a=N(e,n,Math.min(1,o)),r.every(e=>t(a,e)>=i))return a;return a};function te(n,r,i,a,o=7){let s=t(r,n)>=o?r:P(r,t(n,`#000000`)>=t(n,`#ffffff`)?`#000000`:`#ffffff`,[n],o),c=t(s,`#ffffff`)>t(s,`#000000`),l=a||(c?N(n,`#ffffff`,.72):N(n,`#ffffff`,.075)),u=N(n,s,c?.075:.11),d=N(n,s,c?.145:.19),f=e(i,n,3.1),p=N(f,`#000000`,.86),m=t(`#ffffff`,f)>=4.55?`#ffffff`:t(p,f)>=4.55?p:t(`#ffffff`,f)>t(p,f)?`#ffffff`:p,h=t(m,f)>=4.55?f:P(f,m===`#ffffff`?`#000000`:`#ffffff`,[m],4.6),g=[n,l,u],_=t=>e(t,n,3.2),[v,y,b]=[_(c?`#23864a`:`#5fc48a`),_(c?`#b8680a`:`#e8a94f`),_(c?`#c4362c`:`#f0776a`)];return{bg:n,surface:l,surface2:c?N(l,`#ffffff`,.5):l,ink:s,ink2:P(N(s,n,.4),s,g,4.7),ink3:P(N(s,n,.46),s,g,4.6),line:N(n,s,c?.16:.2),fill:u,fill2:d,accent:h,"accent-ink":m,"accent-soft":N(n,h,c?.16:.26),at:P(h,s,g,4.7),good:v,warn:y,bad:b,"good-soft":N(n,v,.18),"warn-soft":N(n,y,.18),"bad-soft":N(n,b,.18)}}var ne=class{P={name:``,short:``,idea:``,look:{},colors:{},art:{},set:[],setMap:{},ask:null,keep:{},lists:{},nums:{},screens:[],cheer:``,foot:``};notes=[];faults=[];lame=new Set;total=0;lost=0;fault(e){this.faults.includes(e)||this.faults.push(e)}each(e,t){try{t()}catch(t){this.fault(k(t)),e&&this.lame.add(e)}}named(e,t){try{t()}catch(t){O(e+`: `+k(t))}}hangs(...e){return e.some(e=>typeof e==`string`&&[...this.lame].some(t=>e.split(/[^A-Za-z0-9_]+/).includes(t)))}note(e){this.notes.length<60&&this.notes.push(e.slice(0,220))}words(e,t){return g.tidy(e,t)}tpl(e,t,n=220){let r=g.tidy(typeof e==`string`?e:typeof e==`number`?String(e):``,n+160);r||O(`there are no words`);let i=g.readTpl(r);i.e&&O(i.e);let a=0;return i.parts.forEach(e=>{typeof e==`string`?a+=e.length:g.kindOf(e[0],this.P,t,[]).t===`days`&&O(`days( ) cannot be written out; count or sum it`)}),a>n&&O(`there are too many words in "`+r.slice(0,40)+`"`),r}fx(e,t,n=`any`){if(typeof e==`boolean`)return e?`yes`:`no`;if(typeof e==`number`)return isFinite(e)||O(`a number is not a number`),String(e);typeof e!=`string`&&O(`a formula must be words`);let r=e.trim();/^\{[^{}]*\}$/.test(r)&&(r=r.slice(1,-1).trim());let i=g.treeOf(r);i.e&&O(i.e);let a=g.kindOf(i.a,this.P,t,[]);return n===`list`&&a.t!==`list`&&O(`"`+r.slice(0,60)+`" is not a list`),n===`num`&&!/^(num|yes|any|none)$/.test(a.t)&&O(`"`+r.slice(0,60)+`" is not a number`),r}listOf(e,t){let n=this.fx(e,t,`list`);return{s:n,c:g.kindOf(g.treeOf(n).a,this.P,t,[]).c||``}}maybe(e,t,n){if(t!=null&&t!==``)try{return n()}catch(t){this.note(e+`: `+k(t));return}}fields(e,t,n){let r=[];if(!E(e))return r;for(let i of Object.keys(e).slice(0,n))this.each(i,()=>{T(i)||O(`"`+i.slice(0,24)+`" cannot be the name of a field in `+t+(w.has(i)?` (formulas already use it)`:``));let n=g.readField(i,e[i]);r.push(n),n.opts?.length===1&&!n.more&&/,/.test(n.opts[0])&&this.note(t+`.`+i+`: "`+n.opts[0].slice(0,40)+`" is one long answer; answers have | between them`)});return r}data(e){let{P:t}=this,n=new Set,r=(e,t)=>{T(e)||O(`"`+e.slice(0,24)+`" cannot be the name of `+t+(w.has(e)?` (formulas already use it)`:``)),n.has(e)&&O(`two things are called "`+e+`"`),n.add(e)},i=E(e.lists)?e.lists:{},a=0;Object.keys(i).slice(0,8).forEach(e=>this.each(e,()=>{r(e,`a list`);let n=E(i[e])?i[e]:{rows:i[e]},o=D(n.cols).flatMap(e=>typeof e==`string`?e.split(/[\s,|]+/):[]).filter(Boolean).slice(0,8);o.length||o.push(`name`),o.forEach(t=>{T(t)&&t!==`group`&&t!==`star`||O(`"`+t.slice(0,24)+`" cannot be a column of `+e)}),new Set(o).size!==o.length&&O(`two columns of `+e+` have one name`);let s=E(n.rows)?Object.entries(n.rows):[[``,n.rows]],c=new Set,l=[],u=[];s.slice(0,40).forEach(([t,n])=>{(typeof n==`string`?n.split(o.length>1?/\n/:/\s*[,;\n]\s*/):D(n)).forEach(n=>{if(typeof n!=`string`||a>=1400||u.length>=500)return;let r=(o.length>1?n.split(`|`):[n]).map(e=>g.tidy(e,700)),i=/!$/.test(r[0]||``);i&&(r[0]=r[0].slice(0,-1).trim());let s=(r[0]||``).toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-|-$/g,``).slice(0,48);if(!s||c.has(s))return;c.add(s),a++,l.push(r);let d={id:e+`:`+s,group:g.tidy(t,40),star:i};o.forEach((e,t)=>d[e]=r[t]||``),u.push(d)})}),u.length||O(`the list "`+e+`" is empty`),o.forEach((e,t)=>{t&&l.every(e=>!e[t]||/^-?\d+(\.\d+)?$/.test(e[t]))&&u.forEach(t=>t[e]=t[e]===``?null:Number(t[e]))}),t.lists[e]={cols:o,rows:u,one:g.tidy(n.one,24)}}));let o=E(e.keep)?e.keep:{},s=Object.keys(o).slice(0,9);s.length||O(`nothing is kept: "keep" is empty`),s.forEach(e=>this.each(e,()=>{r(e,`something kept`);let n=E(o[e])?o[e]:{},i=this.faults.length,a=this.fields(E(n.has)?n.has:n.fields,e,18);!a.some(e=>e.k!==`calc`)&&this.faults.length===i&&O(`"`+e+`" keeps nothing: "has" is empty`);let s={};a.forEach(e=>s[e.id]=e),(a.filter(e=>e.k===`start`).length>1||a.filter(e=>e.k===`stop`).length>1)&&O(`"`+e+`" has two starts or two stops`),a.some(e=>e.k===`stop`)&&!a.some(e=>e.k===`start`)&&O(`"`+e+`" has a stop and no start`);let c=g.tidy(n.one,24).toLowerCase()||e.replace(/s$/,``).toLowerCase();t.keep[e]={one:c,many:g.tidy(n.many,28).toLowerCase()||(e.toLowerCase()===c?g.manyOf(c):g.spaced(e).toLowerCase()),name:null,day:null,ahead:n.ahead===!0,icon:this.icon(n.icon),fields:a,map:s}}));let c=s.filter(e=>g.own(t.keep,e)),l=E(e.set)?e.set:{};t.set=this.fields(l,`the settings`,16).filter(e=>{let t=this.faults.length;return this.each(e.id,()=>{r(e.id,`a setting`),/^(pick|picks|num|money|mins|yes|date|time|text|rate)$/.test(e.k)||O(`the setting "`+e.id+`" is a `+e.k+`, which a setting cannot be`)}),this.faults.length===t}),t.set.forEach(e=>{e.usual=this.usual(e),t.setMap[e.id]=e});let u=E(e.nums)?e.nums:{};Object.keys(u).slice(0,80).forEach(e=>this.each(e,()=>{r(e,`a sum`);let n=typeof u[e]==`number`?String(u[e]):u[e];typeof n==`string`&&n.trim()||O(`the sum "`+e+`" says nothing`),t.nums[e]=n.trim().replace(/^=\s*/,``)})),c.forEach(e=>{let n=t.keep[e],r=E(o[e])?o[e]:{};n.fields.forEach(n=>{this.hangs(n.to,n.from,n.when,n.f,n.is)||this.each(n.id,()=>{if(n.k===`calc`)return void this.named(`"`+n.id+`" in `+e,()=>g.fieldKind(n,t,e,[]));if(n.k!==`of`&&n.k!==`many`||g.own(t.keep,n.to||``)||g.own(t.lists,n.to||``)||O(`"`+n.id+`" in `+e+` is one of "`+n.to+`", and there is no such thing`),n.from&&!g.own(t.lists,n.from)&&O(`"`+n.id+`" in `+e+` picks from "`+n.from+`", and there is no such list`),n.when&&this.named(`"`+n.id+`" in `+e,()=>g.kindOf(g.treeOf(n.when).a,t,{c:e,up:null},[])),n.is&&/^= ?/.test(n.is)){let e=g.treeOf(n.is.replace(/^= ?/,``));e.e&&O(e.e),g.kindOf(e.a,t,{c:null,up:null},[])}n.k===`pick`&&n.is&&n.opts&&!/^(last|=)/.test(n.is)&&!n.opts.includes(n.is)&&!n.more&&(this.note(e+`.`+n.id+`: "`+n.is.slice(0,20)+`" is not one of its answers`),delete n.is)})});let i=e=>typeof e==`string`&&g.own(n.map,e),a=n.fields.find(e=>e.k===`of`),s=n.fields.find(e=>e.k===`text`&&!e.opt);n.name=i(r.name)?r.name:s?s.id:a?null:n.fields.find(e=>e.k===`text`||e.k===`pick`)?.id||null;let c=n.fields.filter(e=>/^(at|date|start|stop)$/.test(e.k));n.day=i(r.day)&&/^(at|date|start|stop|calc)$/.test(n.map[r.day].k)?r.day:(c.find(e=>e.k===`start`)||c.find(e=>e.k===`at`)||c.find(e=>!e.opt)||null)?.id||null,(r.day===!1||r.day===`none`)&&(n.day=null),n.from=typeof r.from==`string`&&g.own(t.lists,r.from)?r.from:void 0,n.import=this.words(r.import,90)||void 0});let d=new Map;Object.keys(t.nums).forEach(e=>{let n=``;/(?:^|[^\w'-])20\d\d-\d\d-\d\d(?!')/.test(t.nums[e])&&this.note(`the sum "`+e+`" has a date written in it, which is read as one number less another: make it a setting of the kind date`);for(let r of[null,...c,...Object.keys(t.lists)])try{let n=g.treeOf(t.nums[e]);n.e&&O(n.e),g.kindOf(n.a,t,{c:r,up:null},[]);return}catch(e){n||=k(e)}d.set(e,n)});let f=[...d].filter(([e])=>!t.nums[e].split(/[^A-Za-z0-9_]+/).some(t=>t!==e&&d.has(t)));(f.length?f:[...d]).forEach(([e,n])=>this.hangs(t.nums[e])||this.fault(`the sum "`+e+`" cannot be worked out: `+n)),d.forEach((e,t)=>this.lame.add(t)),[...c.map(e=>[e,t.keep[e],o[e]]),...Object.keys(t.lists).map(e=>[e,t.lists[e],i[e]])].forEach(([e,t,n])=>{let r=E(n)?n:{},i={c:e,up:null};t.row=this.row(r.row,i,e),t.mark=this.mark(r.mark,i,e),t.under=this.maybe(e+`.under`,r.under,()=>this.tpl(r.under,i,120))}),[...c.map(e=>[e,t.keep[e],o[e]]),...Object.keys(t.lists).map(e=>[e,t.lists[e],i[e]])].forEach(([e,t,n])=>{let r=E(n)?n:{};r.page&&(t.page=this.blocks(r.page,{c:e,up:null},e+` page`,10)),t.page&&!t.page.length&&delete t.page})}usual(e){let t=e.is;if(t===void 0)return(e.k===`pick`||e.k!==`yes`)&&null;if(delete e.is,e.k===`yes`)return/^(yes|on|true)$/i.test(t);if(e.k===`pick`)return e.opts?.includes(t)?t:null;if(e.k===`picks`)return t.split(/\s*,\s*/).filter(t=>e.opts?.includes(t));if(e.k===`date`)return g.isDay(t)?t:null;if(e.k===`time`){let e=/^(\d{1,2}):(\d\d)$/.exec(t);return e?Math.min(1439,e[1]*60+ +e[2]):null}if(e.k===`text`)return this.words(t,60);let n=parseFloat(t.replace(/[^\d.-]/g,``));return isFinite(n)?n:null}icon(e){return typeof e==`string`&&b.includes(e)?e:``}row(e,t,n){let r=D(e).slice(0,3);if(!r.length)return;let i=r.map((e,r)=>e&&this.maybe(n+` row`,e,()=>this.tpl(e,t,90))||``);return i[0]?i:void 0}mark(e,t,n){return this.maybe(n+` mark`,e,()=>{let[,n,r]=/^([a-z]+)(?:\s+([\s\S]+))?$/.exec(typeof e==`string`?e.trim():``)||[];return n===`letter`||n===`none`?n:n===`icon`?this.icon(r)?`icon `+r:O(`"`+String(r).slice(0,20)+`" is not an icon`):n===`dot`||n===`number`||n===`ring`?n+` `+this.fx(r,t):n===`photo`?g.fieldOf(this.P,t.c||``,r||``)?.k===`photo`?`photo `+r:O(`"`+r+`" is not a photo`):O(`"`+String(e).slice(0,24)+`" is not a mark (letter, dot, icon, number, ring, photo)`)})}given(e,t,n){if(!E(t))return;let r={};for(let i of Object.keys(t).slice(0,12)){let a=g.own(this.P.keep,e)&&g.own(this.P.keep[e].map,i)?this.P.keep[e].map[i]:null;a&&a.k!==`calc`||O(`a `+e+` has no "`+i+`" to fill in`);let o=t[i];typeof o==`string`&&/^=/.test(o)?r[i]=`=`+this.fx(o.slice(1),n):typeof o==`number`||typeof o==`boolean`?r[i]=o:typeof o==`string`&&(r[i]=this.words(o,120))}return r}kept(e){return typeof e==`string`&&g.own(this.P.keep,e)?e:O(`nothing kept is called "`+String(e).slice(0,24)+`"`)}act(e,t,n=0){(!E(e)||n>2)&&O(`a button does nothing`);let r=e,{P:i}=this,a={},o=`a button`,s=[`log`,`add`,`start`,`stop`,`edit`,`go`,`import`,`gather`,`calm`,`timer`,`set`,`show`].find(e=>r[e]!==void 0);s||O(`a button does nothing it can do (log, add, start, stop, edit, go, import, gather, calm, timer, set, show)`);let c=s;if(c===`log`||c===`add`||c===`start`||c===`stop`||c===`import`){let e=this.kept(r[c]);a[c]=e,c!==`start`&&c!==`stop`||i.keep[e].fields.some(e=>e.k===`stop`)||O(e+` has no start and stop`),r.with!==void 0&&(a.with=this.given(e,r.with,t)),r.ask===!1&&(a.ask=!1)}else if(c===`edit`){let e=this.fx(r.edit,t),n=g.kindOf(g.treeOf(e).a,i,t,[]);n.t===`thing`&&g.own(i.keep,n.c||``)||O(`"`+e.slice(0,40)+`" is not something kept, so it cannot be changed`),a.edit=e,r.with!==void 0&&(a.with=this.given(n.c,r.with,t)),r.ask===!0&&(a.ask=!0)}else if(c===`go`)a.go=this.words(r.go,24);else if(c===`show`)a.show=!0;else if(c===`timer`||c===`calm`)a[c]=this.fx(r[c],t,`num`),a.title=this.words(r.title,30),c===`calm`?(a.lines=D(r.lines).slice(0,8).map(e=>this.words(e,120)).filter(Boolean),r.why!==void 0&&(a.why=this.maybe(o,r.why,()=>this.kept(r.why))),r.done&&(a.done=this.maybe(o,r.done,()=>this.act(r.done,t,n+1))),r.else&&(a.else=this.maybe(o,r.else,()=>this.act(r.else,t,n+1)))):r.then&&(a.then=this.maybe(o,r.then,()=>this.act(r.then,t,n+1)));else if(c===`set`){E(r.set)||O(`"set" does not say which setting`);let e={};for(let n of Object.keys(r.set).slice(0,6)){g.own(i.setMap,n)||O(`there is no setting called "`+n.slice(0,24)+`"`);let a=r.set[n];e[n]=typeof a==`string`&&a[0]===`=`?`=`+this.fx(a.slice(1),t):typeof a==`string`?this.words(a,60):typeof a==`number`||typeof a==`boolean`?a:null}a.set=e}else{let e=E(r.gather)?r.gather:{},n=this.listOf(e.from,t),o=e.of===void 0?``:this.fx(e.of,{c:n.c,up:null}),s=o?g.kindOf(g.treeOf(o).a,i,{c:n.c,up:null},[]).c||``:n.c,c=this.kept(e.to);i.keep[c].name||O(c+` has no name to put the lines in`),a.gather={from:n.s,of:o,lines:this.fx(e.lines,{c:s,up:null}),to:c,by:typeof e.by==`string`&&g.own(i.keep[c].map,e.by)?e.by:void 0,done:typeof e.done==`string`&&g.own(i.keep[c].map,e.done)?e.done:void 0,none:this.words(e.none,60)||void 0}}return a.label=this.maybe(o,r.label,()=>this.tpl(r.label,t,40)),a.hint=this.maybe(o,r.hint,()=>this.tpl(r.hint,t,60)),a.toast=this.maybe(o,r.toast,()=>this.tpl(r.toast,t,60)),a.after=this.words(r.after,40)||void 0,a.none=this.words(r.none,60)||void 0,a.icon=this.icon(r.icon)||void 0,r.if!==void 0&&(a.if=this.fx(r.if,t)),r.hot!==void 0&&(a.hot=this.maybe(o,r.hot,()=>this.fx(r.hot,t))),a}blocks(e,t,n,r){let i=[];return D(e).length>r&&this.note(n+`: only the first `+r+` blocks are used`),D(e).slice(0,r).forEach((e,r)=>{this.total++;try{i.push(this.block(e,t,n))}catch(t){this.lost++;let i=E(e)?Object.keys(e)[0]:typeof e;this.note(n+`, block `+(r+1)+` (`+String(i).slice(0,20)+`) was left out: `+k(t))}}),i}block(e,t,n){E(e)||O(`it is not a block`);let r=e,i=Object.keys(r).find(e=>g.own(R,e))||``;i||O(`it starts with nothing known ("`+Object.keys(r).slice(0,3).join(`", "`).slice(0,60)+`")`);let a={kind:i},o=n+` `+i;R[i](this,r,a,t,o),r.if!==void 0&&(a.if=this.fx(r.if,t)),a.title=this.maybe(o,r.title,()=>this.tpl(r.title,t,60)),i!==`big`&&i!==`ring`&&i!==`marks`&&i!==`meter`&&(a.right=this.maybe(o,r.right,()=>this.tpl(r.right,t,40))),r.more!==void 0&&(a.more=this.words(r.more,24)),a.moreword=this.words(r.moreword,24)||void 0,r.wide===!0&&(a.wide=!0);for(let e of Object.keys(a))a[e]===void 0&&delete a[e];return a}art(e){E(e)&&Object.keys(e).slice(0,8).forEach(t=>{let n=E(e[t])?e[t]:{};if(!/^[a-z][a-z0-9]{0,15}$/i.test(t))return this.note(`a drawing has no proper name`);let r=String(n.view??``).match(/\d+(\.\d+)?/g)?.map(Number)||[],[i,a]=r.length===4?[r[2],r[3]]:r;if(!(i>=20&&i<=2e3&&a>=20&&a<=2e3))return this.note(`the drawing "`+t+`" has no size ("view": "390 260")`);let o=[],s=new Set;if(D(n.draw).slice(0,90).forEach((e,n)=>{let r=this.maybe(`drawing `+t+`, shape `+(n+1),e,()=>{let t=g.readShape(e);return[...t.n,t.r,t.size,t.a.op,t.a.lit,t.a.show,t.a.sw,...t.a.move||[],...t.a.turn||[],...t.a.grow||[]].forEach(e=>{e&&typeof e==`object`&&g.kindOf(g.treeOf(e.f).a,this.P,{c:null,up:null},[])}),t.words&&this.tpl(t.words,{c:null,up:null},60),t.a.clip&&!s.has(t.a.clip)&&O(`it is drawn inside "`+t.a.clip+`", which is not there yet`),t.clip&&t.name&&s.add(t.name),t});r&&o.push(r)}),!o.some(e=>!e.clip))return this.note(`the drawing "`+t+`" has nothing in it`);this.P.art[t]={w:i,h:a,at:[`behind`,`top`,`right`,`under`,`centre`].includes(String(n.at))?String(n.at):``,shapes:o}})}look(e){let t=E(e)?e:{},n={};for(let e in S)n[e]=S[e].includes(String(t[e]))?t[e]:S[e][0];n.font=x.includes(String(t.font))?t.font:`system`,n.mood=t.mood===`dark`||t.mood===`light`?t.mood:``;for(let e of[`seed`,`page`,`card`,`ink`,`second`,`band`,`bandink`])n[e]=M(t[e]);this.P.look=n;let r=E(t.colors)?t.colors:{};Object.keys(r).slice(0,40).forEach(e=>{let t=M(r[e]),n=this.words(e,40).toLowerCase();t&&n&&!w.has(n)&&(this.P.colors[n]=t)})}screens(e){let{P:t}=this,n=D(e).filter(E).slice(0,8);n.length||O(`there are no screens`);let r={c:null,up:null},i=new Set;n.forEach((e,n)=>{let a=typeof e.id==`string`&&/^[a-z][a-z0-9]{0,15}$/i.test(e.id)&&e.id!==`set`&&!i.has(e.id)?e.id:`screen`+(n+1);i.add(a);let o=`screen `+a,s=this.blocks(e.lead,r,o,6);n===0&&D(e.lead).length&&!s.length&&O(`the first screen lost everything at its top: `+(this.notes[this.notes.length-1]||``));let c=this.blocks(e.blocks,r,o,14),l=this.blocks(e.dock,r,o+` dock`,4);if(!s.length&&!c.length)return n===0&&O(`the first screen is empty`),this.note(o+` was left out: there is nothing on it`);let u=this.maybe(o+` add`,e.add,()=>this.act(e.add,r));t.screens.push({id:a,title:this.maybe(o,e.title,()=>this.tpl(e.title,r,40))||``,tab:this.words(e.tab,14)||void 0,under:this.maybe(o,e.under,()=>this.tpl(e.under,r,80)),icon:this.icon(e.icon)||`list`,art:typeof e.art==`string`&&g.own(t.art,e.art)?e.art:void 0,frame:S.frame.includes(String(e.frame))?String(e.frame):void 0,off:e.off===!0||void 0,lead:s,blocks:c,dock:l.length?l:void 0,add:u})});let a=new Set(t.screens.map(e=>e.id)),o=e=>{if(Array.isArray(e))return e.forEach(o);if(E(e))for(let n of Object.keys(e)){let r=e[n];(n===`more`||n===`go`)&&typeof r==`string`&&r!==`set`&&!a.has(r)?(this.note(`there is no screen called "`+r+`"`),n===`more`?delete e[n]:e.go=t.screens[0].id):n===`links`&&Array.isArray(r)?e.links=r.filter(e=>a.has(String(e))):r&&typeof r==`object`&&o(r)}};o(t.screens),o(Object.values(t.keep).map(e=>e.page)),o(Object.values(t.lists).map(e=>e.page));let s=JSON.stringify([t.screens,Object.values(t.keep).map(e=>e.page),Object.values(t.lists).map(e=>e.page)]);t.screens.slice(1).forEach(e=>{!e.off&&t.look.nav!==`none`||RegExp(`"(?:go|more)":"`+e.id+`"`).test(s)||RegExp(`"links":\\[[^\\]]*"`+e.id+`"`).test(s)||this.note(`nothing opens the screen "`+e.id+`": give it a button that goes there, or a tab`)}),!t.screens[0].title&&!t.screens[0].lead.length&&O(`the first screen has nothing at its top`)}ask(e){if(!E(e))return;let{P:t}=this,n=D(e.rows).slice(0,6).map(e=>typeof e==`string`?g.own(t.setMap,e)?{set:e}:null:E(e)?typeof e.set==`string`?g.own(t.setMap,e.set)?{set:e.set}:null:typeof e.add==`string`&&g.own(t.keep,e.add)?{add:e.add,label:this.words(e.label,60)||void 0,button:this.words(e.button,30)||void 0}:null:null).filter(Boolean);n.length&&(t.ask={title:this.words(e.title,50)||void 0,say:this.words(e.say,160)||void 0,button:this.words(e.button,24)||void 0,rows:n})}read(e){let{P:t}=this;t.name=this.words(e.name,28),t.name||this.fault(`the app has no name`),t.short=this.words(e.short,30),t.idea=this.words(e.idea,120)||t.short,this.look(e.look),this.each(``,()=>this.data(e));let n=this.faults.length;return this.each(``,()=>{this.art(e.art),this.screens(e.screens),this.ask(e.ask),e.cheer!==void 0&&(t.cheer=this.maybe(`cheer`,e.cheer,()=>this.fx(e.cheer,{c:null,up:null},`num`))||``),t.foot=this.words(e.foot,260),this.lost>1&&this.lost>this.total/4&&O(this.lost+` of its `+this.total+` blocks made no sense: `+this.notes.slice(0,3).join(`; `))}),n&&(this.faults.length=n),this.faults.length&&O(this.reason()),t}reason(){let e=this.faults.length>5?[this.faults.length-5+` more like these`]:[],t=this.lame.size?/: there (?:is nothing|are no)\b/:/^$/,n=this.notes.filter(e=>!this.hangs(e)&&!t.test(e)&&!this.faults.some(t=>t.includes(e))).slice(0,3),r=[...this.faults.slice(0,5),...e,...n];return r.length>1?r.map((e,t)=>t+1+`) `+e).join(`; `):r[0]}},F=(e,t)=>t.includes(String(e))?String(e):void 0,re=(e,t,n)=>typeof e==`number`&&isFinite(e)?Math.max(t,Math.min(n,Math.round(e))):void 0,I=e=>typeof e==`string`&&g.goodFmt(e.trim())?e.trim():void 0,L=(e,t,n,r,i)=>{n.label=e.maybe(i,t.label,()=>e.tpl(t.label,r,60)),n.sub=e.maybe(i,t.sub,()=>e.tpl(t.sub,r,160)),n.empty=e.words(t.empty,140)||void 0,n.tone=e.maybe(i,t.tone,()=>e.fx(t.tone,r))},R={big:(e,t,n,r,i)=>{n.big=e.tpl(t.big,r,60),L(e,t,n,r,i),n.meter=e.maybe(i,t.meter,()=>e.fx(t.meter,r,`num`))},ring:(e,t,n,r,i)=>{n.ring=e.fx(t.ring,r,`num`),n.in=e.maybe(i,t.in,()=>e.tpl(t.in,r,24))||``,n.as=F(t.as,[`ring`,`arc`,`ticks`]),n.over=t.over===!0||void 0,L(e,t,n,r,i)},marks:(e,t,n,r,i)=>{n.marks=e.fx(t.marks,r,`num`),n.of=e.maybe(i,t.of,()=>e.fx(t.of,r,`num`))||`0`,n.as=F(t.as,[`dots`,`tally`,`squares`]),L(e,t,n,r,i)},figures:(e,t,n,r,i)=>{let a=D(t.figures).slice(0,5).map(t=>Array.isArray(t)&&t.length>1?e.maybe(i,t,()=>[e.tpl(t[0],r,24),e.tpl(t[1],r,40)]):void 0).filter(Boolean);a.length||O(`there are no figures`),n.figures=a,n.as=F(t.as,[`rows`])},meter:(e,t,n,r,i)=>{n.meter=e.fx(t.meter,r,`num`),n.left=e.maybe(i,t.left,()=>e.tpl(t.left,r,40)),n.right=e.maybe(i,t.right,()=>e.tpl(t.right,r,40)),L(e,t,n,r,i)},say:(e,t,n,r,i)=>{n.say=D(t.say).slice(0,12).map(e=>typeof e==`string`?{words:e}:e).map(t=>E(t)?e.maybe(i,t,()=>({if:t.if===void 0?void 0:e.fx(t.if,r),words:e.tpl(t.words,r,160),tone:F(t.tone,[`good`,`warn`,`bad`]),icon:e.icon(t.icon)||void 0,do:e.maybe(i,t.do,()=>e.act(t.do,r))})):void 0).filter(Boolean),n.say.length||O(`there is nothing to say`),n.show=re(t.show,1,5)},tip:(e,t,n)=>{n.tip=typeof t.tip==`string`&&g.own(e.P.lists,t.tip)?t.tip:O(`there is no list called "`+String(t.tip).slice(0,24)+`"`)},art:(e,t,n)=>{n.art=typeof t.art==`string`?t.art.slice(0,16):O(`it names no drawing`)},buttons:(e,t,n,r,i)=>{n.buttons=D(t.buttons).slice(0,4).map(t=>e.maybe(i,t,()=>e.act(t,r))).filter(Boolean),n.buttons.length||O(`there are no buttons`),n.as=F(t.as,[`row`,`stack`,`big`,`round`])},links:(e,t,n)=>{n.links=D(t.links).map(String).slice(0,8)},taps:(e,t,n,r)=>{let i=e.kept(t.taps);n.taps=i,t.by!==void 0&&(n.by=g.own(e.P.keep[i].map,String(t.by))&&e.P.keep[i].map[String(t.by)].k===`pick`?t.by:O(`"`+String(t.by)+`" is not a pick field of `+i)),t.with!==void 0&&(n.with=e.given(i,t.with,r))},week:(e,t,n,r,i)=>{n.week=e.fx(t.week,r,`num`),n.goal=e.maybe(i,t.goal,()=>e.fx(t.goal,r,`num`)),n.as=F(t.as,[`rings`,`bars`,`dots`]),n.limit=t.limit===!0||void 0,n.ahead=t.ahead===!0||void 0,n.end=F(t.end,[`today`])},month:(e,t,n,r,i)=>{n.month=e.fx(t.month,r,`num`),n.goal=e.maybe(i,t.goal,()=>e.fx(t.goal,r,`num`)),n.as=F(t.as,[`dots`,`heat`,`money`,`number`]),n.of=t.of===void 0?void 0:e.maybe(i,t.of,()=>e.kept(t.of)),n.fmt=I(t.fmt),n.ahead=t.ahead===!0||void 0},chart:(e,t,n,r,i)=>{let a=t.of===void 0?null:e.kept(t.of),o=a?{c:a,up:null}:r;n.as=F(t.as,[`bars`,`line`,`area`,`steps`,`range`]),Array.isArray(t.chart)?(a&&t.chart.length===2||O(`a chart from one time to another needs "of" and two times`),n.chart=t.chart.map(t=>e.fx(t,o,`num`)),n.as=`range`):n.chart=e.fx(t.chart,o,`num`),n.as===`range`&&!Array.isArray(n.chart)&&O(`a range chart needs two times`),n.of=a||void 0,n.over=typeof t.over==`number`||/^\d{1,3}(\s*(day|week|month)s?)?$/.test(String(t.over??``))?String(t.over):void 0;let s=/(week|month)/.exec(String(n.over??``))?.[1];s&&/\[\s*day\s*\]/.test(String(n.chart))&&e.note(i+`: each bar is a `+s+`, and it counts [day], one day of it: write [`+s+`]`),a&&t.by!==void 0&&(n.by=e.fx(t.by,o),RegExp(`^count\\(\\s*`+a+`\\b`).test(String(n.chart))&&(n.chart=`1`)),a&&t.where!==void 0&&(n.where=e.fx(t.where,{c:a,up:null,box:!0})),n.goal=e.maybe(i,t.goal,()=>e.fx(t.goal,r,`num`)),Array.isArray(t.band)&&t.band.length===2&&(n.band=e.maybe(i,t.band,()=>t.band.map(t=>e.fx(t,r,`num`)))),n.limit=t.limit===!0||void 0,n.fmt=I(t.fmt),n.height=re(t.height,90,260),n.empty=e.words(t.empty,140)||void 0},hours:(e,t,n,r)=>{let i=e.listOf(t.hours,r);g.own(e.P.keep,i.c)&&e.P.keep[i.c].fields.some(e=>e.k===`at`||e.k===`start`)||O(i.c+` has no time of day`),n.hours=i.s,n.empty=e.words(t.empty,140)||void 0},ribbon:(e,t,n)=>{n.ribbon=D(t.ribbon).slice(0,3).map(t=>{let n=e.kept(t);return e.P.keep[n].fields.some(e=>e.k===`at`||e.k===`start`)?n:O(n+` has no time of day`)}),n.ribbon.length||O(`it shows nothing`),n.always=t.always===!0||void 0},list:(e,t,n,r,i)=>{let a=e.listOf(t.list,r),o={c:a.c,up:null};if(n.list=a.s,t.sort!==void 0&&(n.sort=e.maybe(i+` sort`,t.sort,()=>(/^-/.test(String(t.sort))?`-`:``)+e.fx(String(t.sort).replace(/^-/,``),o))),t.group!==void 0&&(n.group=t.group===`day`||t.group===`month`?t.group:e.maybe(i+` group`,t.group,()=>e.fx(t.group,o))),Array.isArray(t.order)&&(n.order=t.order.map(t=>e.words(t,40)).slice(0,40)),n.gsum=e.maybe(i+` gsum`,t.gsum,()=>e.tpl(t.gsum,{c:null,up:null,vars:{these:{t:`list`,c:a.c}}},40)),t.chips!==void 0&&(n.chips=e.maybe(i+` chips`,t.chips,()=>D(t.chips).slice(0,8).map(t=>Array.isArray(t)?[e.words(t[0],24)||O(`a chip has no name`),e.fx(t[1],o)]:e.fx(t,o)))),t.search&&(n.search=typeof t.search!=`string`||e.words(t.search,40)),t.tick!==void 0){let[r,o]=String(t.tick).trim().split(/\s+/),s=g.fieldOf(e.P,a.c,r),c=g.own(e.P.keep,r)&&e.P.keep[r].fields.some(e=>e.k===`of`&&e.to===a.c);if(s&&s.k===`yes`||c){n.tick=r,n.per=c&&!s?F(o,[`day`,`week`,`month`,`year`]):void 0;let t=c&&!s?e.P.keep[r].fields.find(e=>!e.opt&&e.is===void 0&&/^(text|pick|picks|num|money|mins|rate|time)$/.test(e.k)):void 0;t&&e.note(i+`: a tick writes down one of "`+r+`" without its "`+t.id+`": give that a usual answer, or let it be left out`)}else e.note(i+`: "`+r.slice(0,24)+`" cannot be ticked`)}n.row=e.row(t.row,o,i),n.mark=e.mark(t.mark,o,i),n.bar=e.maybe(i+` bar`,t.bar,()=>e.fx(t.bar,o,`num`)),n.star=e.maybe(i+` star`,t.star,()=>e.fx(t.star,o)),n.starword=e.words(t.starword,14)||void 0,t.add===!1?n.add=!1:E(t.add)&&g.own(e.P.keep,a.c)?n.add=e.maybe(i+` add`,t.add,()=>e.given(a.c,t.add,r)):typeof t.add==`string`&&(n.add=e.words(t.add,40)),n.first=re(t.first,1,60),n.empty=e.words(t.empty,160)||void 0,n.art=typeof t.art==`string`?t.art.slice(0,16):void 0,n.as=F(t.as,S.rows),n.quiet=t.quiet===!0||void 0,n.keep=t.keep===!0||void 0},tops:(e,t,n,r)=>{let i=e.listOf(t.tops,r),a={c:i.c,up:null};if(n.tops=i.s,n.by=e.fx(t.by,a),t.value!==void 0){let r=String(t.value);n.value=/\bthese\b/.test(r)?e.fx(r,{c:null,up:null,vars:{these:{t:`list`,c:i.c}}},`num`):e.fx(r,a,`num`)}n.fmt=I(t.fmt),n.as=F(t.as,[`bars`,`ring`]),n.plain=t.plain===!0||void 0,n.first=re(t.first,1,20),n.empty=e.words(t.empty,140)||void 0},table:(e,t,n,r,i)=>{let a=e.listOf(t.table,r),o={c:a.c,up:null},s=D(t.cols).map(String).slice(0,8);g.own(e.P.keep,a.c)||O(`a score table is of things that are kept`),s.length&&s.every(t=>g.own(e.P.keep[a.c].map,t)&&/^(num|rate|money)$/.test(e.P.keep[a.c].map[t].k))||O(`its columns are not all numbers of `+a.c),n.table=a.s,n.cols=s,n.double=e.maybe(i+` double`,t.double,()=>e.fx(t.double,o)),n.total=e.maybe(i+` total`,t.total,()=>e.fx(t.total,o,`num`)),n.tie=e.maybe(i+` tie`,t.tie,()=>e.fx(t.tie,o,`num`)),n.word=e.words(t.word,14)||void 0,n.enter=e.words(t.enter,50)||void 0,n.empty=e.words(t.empty,140)||void 0,t.rounds===!1&&(n.rounds=!1)},days:(e,t,n,r,i)=>{let a=e.kept(t.days),o=e.P.keep[a],s=String(t.by??o.fields.find(e=>e.k===`of`)?.id??``);g.own(o.map,s)&&o.map[s].k===`of`&&g.own(e.P.keep,o.map[s].to||``)||O(`its days are not filled from anything kept`),o.day&&o.map[o.day].k===`date`||O(a+` has no day`);let c={c:o.map[s].to,up:null};n.days=a,n.by=s,n.row=e.row(t.row,{c:a,up:null},i),n.score=e.maybe(i+` score`,t.score,()=>e.fx(t.score,c,`num`)),n.only=e.maybe(i+` only`,t.only,()=>e.fx(t.only,c)),n.empty=e.words(t.empty,40)||void 0},plan:(e,t,n,r,i)=>{let a=e.kept(t.plan),o=e.P.keep[a],s=g.own(o.map,String(t.done))?o.map[String(t.done)]:null;o.day&&o.map[o.day].k===`date`||O(a+` has no day`),s&&s.k===`yes`||O(a+` has nothing to tick`),n.plan=a,n.done=t.done,n.missed=F(t.missed,[`next`,`today`,`stay`])||`next`,n.row=e.row(t.row,{c:a,up:null},i),n.empty=e.words(t.empty,40)||void 0},picks:(e,t,n,r,i)=>{let a=e.listOf(t.picks,r),o={c:a.c,up:null};n.picks=a.s,n.take=e.maybe(i+` take`,t.take,()=>e.fx(t.take,r,`num`))||`3`,n.score=e.fx(t.score,o,`num`),n.why=e.maybe(i+` why`,t.why,()=>e.tpl(t.why,o,90)),n.row=e.row(t.row,o,i),n.mins=e.maybe(i+` mins`,t.mins,()=>e.fx(t.mins,o,`num`)),t.log!==void 0&&(n.log=e.kept(t.log)),n.log&&t.with!==void 0&&(n.with=e.given(n.log,t.with,o)),n.empty=e.words(t.empty,140)||void 0,n.done=e.words(t.done,80)||void 0},session:(e,t,n,r,i)=>{let a=typeof t.session==`string`&&g.own(e.P.lists,t.session)?t.session:O(`a session is made from a built-in list`),o={c:a,up:null};if(n.session=a,n.parts=D(t.parts).slice(0,10).map(t=>E(t)?e.maybe(i,t,()=>({name:e.words(t.name,40),if:t.if===void 0?void 0:e.fx(t.if,r),where:t.where===void 0?void 0:e.fx(t.where,o),take:t.take===void 0?`1`:e.fx(t.take,r,`num`),sets:t.sets===void 0?`1`:e.fx(t.sets,o,`num`),reps:t.reps===void 0?void 0:e.fx(t.reps,o,`num`),mins:t.mins===void 0?void 0:e.fx(t.mins,o,`num`),rest:t.rest===void 0?void 0:e.fx(t.rest,o,`num`)})):void 0).filter(Boolean),n.parts.length||O(`a session has no parts`),t.log!==void 0&&(n.log=e.kept(t.log)),n.log&&t.with!==void 0&&(n.with=e.given(n.log,t.with,r)),t.lifts!==void 0){let r=e.P.keep[e.kept(t.lifts)];r.fields.some(e=>e.k===`of`&&e.to===a)&&r.fields.some(e=>e.k===`num`)||O(String(t.lifts)+` needs one of `+a+` and a number`),n.lifts=t.lifts}let s=e.P.lists[a].cols;n.how=s.includes(String(t.how))?t.how:void 0,n.why=s.includes(String(t.why))?t.why:void 0,n.row=e.row(t.row,o,i),n.start=e.words(t.start,30)||void 0,n.finish=e.words(t.finish,50)||void 0,n.empty=e.words(t.empty,140)||void 0},goals:(e,t,n,r)=>{n.goals=e.fx(t.goals,r,`num`);let i=D(t.at).filter(e=>typeof e==`number`&&isFinite(e)&&e>0).sort((e,t)=>e-t).slice(0,14);i.length<2&&O(`it has no places to reach ("at": [5, 10, 20])`),n.at=i.filter((e,t)=>!t||e>i[t-1]),n.unit=e.words(t.unit,16)||void 0,n.fmt=I(t.fmt),n.as=F(t.as,[`all`])},photos:(e,t,n)=>{let r=e.kept(t.photos);e.P.keep[r].fields.some(e=>e.k===`photo`)||O(r+` has no photo`),n.photos=r,n.empty=e.words(t.empty,140)||void 0,n.art=typeof t.art==`string`?t.art.slice(0,16):void 0}},z=e=>JSON.stringify(e).replace(/</g,`\\u003c`).replace(/\u2028|\u2029/g,` `),B=e=>e.replace(/--+|[<>]/g,` `).replace(/\s+/g,` `).trim(),V=e=>String(e??``).replace(/[&"<>]/g,e=>({"&":`&amp;`,'"':`&quot;`,"<":`&lt;`,">":`&gt;`})[e]);function ie(n,r){let i=n.look,a=i.seed||`#3a5bdc`,o=i.mood?i.mood===`dark`:i.page?t(i.page,`#ffffff`)>t(i.page,`#000000`):!1,s=i.page||(o?`#121214`:`#ffffff`),c=te(s,i.ink||(o?`#f4f4f2`:`#16161a`),a,i.card);c.second=i.second?e(i.second,s,3):c.accent;let l=i.band||(i.frame===`band`||i.frame===`sheet`?c.accent:s),u=i.bandink||(t(l,`#ffffff`)>=4.5?`#ffffff`:N(l,`#000000`,.88)),d=te(l,u,i.band?i.second||a:u,``,5);c.band=l;for(let e of[`ink`,`ink2`,`line`,`fill`,`fill2`,`accent`,`accent-ink`,`good`,`warn`,`bad`])c[`b-`+e]=d[e];c[`b-weave`]=N(l,t(c[`b-ink`],`#000000`)>6?`#000000`:`#ffffff`,.13);let f=Object.entries(c).map(([e,t])=>e+`:`+t).join(`;`),p=i.font===`plexmono`||i.font===`commit`,m=(e,t,n)=>t&&t!==n?` data-${e}="${V(t)}"`:``,h=`<html lang="en-GB" data-kit="1" data-plan="1" data-seed="${V(c.accent)}" data-mood="${o?`dark`:`light`}" data-corners="${i.corners===`cut`?`sharp`:V(i.corners)}" data-density="${V(i.density)}" data-setlook="mono" ${o?`data-pin-dark`:`data-pin`}="${f}" data-heads="${V(i.heads)}" data-charts="${V(i.charts)}" data-frame-is="${V(i.frame)}" data-nav="${V(i.nav)}"`+m(`edge`,i.edge,`flat`)+m(`pattern`,i.pattern,`none`)+m(`align`,i.align,`left`)+m(`weight`,i.weight,`bold`)+(i.corners===`cut`?` data-cut`:``)+(p?` data-mono`:``)+`>`,g=[`NAME: ${B(n.name)}`,`IDEA: ${B(n.idea)}`,n.short?`SHORT: ${B(n.short)}`:``,`PALETTE: ${[c.bg,c.accent,c.surface,c.ink,c.second].join(` `)}`].filter(Boolean).join(`
`),{setMap:b,...x}=n,S={...x,keep:Object.fromEntries(Object.entries(n.keep).map(([e,t])=>{let{map:n,...r}=t;return[e,r]}))},C=_.replace(/\nexport \{[^}]*\};\s*$/,`
`);return`<!doctype html>\n<!--\n${g}\n-->\n${h}\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>${V(n.name)}</title>\n<!--KIT-->\n<style>\n${y}\n</style>\n</head>\n<body>\n<div class="ui-app" id="app"></div>\n<script type="application/json" id="plan">${z(S)}<\/script>\n`+(r?`<script type="application/json" id="demo">${z(r)}<\/script>\n`:``)+`<script>\n${C}\n${v}\n<\/script>\n</body>\n</html>\n`}function ae(e,t={}){let i=(e,r,i)=>{let a=new ne;try{let o=a.read(r);return{ok:!0,html:ie(o,t.demo),font:n(o.look.font),notes:[...i,...a.notes],plan:o,json:JSON.stringify(e)}}catch(e){let t=i.filter(t=>!k(e).includes(t)).slice(0,3);return{ok:!1,why:[k(e),...t].join(`; `),notes:[...i,...a.notes]}}};try{let n=A(e),a=h(n);if(!a.faults.length){let e=i(n,a.d,a.notes);if(e.ok||r||t.strict)return e;let o=i(n,n,[]);return o.ok?o:e}if(!r&&!t.strict){let e=i(n,n,[]);if(e.ok||!Object.values(E(n.nums)?n.nums:{}).some(E))return e}let o=a.faults.map(e=>e.say);return{ok:!1,why:(o.length>1?o.slice(0,5).map((e,t)=>`${t+1}) ${e}`).join(`; `):o[0])+`. A description holds only settings: names, words, numbers, and calculations from the list`,notes:a.notes}}catch(e){return{ok:!1,why:e instanceof g.Bad?e.message:`it could not be read`,notes:[]}}}export{x as PLAN_FONTS,b as PLAN_ICONS,ee as mendJson,ae as planApp};