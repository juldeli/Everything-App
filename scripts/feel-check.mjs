// What the finger feels in our own apps (1 January 2027, Julian: "what are we doing in our app about sound and haptics"): most had nothing at all.
// Every one of them now has the small tap for a thing ticked off or put in, and only through the kit's three strengths, so none of them buzzes in a way of its own.
import { readFileSync, readdirSync } from 'node:fs'
const own = { intervals: 1, meditate: 1 } // a timer that is felt with the eyes shut: its patterns are its own
const bad = [], rows = []
for (const f of readdirSync('kit/models').filter((x) => x.endsWith('.html'))) {
  const n = f.slice(0, -5), t = readFileSync('kit/models/' + f, 'utf8').replace(/<script data-kit[\s\S]*?<\/script>/g, '')
  const c = (r) => (t.match(r) || []).length
  const tap = c(/UI\.feel\('tap'\)|\? 'goal' : 'tap'/g) + c(/undo:/g), tick = c(/UI\.feel\('tick'\)/g) + c(/UI\.sort\(|ui-range|UI\.deck\(|UI\.swipe/g), goal = c(/'goal'\)|\? 'goal' :|UI\.reached\(|UI\.milestone/g)
  rows.push([n, tick, tap, goal])
  if (!tap) bad.push(`${n}: nothing is felt when something is ticked off or put in`)
  if (!own[n] && /navigator\.vibrate/.test(t)) bad.push(`${n}: buzzes by itself. UI.feel('tick' | 'tap' | 'goal') is the way`)
}
if (process.argv.includes('--list')) for (const r of rows) console.log(r.map((x, i) => String(x).padEnd(i ? 6 : 14)).join(''))
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
console.log(`feel-check: ${rows.length} apps, each with the tap, none with a buzz of its own`)
