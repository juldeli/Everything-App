# An app, written as data

You write one JSON object. Code already on the phone draws the app from it and runs it: adding, changing, deleting, undo, search, settings, copying out and saving are all there without being asked for. You decide what is kept, what adds up to what, what each screen leads with, and how it looks. No code, HTML, CSS or web addresses: they are taken out. Leave out what you do not need.

`{"name","short":"30 letters at most","idea","look","art","set","ask","keep","lists","nums","screens","cheer","foot"}`

## What is kept
`"keep":{"feeds":{"one":"feed","has":{"side":"Which side: pick Left | Right"},"row":[…]}}`. A name (`feeds`, `side`, a column, a sum) is letters and numbers, used once in the whole app. Never one that sums already use: day week month year sofar all past now today shown none yes no me these it n.

A field is `"Label: kind"`, with `?` after the kind when it may be left empty:
`text 'hint'` · `note` · `pick A | B | +` (+ lets them add their own) · `picks A | B` (several) · `num kg 0..400 step 2.5 quick 5 10` · `money` · `mins` · `rate 5 Awful | Great` · `yes` · `date` · `at` (a moment) · `time` · `start` and `stop` (something that is timed) · `of children` (one of the children) · `many units` (several, each with a count n) · `lines` (one on each line) · `photo` · `= up - bed` (worked out).
Any of them may end `is last` (starts as it was last time), `is 180`, `is = goal`, or `if side = 'Bottle'` (only asked then).
Beside `has`: `one`, `many`, `row` [title, line under it, right side], `mark` (letter, `dot side`, `icon cup`, `ring done / all`, `photo p`, `number n`), `day` (the field that says which day it belongs to), `ahead` true for things to come, `from` a list to pick new ones from, `import` "where their file comes from", `under` and `page` [blocks]: its own page, where its fields are at hand.

`"lists":{"moves":{"cols":["name","why"],"rows":{"Legs":["Squat|Works the whole leg"]}}}`: things that come with the app, in groups; `!` after a name marks it (`star`). One column may be written `"onion, carrot, leek"`. `"set":{"goal":"Hours I want: mins is 480"}`: their settings. `"ask":{"title","say","rows":["goal",{"add":"children","button":"Add a child"}],"button"}`: asked once, on the first screen; only what the app cannot work without.

## Sums
`"nums":{"left":"goal - sum(feeds[day], ml)"}`; use them anywhere by name. One that uses a thing's own fields, or `mine( )`, is worked out for the thing in hand. `+ - * / %  = != < >  and or not  a ? b : c  a ?? b` (b when a is empty), `'words'`, `thing.field`, `list[test]`.
Inside `[ ]`: `day week month year sofar` (up to the day being looked at), `past 7`, or any test: `feeds[week and side = 'Left']`.
`count(list) sum(list, x) avg max min last(list) first best(list, x) least distinct(list, x) mine(presents)` (this child's) `open(nights)` (still running) `run(test, 1)` (days in a row, forgiving one a week) `longest(test, 1)` (the best run so far, forgiving the same) `days(7) days(month) since until ago weekday ('Monday') month ('March') clock usual(nights, bed) steady pct(a, b) round clamp nth has(list, x) len plural(n, 'feed') group(word, list) lower`.
Two moments or times give minutes; two dates give days.

Words can hold sums: `"{since|hm} since the last feed"`. After `|`, or as the `fmt` of a chart or of `tops`: `hm` 2h 14m, `timer`, `clock`, `day`, `date`, `in`, `ago`, `days`, `£`, `+£`, `0`, `0.0 kg`, `0%`. A line whose sums are all empty is not shown.

## Screens
`"screens":[{"id","title","tab","under","icon","art","lead":[blocks],"blocks":[…],"dock":[…],"add":{"add":"feeds"}}]`. The first is what they open to; its lead is the one thing they came for. Leave its title out. `tab` is one short word. `add` is the + button, `dock` stays under the thumb.

A block starts with what it is. All take `title`, `if`, `more` (a screen):
- `{"big":"{left}","label","sub","empty","tone":"left < 0 ? 'bad' : none","meter":"0 to 1"}` one huge number or word
- `{"ring":"0 to 1","in":"{left}","as":"ring|arc|ticks"}` · `{"marks":"had","of":"limit","as":"tally|dots|squares"}` · `{"meter":"0 to 1","left","right"}`
- `{"figures":[["{n}","what it is"]],"as":"rows"}` · `{"say":[{"if","words","icon","tone","do":action}]}` the first line that is true
- `{"buttons":[actions],"as":"row|stack|round"}` · `{"taps":"nappies","by":"what"}` one tap logs one · `{"links":[screens]}` · `{"tip":"list"}` one a day · `{"art":"name"}`
- `{"week":"sum of one day","goal","as":"rings|bars|dots","limit":true}` · `{"month":…,"as":"dots|heat|money|number","of":"trades"}`
- `{"chart":"sum of one day","over":"30","as":"bars|line|area|steps","goal"}`, or of one week or month: `{"chart":"sum(runs[week], km)","over":"12 weeks"}`, `[month]` and `"6 months"`; with `"of":"feeds"` the sum is of each one, or, with `by`, split into colours · `{"chart":["bed","up"],"of":"nights"}` from and to on a clock · `{"hours":"feeds"}` · `{"ribbon":["feeds"]}` a day as a line
- `{"list":"mine(presents)","sort":"-price","group":"child","gsum":"{sum(these, price)}","search","chips":[["Not bought","not got"]],"tick":"got","row","bar","star","first":8,"empty"}`; `"tick":"checks day"` ticks a thing off by writing one of `checks` for it that day (so a check needs no other answer)
- `{"tops":"presents","by":"child","value":"price","as":"ring"}` most first; `value` may be of `these`
- `{"table":"teams[day]","cols":["r1","r2"],"double":"joker","tie":"off"}` scores · `{"days":"plan","by":"meal","score"}` a week to fill · `{"picks":"subjects","take":3,"score","why","mins","log":"sessions"}` today's few, chosen by the score
- `{"session":"moves","parts":[{"name","where","sets","reps","rest"}],"how","why","log","lifts"}` step by step · `{"goals":"streak","at":[7,30],"unit":"day"}` · `{"photos":"checks"}` then and now

An action: `log` (writes one down at once), `add` (opens it to fill in), `start`, `stop`, `edit` (a thing: `me`, `last(feeds)`), `go` (a screen's id), `import`, `set` {goal: "=goal + 5"}, `timer` (minutes), `calm` (ten minutes, breathing), `show` (the table, on a television), `gather` {from, of, lines, to, by, done} (a week of dinners into one shopping list); with `label`, `icon`, `with` {field: "=sum" or a word}, `if`, `hot`, `toast`.

## The look
`"look":{"seed","second","page","card","ink","band":"#rrggbb","mood":"light|dark","frame","nav","rows","heads","charts","corners","edge","pattern","align","weight","density","font","colors":{"Left":"#…"}}`
- `frame`: page · band (lead on a block of colour, with an `edge`: flat scallop zigzag wave) · sheet · scene (a drawing behind the lead) · dock (one thing in the middle, big buttons at the thumb) · label · ledger · index · board
- `nav`: tabs float top icons links none (then `go` or `more` opens each other screen) · `rows`: lines cards group tiles index table · `heads`: big small rule · `charts`: soft square thin sharp · `corners`: soft round sharp cut · `pattern`: gingham stripe grid rules · `align`: left middle · `weight`: bold heavy regular light · `density`: regular airy compact
- `font`: system onest plex archivo familjen newsreader sourceserif ebgaramond youngserif plexmono commit nunito fredoka
Choose from the subject's own world, and never the same set twice. One accent (`seed`) that stands out from the page.

`"art":{"jar":{"view":"190 236","at":"behind|top|right|under|centre","draw":[shapes]}}`, one drawing that is this app's own and moves with their numbers. A shape: `rect x y w h r`, `circle x y r`, `oval x y rx ry`, `line x y x y`, `path M0 0…`, `beads 15 6 M0 0…` (a string of them), `text x y 'words' size`, `clip jar path…`; then a colour (#hex or accent ink quiet page card second, `/.5` see-through, none) and `stroke colour w`, `in jar`, `lit {part} colour`, `move`, `turn`, `if {test}`, `sway swing bob twinkle blink`. Any number may be `{a sum}`.

## Rules
Their words, plain and short, UK spelling. Never invent their history: an empty app says what to do first, and still has its drawing. A serious subject looks serious. Every number is what its label says. `cheer` is a sum that reaches 1 when they get there. `foot` is a line under Settings.

## One in full: "count my coffees"
{"name":"Coffee Count","short":"How many, and how late","look":{"seed":"#8a4b1f","page":"#ffffff","ink":"#20140c","frame":"page","nav":"none","weight":"heavy","rows":"lines","heads":"small"},
"set":{"most":"Most in a day: num 1..12 is 3","stop":"None after: time is 14:00"},
"keep":{"cups":{"one":"coffee","has":{"at":"When: at","kind":"What: pick? Espresso | Latte | Filter | + is last"},"row":["{kind ?? 'Coffee'}","{at|day}","{at|clock}"]}},
"nums":{"had":"count(cups[day])"},
"screens":[{"id":"now","lead":[{"marks":"had","of":"most","as":"dots","sub":"{had < most ? most - had + ' left today' : 'That is your lot'}","tone":"had > most ? 'bad' : none"},{"buttons":[{"log":"cups","label":"Had one","icon":"cup"}]}],
"blocks":[{"say":[{"if":"clock(now) > stop","words":"Past {stop|clock}. Decaf from here","icon":"moon"}]},{"week":"had","goal":"most","as":"dots","limit":true,"title":"This week"},{"list":"cups[day]","title":"Today","empty":"None yet."},{"chart":"had","over":"30","goal":"most","title":"A month"}]}]}
