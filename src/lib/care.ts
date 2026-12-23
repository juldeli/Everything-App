// One of our own health apps, changed: the phone's half of what must survive (23 December 2026; the whole of it is said in
// supabase/functions/make/care.ts, which our server reads too).
//
//   careLost    what of ours the new page no longer has, or no longer shows. The phone has the page as it was, so it can hold the new one to that
//   LIMITS      the lowest goal, the fastest pace, the longest fast, kept as a number is saved, whatever button saved it. In the page before the
//               app's own code (frameDoc in lib/make.ts), and only in a page the AI has changed: ours keep to them by themselves
//
// The words of a page take a moment to read and the reader is large, so it is fetched the first time a health app is changed.
import type { ModelId } from './models';
import { modelIdOf } from './tour';

/** Our own apps that say something about a body: they are changed with edits only, never made again whole (writeApp in lib/make.ts). */
const CARE: readonly ModelId[] = ['calories', 'weight', 'fasting', 'water', 'sleep', 'quit', 'skincare', 'baby', 'pregnancy', 'periods', 'meditate', 'workouts', 'running'];
export const careId = (html: string): ModelId | '' => {
  const id = modelIdOf(html);
  return id && CARE.includes(id) ? id : '';
};

/** `lines`: ours, word for word, for our server to put its name to. `say`: the edit that puts all of it back. */
export type Lost = { lines: string[]; say: string };
/** `hidden`: what can no longer be seen in it (seenIn in lib/remake.ts), in words of ours. */
export async function careLost(was: string, now: string, hidden: readonly string[]): Promise<Lost | null> {
  const id = careId(was);
  if (!id) return null;
  const [{ careLines, gone, putBack }, { wordsOf }] = await Promise.all([import('../../supabase/functions/make/care'), import('../../supabase/functions/make/check')]);
  // Under another name it would open empty, and nothing here or on our server would know it for what it is.
  const name = modelIdOf(now) === id ? '' : `- the line that sets KEY, exactly as it was: ${/\bKEY\s*=\s*'[a-z]+:v\d+'/.exec(was)?.[0] || ''}\n`;
  const has = new Set(careLines(now, wordsOf));
  const lines = careLines(was, wordsOf).filter((l) => !has.has(l));
  const had = new Set(gone(id, was).map((m) => m.put)); // an older page of ours may never have had it
  const musts = gone(id, now).filter((m) => !had.has(m.put));
  if (!lines.length && !musts.length && !hidden.length && !name) return null;
  const say = putBack([...musts, ...hidden.map((h) => ({ what: 'seen', has: /./, put: h }))], lines) || 'Put back what this app keeps its things under, and change nothing else:';
  return { lines, say: name ? `${say}\n${name}` : say };
}

/* ---------- the limits, as a number is saved ---------- */

// Each knows only its own app's saved things. What was saved before stands (somebody may have it from an older version), and so does everything
// that keeps to the limit. The number is changed in the app's own copy as well, because it is the same object, so what it draws next is right.
const LIMIT: Partial<Record<ModelId, string>> = {
  calories: `function(v,w){var g=v.goal,o=w.goal||{},p=v.prof||{},a=+p.age||99;if(!g||typeof g.kcal!=='number')return;var l=a<18?(p.sex==='m'?2500:2000):p.sex==='m'?1500:1200;if(g.kcal<l&&g.kcal!==o.kcal)g.kcal=l;if(+p.pace>1)p.pace=1}`,
  weight: `function(v,w){var s=v.set,o=w.set||{};if(!s)return;if(s.adult===false&&s.goal!=null&&s.goal!==o.goal)s.goal=null;if(+s.pace>1)s.pace=1;var h=+s.h||0,f=18.5*Math.pow(h/100,2),b=s.start&&+s.start.kg||0;if(h&&s.goal!=null&&s.goal!==o.goal&&s.goal<f-.05&&(!b||s.goal<b))s.goal=Math.round(f*1000)/1000}`,
  fasting: `function(v,w){var r=v.run,o=w.run||{};if(+v.plan>20&&v.plan!==w.plan)v.plan=20;if(r&&+r.goal>20&&r.goal!==o.goal&&r.goal!==w.plan)r.goal=20}`,
  water: `function(v,w){if(+v.goal>5000&&v.goal!==w.goal)v.goal=5000}`,
};
/** The script for one of these apps, or '' when it has no limit of its own. `id`: from data-limits, which forWhom in lib/host.ts writes. */
export function limitsFor(id: string): string {
  const f = LIMIT[id as ModelId];
  if (!f) return '';
  return `<script>(function(){var h=window.host,set=h.set,get=h.get,K=${JSON.stringify(id)}+':v',was={},f=${f},own=function(k){return String(k).indexOf(K)===0},copy=function(v){try{return JSON.parse(JSON.stringify(v))||{}}catch(e){return{}}};
h.get=function(k){return get.call(h,k).then(function(v){if(own(k)&&v)was=copy(v);return v})};h.set=function(k,v){if(own(k)&&v&&typeof v==='object')try{f(v,was);was=copy(v)}catch(e){}return set.call(h,k,v)}})();</` + `script>`;
}
export const LIMITED = Object.keys(LIMIT);
