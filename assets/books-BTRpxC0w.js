var e=`<!doctype html>
<!-- NAME: Books
IDEA: Your shelf of books read, reading and next, with a timer for reading sessions, a goal for the year and what you've read in numbers.
SHORT: Track every book you read
PALETTE: #f7f4ee, #b3412e, #ffffff, #1f1a17, #2f6f6a
MODEL: Bookly, Goodreads, StoryGraph -->
<html lang="en" data-seed="#b3412e" data-mood="light" data-corners="soft" data-density="regular" data-setlook="soft" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f7f4ee">
<title>Books</title>
<script type="application/json" id="ui-features">
[
{
"id": "goal",
"label": "Reading goal",
"say": "How many books this year, and whether you're on track",
"icon": "target",
"hide": "#goal"
},
{
"id": "shelf",
"label": "Your shelf",
"say": "The books you've read on a drawn wooden shelf",
"icon": "book",
"hide": ".bk-sec:has(#shelf)"
},
{
"id": "quotes",
"label": "Quotes",
"say": "Save the lines you love, with their page",
"icon": "note",
"hide": ".bk-sec:has(#b-quotes)"
},
{
"id": "stats",
"label": "Stats",
"say": "Books each month, pages a day and your ratings",
"icon": "chart",
"hide": "[data-tab=st]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --lift: 0 1px 2px rgba(31, 26, 23, .05), 0 10px 24px rgba(31, 26, 23, .08); --serif: "New York", "Iowan Old Style", Georgia, "Times New Roman", serif; }
.bk-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.bk-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.bk-top .ui-largetitle { margin: 0; }
.bk-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.bk-rbs { display: flex; gap: 8px; }
.bk-rb { width: 44px; height: 44px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: var(--lift); }
.bk-rb.fill { background: var(--accent); color: var(--accent-ink); }
.bk-rb:active { transform: scale(.9); transition-duration: 60ms; }
.bk-rb svg.ui-i { width: 22px; height: 22px; }

/* the cover, drawn for each book unless they add a photo */
.bk-cv { position: relative; aspect-ratio: 2 / 3; border-radius: 4px 6px 6px 4px; overflow: hidden; box-shadow: 0 1px 2px rgba(0, 0, 0, .12), 0 6px 14px rgba(0, 0, 0, .12); background: #ccc center / cover no-repeat; flex: none; }
.bk-cv::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0, 0, 0, .18), rgba(255, 255, 255, .08) 4%, transparent 9%); pointer-events: none; }
.bk-cv svg { width: 100%; height: 100%; display: block; }

/* the year's goal */
.bk-goal { display: flex; align-items: center; gap: 16px; margin: 18px var(--side) 0; }
.bk-goal .txt { flex: 1; min-width: 0; }
.bk-goal b { display: block; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.bk-goal small { display: block; font: 500 15px/20px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.bk-goal .bar { height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; margin-top: 10px; }
.bk-goal .bar i { display: block; height: 100%; border-radius: 4px; background: var(--accent); width: 0; transition: width 700ms var(--ease); }
.bk-goal .stack { position: relative; width: 74px; height: 64px; flex: none; }

/* currently reading */
.bk-now { display: flex; gap: 16px; overflow-x: auto; padding: 4px var(--side) 10px; scroll-snap-type: x mandatory; scroll-padding: 0 var(--side); scrollbar-width: none; }
.bk-now::-webkit-scrollbar { display: none; }
.bk-cur { flex: none; width: 100%; display: flex; gap: 16px; scroll-snap-align: start; text-align: left; color: var(--ink); }
.bk-cur.many { width: calc(100% - 34px); }
.bk-cur .bk-cv { width: 104px; }
.bk-cur .info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.bk-cur h3 { margin: 2px 0 0; font: 700 20px/25px var(--serif); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.bk-cur p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bk-cur .prog { margin-top: auto; }
.bk-cur .prog span { display: flex; justify-content: space-between; font: 600 13px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.bk-cur .prog .bar { height: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; margin: 6px 0 10px; }
.bk-cur .prog .bar i { display: block; height: 100%; background: var(--accent); border-radius: 3px; }
.bk-cur .acts { display: flex; gap: 8px; }
.bk-cur .acts .ui-btn { flex: 1; }

/* the shelf, drawn: spines of the books they've read */
.bk-shelf { margin: 0 var(--side); border-radius: 18px; overflow: hidden; background: linear-gradient(#efe6d6, #e6dac4); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .6); padding: 14px 12px 0; }
.bk-row { display: flex; align-items: flex-end; gap: 3px; min-height: 120px; padding: 0 6px; position: relative; }
.bk-row::after { content: ""; position: absolute; left: -12px; right: -12px; bottom: -10px; height: 12px; background: linear-gradient(#b78e5e, #9c7447); box-shadow: 0 4px 8px rgba(80, 50, 20, .25); }
.bk-row + .bk-row { margin-top: 26px; }
.bk-spine { position: relative; flex: none; border-radius: 2px 2px 1px 1px; display: flex; align-items: center; justify-content: center; overflow: hidden; box-shadow: inset -2px 0 0 rgba(0, 0, 0, .12), inset 2px 0 0 rgba(255, 255, 255, .15); }
.bk-spine span { writing-mode: vertical-rl; transform: rotate(180deg); font: 700 11px/1 var(--serif); letter-spacing: .02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-height: 92%; }
.bk-spine i { position: absolute; left: 0; right: 0; height: 3px; background: rgba(255, 255, 255, .35); }
.bk-lean { transform: rotate(-9deg); transform-origin: bottom right; margin-left: 8px; }
.bk-plant { flex: none; width: 34px; margin-left: auto; }
.bk-shelfpad { height: 24px; }
.bk-shelf .none { padding: 26px 10px 34px; text-align: center; font: 600 15px/21px var(--ui-font); color: #6a5236; }

.bk-sec { margin-top: 34px; }
.bk-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.bk-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.bk-sh span, .bk-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.bk-sh button { color: var(--accent); font-weight: 600; }
.bk-tabs { display: flex; gap: 8px; padding: 0 var(--side); margin-bottom: 14px; overflow-x: auto; scrollbar-width: none; }
.bk-tabs::-webkit-scrollbar { display: none; }
.bk-tabs button { flex: none; height: 34px; padding: 0 14px; border-radius: 17px; background: var(--fill); font: 600 15px/1 var(--ui-font); color: var(--ink); }
.bk-tabs button.on { background: var(--ink); color: var(--bg); }
.bk-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px 14px; padding: 0 var(--side); }
.bk-cell { text-align: left; color: var(--ink); min-width: 0; }
.bk-cell .bk-cv { width: 100%; }
.bk-cell b { display: block; font: 600 14px/18px var(--ui-font); margin-top: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bk-cell small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bk-stars { color: #e0a526; letter-spacing: 1px; font-size: 13px; }
.bk-empty { padding: 6px var(--side) 0; font: 500 15px/21px var(--ui-font); color: var(--ink2); margin: 0; }

/* a book's own page */
.bk-hero { display: flex; flex-direction: column; align-items: center; padding: 10px var(--side) 0; text-align: center; }
.bk-hero .bk-cv { width: 150px; box-shadow: 0 2px 4px rgba(0, 0, 0, .14), 0 18px 36px rgba(0, 0, 0, .18); }
.bk-hero h1 { margin: 18px 0 0; font: 700 26px/31px var(--serif); letter-spacing: -0.01em; }
.bk-hero p { margin: 4px 0 0; font: 500 16px/21px var(--ui-font); color: var(--ink2); }
.bk-rate { display: flex; gap: 4px; justify-content: center; margin-top: 12px; }
.bk-rate button { width: 36px; height: 36px; display: grid; place-items: center; color: var(--fill2); }
.bk-rate button.on { color: #e0a526; }
.bk-rate svg { width: 28px; height: 28px; }
.bk-stat { display: grid; grid-template-columns: repeat(3, 1fr); padding: 0 var(--side); margin-top: 22px; }
.bk-stat div { text-align: center; }
.bk-stat div + div { border-left: 1px solid var(--line); }
.bk-stat b { display: block; font: 800 20px/24px var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
.bk-stat span { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.bk-pbig { margin: 0 var(--side); }
.bk-pbig .bar { height: 10px; border-radius: 5px; background: var(--fill); overflow: hidden; }
.bk-pbig .bar i { display: block; height: 100%; border-radius: 5px; background: var(--accent); transition: width 600ms var(--ease); }
.bk-pbig p { display: flex; justify-content: space-between; margin: 8px 0 0; font: 600 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.bk-pacts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 14px var(--side) 0; }
.bk-quote { margin: 0 var(--side); padding: 14px 16px 14px 18px; border-left: 3px solid var(--accent); background: var(--surface); border-radius: 0 14px 14px 0; }
.bk-quote + .bk-quote { margin-top: 10px; }
.bk-quote p { margin: 0; font: 400 17px/25px var(--serif); font-style: italic; }
.bk-quote small { display: block; margin-top: 6px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.bk-notes { margin: 0 var(--side); }
.bk-notes textarea { width: 100%; min-height: 110px; border-radius: 14px; border: 0; background: var(--surface); padding: 14px 16px; font: 400 17px/24px var(--serif); color: var(--ink); resize: vertical; box-shadow: var(--lift); }

/* search results */
.bk-res { display: flex; gap: 14px; align-items: center; padding: 12px var(--side); text-align: left; width: 100%; color: var(--ink); }
.bk-res + .bk-res { border-top: 1px solid var(--line); }
.bk-res .bk-cv { width: 46px; }
.bk-res b { display: block; font: 600 16px/21px var(--ui-font); }
.bk-res small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.bk-res .add { margin-left: auto; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); flex: none; }
.bk-res .add svg.ui-i { width: 20px; height: 20px; }
.bk-status { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 0 var(--side); }
.bk-status button { padding: 12px 6px; border-radius: 14px; background: var(--fill); font: 600 14px/18px var(--ui-font); color: var(--ink); text-align: center; }
.bk-status button.on { background: var(--accent); color: var(--accent-ink); }

/* the reading timer */
.bk-timer { text-align: center; padding: 8px var(--side) 0; }
.bk-timer .bk-cv { width: 120px; margin: 0 auto; }
.bk-timer h2 { margin: 14px 0 0; font: 700 20px/25px var(--serif); }
.bk-timer .t { margin-top: 22px; font: 800 64px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.bk-timer .l { margin-top: 6px; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.bk-timer .acts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 26px; }
.bk-pg { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 12px; }
.bk-pg button { width: 52px; height: 52px; border-radius: 50%; background: var(--fill); font: 600 24px/1 var(--ui-font); color: var(--ink); }
.bk-pg input { width: 140px; height: 64px; text-align: center; border-radius: 16px; border: 0; background: var(--surface); box-shadow: var(--lift); font: 800 36px/1 var(--ui-display); color: var(--ink); font-variant-numeric: tabular-nums; }
.bk-pgl { text-align: center; font: 500 15px/20px var(--ui-font); color: var(--ink2); margin: 10px 0 0; }

/* numbers */
.bk-figs { display: grid; grid-template-columns: 1fr 1fr; gap: 22px 16px; padding: 0 var(--side); }
.bk-fig b { display: block; font: 800 28px/1.05 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.bk-fig span { display: block; margin-top: 4px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.bk-panel { margin: 0 var(--side); padding: 14px 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); }
.bk-hist { display: grid; gap: 8px; padding: 0 var(--side); }
.bk-hist div { display: grid; grid-template-columns: 70px 1fr 26px; gap: 10px; align-items: center; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.bk-hist i { display: block; height: 10px; border-radius: 5px; background: var(--fill); overflow: hidden; }
.bk-hist i em { display: block; height: 100%; background: #e0a526; border-radius: 5px; }
.bk-hist b { text-align: right; font-weight: 600; color: var(--ink); font-variant-numeric: tabular-nums; }
.bk-high { display: flex; gap: 14px; align-items: center; margin: 0 var(--side); padding: 12px 0; }
.bk-high + .bk-high { border-top: 1px solid var(--line); }
.bk-high .bk-cv { width: 44px; }
.bk-high small { display: block; font: 600 13px/17px var(--ui-font); color: var(--accent); }
.bk-high b { display: block; font: 600 16px/21px var(--ui-font); }
.bk-high span { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Library -->
  <section class="ui-screen has-tabbar" id="lib">
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Books</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" data-add aria-label="Add a book"></button></div></header>
    <div class="ui-scroll">
      <div class="bk-in">
        <div class="bk-top"><div><h1 class="ui-largetitle">Books</h1><p id="lib-sub"></p></div><div class="bk-rbs"><button class="bk-rb" type="button" data-settings aria-label="Settings"></button><button class="bk-rb fill" type="button" data-add aria-label="Add a book"></button></div></div>
        <div class="bk-goal" id="goal"></div>
        <div class="bk-sec" id="now-sec"><div class="bk-sh"><h2>Reading now</h2><span id="now-s"></span></div><div class="bk-now" id="now"></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2 id="shelf-t">Your shelf</h2><span id="shelf-s"></span></div><div class="bk-shelf" id="shelf"></div></div>
        <div class="bk-sec"><div class="bk-tabs" id="shelves"></div><div class="bk-grid" id="grid"></div><p class="bk-empty" id="grid-empty" hidden></p></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab on" type="button" data-tab="lib"><span data-ti="book"></span>Books</button>
      <button class="ui-tab" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
    </nav>
  </section>

  <!-- Stats -->
  <section class="ui-screen has-tabbar" id="st" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Stats</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bk-in">
        <div class="bk-top"><div><h1 class="ui-largetitle">Stats</h1><p id="st-sub"></p></div></div>
        <div style="padding:14px var(--side) 0"><div class="ui-seg" id="st-year"></div></div>
        <div class="bk-sec" style="margin-top:22px"><div class="bk-figs" id="st-figs"></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Books each month</h2><span id="st-m-s"></span></div><div class="bk-panel"><div id="st-months"></div></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Pages, last 30 days</h2><span id="st-p-s"></span></div><div class="bk-panel"><div id="st-pages"></div></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Your ratings</h2><span id="st-r-s"></span></div><div class="bk-hist" id="st-rates"></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Highlights</h2></div><div id="st-high"></div></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="lib"><span data-ti="book"></span>Books</button>
      <button class="ui-tab on" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
    </nav>
  </section>

  <!-- a book -->
  <section class="ui-screen" id="book" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="b-nav"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="b-edit">Edit</button></div></header>
    <div class="ui-scroll">
      <div class="bk-in">
        <div class="bk-hero"><div class="bk-cv" id="b-cv"></div><h1 id="b-title"></h1><p id="b-author"></p><div class="bk-rate" id="b-rate"></div></div>
        <div class="bk-sec" style="margin-top:22px"><div class="bk-status" id="b-status"></div></div>
        <div id="b-prog-wrap" class="bk-sec" style="margin-top:22px"><div class="bk-pbig"><div class="bar"><i id="b-bar"></i></div><p><span id="b-pg"></span><span id="b-pct"></span></p></div>
          <div class="bk-pacts"><button class="ui-btn" type="button" id="b-read">Start reading</button><button class="ui-btn tinted" type="button" id="b-upd">Update page</button></div></div>
        <div class="bk-stat" id="b-stat"></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Quotes</h2><button type="button" id="b-qadd">Add</button></div><div id="b-quotes"></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Your notes</h2><span id="b-note-s"></span></div><div class="bk-notes"><textarea id="b-note" maxlength="4000" placeholder="What you thought, what stayed with you"></textarea></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Reading sessions</h2><span id="b-ses-s"></span></div><div class="ui-list" id="b-ses" style="margin:0 var(--side)"></div></div>
        <div style="height:32px"></div>
      </div>
    </div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your shelves, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bk-in">
        <div class="bk-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-list">
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Books this year</span><span class="ui-row-sub">Your reading goal</span></span><div class="ui-stepper"><button type="button" id="s-gdn" aria-label="Fewer">−</button><b id="s-goal"></b><button type="button" id="s-gup" aria-label="More">+</button></div></div>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-import"><span class="ui-row-main"><span class="ui-row-title">Bring in your books</span><span class="ui-row-sub">From a Goodreads or StoryGraph export</span></span></button>
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my books</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every book, quote, note and reading session. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>
</div>

<!-- add a book -->
<div class="ui-sheet full" id="add" hidden role="dialog" aria-label="Add a book">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="a-cancel">Cancel</button><h2>Add a book</h2><button class="ui-navbtn strong" type="button" id="a-own">Type it in</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" style="margin-top:6px"><div class="ui-search"><span data-ti="search"></span><input id="a-q" type="search" placeholder="Title or author" autocomplete="off" enterkeyhint="search"></div></div>
    <p class="bk-empty" id="a-msg" style="margin-top:14px"></p>
    <div id="a-res" style="margin-top:6px"></div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- a book's details -->
<div class="ui-sheet full" id="ed" hidden role="dialog" aria-label="Book">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-title">New book</h2><button class="ui-navbtn strong" type="button" id="e-save">Add</button></div>
  <div class="ui-sheet-body">
    <div style="display:flex;gap:16px;padding:6px var(--side) 0;align-items:flex-start">
      <button class="bk-cv" type="button" id="e-cv" style="width:96px" aria-label="Cover"></button>
      <div style="flex:1;display:grid;gap:8px;min-width:0">
        <input class="ui-input" id="e-t" type="text" maxlength="140" placeholder="Title" autocomplete="off">
        <input class="ui-input" id="e-a" type="text" maxlength="80" placeholder="Author" autocomplete="off">
        <input class="ui-input" id="e-p" type="number" inputmode="numeric" min="1" max="5000" placeholder="Pages">
      </div>
    </div>
    <div class="ui-pad" style="margin-top:10px"><button class="ui-btn sm gray" type="button" id="e-photo">Use a photo of the cover</button></div>
    <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Shelf</h3></div><div class="bk-status" id="e-status"></div></div>
    <div class="ui-section" style="margin-top:22px" id="e-done-wrap"><div class="ui-section-head"><h3 class="ui-headline">Finished on</h3></div><div class="ui-pad"><input class="ui-input" id="e-done" type="date"></div></div>
    <div class="ui-section" style="margin-top:36px" id="e-del-wrap"><div class="ui-list"><button class="ui-row center" type="button" id="e-del"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Remove this book</span></span></button></div></div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- update the page they're on -->
<div class="ui-sheet" id="upd" hidden role="dialog" aria-label="Update page">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="u-cancel">Cancel</button><h2 id="u-title">What page are you on?</h2><button class="ui-navbtn strong" type="button" id="u-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="bk-pg"><button type="button" id="u-dn" aria-label="Back a page">−</button><input id="u-pg" type="number" inputmode="numeric" min="0"><button type="button" id="u-up" aria-label="Forward a page">+</button></div>
    <p class="bk-pgl" id="u-l"></p>
    <div class="ui-pad" style="margin-top:16px"><button class="ui-btn tinted block" type="button" id="u-fin">I finished it</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- the reading timer -->
<div class="ui-sheet full" id="tm" hidden role="dialog" aria-label="Reading session">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="t-cancel">Discard</button><h2>Reading</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body">
    <div class="bk-timer"><div class="bk-cv" id="t-cv"></div><h2 id="t-title"></h2><div class="t" id="t-t">0:00</div><div class="l" id="t-l"></div>
      <div class="acts"><button class="ui-btn gray" type="button" id="t-pause">Pause</button><button class="ui-btn" type="button" id="t-stop">Finish</button></div>
      <div class="ui-pad" style="margin-top:14px;padding:0"><button class="ui-btn plain block" type="button" id="t-quote">Save a quote</button></div>
    </div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- a quote -->
<div class="ui-sheet" id="qt" hidden role="dialog" aria-label="A quote">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="q-cancel">Cancel</button><h2>A quote</h2><button class="ui-navbtn strong" type="button" id="q-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" style="margin-top:6px"><textarea class="ui-input" id="q-text" rows="4" maxlength="800" placeholder="Copy out the line you want to keep" style="height:auto;padding-top:12px;font-family:var(--serif)"></textarea></div>
    <div class="ui-pad" style="margin-top:10px"><input class="ui-input" id="q-page" type="number" inputmode="numeric" min="1" placeholder="Page (optional)"></div>
    <div class="ui-pad" style="margin-top:10px" id="q-del-wrap"><button class="ui-btn danger block" type="button" id="q-del">Delete quote</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'books:v1', DAY = 864e5, MIN = 6e4;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var host = window.host || null;
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var plural = function (n, w) { return n.toLocaleString('en-GB') + ' ' + w + (n === 1 ? '' : 's'); };
  var hm = function (m) { m = Math.round(m); return m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : '') : m + 'm'; };
  var nice = function (t, o) { return new Date(t).toLocaleDateString('en-GB', o || { day: 'numeric', month: 'short', year: 'numeric' }); };
  var SHELVES = [['reading', 'Reading'], ['want', 'Want to read'], ['read', 'Read'], ['dnf', 'Stopped']];
  var PAL = [['#1f3a5f', '#f2c14e'], ['#b3412e', '#f7e8d0'], ['#2f6f6a', '#f4d9a6'], ['#3d2c4f', '#e8a3b3'], ['#e7d7b8', '#2a2420'], ['#203a2a', '#d8c27a'], ['#c76b3a', '#1f1a17'], ['#e9e3d6', '#8a2f2f'], ['#14213d', '#fca311'], ['#6b4f3a', '#f1e3c8'], ['#8aa29e', '#1f2a2a'], ['#5e1f2b', '#f0c9a0']];
  var hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || !Array.isArray(S.books);
  if (fresh) S = { books: [], goal: 12, shelf: 'want' };
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && host && Array.isArray(host.imported)) { host.imported.forEach(function (l) { bringIn(l && l.rows || []); }); if (S.books.length) save(); }
  if (fresh && !S.books.length && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function bringIn(rows) {
    var n = 0, have = {}; S.books.forEach(function (b) { have[(b.title + '|' + b.author).toLowerCase()] = 1; });
    rows.forEach(function (r) {
      var keys = Object.keys(r), g = function () { var names = [].slice.call(arguments); for (var i = 0; i < names.length; i++) { var nm = names[i], k = keys.filter(function (x) { return x.toLowerCase().replace(/[^a-z]/g, '') === nm; })[0]; if (k && r[k] !== '' && r[k] != null) return r[k]; } return ''; };
      var title = String(g('title', 'name') || '').trim().slice(0, 140); if (!title) return;
      var author = String(g('author', 'authors', 'by') || '').trim().slice(0, 80), id = (title + '|' + author).toLowerCase(); if (have[id]) return; have[id] = 1;
      var sh = String(g('exclusiveshelf', 'readstatus', 'shelf', 'status') || '').toLowerCase(), status = /current|reading/.test(sh) ? 'reading' : /to-read|want|to read/.test(sh) ? 'want' : /did-not|dnf|did not/.test(sh) ? 'dnf' : 'read';
      var rating = Math.round(Number(g('myrating', 'starrating', 'rating')) || 0), pages = parseInt(g('numberofpages', 'pages', 'pagecount'), 10) || 0, done = String(g('dateread', 'lastdateread', 'finished', 'datefinished') || '');
      var dk = /^\\d{4}-\\d{2}-\\d{2}/.test(done) ? done.slice(0, 10) : /^\\d{4}\\/\\d{2}\\/\\d{2}/.test(done) ? done.slice(0, 10).replace(/\\//g, '-') : '';
      S.books.push({ id: uid(), title: title, author: author, pages: pages, status: status, page: status === 'read' ? pages : 0, rating: Math.max(0, Math.min(5, rating)), added: Date.now(), done: status === 'read' ? (dk || '') : '', sessions: [], quotes: [], note: '' }); n++;
    });
    return n;
  }
  function demo() {
    var now = new Date(), y = now.getFullYear(), d = function (m, day) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + day).slice(-2); };
    var mk = function (t, a, p, st, r, dk, page) { return { id: uid(), title: t, author: a, pages: p, status: st, page: page != null ? page : st === 'read' ? p : 0, rating: r || 0, added: Date.now() - 90 * DAY, done: dk || '', sessions: [], quotes: [], note: '' }; };
    S.books = [
      mk('The Salt Road', 'Imogen Hale', 384, 'reading', 0, '', 212), mk('Small Hours', 'Daniel Okafor', 248, 'reading', 0, '', 41),
      mk('A Field Guide to Clouds', 'Ruth Bannerman', 192, 'read', 5, d(11, 28)), mk('The Lighthouse Year', 'Sam Petrakis', 336, 'read', 4, d(11, 9)), mk('Paper Kingdoms', 'Lena Morris', 412, 'read', 4, d(10, 17)),
      mk('Night Ferry', 'J. K. Adeyemi', 290, 'read', 3, d(9, 22)), mk('Orchard', 'Hannah Lowe-Barnes', 220, 'read', 5, d(8, 30)), mk('The Quiet Engine', 'Marcus Feld', 356, 'read', 4, d(7, 14)),
      mk('Winter Rooms', 'Clara Voss', 268, 'read', 3, d(6, 2)), mk('Tidewater', 'Noor Haddad', 310, 'read', 4, d(4, 19)), mk('The Map Room', 'Felix Arden', 455, 'read', 5, d(3, 3)),
      mk('Moth & Lantern', 'Iris Pell', 198, 'want'), mk('Second Summer', 'Tomás Reyes', 344, 'want'), mk('The Glass Orchard', 'Beatrix Lyle', 402, 'want'), mk('Under the Viaduct', 'Kofi Mensah', 276, 'dnf', 2, '', 88)
    ];
    var b = S.books[0]; for (var i = 1; i <= 18; i++) b.sessions.push({ t: Date.now() - i * DAY + 21 * 36e5, mins: 18 + (i * 7) % 25, from: Math.max(0, 212 - i * 11), to: 212 - (i - 1) * 11 });
    S.books[1].sessions.push({ t: Date.now() - 2 * DAY, mins: 26, from: 0, to: 41 });
    b.quotes = [{ id: uid(), text: 'The road remembers everyone who walks it, but it only ever speaks of the last.', page: 141 }];
    b.note = 'Slow start, then I couldn\\'t put it down. The chapter in the salt flats is the best thing I\\'ve read this year.';
  }
  var byId = function (id) { return S.books.filter(function (b) { return b.id === id; })[0]; };
  var on = function (st) { return S.books.filter(function (b) { return b.status === st; }); };

  /* ---------- covers, drawn for each book ---------- */
  function cover(b) {
    if (b.photo) return '';
    var h = hash(b.title + '|' + b.author), p = PAL[h % PAL.length], bg = p[0], fg = p[1], lay = (h >> 8) % 4, t = esc(b.title), a = esc(b.author || '');
    var words = b.title.split(/\\s+/), lines = [], cur = '';
    words.forEach(function (w) { if ((cur + ' ' + w).trim().length > 11 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) lines.push(cur); lines = lines.slice(0, 4);
    // the title always fits the cover: the longest line sets the size (Georgia bold is about 0.6 of its size a letter)
    var longest = Math.max.apply(null, lines.map(function (l) { return l.length; }));
    var fs = Math.min(lines.length > 3 ? 17 : lines.length > 2 ? 19 : 22, Math.floor((lay === 2 ? 98 : 100) / (longest * 0.6))), txt = function (y0, anchor, x) { return lines.map(function (l, i) { return '<text x="' + x + '" y="' + (y0 + i * (fs + 3)) + '" text-anchor="' + anchor + '" font-family="Georgia,\\'Times New Roman\\',serif" font-weight="700" font-size="' + fs + '" fill="' + fg + '">' + esc(l) + '</text>'; }).join(''); };
    var au = '<text x="60" y="166" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="600" font-size="8.5" letter-spacing=".6" fill="' + fg + '" opacity=".85">' + a.toUpperCase().slice(0, 26) + '</text>';
    var art = '';
    if (lay === 0) art = '<circle cx="60" cy="112" r="26" fill="' + fg + '" opacity=".9"/><path d="M0 128 C30 118 50 134 120 120 V180 H0Z" fill="' + bg + '" opacity=".55"/>' + txt(40, 'middle', 60);
    else if (lay === 1) art = '<rect x="10" y="10" width="100" height="160" fill="none" stroke="' + fg + '" stroke-width="1.2" opacity=".7"/><rect x="14" y="14" width="92" height="152" fill="none" stroke="' + fg + '" stroke-width=".6" opacity=".5"/><path d="M60 98l7 12h-14z" fill="' + fg + '"/>' + txt(52, 'middle', 60);
    else if (lay === 2) art = '<rect y="0" width="120" height="70" fill="' + fg + '" opacity=".14"/><g stroke="' + fg + '" stroke-width="1.4" opacity=".55">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M0 ' + (112 + i * 7) + ' C40 ' + (104 + i * 7) + ' 80 ' + (120 + i * 7) + ' 120 ' + (110 + i * 7) + '" fill="none"/>'; }).join('') + '</g>' + txt(32, 'start', 12).replace(/x="12"/g, 'x="12"');
    else art = '<rect x="0" y="94" width="120" height="86" fill="' + fg + '"/><text x="60" y="140" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="' + bg + '">&#10022;</text>' + txt(34, 'middle', 60);
    var auC = lay === 3 ? au.replace('fill="' + fg + '"', 'fill="' + bg + '"') : au;
    return '<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + t + '"><rect width="120" height="180" fill="' + bg + '"/>' + art + auC + '</svg>';
  }
  function cv(b, cls) { return '<div class="bk-cv' + (cls ? ' ' + cls : '') + '"' + (b.photo ? ' style="background-image:url(' + b.photo + ')"' : '') + '>' + cover(b) + '</div>'; }
  function stars(n) { return n ? '<span class="bk-stars">' + '★★★★★'.slice(0, n) + '<span style="color:var(--fill2)">' + '★★★★★'.slice(n) + '</span></span>' : ''; }
  var STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36l-5.7 3 1.09-6.35-4.62-4.5 6.38-.93z" fill="currentColor"/></svg>';

  /* ---------- the library ---------- */
  var yearOf = function (b) { return b.done ? +b.done.slice(0, 4) : 0; };
  function readThisYear() { var y = new Date().getFullYear(); return on('read').filter(function (b) { return yearOf(b) === y; }); }
  function renderLib() {
    var y = new Date().getFullYear(), read = readThisYear(), n = read.length, g = S.goal;
    $('#lib-sub').textContent = S.books.length ? plural(S.books.length, 'book') + ' on your shelves' : 'Add the books you read';
    var dayOfYear = Math.floor((Date.now() - new Date(y, 0, 1)) / DAY) + 1, should = g * dayOfYear / (new Date(y, 11, 31) - new Date(y, 0, 1) + DAY) * DAY, diff = Math.round(n - should);
    var pace = n >= g ? 'Goal reached. Well read.' : diff > 0 ? plural(diff, 'book') + ' ahead of schedule' : diff < 0 ? plural(-diff, 'book') + ' behind schedule' : 'Right on schedule';
    $('#goal').innerHTML = '<div class="stack">' + stackArt(Math.min(1, n / g)) + '</div><div class="txt"><b>' + n + ' of ' + g + ' books in ' + y + '</b><small>' + pace + '</small><div class="bar"><i id="goal-bar"></i></div></div>';
    $('#goal').onclick = function () { renderSet(); UI.push('set'); };
    requestAnimationFrame(function () { var b = $('#goal-bar'); if (b) b.style.width = Math.min(100, n / g * 100) + '%'; });
    var now = on('reading');
    $('#now-sec').hidden = !now.length; $('#now-s').textContent = now.length > 1 ? plural(now.length, 'book') : '';
    $('#now').innerHTML = now.map(function (b) {
      var pct = b.pages ? Math.round(b.page / b.pages * 100) : 0;
      return '<div class="bk-cur' + (now.length > 1 ? ' many' : '') + '" data-open="' + b.id + '" role="button" tabindex="0">' + cv(b) + '<div class="info"><h3>' + esc(b.title) + '</h3><p>' + esc(b.author || '') + '</p>' +
        '<div class="prog"><span><span>' + (b.pages ? 'Page ' + b.page + ' of ' + b.pages : 'Page ' + b.page) + '</span><span>' + (b.pages ? pct + '%' : '') + '</span></span><div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="acts"><button class="ui-btn sm" type="button" data-timer="' + b.id + '">Start</button><button class="ui-btn sm tinted" type="button" data-upd="' + b.id + '">Update</button></div></div></div></div>';
    }).join('');
    $$('#now [data-open]').forEach(function (el) { el.onclick = function (e) { if (e.target.closest('button')) return; openBook(el.getAttribute('data-open')); }; });
    $$('#now [data-timer]').forEach(function (b) { b.onclick = function () { openTimer(byId(b.getAttribute('data-timer'))); }; });
    $$('#now [data-upd]').forEach(function (b) { b.onclick = function () { openUpd(byId(b.getAttribute('data-upd'))); }; });
    renderShelf(); renderGrid();
  }
  function stackArt(f) {
    var n = Math.max(1, Math.round(f * 6)), cols = ['#b3412e', '#2f6f6a', '#1f3a5f', '#e0a526', '#6b4f3a', '#3d2c4f'], h = '';
    for (var i = 0; i < 6; i++) { var y = 58 - (i + 1) * 9, w = 56 - (i % 3) * 6, x = 8 + (i % 2) * 5; h += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="8" rx="1.5" fill="' + (i < n ? cols[i] : 'var(--fill2)') + '"/>' + (i < n ? '<rect x="' + (x + 6) + '" y="' + (y + 3) + '" width="' + (w - 18) + '" height="1.4" fill="#fff" opacity=".45"/>' : ''); }
    return '<svg viewBox="0 0 74 64" width="74" height="64" aria-hidden="true">' + h + '<rect x="2" y="58" width="70" height="4" rx="2" fill="var(--ink3)" opacity=".35"/></svg>';
  }
  function renderShelf() {
    var read = on('read').slice().sort(function (a, b) { return (b.done || '').localeCompare(a.done || ''); }), el = $('#shelf');
    $('#shelf-s').textContent = read.length ? plural(read.length, 'book') + ' read' : '';
    if (!read.length) { el.innerHTML = '<div class="none">Books you finish stand here.<br>Tap + to add one you\\'ve read.</div><div class="bk-row" style="min-height:10px"></div><div class="bk-shelfpad"></div>'; return; }
    var width = Math.max(280, el.clientWidth - 24 || 320), rows = [], cur = [], used = 0;
    read.slice(0, 40).forEach(function (b) { var w = Math.max(18, Math.min(34, Math.round((b.pages || 300) / 14))); if (used + w + 3 > width - 46 && cur.length) { rows.push(cur); cur = []; used = 0; } cur.push([b, w]); used += w + 3; });
    if (cur.length) rows.push(cur); rows = rows.slice(0, 3);
    el.innerHTML = rows.map(function (r, ri) {
      return '<div class="bk-row">' + r.map(function (x, i) {
        var b = x[0], h2 = hash(b.title + '|' + b.author), p = PAL[h2 % PAL.length], ht = 92 + (h2 >> 5) % 26, lean = ri === 0 && i === r.length - 1 && r.length > 4;
        return '<button type="button" class="bk-spine' + (lean ? ' bk-lean' : '') + '" data-open="' + b.id + '" style="width:' + x[1] + 'px;height:' + ht + 'px;background:' + p[0] + ';color:' + p[1] + '" aria-label="' + esc(b.title) + '"><i style="top:8px"></i><i style="bottom:8px"></i><span>' + esc(b.title) + '</span></button>';
      }).join('') + (ri === rows.length - 1 ? '<svg class="bk-plant" viewBox="0 0 34 60" aria-hidden="true"><path d="M17 40c-2-10-10-14-14-12 2 6 8 10 14 12zM17 40c1-12 8-18 13-17-1 7-7 13-13 17zM17 42c0-10-3-18-1-26 3 8 3 16 1 26z" fill="#4f8f5a"/><path d="M8 40h18l-2 18H10z" fill="#d9e2e6"/><path d="M8 40h18v3H8z" fill="#bfcbd1"/></svg>' : '') + '</div>';
    }).join('') + '<div class="bk-shelfpad"></div>';
    $$('#shelf [data-open]').forEach(function (b) { b.onclick = function () { openBook(b.getAttribute('data-open')); }; });
  }
  function renderGrid() {
    $('#shelves').innerHTML = SHELVES.map(function (s) { var n = on(s[0]).length; return '<button type="button" data-sh="' + s[0] + '" class="' + (S.shelf === s[0] ? 'on' : '') + '">' + s[1] + (n ? ' ' + n : '') + '</button>'; }).join('');
    $$('#shelves [data-sh]').forEach(function (b) { b.onclick = function () { S.shelf = b.getAttribute('data-sh'); save(); renderGrid(); }; });
    var list = on(S.shelf).slice().sort(function (a, b) { return S.shelf === 'read' ? (b.done || '').localeCompare(a.done || '') : b.added - a.added; });
    $('#grid').innerHTML = list.map(function (b) { return '<button class="bk-cell" type="button" data-open="' + b.id + '">' + cv(b) + '<b>' + esc(b.title) + '</b><small>' + (S.shelf === 'read' && b.rating ? stars(b.rating) : esc(b.author || '')) + '</small></button>'; }).join('');
    $$('#grid [data-open]').forEach(function (b) { b.onclick = function () { openBook(b.getAttribute('data-open')); }; });
    var e = $('#grid-empty'); e.hidden = !!list.length;
    e.textContent = { reading: 'Nothing on the go. Start one from Want to read.', want: 'Books you want to read next go here. Tap + to search for one.', read: 'Books you finish go here.', dnf: 'Books you stop reading go here. No guilt.' }[S.shelf];
  }

  /* ---------- adding a book ---------- */
  var qT = 0, lastQ = '';
  function openAdd() { $('#a-q').value = ''; $('#a-res').innerHTML = ''; $('#a-msg').textContent = host && host.web ? 'Search by title or author.' : 'Type the title and author in.'; UI.sheet('add'); setTimeout(function () { $('#a-q').focus(); }, 360); }
  $('#a-q').oninput = function () { clearTimeout(qT); qT = setTimeout(search, 450); };
  $('#a-q').onkeydown = function (e) { if (e.key === 'Enter') { clearTimeout(qT); search(); } };
  async function search() {
    var q = $('#a-q').value.trim(); if (q.length < 2 || q === lastQ) return; lastQ = q;
    if (!host || !host.web) { $('#a-msg').textContent = 'Search isn\\'t available here. Tap Type it in.'; return; }
    $('#a-msg').textContent = 'Searching…'; var r = null;
    try { r = await host.web('books', { q: q }); } catch (e) { r = null; }
    if (q !== $('#a-q').value.trim()) return;
    var items = r && Array.isArray(r.items) ? r.items.filter(function (x) { return x && x.title; }) : [];
    $('#a-msg').textContent = !r ? 'Couldn\\'t search just now. Tap Type it in.' : items.length ? 'From Open Library' : 'Nothing found. Try fewer words, or type it in.';
    $('#a-res').innerHTML = items.map(function (x, i) { var b = { title: x.title, author: x.author || '' }; return '<button class="bk-res" type="button" data-r="' + i + '">' + cv(b) + '<span style="min-width:0"><b>' + esc(x.title) + '</b><small>' + esc([x.author, x.year].filter(Boolean).join(', ')) + (x.pages ? ' · ' + x.pages + ' pages' : '') + '</small></span><span class="add">' + icon('add') + '</span></button>'; }).join('');
    $$('#a-res [data-r]').forEach(function (b) { b.onclick = function () { var x = items[+b.getAttribute('data-r')]; UI.close('add'); setTimeout(function () { openEd(null, { title: x.title, author: x.author || '', pages: x.pages || 0 }); }, 320); }; });
  }
  $('#a-cancel').onclick = function () { UI.close('add'); };
  $('#a-own').onclick = function () { var q = $('#a-q').value.trim(); UI.close('add'); setTimeout(function () { openEd(null, { title: q, author: '', pages: 0 }); }, 320); };

  var E = null;
  function openEd(b, pre) {
    E = { b: b || null, status: b ? b.status : (S.shelf === 'read' || S.shelf === 'reading' ? S.shelf : 'want'), photo: b ? b.photo || '' : '' };
    var src = b || pre || {};
    $('#e-title').textContent = b ? 'Edit book' : 'New book'; $('#e-save').textContent = b ? 'Save' : 'Add';
    $('#e-t').value = src.title || ''; $('#e-a').value = src.author || ''; $('#e-p').value = src.pages || '';
    $('#e-done').value = b && b.done ? b.done : ymd(); $('#e-del-wrap').hidden = !b; $('#e-photo').hidden = !(host && host.photo);
    paintEd(); UI.sheet('ed'); if (!src.title) setTimeout(function () { $('#e-t').focus(); }, 360);
  }
  function paintEd() {
    var tmp = { title: $('#e-t').value || 'Untitled', author: $('#e-a').value, photo: E.photo };
    $('#e-cv').style.backgroundImage = E.photo ? 'url(' + E.photo + ')' : ''; $('#e-cv').innerHTML = cover(tmp);
    $('#e-status').innerHTML = [['want', 'Want to read'], ['reading', 'Reading'], ['read', 'Read']].map(function (s) { return '<button type="button" data-st="' + s[0] + '" class="' + (E.status === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('');
    $$('#e-status [data-st]').forEach(function (x) { x.onclick = function () { E.status = x.getAttribute('data-st'); paintEd(); }; });
    $('#e-done-wrap').hidden = E.status !== 'read';
  }
  $('#e-t').oninput = $('#e-a').oninput = function () { paintEd(); };
  $('#e-cv').onclick = $('#e-photo').onclick = async function () { if (!host || !host.photo) return; var p = null; try { p = await host.photo(); } catch (e) { p = null; } if (p && p.thumb) { E.photo = p.thumb; paintEd(); } };
  $('#e-cancel').onclick = function () { UI.close('ed'); };
  $('#e-save').onclick = function () {
    var t = $('#e-t').value.trim().slice(0, 140); if (!t) { $('#e-t').focus(); UI.toast('Add the title first.'); return; }
    var a = $('#e-a').value.trim().slice(0, 80), p = Math.max(0, Math.min(5000, parseInt($('#e-p').value, 10) || 0)), dk = $('#e-done').value || ymd();
    if (E.b) {
      var b = E.b, was = b.status; b.title = t; b.author = a; b.pages = p; b.photo = E.photo; setStatus(b, E.status, dk);
      if (was !== 'read' && E.status === 'read') celebrate(b);
    } else {
      var nb = { id: uid(), title: t, author: a, pages: p, status: 'want', page: 0, rating: 0, added: Date.now(), done: '', sessions: [], quotes: [], note: '', photo: E.photo };
      S.books.push(nb); setStatus(nb, E.status, dk); S.shelf = E.status;
      UI.toast('Added to ' + SHELVES.filter(function (s) { return s[0] === E.status; })[0][1], { undo: function () { S.books.splice(S.books.indexOf(nb), 1); save(); renderLib(); } });
    }
    save(); UI.close('ed'); renderLib(); if (UI.top() === 'book') renderBook();
  };
  function setStatus(b, st, dk) { b.status = st; if (st === 'read') { b.done = dk || b.done || ymd(); if (b.pages) b.page = b.pages; } else b.done = ''; if (st === 'reading' && !b.started) b.started = ymd(); }
  $('#e-del').onclick = function () {
    var b = E.b, i = S.books.indexOf(b); S.books.splice(i, 1); save(); UI.close('ed');
    if (UI.top() === 'book') UI.pop(); renderLib();
    UI.toast('Removed ' + b.title, { undo: function () { S.books.splice(i, 0, b); save(); renderLib(); } });
  };
  $$('[data-add]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = openAdd; });

  /* ---------- a book's page ---------- */
  var cur = null;
  function openBook(id) { cur = byId(id); if (!cur) return; renderBook(); UI.push('book'); }
  function renderBook() {
    var b = cur; if (!b) return;
    $('#b-nav').textContent = b.title; $('#b-cv').outerHTML = '<div class="bk-cv" id="b-cv"' + (b.photo ? ' style="background-image:url(' + b.photo + ')"' : '') + '>' + cover(b) + '</div>';
    $('#b-title').textContent = b.title; $('#b-author').textContent = b.author || '';
    $('#b-rate').innerHTML = [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-rt="' + n + '" class="' + (b.rating >= n ? 'on' : '') + '" aria-label="' + n + ' stars">' + STAR + '</button>'; }).join('');
    $$('#b-rate [data-rt]').forEach(function (x) { x.onclick = function () { var n = +x.getAttribute('data-rt'); b.rating = b.rating === n ? 0 : n; save(); renderBook(); renderLib(); }; });
    $('#b-status').innerHTML = [['want', 'Want to read'], ['reading', 'Reading'], ['read', 'Read']].map(function (s) { return '<button type="button" data-st="' + s[0] + '" class="' + (b.status === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('');
    $$('#b-status [data-st]').forEach(function (x) { x.onclick = function () { var st = x.getAttribute('data-st'), was = b.status, old = { done: b.done, page: b.page }; if (st === was) return; setStatus(b, st); save(); renderBook(); renderLib(); if (st === 'read') celebrate(b); else UI.toast('Moved to ' + SHELVES.filter(function (s) { return s[0] === st; })[0][1], { undo: function () { b.status = was; b.done = old.done; b.page = old.page; save(); renderBook(); renderLib(); } }); }; });
    var pct = b.pages ? Math.round(b.page / b.pages * 100) : 0;
    $('#b-prog-wrap').hidden = b.status === 'want';
    $('#b-bar').style.width = (b.status === 'read' ? 100 : pct) + '%'; $('#b-pg').textContent = b.status === 'read' ? 'Finished ' + (b.done ? nice(parse(b.done)) : '') : b.pages ? 'Page ' + b.page + ' of ' + b.pages : 'Page ' + b.page;
    $('#b-pct').textContent = b.status === 'read' ? '100%' : b.pages ? pct + '%' : '';
    $('#b-read').textContent = b.status === 'read' ? 'Read again' : 'Start reading'; $('#b-upd').hidden = b.status === 'read';
    var mins = b.sessions.reduce(function (a, s) { return a + s.mins; }, 0), pp = b.sessions.reduce(function (a, s) { return a + Math.max(0, s.to - s.from); }, 0), speed = mins >= 10 && pp ? pp / mins : 0;
    var left = b.pages && b.status !== 'read' ? b.pages - b.page : 0;
    $('#b-stat').innerHTML = '<div><b>' + (b.pages || '–') + '</b><span>pages</span></div><div><b>' + (mins ? hm(mins) : '–') + '</b><span>read so far</span></div><div><b>' + (speed && left ? hm(left / speed) : speed ? Math.round(speed * 60) + '/h' : '–') + '</b><span>' + (speed && left ? 'to the end' : speed ? 'pages an hour' : 'to the end') + '</span></div>';
    $('#b-quotes').innerHTML = b.quotes.length ? b.quotes.map(function (q) { return '<button type="button" class="bk-quote" data-q="' + q.id + '" style="display:block;width:calc(100% - var(--side) * 2);text-align:left;color:var(--ink)"><p>“' + esc(q.text) + '”</p><small>' + (q.page ? 'Page ' + q.page : 'Saved ' + nice(q.at || Date.now(), { day: 'numeric', month: 'short' })) + '</small></button>'; }).join('') : '<p class="bk-empty">Save the lines you want to keep.</p>';
    $$('#b-quotes [data-q]').forEach(function (x) { x.onclick = function () { openQuote(b, b.quotes.filter(function (q) { return q.id === x.getAttribute('data-q'); })[0]); }; });
    $('#b-note').value = b.note || ''; $('#b-note-s').textContent = '';
    $('#b-ses-s').textContent = b.sessions.length ? plural(b.sessions.length, 'session') : '';
    var ses = b.sessions.slice().sort(function (x, y) { return y.t - x.t; }).slice(0, 12);
    $('#b-ses').innerHTML = ses.length ? ses.map(function (s) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + nice(s.t, { weekday: 'short', day: 'numeric', month: 'short' }) + '</span><span class="ui-row-sub">' + [s.mins ? hm(s.mins) : '', s.to > s.from ? 'pages ' + s.from + ' to ' + s.to : ''].filter(Boolean).join(', ') + '</span></span></div>'; }).join('') : '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-sub">Tap Start reading to time a session.</span></span></div>';
  }
  var noteT = 0; $('#b-note').oninput = function () { clearTimeout(noteT); noteT = setTimeout(function () { if (cur) { cur.note = $('#b-note').value.slice(0, 4000); save(); $('#b-note-s').textContent = 'Saved'; } }, 600); };
  $('#b-edit').onclick = function () { openEd(cur); };
  $('#b-read').onclick = function () { if (cur.status !== 'reading') { setStatus(cur, 'reading'); if (cur.pages && cur.page >= cur.pages) cur.page = 0; save(); renderLib(); } openTimer(cur); };
  $('#b-upd').onclick = function () { openUpd(cur); };
  $('#b-qadd').onclick = function () { openQuote(cur, null); };
  function celebrate(b) {
    var n = readThisYear().length; UI.toast('Finished! That\\'s ' + plural(n, 'book') + ' this year.' + (n === S.goal ? ' Goal reached.' : ''), { ms: 5000 });
    if (!b.rating && UI.top() === 'book') setTimeout(function () { var r = $('#b-rate'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 400);
  }

  /* ---------- updating the page ---------- */
  var U = null;
  function openUpd(b) { U = { b: b }; $('#u-pg').value = b.page || 0; paintUpd(); UI.sheet('upd'); }
  function paintUpd() { var b = U.b, v = parseInt($('#u-pg').value, 10) || 0; $('#u-title').textContent = b.title; $('#u-l').textContent = b.pages ? 'of ' + b.pages + ' pages · ' + Math.round(Math.min(v, b.pages) / b.pages * 100) + '%' : 'Add the number of pages in Edit to see how far through you are'; }
  $('#u-pg').oninput = paintUpd;
  $('#u-dn').onclick = function () { $('#u-pg').value = Math.max(0, (parseInt($('#u-pg').value, 10) || 0) - 1); paintUpd(); };
  $('#u-up').onclick = function () { var v = (parseInt($('#u-pg').value, 10) || 0) + 1; $('#u-pg').value = U.b.pages ? Math.min(U.b.pages, v) : v; paintUpd(); };
  $('#u-cancel').onclick = function () { UI.close('upd'); };
  $('#u-save').onclick = function () {
    var b = U.b, v = Math.max(0, parseInt($('#u-pg').value, 10) || 0); if (b.pages) v = Math.min(b.pages, v);
    var old = b.page; b.page = v; if (b.status === 'want') setStatus(b, 'reading');
    if (v > old) b.sessions.push({ t: Date.now(), mins: 0, from: old, to: v });
    save(); UI.close('upd'); renderLib(); if (UI.top() === 'book') renderBook();
    if (b.pages && v >= b.pages) { setStatus(b, 'read'); save(); renderLib(); if (UI.top() === 'book') renderBook(); celebrate(b); }
    else UI.toast(v > old ? '+' + plural(v - old, 'page') : 'Saved', { undo: function () { b.page = old; if (v > old) b.sessions.pop(); save(); renderLib(); if (UI.top() === 'book') renderBook(); } });
  };
  $('#u-fin').onclick = function () { var b = U.b; UI.close('upd'); setStatus(b, 'read'); save(); renderLib(); if (UI.top() === 'book') renderBook(); celebrate(b); };

  /* ---------- the reading timer ---------- */
  var T = null, tT = 0;
  function openTimer(b) {
    T = { b: b, start: Date.now(), acc: 0, paused: false, from: b.page || 0 };
    $('#t-cv').outerHTML = '<div class="bk-cv" id="t-cv"' + (b.photo ? ' style="background-image:url(' + b.photo + ')"' : '') + '>' + cover(b) + '</div>';
    $('#t-title').textContent = b.title; $('#t-pause').textContent = 'Pause';
    UI.sheet('tm'); clearInterval(tT); tT = setInterval(paintT, 500); paintT();
  }
  var elapsed = function () { return T.acc + (T.paused ? 0 : Date.now() - T.start); };
  function paintT() { if (!T) return; var s = Math.floor(elapsed() / 1000), m = Math.floor(s / 60); $('#t-t').textContent = (m >= 60 ? Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2) : m) + ':' + ('0' + s % 60).slice(-2); $('#t-l').textContent = T.paused ? 'Paused' : 'Starting from page ' + T.from; }
  $('#t-pause').onclick = function () { if (T.paused) { T.start = Date.now(); T.paused = false; this.textContent = 'Pause'; } else { T.acc += Date.now() - T.start; T.paused = true; this.textContent = 'Carry on'; } paintT(); };
  $('#t-cancel').onclick = function () { clearInterval(tT); T = null; UI.close('tm'); };
  $('#t-stop').onclick = function () {
    var mins = Math.max(1, Math.round(elapsed() / MIN)), b = T.b; clearInterval(tT);
    UI.close('tm'); var from = T.from; T = null;
    b.sessions.push({ t: Date.now(), mins: mins, from: from, to: from }); save();
    setTimeout(function () { U = { b: b, ses: b.sessions[b.sessions.length - 1] }; $('#u-pg').value = from; paintUpd(); $('#u-title').textContent = hm(mins) + ' of reading. What page now?'; UI.sheet('upd'); }, 360);
  };
  // when the page sheet closes after a timed session, the session takes the new page
  var saveUpd = $('#u-save').onclick; $('#u-save').onclick = function () { var ses = U && U.ses, v = parseInt($('#u-pg').value, 10) || 0; if (ses) { ses.to = Math.max(ses.from, U.b.pages ? Math.min(U.b.pages, v) : v); var old = U.b.page; U.b.page = ses.to; save(); UI.close('upd'); renderLib(); if (UI.top() === 'book') renderBook(); if (U.b.pages && ses.to >= U.b.pages) { setStatus(U.b, 'read'); save(); renderLib(); if (UI.top() === 'book') renderBook(); celebrate(U.b); } else UI.toast('Saved: ' + hm(ses.mins) + ', ' + plural(ses.to - ses.from, 'page')); return; } saveUpd(); };
  $('#t-quote').onclick = function () { openQuote(T.b, null); };

  /* ---------- quotes ---------- */
  var Q = null;
  function openQuote(b, q) { Q = { b: b, q: q || null }; $('#q-text').value = q ? q.text : ''; $('#q-page').value = q && q.page ? q.page : b.page || ''; $('#q-del-wrap').hidden = !q; UI.sheet('qt'); if (!q) setTimeout(function () { $('#q-text').focus(); }, 360); }
  $('#q-cancel').onclick = function () { UI.close('qt'); };
  $('#q-save').onclick = function () {
    var t = $('#q-text').value.trim().slice(0, 800); if (!t) { UI.toast('Copy out the quote first.'); return; }
    var p = parseInt($('#q-page').value, 10) || 0;
    if (Q.q) { Q.q.text = t; Q.q.page = p; } else Q.b.quotes.push({ id: uid(), text: t, page: p, at: Date.now() });
    save(); UI.close('qt'); if (UI.top() === 'book') renderBook(); UI.toast('Quote saved');
  };
  $('#q-del').onclick = function () { var a = Q.b.quotes, i = a.indexOf(Q.q), q = Q.q; a.splice(i, 1); save(); UI.close('qt'); renderBook(); UI.toast('Quote deleted', { undo: function () { a.splice(i, 0, q); save(); renderBook(); } }); };

  /* ---------- stats ---------- */
  var stYear = new Date().getFullYear();
  function renderSt() {
    var years = {}; on('read').forEach(function (b) { if (yearOf(b)) years[yearOf(b)] = 1; }); years[new Date().getFullYear()] = 1;
    var ys = Object.keys(years).map(Number).sort().slice(-4);
    $('#st-year').parentNode.hidden = ys.length < 2;
    $('#st-year').innerHTML = ys.map(function (y) { return '<button type="button" data-y="' + y + '" class="' + (y === stYear ? 'on' : '') + '">' + y + '</button>'; }).join('');
    $$('#st-year [data-y]').forEach(function (b) { b.onclick = function () { stYear = +b.getAttribute('data-y'); renderSt(); }; });
    var read = on('read').filter(function (b) { return yearOf(b) === stYear; }), pages = read.reduce(function (a, b) { return a + (b.pages || 0); }, 0);
    var allSes = []; S.books.forEach(function (b) { b.sessions.forEach(function (s) { if (new Date(s.t).getFullYear() === stYear) allSes.push(s); }); });
    var mins = allSes.reduce(function (a, s) { return a + s.mins; }, 0), rated = read.filter(function (b) { return b.rating; }), avg = rated.length ? rated.reduce(function (a, b) { return a + b.rating; }, 0) / rated.length : 0;
    $('#st-sub').textContent = stYear === new Date().getFullYear() ? read.length + ' of ' + S.goal + ' books so far this year' : read.length + ' books in ' + stYear;
    $('#st-figs').innerHTML = fig(read.length, read.length === 1 ? 'book read' : 'books read') + fig(pages.toLocaleString('en-GB'), 'pages') + fig(mins ? hm(mins) : '–', 'timed reading') + fig(avg ? avg.toFixed(1) + ' ★' : '–', 'average rating');
    var months = []; for (var m = 0; m < 12; m++) months.push({ label: 'JFMAMJJASOND'[m], v: read.filter(function (b) { return +b.done.slice(5, 7) === m + 1; }).length });
    UI.bars($('#st-months'), { items: months, height: 120 });
    var best = months.slice().sort(function (a, b) { return b.v - a.v; })[0]; $('#st-m-s').textContent = best && best.v ? 'Most: ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][months.indexOf(best)] : '';
    var days = []; for (var i = 29; i >= 0; i--) { var k = ymd(new Date(Date.now() - i * DAY)); days.push({ label: String(parse(k).getDate()), v: 0, k: k, cls: i === 0 ? 'now' : '' }); }
    S.books.forEach(function (b) { b.sessions.forEach(function (s) { var k = ymd(new Date(s.t)), d = days.filter(function (x) { return x.k === k; })[0]; if (d) d.v += Math.max(0, s.to - s.from); }); });
    UI.bars($('#st-pages'), { items: days, height: 110, every: 7 });
    var streak = 0; for (var j = days.length - 1; j >= 0; j--) { if (days[j].v > 0) streak++; else if (j < days.length - 1) break; }
    var tot = days.reduce(function (a, d) { return a + d.v; }, 0); $('#st-p-s').textContent = tot ? tot + ' pages' + (streak > 1 ? ', ' + streak + ' days in a row' : '') : '';
    var hist = [5, 4, 3, 2, 1].map(function (n) { return [n, read.filter(function (b) { return b.rating === n; }).length]; }), mx = Math.max.apply(null, hist.map(function (h) { return h[1]; }).concat([1]));
    $('#st-rates').innerHTML = hist.map(function (h) { return '<div><span>' + '★★★★★'.slice(0, h[0]) + '</span><i><em style="width:' + (h[1] / mx * 100) + '%"></em></i><b>' + h[1] + '</b></div>'; }).join('');
    $('#st-r-s').textContent = rated.length ? plural(rated.length, 'book') + ' rated' : '';
    var hi = '', top = rated.slice().sort(function (a, b) { return b.rating - a.rating || (b.done || '').localeCompare(a.done || ''); })[0], longest = read.slice().sort(function (a, b) { return (b.pages || 0) - (a.pages || 0); })[0], shortest = read.filter(function (b) { return b.pages; }).sort(function (a, b) { return a.pages - b.pages; })[0];
    if (top) hi += high(top, 'Highest rated', stars(top.rating));
    if (longest && longest.pages) hi += high(longest, 'Longest', longest.pages + ' pages');
    if (shortest && shortest !== longest) hi += high(shortest, 'Shortest', shortest.pages + ' pages');
    $('#st-high').innerHTML = hi || '<p class="bk-empty">Finish a book to see your highlights.</p>';
    $$('#st-high [data-open]').forEach(function (x) { x.onclick = function () { openBook(x.getAttribute('data-open')); }; });
  }
  function high(b, label, extra) { return '<button type="button" class="bk-high" data-open="' + b.id + '" style="width:calc(100% - var(--side) * 2);text-align:left;color:var(--ink)">' + cv(b) + '<span style="min-width:0"><small>' + label + '</small><b>' + esc(b.title) + '</b><span>' + extra + '</span></span></button>'; }
  function fig(b, s) { return '<div class="bk-fig"><b>' + esc(b) + '</b><span>' + esc(s) + '</span></div>'; }

  /* ---------- settings ---------- */
  function renderSet() { $('#s-goal').textContent = S.goal; $('#s-import').hidden = !(host && host.importRows); }
  $('#s-gdn').onclick = function () { S.goal = Math.max(1, S.goal - 1); save(); renderSet(); renderLib(); };
  $('#s-gup').onclick = function () { S.goal = Math.min(365, S.goal + 1); save(); renderSet(); renderLib(); };
  $('#s-import').onclick = async function () {
    if (!host || !host.importRows) return; var rows = null;
    try { rows = await host.importRows({ what: 'your books', fields: [{ id: 'title', label: 'Title', type: 'text', need: true }, { id: 'author', label: 'Author', type: 'text' }, { id: 'shelf', label: 'Shelf', type: 'text' }, { id: 'rating', label: 'Rating', type: 'number' }, { id: 'pages', label: 'Pages', type: 'number' }, { id: 'dateread', label: 'Date read', type: 'date' }] }); } catch (e) { rows = null; }
    if (!rows || !rows.length) return; var n = bringIn(rows); save(); renderLib(); UI.toast(n ? 'Brought in ' + plural(n, 'book') : 'Those books are already here');
  };
  $('#s-copy').onclick = function () {
    var lines = ['Title,Author,Shelf,Rating,Pages,Date read'];
    S.books.forEach(function (b) { lines.push(['"' + b.title.replace(/"/g, '""') + '"', '"' + (b.author || '').replace(/"/g, '""') + '"', b.status, b.rating || '', b.pages || '', b.done || ''].join(',')); });
    try { navigator.clipboard.writeText(lines.join('\\n')); UI.toast('Copied ' + plural(S.books.length, 'book')); } catch (e) { UI.toast('Couldn\\'t copy here'); }
  };
  $('#s-wipe').onclick = function () { var old = S.books; S.books = []; save(); renderLib(); UI.toast('Everything deleted', { ms: 6000, undo: function () { S.books = old; save(); renderLib(); } }); };

  /* ---------- moving around ---------- */
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) return; if (to === 'st') renderSt(); else renderLib(); UI.show(to); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderLib(); }; });
  renderLib(); UI.show('lib');
  window.addEventListener('resize', function () { if (UI.top() === 'lib') renderShelf(); });
})();
<\/script>
</body>
</html>
`;export{e as default};