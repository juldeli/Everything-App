# An app, written as data

You write one JSON object: settings for parts that are already on the phone. Adding, changing, deleting, undo, search, settings, copying out and saving are there without being asked for. Leave out what you do not need.

`{"name","short":"30 letters at most","idea","look","art","set","ask","keep","lists","nums","screens","cheer","foot"}`

**Settings and nothing else, or it is refused whole:** no formula or code, no "if this, do that", nothing repeated, no calculation made from another's answer, nothing that changes what is saved, no web address.

## What is kept
`"keep":{"feeds":{"one":"feed","has":{"side":"Which side: pick Left | Right"},"row":[…]}}`. A name (`feeds`, `side`, a column, a calculation) is letters and numbers, used once in the whole app. Never one of these: day week month year sofar all past now today shown none yes no me these it n.

A field is `"Label: kind"`, with `?` after the kind when it may be left empty:
`text 'hint'` · `note` · `pick A | B | +` (+ lets them add their own) · `picks A | B` (several) · `num kg 0..400 step 2.5 quick 5 10` · `money` · `mins` · `rate 5 Awful | Great` · `yes` · `date` · `at` (a moment) · `time` · `start` and `stop` (something that is timed) · `of children` (one of the children) · `many units` (several, each with a count) · `lines` (one on each line) · `photo`. Any may end `is last` (starts as it was last time), `is now` or a usual answer (`is 180`).
Worked out from the fields beside it, and only shown, never counted with: `between bed up` (time or days) · `plus r1 r2 r3` · `minus net fee` · `times price qty` · `per km mins` · `percent water flour` · `weekday on` · of a `many` field, `total force pts`, `left limit force pts`, `share limit force pts`.
Beside `has`: `one`, `many`, `row` [title, line under it, right side], `mark` (letter, `dot side`, `icon cup`, `photo p`, `number n`), `day` (the field that says which day it belongs to), `ahead` true for things to come, `from` a list to pick new ones from, `import` "where their file comes from", `under` and `page` [parts]: its own page, where its fields and its own things are at hand.

`"lists":{"moves":{"cols":["name","why"],"rows":{"Legs":["Squat|Works the whole leg"]}}}`: things that come with the app, in groups; `!` after a name marks it (`star`). One column may be written `"onion, carrot, leek"`. `"set":{"goal":"Hours I want: mins is 480"}`: their settings. `"ask":{"title","say","rows":["goal",{"add":"children","label"}],"button"}`: first questions, on a card.

## Calculations: the whole list
`"nums":{"had":{"calc":"count","of":"cups","over":"day"}}`. `of` is something kept. All take:
- `over`: `day`, `week`, `month`, `year`, `sofar`, `ahead`, `behind`, or the last days as a number (`7`). Left out: ever.
- `only`: answers to keep to: `{"got":false}`, `{"side":"Left"}`, `{"side":["Left","Right"]}`, `{"cost":{"most":5}}` or `least`, `{"with":{"as":"kit"}}` (the answer to that setting). `true` is filled in.
- `mine` true: only this thing's own, for a row or a page of what they belong to (this child's presents).

A `goal` is a number, a setting, or with `mine` a field of that thing.
`count` · `sum` field, times?, start? · `average` `highest` `lowest` field · `best` field (the thing itself) · `last` `first` `next` field? · `change` field · `different` field · `percent` `ratio` field, by · `balance` field, less, lessfield, start? (one kept thing less another) · `left` `above` `share` goal, field? (share is 0 to 1; its goal may be `all`) · `pace` field, goal, by (a date setting), a (`day` `week` `month`): how much each week to get there · `days` over (days with one) · `streak` `longest` least? or most?, field? (days in a row, forgiving one a week) · `time` `averagetime` `timeshare` goal `lasttime` `running` (of a start and stop) · `since` (the last one) · `until` date (a setting) or of · `usualclock` field.

Words show a calculation, a setting or a field in braces, by its name alone: `"{left} to go"`, `{on|day}`, `{meal.cost|£}`. After `|`: `hm` 2h 14m, `timer`, `clock`, `day`, `date`, `in`, `ago`, `days`, `£`, `+£`, `0`, `0.0 kg`, `0%`. A line with nothing to show in it is left out; `["{side}","{ml} ml","{note}"]` leaves out each part that is empty.

## Screens
`"screens":[{"id","title","tab","under","icon","art","lead":[parts],"blocks":[parts],"dock":[parts],"add":{"add":"feeds"}}]`. The first is what they open to; its lead is the one thing they came for. Leave its title out. `add` is the + button, `dock` stays under the thumb.

A part starts with what it is. A calculation is given by its name. All take `title`, `right` (words), `more` (a screen):
- `{"big":"{left}","label","sub","empty","share":"part"}` one huge number or word · `{"ring":"part","in":"{left}","as":"ring|arc|ticks","label","sub","limit":true}` · `{"marks":"had","of":"limit","as":"tally|dots|squares","sub"}` · `{"meter":"part","left","right"}`
- `{"clock":"feeds","label":"feeding now","done":"the last feed","empty"}` runs while one is timed, and else says how long the last was
- `{"figures":[["{n1}","what it is"]],"as":"rows"}` · `{"say":["words",{"words","icon","tone":"good|warn|bad","button":action}]}` · `{"tip":"list"}` one a day · `{"art":"name"}` · `{"links":[screens]}`
- `{"buttons":[actions],"as":"row|stack|round"}` · `{"taps":"nappies","by":"what"}` one tap logs one
- `{"week":"had","goal","as":"rings|bars|dots","limit":true}` · `{"month":"had","as":"dots|heat|money|number","goal"}`, of a calculation over `day`
- `{"chart":"had","over":"30 days","as":"bars|line|area|steps","goal"}`; `"12 weeks"` wants one over `week`, `"6 months"` one over `month` · `{"chart":"kg","of":"lifts"}` each one; `{"chart":"count","of":"nappies","by":"what","over":7}` split into colours · `{"chart":["bed","up"],"of":"nights"}` on a clock · `{"hours":"feeds"}` · `{"ribbon":["feeds"]}` a day as a line
- `{"list":"presents","only","over","mine","sort":"-price","group":"child","total":"price","search":true,"chips":["state",["Not bought",{"got":false}]],"tick":"got","row","bar":"part","star","first":8,"empty"}`; `"tick":"checks day"` ticks a thing off by writing one of `checks` for it that day (so a check needs no other answer)
- `{"tops":"presents","by":"child","value":"price","as":"ring"}` most first, or `"average":"price"`; alone it counts
- `{"plan":"jobs","done":"done","missed":"next|today|stay"}` a week of jobs, each with a date and a yes; what is missed moves by itself · `{"days":"plan","by":"meal"}` a week to fill · `{"picks":"subjects","take":3,"log":"sessions","mins"}` today's few: those left alone longest
- `{"table":"teams","over":"day","cols":["r1","r2"],"double":"joker","tie":"off"}` scores · `{"session":"moves","parts":[{"name","only","sets","reps","rest"}],"how","why","log","lifts"}` step by step · `{"goals":"days1","at":[7,30],"unit":"day"}` · `{"photos":"checks"}`

An action: `log` (writes one down at once), `add` (opens it to fill in), `start`, `stop` (each there when it can be used), `edit` (`"me"`, `"last feeds"`), `go` (a screen's id), `import`, `timer` (minutes or a setting; log, minutes: a field), `calm` (minutes; lines, why, log, field, passed, gave), `show` true (the table, on a television), `collect` {`"collect":"plan","over":"week","lines":"meal.needs","to":"shop","made","done"`} (a week of dinners into one shopping list); with `label`, `icon`, `with` {field: a fixed answer, or `today`, `now`}, `quiet`, `toast`.

## The look
`"look":{"seed","second","page","card","ink","band":"#rrggbb","mood":"light|dark","frame","nav","rows","heads","charts","corners","edge","pattern","align","weight","density","font","colors":{"Left":"#…"}}`
- `frame`: page · band (lead on a block of colour, with an `edge`: flat scallop zigzag wave) · sheet · scene (a drawing behind the lead) · dock (one thing in the middle, big buttons at the thumb) · label · ledger · index · board
- `nav`: tabs float top icons links none (then `go` or `more` opens each other screen) · `rows`: lines cards group tiles index table · `heads`: big small rule · `charts`: soft square thin sharp · `corners`: soft round sharp cut · `pattern`: gingham stripe grid rules · `align`: left middle · `weight`: bold heavy regular light · `density`: regular airy compact
- `font`: system onest plex archivo familjen newsreader sourceserif ebgaramond youngserif plexmono commit nunito fredoka
Choose from the subject's own world. One accent (`seed`) that stands out from the page.

`"art":{"jar":{"view":"190 236","at":"behind|top|right|under|centre","draw":[shapes]}}`, one drawing that is this app's own. A shape: `rect x y w h r`, `circle x y r`, `oval x y rx ry`, `line x y x y`, `path M0 0…`, `beads 15 6 M0 0…` (a string of them), `text x y 'words' size`, `clip jar path…`; then a colour (#hex or accent ink quiet page card second, `/.5` see-through, none) and `stroke colour w`, `in jar`, `lit {part 0 1} colour`, `sway swing bob twinkle blink`. A number may move with a share: `{part 200 80}` goes from 200 to 80 as `part` goes from 0 to 1.

## Rules
Their words, plain and short, UK spelling. An empty app says what to do first, and invents nothing. Every number is what its label says. `cheer` is a share that reaches 1 when they get there. `foot` is a line under Settings.

## One in full: "count my coffees"
{"name":"Coffee Count","short":"How many, and how late","look":{"seed":"#8a4b1f","page":"#ffffff","ink":"#20140c","frame":"page","nav":"none","weight":"heavy","rows":"lines","heads":"small"},
"set":{"most":"Most in a day: num 1..12 is 3","stop1":"None after: time is 14:00"},
"keep":{"cups":{"one":"coffee","has":{"at":"When: at","kind":"What: pick? Espresso | Latte | Filter | + is last"},"row":["{at|clock}","{kind}","{at|day}"]}},
"nums":{"had":{"calc":"count","of":"cups","over":"day"},"left1":{"calc":"left","of":"cups","over":"day","goal":"most"}},
"screens":[{"id":"now1","lead":[{"marks":"had","of":"most","as":"dots","sub":"{left1} left of {most}"},{"buttons":[{"log":"cups","label":"Had one","icon":"cup"}]}],
"blocks":[{"say":[{"words":"None after {stop1|clock}. Decaf from there","icon":"moon"}]},{"week":"had","goal":"most","as":"dots","limit":true,"title":"This week"},{"list":"cups","over":"day","title":"Today","empty":"None yet."}]}]}
