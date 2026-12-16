var e=`<!doctype html>
<!-- NAME: Skincare Routine
IDEA: Your morning and evening steps ticked off each day in the right order, your products with when they expire, a heads-up when actives clash, and a skin diary with photos to see what helps.
SHORT: Morning and evening, step by step
PALETTE: #f6f4f5, #b8476b, #ffffff, #221a1e, #f2a65a
MODEL: FeelinMySkin, BasicBeauty, Skincare Routine, SkinSort -->
<html lang="en" data-seed="#b8476b" data-mood="light" data-corners="round" data-density="regular" data-setlook="soft" data-kit="1"
  data-pin="bg:#f6f4f5;surface:#ffffff;surface2:#ffffff;ink:#221a1e;ink2:#6b5f65;ink3:#a3989d;line:#ebe5e8;fill:#efeaec;fill2:#e2dadd;accent:#b8476b;accent-soft:#f6e3ea;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f4f5">
<title>Skincare Routine</title>
<script type="application/json" id="ui-features">
[
{"id":"shelf","label":"Your products","say":"Every product, when you opened it and when it expires","icon":"layers","hide":"[data-tab=shelf], [data-f~=shelf]"},
{"id":"diary","label":"Skin diary","say":"How your skin is each day, and what you noticed","icon":"note","hide":"[data-tab=diary], [data-f~=diary]"},
{"id":"photos","label":"Progress photos","say":"A photo in your diary, and two side by side","icon":"camera","hide":"[data-f~=photos]"},
{"id":"clash","label":"Ingredient clashes","say":"A heads-up when two actives shouldn't share a night","icon":"shield","hide":"[data-f~=clash]"},
{"id":"insights","label":"Insights","say":"How often you keep it up, and what seems to help","icon":"chart","hide":"[data-tab=ins], [data-f~=insights]"}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --am: #e8893a; --am-soft: #fcefe2; --pm: #5b5fc7; --pm-soft: #ecedfb; --s5: #3aa76d; --s4: #8cc152; --s3: #f2b43c; --s2: #f08a4b; --s1: #e0554f; }
.sk-in { max-width: 720px; margin: 0 auto; }
.sk-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.sk-top p { margin: 0 0 2px; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.sk-top .acts { display: flex; align-items: center; gap: 10px; margin-bottom: 2px; flex: none; }
.sk-streak { display: inline-flex; align-items: center; gap: 4px; height: 34px; padding: 0 12px; border-radius: 17px; background: var(--surface); box-shadow: var(--shadow); font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); }
.sk-streak svg.ui-i { width: 18px; height: 18px; color: var(--am); }
.sk-week { margin: 14px var(--side) 0; }
.sk-sec { margin-top: 26px; }
.sk-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 0 var(--side); margin-bottom: 10px; }
.sk-sh h2 { margin: 0; font: 700 21px/26px var(--ui-display); letter-spacing: -0.015em; }
.sk-sh span, .sk-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink3); white-space: nowrap; }
.sk-sh button { color: var(--accent); }

/* a routine: morning or evening */
.sk-rt { margin: 14px var(--side) 0; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sk-rt-h { display: flex; align-items: center; gap: 12px; padding: 14px 14px 10px 16px; }
.sk-rt-ic { width: 40px; height: 40px; border-radius: 13px; display: grid; place-items: center; flex: none; background: var(--am-soft); color: var(--am); }
.sk-rt.pm .sk-rt-ic { background: var(--pm-soft); color: var(--pm); }
.sk-rt-ic svg.ui-i { width: 22px; height: 22px; }
.sk-rt-h div { flex: 1; min-width: 0; }
.sk-rt-h b { display: block; font: 700 18px/23px var(--ui-display); }
.sk-rt-h small { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.sk-rt-h .edit { font: 500 15px/20px var(--ui-font); color: var(--accent); padding: 8px 4px; }
.sk-bar { height: 4px; margin: 0 16px 6px; border-radius: 2px; background: var(--fill); overflow: hidden; }
.sk-bar i { display: block; height: 100%; border-radius: 2px; background: var(--am); transition: width var(--t-row) var(--ease); }
.sk-rt.pm .sk-bar i { background: var(--pm); }
.sk-step { display: flex; align-items: center; gap: 12px; padding: 8px 14px 8px 16px; min-height: 62px; width: 100%; text-align: left; color: var(--ink); }
.sk-step + .sk-step { border-top: 1px solid var(--line); }
.sk-step .bt { width: 34px; height: 44px; flex: none; }
.sk-step div { flex: 1; min-width: 0; }
.sk-step b { display: block; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sk-step small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sk-step.done b { color: var(--ink3); text-decoration: line-through; text-decoration-color: var(--ink3); }
.sk-tick { width: 30px; height: 30px; border-radius: 50%; flex: none; display: grid; place-items: center; color: #fff; box-shadow: inset 0 0 0 2px var(--fill2); transition: background var(--t-tick) linear, box-shadow var(--t-tick) linear, transform 160ms cubic-bezier(.3, 1.6, .5, 1); }
.sk-tick svg { width: 17px; height: 17px; opacity: 0; transition: opacity var(--t-tick) linear; }
.sk-step.done .sk-tick { background: var(--am); box-shadow: none; transform: scale(1.06); }
.sk-rt.pm .sk-step.done .sk-tick { background: var(--pm); }
.sk-step.done .sk-tick svg { opacity: 1; }
.sk-rt-foot { padding: 10px 16px 14px; font: 500 13px/18px var(--ui-font); color: var(--ink3); border-top: 1px solid var(--line); }
.sk-rt-empty { padding: 4px 16px 16px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.sk-alldone { display: flex; align-items: center; gap: 8px; margin: 0 16px 14px; padding: 10px 12px; border-radius: 14px; background: var(--am-soft); color: #8a4a12; font: 600 14px/18px var(--ui-font); }
.sk-rt.pm .sk-alldone { background: var(--pm-soft); color: #33368a; }
.sk-alldone svg { width: 18px; height: 18px; flex: none; }

/* notes */
.sk-note { margin: 14px var(--side) 0; padding: 14px 16px; border-radius: 18px; background: color-mix(in srgb, var(--warn) 12%, var(--surface)); display: flex; gap: 12px; align-items: flex-start; }
.sk-note svg.ui-i { width: 22px; height: 22px; color: var(--warn); flex: none; margin-top: 1px; }
.sk-note b { display: block; font: 600 15px/20px var(--ui-font); }
.sk-note span { display: block; font: 400 14px/20px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.sk-note.sun { background: color-mix(in srgb, var(--am) 13%, var(--surface)); }
.sk-note.sun svg.ui-i { color: var(--am); }

/* faces for how the skin is */
.sk-faces { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.sk-fb { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px 0; border-radius: 16px; color: var(--ink2); font: 500 12px/14px var(--ui-font); transition: background var(--t-tick) linear; }
.sk-fb svg { width: 44px; height: 44px; transition: transform 180ms cubic-bezier(.3, 1.6, .5, 1); }
.sk-fb.on { background: var(--surface); box-shadow: var(--shadow); color: var(--ink); font-weight: 700; }
.sk-fb.on svg { transform: scale(1.12); }
.sk-fb:active svg { transform: scale(.9); }
.sk-check { margin: 0 var(--side); padding: 14px 12px 10px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); }
.sk-check .sk-fb.on { background: var(--fill); box-shadow: none; }
.sk-logged { display: flex; align-items: center; gap: 12px; margin: 0 var(--side); padding: 12px 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); width: calc(100% - 2 * var(--side)); text-align: left; color: var(--ink); }
.sk-logged svg.f { width: 44px; height: 44px; flex: none; }
.sk-logged div { flex: 1; min-width: 0; }
.sk-logged b { display: block; font: 600 16px/21px var(--ui-font); }
.sk-logged small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sk-logged img { width: 48px; height: 48px; border-radius: 12px; object-fit: cover; flex: none; }

/* the first open */
.sk-hello { margin: 18px var(--side) 0; padding: 18px; border-radius: 24px; background: var(--surface); box-shadow: var(--shadow); }
.sk-hello svg.art { display: block; width: 100%; height: 132px; }
.sk-hello h3 { margin: 12px 0 4px; font: 700 21px/26px var(--ui-display); }
.sk-hello p { margin: 0 0 14px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.sk-tpl { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; border-radius: 16px; background: var(--fill); text-align: left; color: var(--ink); }
.sk-tpl + .sk-tpl { margin-top: 8px; }
.sk-tpl div { flex: 1; min-width: 0; }
.sk-tpl b { display: block; font: 600 16px/21px var(--ui-font); }
.sk-tpl small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sk-tpl .bts { display: flex; flex: none; }
.sk-tpl .bts svg { width: 22px; height: 30px; margin-left: -6px; }

/* products */
.sk-titlerow { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 6px) var(--side) 0; }
.sk-titlerow .ui-roundbtn { margin-bottom: 4px; }
.sk-plist { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sk-pr { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 14px; min-height: 72px; text-align: left; color: var(--ink); }
.sk-pr + .sk-pr { border-top: 1px solid var(--line); }
.sk-pr:active { background: var(--fill); }
.sk-pr .bt { width: 40px; height: 52px; flex: none; }
.sk-pr div { flex: 1; min-width: 0; }
.sk-pr b { display: block; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sk-pr small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sk-pr .exp { font-weight: 600; }
.sk-pr .exp.warn { color: var(--warn); } .sk-pr .exp.bad { color: var(--bad); }
.sk-when { display: flex; gap: 4px; flex: none; }
.sk-when i { width: 26px; height: 26px; border-radius: 9px; display: grid; place-items: center; background: var(--am-soft); color: var(--am); }
.sk-when i.pm { background: var(--pm-soft); color: var(--pm); }
.sk-when i svg { width: 15px; height: 15px; }
.sk-soon { margin: 0 var(--side); display: grid; grid-auto-flow: column; grid-auto-columns: minmax(150px, 1fr); gap: 10px; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
.sk-soon::-webkit-scrollbar { display: none; }
.sk-sc { display: flex; flex-direction: column; gap: 8px; padding: 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); text-align: left; color: var(--ink); min-width: 0; }
.sk-sc .bt { width: 34px; height: 44px; }
.sk-sc b { display: block; font: 600 15px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sk-sc strong { display: block; font: 800 26px/1 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; color: var(--warn); }
.sk-sc.bad strong { color: var(--bad); }
.sk-sc small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.sk-sc.one { flex-direction: row; align-items: center; gap: 14px; }
.sk-sc.one > span { flex: 1; min-width: 0; }
.sk-sc.one strong { text-align: right; flex: none; }
.sk-sc.one strong small { text-align: right; margin-top: 4px; }

/* a product's page */
.sk-hero { margin: 4px var(--side) 0; padding: 22px 16px 18px; border-radius: 26px; text-align: center; position: relative; overflow: hidden; }
.sk-hero .bt { width: 96px; height: 124px; display: block; margin: 0 auto; }
.sk-hero h1 { margin: 12px 0 2px; }
.sk-hero p { margin: 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sk-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 var(--side); }
.sk-chips span { height: 30px; padding: 0 12px; border-radius: 15px; background: var(--fill); font: 600 13px/30px var(--ui-font); color: var(--ink2); }
.sk-chips span.act { background: var(--accent-soft); color: var(--accent); }
.sk-life { margin: 0 var(--side); }
.sk-life .ui-progress { height: 10px; border-radius: 5px; }
.sk-life .ui-progress > i { border-radius: 5px; }
.sk-life p { margin: 8px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); display: flex; justify-content: space-between; gap: 12px; }
.sk-act { margin: 26px var(--side) 0; display: flex; flex-direction: column; gap: 10px; }
.sk-explain { margin: 10px var(--side) 0; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.sk-alist { margin: 0 var(--side); border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sk-ar { padding: 12px 16px; }
.sk-ar + .sk-ar { border-top: 1px solid var(--line); }
.sk-ar b { display: block; font: 600 15px/20px var(--ui-font); }
.sk-ar span { display: block; font: 400 14px/20px var(--ui-font); color: var(--ink2); margin-top: 1px; }

/* the routine editor */
.sk-ed { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sk-er { display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px 14px; min-height: 64px; text-align: left; color: var(--ink); }
.sk-er + .sk-er { border-top: 1px solid var(--line); }
.sk-er .no { width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; flex: none; background: var(--fill); font: 700 13px/1 var(--ui-font); color: var(--ink2); }
.sk-er .bt { width: 30px; height: 40px; flex: none; }
.sk-er div { flex: 1; min-width: 0; }
.sk-er b { display: block; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sk-er small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sk-er svg.ui-i.chev { width: 16px; height: 16px; color: var(--ink3); flex: none; }
.sk-wk { margin: 0 var(--side); display: grid; grid-template-columns: 76px repeat(7, minmax(0, 1fr)); gap: 4px; align-items: center; font: 600 12px/16px var(--ui-font); color: var(--ink3); text-align: center; }
.sk-wk .lab { text-align: left; font: 600 12px/16px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sk-wk i { height: 24px; border-radius: 7px; background: var(--fill); }
.sk-wk i.on { background: var(--pm); }
.sk-wk i.on.am { background: var(--am); }

/* the product sheet */
.sk-lab { font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 20px 4px 8px; }
.sk-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
.sk-types { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.sk-ty { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 2px 10px; border-radius: 16px; background: var(--fill); font: 600 12px/15px var(--ui-font); color: var(--ink2); text-align: center; min-width: 0; }
.sk-ty svg { width: 28px; height: 36px; }
.sk-ty.on { background: var(--accent-soft); color: var(--accent); box-shadow: inset 0 0 0 2px var(--accent); }
.sk-wds { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; margin-top: 10px; }
.sk-wds button { height: 40px; border-radius: 12px; background: var(--fill); font: 600 14px/1 var(--ui-font); color: var(--ink); }
.sk-wds button.on { background: var(--accent); color: #fff; }

/* diary */
.sk-ent { display: flex; gap: 12px; padding: 12px 14px; width: 100%; text-align: left; color: var(--ink); align-items: flex-start; }
.sk-ent + .sk-ent { border-top: 1px solid var(--line); }
.sk-ent svg.f { width: 38px; height: 38px; flex: none; }
.sk-ent div { flex: 1; min-width: 0; }
.sk-ent b { display: block; font: 600 16px/21px var(--ui-font); }
.sk-ent small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.sk-ent p { margin: 4px 0 0; font: 400 14px/20px var(--ui-font); color: var(--ink); }
.sk-ent img { width: 56px; height: 56px; border-radius: 12px; object-fit: cover; flex: none; }
.sk-cal { margin: 0 var(--side); padding: 6px 10px 10px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); }
.sk-cal .ui-cal-d.r5 span { background: var(--s5); color: #fff; } .sk-cal .ui-cal-d.r4 span { background: var(--s4); color: #fff; }
.sk-cal .ui-cal-d.r3 span { background: var(--s3); color: #fff; } .sk-cal .ui-cal-d.r2 span { background: var(--s2); color: #fff; }
.sk-cal .ui-cal-d.r1 span { background: var(--s1); color: #fff; }
.sk-cal .ui-cal-d.both span { background: var(--accent); color: #fff; } .sk-cal .ui-cal-d.half span { background: var(--accent-soft); color: var(--accent); }
.sk-photo { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; padding: 8px 14px; border-radius: 16px; background: var(--fill); color: var(--ink); text-align: left; font: 600 15px/20px var(--ui-font); }
.sk-photo img { width: 48px; height: 48px; border-radius: 12px; object-fit: cover; }
.sk-photo svg.ui-i { width: 22px; height: 22px; color: var(--accent); }
.sk-cmp { margin: 0 var(--side); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
.sk-cmp figure { margin: 0; }
.sk-cmp img { display: block; width: 100%; aspect-ratio: 3 / 4; object-fit: cover; border-radius: 18px; background: var(--fill); }
.sk-cmp figcaption { margin-top: 6px; font: 600 14px/18px var(--ui-font); text-align: center; }
.sk-thumbs { margin: 14px var(--side) 0; display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; }
.sk-thumbs::-webkit-scrollbar { display: none; }
.sk-thumbs button { flex: none; width: 58px; text-align: center; font: 600 11px/14px var(--ui-font); color: var(--ink2); }
.sk-thumbs img { width: 58px; height: 58px; border-radius: 12px; object-fit: cover; display: block; margin-bottom: 4px; box-shadow: 0 0 0 0 var(--accent); transition: box-shadow var(--t-tick) linear; }
.sk-thumbs button.a img { box-shadow: 0 0 0 3px var(--accent); } .sk-thumbs button.b img { box-shadow: 0 0 0 3px var(--pm); }

/* insights */
.sk-rings { margin: 0 var(--side); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
.sk-rings > div { padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); text-align: center; }
.sk-rings .ui-ring { margin: 0 auto; }
.sk-rings .ui-ring > div { font: 800 22px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.sk-rings b { display: block; font: 600 15px/20px var(--ui-font); margin-top: 8px; }
.sk-rings small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sk-dist { margin: 0 var(--side); display: grid; gap: 10px; }
.sk-dr { display: grid; grid-template-columns: 30px 88px minmax(0, 1fr) 44px; gap: 10px; align-items: center; font: 500 14px/18px var(--ui-font); }
.sk-dr svg { width: 30px; height: 30px; }
.sk-dr i { height: 10px; border-radius: 5px; background: var(--fill); position: relative; overflow: hidden; }
.sk-dr i em { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 5px; }
.sk-dr b { text-align: right; font-variant-numeric: tabular-nums; }
.sk-help { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sk-hr { display: flex; align-items: center; gap: 12px; padding: 12px 16px; font: 500 15px/20px var(--ui-font); }
.sk-hr + .sk-hr { border-top: 1px solid var(--line); }
.sk-hr span { flex: 1; min-width: 0; }
.sk-hr small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sk-hr b { font: 700 15px/20px var(--ui-font); white-space: nowrap; display: flex; align-items: center; gap: 4px; }
.sk-hr b.up { color: var(--good); } .sk-hr b.dn { color: var(--bad); }
.sk-hr b svg { width: 14px; height: 14px; }
.sk-tabbar .ui-tab svg.ui-i { width: 26px; height: 26px; }
@media (prefers-reduced-motion: reduce) { .sk-fb svg, .sk-tick { transition: none; } }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen has-tabbar" id="today">
    <div class="ui-scroll"><div class="sk-in">
      <div class="sk-top"><div style="min-width:0"><p id="t-date"></p><h1 class="ui-largetitle" id="t-title">Today</h1></div><div class="acts"><span class="sk-streak" id="t-streak" hidden></span><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div></div>
      <div class="sk-week" id="t-week"></div>
      <div id="t-body"></div>
    </div></div>
    <nav class="ui-tabbar sk-tabbar">
      <button class="ui-tab on" type="button" data-tab="today"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="shelf"><span data-si="shelf"></span>Products</button>
      <button class="ui-tab" type="button" data-tab="diary"><span data-ti="book"></span>Diary</button>
      <button class="ui-tab" type="button" data-tab="ins"><span data-ti="chart"></span>Insights</button>
    </nav>
  </section>

  <section class="ui-screen has-tabbar" id="shelf" hidden>
    <div class="ui-scroll"><div class="sk-in">
      <div class="sk-titlerow"><h1 class="ui-largetitle">Products</h1><button class="ui-roundbtn" type="button" id="sh-add" aria-label="Add a product"></button></div>
      <div class="ui-pad" style="margin-top:14px"><div class="ui-seg" id="sh-seg"><button type="button" data-v="use" class="on">In use</button><button type="button" data-v="new">Not opened</button><button type="button" data-v="done">Finished</button></div></div>
      <div id="sh-body"></div>
    </div></div>
    <nav class="ui-tabbar sk-tabbar">
      <button class="ui-tab" type="button" data-tab="today"><span data-ti="check"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="shelf"><span data-si="shelf"></span>Products</button>
      <button class="ui-tab" type="button" data-tab="diary"><span data-ti="book"></span>Diary</button>
      <button class="ui-tab" type="button" data-tab="ins"><span data-ti="chart"></span>Insights</button>
    </nav>
  </section>

  <section class="ui-screen has-tabbar" id="diary" hidden>
    <div class="ui-scroll"><div class="sk-in">
      <div class="sk-titlerow"><h1 class="ui-largetitle">Skin diary</h1><button class="ui-roundbtn" type="button" id="dy-add" aria-label="Add to your diary"></button></div>
      <div id="dy-body"></div>
    </div></div>
    <nav class="ui-tabbar sk-tabbar">
      <button class="ui-tab" type="button" data-tab="today"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="shelf"><span data-si="shelf"></span>Products</button>
      <button class="ui-tab on" type="button" data-tab="diary"><span data-ti="book"></span>Diary</button>
      <button class="ui-tab" type="button" data-tab="ins"><span data-ti="chart"></span>Insights</button>
    </nav>
  </section>

  <section class="ui-screen has-tabbar" id="ins" hidden>
    <div class="ui-scroll"><div class="sk-in">
      <div class="ui-head" style="padding-top:calc(var(--safe-top) + 6px)"><h1 class="ui-largetitle">Insights</h1><p class="ui-subhead" id="in-sub"></p></div>
      <div id="in-body"></div>
    </div></div>
    <nav class="ui-tabbar sk-tabbar">
      <button class="ui-tab" type="button" data-tab="today"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="shelf"><span data-si="shelf"></span>Products</button>
      <button class="ui-tab" type="button" data-tab="diary"><span data-ti="book"></span>Diary</button>
      <button class="ui-tab on" type="button" data-tab="ins"><span data-ti="chart"></span>Insights</button>
    </nav>
  </section>

  <section class="ui-screen" id="set" data-sub="Your routine, kept on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sk-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section"><div class="ui-section-head"><h3 class="ui-headline">Your skin</h3></div><div class="ui-pad"><div class="ui-chips" id="st-skin"></div></div></div>
      <div class="ui-section"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Ease in new actives</span><span class="ui-row-sub">New retinol and acids start on fewer nights</span></span><button class="ui-switch" type="button" role="switch" id="st-ease" aria-label="Ease in new actives"></button></div>
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my routine</span><span class="ui-row-sub">As a list, morning and evening</span></span></button>
        <button class="ui-row danger" type="button" id="st-wipe" data-confirm="Your routine, your products and your diary. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button>
      </div></div>
      <p class="sk-explain" style="margin-top:16px">The heads-ups about actives are general guidance, not medical advice. For a skin condition, ask a pharmacist or your GP.</p>
    </div></div>
  </section>

  <section class="ui-screen" id="rt" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="rt-t">Routine</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sk-in" id="rt-body"></div></div>
  </section>

  <section class="ui-screen" id="pd" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="pd-t"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="pd-edit">Edit</button></div></header>
    <div class="ui-scroll"><div class="sk-in" id="pd-body"></div></div>
  </section>

  <section class="ui-screen" id="cmp" hidden>
    <header class="ui-nav show-title"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Compare</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sk-in" id="cmp-body"></div></div>
  </section>
</div>

<div class="ui-sheet full" id="sh-prod" hidden role="dialog" aria-label="A product">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-prod">Cancel</button><h2 id="pf-t">Add a product</h2><button class="ui-navbtn strong" type="button" id="pf-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="pf-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-entry" hidden role="dialog" aria-label="Your skin today">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-entry">Cancel</button><h2 id="en-t">Your skin</h2><button class="ui-navbtn strong" type="button" id="en-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="en-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Your routine">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Close</button><h2>Your routine</h2><button class="ui-navbtn strong" type="button" id="tx-copy">Copy</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;height:auto;padding:12px;font:400 14px/20px var(--ui-font)"></textarea></div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'skincare:v1', host = window.host || null;
  var DEMO = root.getAttribute('data-demo') === '1';
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var today = function () { return ymd(new Date()); };
  var addDays = function (k, n) { var d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return ymd(d); };
  var between = function (a, b) { return Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5); };
  var dow = function (k) { return new Date(k + 'T12:00').getDay(); };
  var nice = function (k, o) { return new Date(k + 'T12:00').toLocaleDateString('en-GB', o || { weekday: 'long', day: 'numeric', month: 'long' }); };
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], WDL = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

  /* ---------- what kinds of product there are, in the order they go on ---------- */
  var TYPES = {
    cleanser: ['Cleanser', 1, 'both', '#9fc6e6', 'pump'], exfoliant: ['Exfoliant', 2, 'pm', '#b7dccb', 'bottle'], toner: ['Toner', 3, 'both', '#cbbbe9', 'bottle'],
    essence: ['Essence', 4, 'both', '#bfe0f0', 'bottle'], serum: ['Serum', 5, 'both', '#f2bfa8', 'dropper'], treatment: ['Treatment', 6, 'pm', '#e3a9c9', 'dropper'],
    eye: ['Eye cream', 7, 'both', '#ead6c3', 'tube'], moisturiser: ['Moisturiser', 8, 'both', '#f2ddca', 'jar'], oil: ['Face oil', 9, 'pm', '#f3cf7e', 'dropper'],
    spf: ['Sunscreen', 10, 'am', '#ffd76e', 'tube'], mask: ['Mask', 11, 'pm', '#bccca7', 'jar']
  };
  var ACT = [['ret', 'Retinol', 'A retinoid: smoother skin and fewer breakouts over time. Start slowly, use it at night, and wear sunscreen by day.'], ['aha', 'AHA', 'An exfoliating acid such as glycolic or lactic: brighter, smoother skin. Use it at night, a few times a week.'], ['bha', 'BHA', 'Salicylic acid: clears pores. A few times a week is usually enough.'], ['vitc', 'Vitamin C', 'An antioxidant that brightens. Usually in the morning, under sunscreen.'], ['bp', 'Benzoyl peroxide', 'For spots. It can bleach fabric and break down some retinoids.'], ['nia', 'Niacinamide', 'Calms redness and oil. Goes with most things.'], ['aze', 'Azelaic acid', 'Helps redness and spots. Gentle enough for most skin.'], ['ha', 'Hyaluronic acid', 'Holds water in the skin. Goes on damp skin, under moisturiser.'], ['pep', 'Peptides', 'Support firmness. Go with most things.'], ['cer', 'Ceramides', 'Repair the skin’s barrier. Go with everything.']];
  var actName = function (k) { var a = ACT.filter(function (x) { return x[0] === k; })[0]; return a ? a[1] : k; };
  var RATE = { 5: 'Great', 4: 'Good', 3: 'Okay', 2: 'Not great', 1: 'Bad' };
  var CONC = [['breakouts', 'Breakouts'], ['redness', 'Redness'], ['dry', 'Dryness'], ['oily', 'Oiliness'], ['irritated', 'Irritation'], ['spots', 'Dark spots'], ['dull', 'Dullness'], ['texture', 'Texture']];
  var FACT = [['sleep', 'Slept badly'], ['stress', 'Stressed'], ['period', 'On my period'], ['water', 'Lots of water'], ['sugar', 'Lots of sugar'], ['alcohol', 'Alcohol'], ['workout', 'Worked out'], ['sun', 'Lots of sun'], ['makeup', 'Wore makeup'], ['newp', 'New product']];
  var lbl = function (list, k) { var x = list.filter(function (q) { return q[0] === k; })[0]; return x ? x[1] : k; };

  /* ---------- drawings: a product in its own shape and colour, and faces for the skin ---------- */
  function bottle(type, col, cls) {
    var T = TYPES[type] || TYPES.serum, shape = T[4], c = col || T[3], lab = '<rect x="8" y="' + (shape === 'jar' ? 37 : 30) + '" width="24" height="' + (shape === 'jar' ? 8 : 12) + '" rx="2" fill="#fff" opacity=".55"/>', body;
    if (shape === 'pump') body = '<path d="M17 6h9v3h-4v4" stroke="#5f5560" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="16" y="12" width="8" height="5" rx="1.5" fill="#5f5560"/><rect x="9" y="17" width="22" height="33" rx="6" fill="' + c + '"/>';
    else if (shape === 'dropper') body = '<ellipse cx="20" cy="9" rx="4.6" ry="5" fill="#5f5560"/><rect x="16" y="12" width="8" height="8" rx="1.5" fill="#837987"/><rect x="11" y="20" width="18" height="30" rx="5" fill="' + c + '"/>';
    else if (shape === 'jar') body = '<rect x="6" y="22" width="28" height="9" rx="3" fill="#5f5560"/><rect x="5" y="30" width="30" height="20" rx="6" fill="' + c + '"/>';
    else if (shape === 'tube') body = '<rect x="15" y="40" width="10" height="10" rx="2" fill="#5f5560"/><path d="M11 6h18l-2 34H13z" fill="' + c + '"/><path d="M11 6h18" stroke="#fff" stroke-width="2" opacity=".6"/>';
    else body = '<rect x="15" y="6" width="10" height="9" rx="2" fill="#5f5560"/><rect x="10" y="15" width="20" height="35" rx="5" fill="' + c + '"/>';
    if (shape === 'tube') lab = '<rect x="14" y="16" width="12" height="14" rx="2" fill="#fff" opacity=".55"/>';
    return '<svg class="' + (cls || 'bt') + '" viewBox="0 0 40 52" aria-hidden="true">' + body + lab + '<rect x="' + (shape === 'jar' ? 8 : 12) + '" y="' + (shape === 'jar' ? 32 : 20) + '" width="3" height="' + (shape === 'jar' ? 12 : 24) + '" rx="1.5" fill="#fff" opacity=".35"/></svg>';
  }
  function face(r, cls) {
    var ink = 'fill="none" stroke="#3b2a30" stroke-width="2.6" stroke-linecap="round"';
    var eyes = r === 5 ? '<path d="M12.5 18.4c1-1.8 3.6-1.8 4.6 0M22.9 18.4c1-1.8 3.6-1.8 4.6 0" ' + ink + '/>' : '<circle cx="14.8" cy="17.6" r="2.3" fill="#3b2a30"/><circle cx="25.2" cy="17.6" r="2.3" fill="#3b2a30"/>';
    var mouth = r === 5 ? '<path d="M13 23.6h14c-.7 4.4-3.5 6.8-7 6.8s-6.3-2.4-7-6.8z" fill="#3b2a30"/>' : r === 4 ? '<path d="M13.8 24.4c3.3 3.8 9.1 3.8 12.4 0" ' + ink + '/>' : r === 3 ? '<path d="M14.4 26h11.2" ' + ink + '/>' : r === 2 ? '<path d="M14.2 27.6c3.2-2.8 8.4-2.8 11.6 0" ' + ink + '/>' : '<path d="M13.4 28.4c3.6-4 9.6-4 13.2 0" ' + ink + '/><path d="M11.6 14.2l4.4-1.8M28.4 14.2L24 12.4" ' + ink + '/>';
    return '<svg class="' + (cls || 'f') + '" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="var(--s' + r + ')"/><circle cx="13.5" cy="10.5" r="6" fill="#fff" opacity=".18"/>' + (r >= 4 ? '<circle cx="10.4" cy="24" r="2.6" fill="#ff7f98" opacity=".35"/><circle cx="29.6" cy="24" r="2.6" fill="#ff7f98" opacity=".35"/>' : '') + eyes + mouth + '</svg>';
  }
  var SI = { shelf: '<path d="M4 20h16"/><path d="M6 20V10.5h4V20M13 20v-6h5v6"/><path d="M7 10.5V8h2v2.5M14.5 14v-1.6h2V14"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>', moon: '<path d="M19 14.6A7.6 7.6 0 0 1 9.4 5 7.6 7.6 0 1 0 19 14.6z"/>', warn: '<path d="M12 4L2.8 19.5h18.4z"/><path d="M12 10v4.4M12 17v.2"/>', up: '<path d="M12 19V6M7 11l5-5 5 5"/>', down: '<path d="M12 5v13M7 13l5 5 5-5"/>' };
  function si(n) { return '<svg class="ui-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SI[n] + '</svg>'; }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  if (!S || typeof S !== 'object') S = {};
  S.set = Object.assign({ skin: '', ease: true }, S.set || {});
  S.prods = Array.isArray(S.prods) ? S.prods : [];
  S.done = S.done && typeof S.done === 'object' ? S.done : {};
  S.diary = S.diary && typeof S.diary === 'object' ? S.diary : {};
  var save = function () { UI.store.set(KEY, S); };

  /* ---------- example content, for a look at it only ---------- */
  if (DEMO && !S.prods.length) {
    var t0 = today(), P = function (o) { return Object.assign({ id: uid(), brand: '', act: [], am: true, pm: true, days: 'all', start: addDays(t0, -60), opened: null, pao: 12, price: null, status: 'use' }, o); };
    S.prods = [
      P({ name: 'Gentle Foam Cleanser', brand: 'Kindskin', type: 'cleanser', opened: addDays(t0, -64), price: 12 }),
      P({ name: 'Hydrating Toner', brand: 'Dewlab', type: 'toner', act: ['ha'], opened: addDays(t0, -41) }),
      P({ name: 'Vitamin C 15% Serum', brand: 'Northlight', type: 'serum', act: ['vitc'], pm: false, opened: addDays(t0, -163), pao: 6, price: 24 }),
      P({ name: 'Retinol 0.3% Serum', brand: 'Northlight', type: 'treatment', act: ['ret'], am: false, days: 'ease', start: addDays(t0, -18), opened: addDays(t0, -18), price: 22 }),
      P({ name: 'BHA 2% Liquid', brand: 'Dewlab', type: 'exfoliant', act: ['bha'], am: false, days: [5, 6], opened: addDays(t0, -90) }),
      P({ name: 'Barrier Cream', brand: 'Kindskin', type: 'moisturiser', act: ['cer'], opened: addDays(t0, -30), price: 18 }),
      P({ name: 'Daily Fluid SPF 50', brand: 'Sunday Light', type: 'spf', pm: false, am: true, opened: addDays(t0, -52), price: 16 }),
      P({ name: 'Peptide Eye Cream', brand: 'Dewlab', type: 'eye', act: ['pep'], status: 'new', opened: null }),
      P({ name: 'Clay Mask', brand: 'Kindskin', type: 'mask', am: false, days: [0], status: 'done', opened: addDays(t0, -120), fin: addDays(t0, -10), price: 18 })
    ];
    var seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var lastPm = true;
    for (var i = 21; i >= 1; i--) {
      var k = addDays(t0, -i), am = rnd() < 0.88, pm = rnd() < 0.72, prev = lastPm; lastPm = pm;
      S.done[k] = { am: am ? S.prods.filter(function (p) { return due(p, k, 'am'); }).map(function (p) { return p.id; }) : [], pm: pm ? S.prods.filter(function (p) { return due(p, k, 'pm'); }).map(function (p) { return p.id; }) : [] };
      if (rnd() < 0.8) {
        var f = []; if (rnd() < 0.25) f.push('sleep'); if (rnd() < 0.3) f.push('water'); if (rnd() < 0.2) f.push('sugar'); if (rnd() < 0.15) f.push('stress'); if (rnd() < 0.25) f.push('workout'); if (rnd() < 0.2) f.push('makeup');
        var r = 3.1 + (prev ? 0.7 : -0.5) + (f.indexOf('sleep') >= 0 ? -0.9 : 0) + (f.indexOf('water') >= 0 ? 0.6 : 0) + (f.indexOf('sugar') >= 0 ? -0.6 : 0) + (rnd() - 0.5);
        r = Math.max(1, Math.min(5, Math.round(r)));
        var c = []; if (r <= 3 && rnd() < 0.6) c.push('breakouts'); if (rnd() < 0.3) c.push('dry'); if (rnd() < 0.2) c.push('redness'); if (r >= 4 && rnd() < 0.2) c.push('dull');
        S.diary[k] = { r: r, c: c, f: f, note: i === 3 ? 'Skin felt calm after the barrier cream.' : '' };
      }
    }
    S.done[t0] = { am: S.prods.filter(function (p) { return due(p, t0, 'am'); }).slice(0, 3).map(function (p) { return p.id; }), pm: [] };
    S.set.skin = 'Combination';
    save();
  }

  /* ---------- when each product is due ---------- */
  function due(p, k, when) {
    if (p.status !== 'use') return false;
    if (when === 'am' ? !p.am : !p.pm) return false;
    if (p.start && k < p.start) return false;
    var d = p.days || 'all', n = between(p.start || k, k);
    if (d === 'all') return true;
    if (Array.isArray(d)) return d.indexOf(dow(k)) >= 0;
    if (d === 'alt') return n % 2 === 0;
    if (d === 'ease') { var w = Math.floor(n / 7); if (w < 2) return [1, 4].indexOf(dow(k)) >= 0; if (w < 4) return [1, 3, 5].indexOf(dow(k)) >= 0; return n % 2 === 0; }
    return true;
  }
  function schedText(p, k) {
    var d = p.days || 'all';
    if (d === 'all') return 'Every day';
    if (d === 'alt') return 'Every other day';
    if (Array.isArray(d)) return d.length === 7 ? 'Every day' : d.slice().sort(function (a, b) { return ((a + 6) % 7) - ((b + 6) % 7); }).map(function (x) { return WD[x]; }).join(', ');
    var w = Math.floor(between(p.start || today(), k || today()) / 7);
    return w < 2 ? 'Easing in: 2 nights a week' : w < 4 ? 'Easing in: 3 nights a week' : 'Every other night';
  }
  function order(a, b) { return (TYPES[a.type] || TYPES.serum)[1] - (TYPES[b.type] || TYPES.serum)[1] || String(a.name).localeCompare(b.name); }
  function steps(k, when) { return S.prods.filter(function (p) { return due(p, k, when); }).sort(order); }
  function ticks(k, when) { return ((S.done[k] || {})[when]) || []; }
  function frac(k) { var a = steps(k, 'am'), b = steps(k, 'pm'), n = a.length + b.length; if (!n) return null; var t = ticks(k, 'am'), u = ticks(k, 'pm'); return (a.filter(function (p) { return t.indexOf(p.id) >= 0; }).length + b.filter(function (p) { return u.indexOf(p.id) >= 0; }).length) / n; }
  function full(k, when) { var st = steps(k, when), t = ticks(k, when); return st.length > 0 && st.every(function (p) { return t.indexOf(p.id) >= 0; }); }
  function streak() { var k = today(), n = 0; if (frac(k) !== 1) k = addDays(k, -1); for (var i = 0; i < 400; i++) { var f = frac(k); if (f === 1) { n++; k = addDays(k, -1); } else break; } return n; }
  function expiry(p) { if (!p.opened || !p.pao) return null; var d = new Date(p.opened + 'T12:00'); d.setMonth(d.getMonth() + p.pao); return ymd(d); }
  function expText(p) { var e = expiry(p); if (!e) return null; var n = between(today(), e); return n < 0 ? ['bad', 'Expired ' + (n === -1 ? 'yesterday' : -n + ' days ago')] : n === 0 ? ['bad', 'Expires today'] : n <= 30 ? ['warn', 'Use within ' + n + ' day' + (n === 1 ? '' : 's')] : ['', 'Good until ' + nice(e, { month: 'short', year: 'numeric' })]; }
  function uses(p) { var n = 0; Object.keys(S.done).forEach(function (k) { var d = S.done[k]; if ((d.am || []).indexOf(p.id) >= 0) n++; if ((d.pm || []).indexOf(p.id) >= 0) n++; }); return n; }
  // which actives should not share a routine: general guidance, kept short
  function clashes(list, when) {
    var has = function (a) { return list.filter(function (p) { return (p.act || []).indexOf(a) >= 0; }); }, out = [];
    var ret = has('ret'), aha = has('aha'), bha = has('bha'), bp = has('bp'), vc = has('vitc');
    if (ret.length && (aha.length || bha.length)) out.push(['Retinol and an exfoliating acid together', 'Both on the same night can dry and irritate skin. Try them on different nights.']);
    else if (aha.length && bha.length && aha.some(function (p) { return bha.indexOf(p) < 0; })) out.push(['Two exfoliating acids together', 'One exfoliant a night is usually plenty.']);
    if (ret.length && bp.length) out.push(['Retinol and benzoyl peroxide together', 'Benzoyl peroxide can break down some retinoids. Use them at different times of day.']);
    if (vc.length && bp.length) out.push(['Vitamin C and benzoyl peroxide together', 'Benzoyl peroxide can make vitamin C work less well. Use them at different times of day.']);
    if (when === 'am' && (ret.length || aha.length)) out.push(['Retinol or an AHA in the morning', 'They make skin more sensitive to the sun, so they usually go on at night.']);
    return out;
  }
  function needsSpf() { var inUse = S.prods.filter(function (p) { return p.status === 'use'; }); return inUse.some(function (p) { return (p.act || []).some(function (a) { return ['ret', 'aha', 'bha'].indexOf(a) >= 0; }); }) && !inUse.some(function (p) { return p.type === 'spf' && p.am; }); }
  function weekClashes() {
    var seen = {}, out = [];
    for (var i = 0; i < 7; i++) { var k = addDays(today(), i); ['am', 'pm'].forEach(function (w) { clashes(steps(k, w), w).forEach(function (c) { var key = c[0] + w; if (!seen[key]) { seen[key] = { c: c, days: [] }; out.push(seen[key]); } seen[key].days.push(dow(k)); }); }); }
    return out.map(function (x) { var d = x.days.sort(function (a, b) { return ((a + 6) % 7) - ((b + 6) % 7); }); return [x.c[0], (d.length >= 7 ? 'Every day' : d.length === 1 ? 'On ' + WDL[d[0]] : 'On ' + d.map(function (q) { return WD[q]; }).join(', ')) + '. ' + x.c[1]]; });
  }

  /* ---------- today ---------- */
  var SEL = today();
  function renderToday() {
    var t = today(); if (SEL > t) SEL = t;
    $('#t-date').textContent = SEL === t ? nice(t) : nice(SEL);
    $('#t-title').textContent = SEL === t ? 'Today' : SEL === addDays(t, -1) ? 'Yesterday' : nice(SEL, { weekday: 'long' });
    var st = streak(), sk = $('#t-streak'); sk.hidden = st < 2; sk.innerHTML = icon('flame') + st;
    UI.week($('#t-week'), { sel: SEL, frac: frac, onTap: function (k) { SEL = k; renderToday(); }, onWeek: function (d) { var k = addDays(SEL, 7 * d); SEL = k > t ? t : k; renderToday(); } });
    var html = '';
    if (!S.prods.some(function (p) { return p.status === 'use'; })) {
      html += '<div class="sk-hello"><svg class="art" viewBox="0 0 320 132" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect width="320" height="132" rx="20" fill="var(--accent-soft)"/><g transform="translate(70 30) scale(1.6)">' + bottle('cleanser').replace(/^<svg[^>]*>|<\\/svg>$/g, '') + '</g><g transform="translate(130 22) scale(1.9)">' + bottle('serum').replace(/^<svg[^>]*>|<\\/svg>$/g, '') + '</g><g transform="translate(196 44) scale(1.5)">' + bottle('moisturiser').replace(/^<svg[^>]*>|<\\/svg>$/g, '') + '</g><circle cx="262" cy="34" r="12" fill="#fff" opacity=".7"/><circle cx="44" cy="96" r="8" fill="#fff" opacity=".6"/></svg>' +
        '<h3>Build your routine</h3><p>Start with the steps most people need, then swap in your own products. They go in the right order by themselves.</p>' +
        [['basic', 'The basics', 'Cleanser, moisturiser, and sunscreen in the morning', ['cleanser', 'moisturiser', 'spf']], ['serum', 'Basics and a serum', 'Adds a hydrating serum, morning and evening', ['cleanser', 'serum', 'moisturiser', 'spf']], ['ret', 'With retinol, eased in', 'Adds retinol at night, two nights a week to start', ['cleanser', 'treatment', 'moisturiser', 'spf']]].map(function (x) { return '<button type="button" class="sk-tpl" data-tpl="' + x[0] + '"><span class="bts">' + x[3].map(function (ty) { return bottle(ty); }).join('') + '</span><div><b>' + x[1] + '</b><small>' + x[2] + '</small></div></button>'; }).join('') +
        '<button type="button" class="sk-tpl" data-tpl="own"><span class="bts" style="width:28px;justify-content:center;color:var(--accent)">' + icon('add') + '</span><div><b>Add my own products</b><small>One at a time, with when you use each</small></div></button></div>';
    } else {
      var hour = new Date().getHours(), first = SEL === t && hour >= 15 ? ['pm', 'am'] : ['am', 'pm'];
      first.forEach(function (w) { html += routineCard(w); });
      if (UI.on('clash')) {
        var notes = clashes(steps(SEL, 'pm'), 'pm').concat(clashes(steps(SEL, 'am'), 'am'));
        notes.forEach(function (n) { html += '<div class="sk-note" data-f="clash">' + si('warn') + '<span><b>' + esc(n[0]) + '</b><span>' + esc(n[1]) + '</span></span></div>'; });
        if (needsSpf()) html += '<div class="sk-note sun" data-f="clash">' + si('sun') + '<span><b>Sunscreen every morning</b><span>Retinol and acids make skin more sensitive to the sun. Add a sunscreen to your morning.</span></span></div>';
      }
      if (UI.on('diary')) {
        var e = S.diary[SEL];
        html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>' + (SEL === t ? 'How’s your skin today?' : 'Your skin that day') + '</h2></div>' + (e ? loggedCard(SEL, e) : '<div class="sk-check">' + faces(null, 'data-qr') + '</div>') + '</div>';
      }
    }
    $('#t-body').innerHTML = html + '<div style="height:8px"></div>';
    $$('#t-body [data-tpl]').forEach(function (b) { b.onclick = function () { template(b.getAttribute('data-tpl')); }; });
    $$('#t-body [data-tick]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); tick(b.getAttribute('data-w'), b.getAttribute('data-tick')); }; });
    $$('#t-body [data-step]').forEach(function (b) { b.onclick = function () { tick(b.getAttribute('data-w'), b.getAttribute('data-step')); }; });
    $$('#t-body [data-edit]').forEach(function (b) { b.onclick = function () { openRoutine(b.getAttribute('data-edit')); }; });
    $$('#t-body [data-qr]').forEach(function (b) { b.onclick = function () { openEntry(SEL, +b.getAttribute('data-qr')); }; });
    var lg = $('#t-body [data-log]'); if (lg) lg.onclick = function () { openEntry(lg.getAttribute('data-log')); };
  }
  function routineCard(w) {
    var list = steps(SEL, w), tk = ticks(SEL, w), n = list.filter(function (p) { return tk.indexOf(p.id) >= 0; }).length, all = list.length && n === list.length;
    var later = S.prods.filter(function (p) { return p.status === 'use' && (w === 'am' ? p.am : p.pm) && !due(p, SEL, w); });
    var nextOf = function (p) { for (var i = 1; i <= 14; i++) { var k = addDays(SEL, i); if (due(p, k, w)) return i === 1 ? (w === 'pm' ? 'tomorrow night' : 'tomorrow') : WD[dow(k)]; } return ''; };
    return '<div class="sk-rt ' + w + '"><div class="sk-rt-h"><span class="sk-rt-ic">' + si(w === 'am' ? 'sun' : 'moon') + '</span><div><b>' + (w === 'am' ? 'Morning' : 'Evening') + '</b><small>' + (list.length ? (all ? 'All ' + list.length + ' done' : n + ' of ' + list.length + ' done') : 'Nothing ' + (w === 'am' ? 'this morning' : 'tonight')) + '</small></div><button type="button" class="edit" data-edit="' + w + '">Edit</button></div>' +
      (list.length ? '<div class="sk-bar"><i style="width:' + Math.round(n / list.length * 100) + '%"></i></div>' : '') +
      list.map(function (p, i) { var on = tk.indexOf(p.id) >= 0; return '<div class="sk-step' + (on ? ' done' : '') + '" data-step="' + p.id + '" data-w="' + w + '" role="button" tabindex="0">' + bottle(p.type, p.col) + '<div><b>' + (i + 1) + '. ' + esc(TYPES[p.type] ? TYPES[p.type][0] : 'Step') + '</b><small>' + esc(p.name === (TYPES[p.type] || [])[0] ? (p.days === 'ease' ? schedText(p, SEL) : 'Your ' + TYPES[p.type][0].toLowerCase()) : p.name) + '</small></div><button type="button" class="sk-tick" data-tick="' + p.id + '" data-w="' + w + '" aria-label="' + (on ? 'Not done' : 'Done') + '">' + icon('check') + '</button></div>'; }).join('') +
      (all ? '<div class="sk-alldone">' + icon('check') + (w === 'am' ? 'Morning done. Nice.' : 'Evening done. Sleep well.') + '</div>' : '') +
      (!list.length && !later.length ? '<div class="sk-rt-empty">Add a step and it shows here, in the right order.</div>' : '') +
      (later.length ? '<div class="sk-rt-foot">Not ' + (w === 'am' ? 'today' : 'tonight') + ': ' + later.map(function (p) { var nx = nextOf(p); return esc(p.name) + (nx ? ' (' + nx + ')' : ''); }).join(', ') + '</div>' : '') + '</div>';
  }
  function tick(w, id) {
    var d = S.done[SEL] = S.done[SEL] || { am: [], pm: [] }; d[w] = d[w] || [];
    var i = d[w].indexOf(id); if (i >= 0) d[w].splice(i, 1); else d[w].push(id);
    var was = full(SEL, w) && i < 0; save(); renderToday();
    if (was) UI.toast(w === 'am' ? 'Morning routine done' : 'Evening routine done');
  }
  function faces(sel, attr) { return '<div class="sk-faces">' + [5, 4, 3, 2, 1].map(function (r) { return '<button type="button" class="sk-fb' + (sel === r ? ' on' : '') + '" ' + attr + '="' + r + '" aria-label="' + RATE[r] + '">' + face(r, 'x') + RATE[r] + '</button>'; }).join('') + '</div>'; }
  function loggedCard(k, e) { var bits = (e.c || []).map(function (c) { return lbl(CONC, c); }).concat((e.f || []).map(function (f) { return lbl(FACT, f); })); return '<button type="button" class="sk-logged" data-log="' + k + '">' + face(e.r) + '<div><b>' + RATE[e.r] + '</b><small>' + esc(bits.length ? bits.join(' · ') : e.note || 'Tap to add more') + '</small></div>' + (e.ph && e.ph.thumb && UI.on('photos') ? '<img alt="" src="' + esc(e.ph.thumb) + '">' : '') + '</button>'; }
  function template(k) {
    if (k === 'own') { openProduct(null); return; }
    var t = today(), mk = function (type, extra) { return Object.assign({ id: uid(), name: TYPES[type][0], brand: '', type: type, act: [], am: TYPES[type][2] !== 'pm', pm: TYPES[type][2] !== 'am', days: 'all', start: t, opened: null, pao: null, price: null, status: 'use' }, extra || {}); };
    var list = [mk('cleanser'), mk('moisturiser'), mk('spf')];
    if (k === 'serum') list.splice(1, 0, mk('serum', { name: 'Hydrating serum', act: ['ha'] }));
    if (k === 'ret') list.splice(1, 0, mk('treatment', { name: 'Retinol', act: ['ret'], am: false, days: 'ease' }));
    S.prods = S.prods.concat(list); save(); renderAll();
    UI.toast('Your routine is ready. Swap in your own products any time.');
  }

  /* ---------- a routine, to change ---------- */
  var RT = 'am';
  function openRoutine(w) { RT = w; renderRoutine(); UI.push('rt'); }
  function renderRoutine() {
    var w = RT, list = S.prods.filter(function (p) { return p.status === 'use' && (w === 'am' ? p.am : p.pm); }).sort(order), t = today();
    $('#rt-t').textContent = w === 'am' ? 'Morning' : 'Evening';
    var html = '<div class="ui-head"><h1 class="ui-largetitle">' + (w === 'am' ? 'Morning' : 'Evening') + ' routine</h1><p class="ui-subhead">' + (list.length ? list.length + ' step' + (list.length === 1 ? '' : 's') + ', in the order they go on' : 'No steps yet') + '</p></div>';
    if (list.length) html += '<div class="sk-sec" style="margin-top:18px"><div class="sk-ed">' + list.map(function (p, i) { return '<button type="button" class="sk-er" data-p="' + p.id + '"><span class="no">' + (i + 1) + '</span>' + bottle(p.type, p.col) + '<div><b>' + esc(p.name) + '</b><small>' + esc((TYPES[p.type] || [''])[0]) + ' · ' + esc(schedText(p, t)) + '</small></div>' + icon('forward').replace('class="ui-i"', 'class="ui-i chev"') + '</button>'; }).join('') + '</div></div>';
    if (list.some(function (p) { return (p.days || 'all') !== 'all'; })) {
      var mon = addDays(t, -((dow(t) + 6) % 7));
      html += '<div class="sk-sec"><div class="sk-sh"><h2>This week</h2></div><div class="sk-wk"><span></span>' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<span>' + WD[d][0] + '</span>'; }).join('') +
        list.filter(function (p) { return (p.days || 'all') !== 'all'; }).map(function (p) { return '<span class="lab">' + esc((TYPES[p.type] || [''])[0]) + '</span>' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<i class="' + (due(p, addDays(mon, i), w) ? 'on ' + w : '') + '"></i>'; }).join(''); }).join('') + '</div></div>';
    }
    var wc = weekClashes().filter(function (c) { return true; });
    if (UI.on('clash') && wc.length) html += '<div class="sk-sec" data-f="clash">' + wc.map(function (c) { return '<div class="sk-note">' + si('warn') + '<span><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></span></div>'; }).join('') + '</div>';
    html += '<div class="sk-act"><button class="ui-btn block" type="button" id="rt-new">' + icon('add') + 'Add a step</button></div><p class="sk-explain">Steps go on from thinnest to thickest: cleanser, toner, serums, moisturiser, then sunscreen in the morning.</p><div style="height:24px"></div>';
    $('#rt-body').innerHTML = html;
    $$('#rt-body [data-p]').forEach(function (b) { b.onclick = function () { openProduct(b.getAttribute('data-p'), true); }; });
    $('#rt-new').onclick = function () { openProduct(null, false, RT); };
  }

  /* ---------- products ---------- */
  var SEG = 'use';
  function renderShelf() {
    $$('#sh-seg [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === SEG); });
    var list = S.prods.filter(function (p) { return p.status === SEG; }).sort(order), html = '';
    if (SEG === 'use') {
      var soon = S.prods.filter(function (p) { return p.status !== 'done' && expText(p) && expText(p)[0]; }).sort(function (a, b) { return expiry(a) < expiry(b) ? -1 : 1; });
      if (soon.length) html += '<div class="sk-sec" style="margin-top:22px"><div class="sk-sh"><h2>Use soon</h2></div><div class="sk-soon">' + soon.map(function (p) { var e = between(today(), expiry(p)), when = e < 0 ? 'Expired ' + nice(expiry(p), { day: 'numeric', month: 'short' }) : 'left to use it', big = e < 0 ? 'Expired' : e + (e === 1 ? ' day' : ' days'); return soon.length === 1 ? '<button type="button" class="sk-sc one' + (e < 0 ? ' bad' : '') + '" data-p="' + p.id + '">' + bottle(p.type, p.col) + '<span><b>' + esc(p.name) + '</b><small>' + esc(p.brand || (TYPES[p.type] || [''])[0]) + ' · opened ' + nice(p.opened, { day: 'numeric', month: 'short' }) + '</small></span><strong>' + big + '<small>' + (e < 0 ? '' : when) + '</small></strong></button>' : '<button type="button" class="sk-sc' + (e < 0 ? ' bad' : '') + '" data-p="' + p.id + '">' + bottle(p.type, p.col) + '<b>' + esc(p.name) + '</b><strong>' + big + '</strong><small>' + when + '</small></button>'; }).join('') + '</div></div>';
      var wc = weekClashes();
      if (UI.on('clash') && wc.length) html += '<div data-f="clash">' + wc.map(function (c) { return '<div class="sk-note">' + si('warn') + '<span><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></span></div>'; }).join('') + '</div>';
    }
    if (!list.length) html += '<div class="ui-empty"><div class="mark">' + bottle('serum', null, 'm').replace('class="m"', 'style="width:30px;height:40px"') + '</div><h2 class="ui-title3">' + (SEG === 'use' ? 'No products in use' : SEG === 'new' ? 'Nothing waiting to be opened' : 'Nothing finished yet') + '</h2><p class="ui-subhead">' + (SEG === 'use' ? 'Add what you use, and it goes into your morning or evening.' : SEG === 'new' ? 'Products you have but haven’t started go here.' : 'When you finish one, it comes here with what it cost a use.') + '</p>' + (SEG !== 'done' ? '<div class="acts"><button class="ui-btn block" type="button" id="sh-first">Add a product</button></div>' : '') + '</div>';
    else html += '<div class="sk-sec" style="margin-top:' + (SEG === 'use' ? 26 : 18) + 'px">' + (SEG === 'use' ? '<div class="sk-sh"><h2>In use</h2><span>' + list.length + '</span></div>' : '') + '<div class="sk-plist">' + list.map(prodRow).join('') + '</div></div>';
    $('#sh-body').innerHTML = html + '<div style="height:16px"></div>';
    $$('#sh-body [data-p]').forEach(function (b) { b.onclick = function () { openProductPage(b.getAttribute('data-p')); }; });
    var f = $('#sh-first'); if (f) f.onclick = function () { openProduct(null, false, null, SEG); };
  }
  function prodRow(p) {
    var e = expText(p), sub = p.status === 'done' ? 'Finished ' + nice(p.fin || today(), { day: 'numeric', month: 'short' }) + (p.price ? ' · £' + (p.price / Math.max(1, uses(p))).toFixed(2) + ' a use' : '') : p.status === 'new' ? 'Not opened yet' + (p.pao ? ' · lasts ' + p.pao + ' months once open' : '') : e ? '<span class="exp ' + e[0] + '">' + e[1] + '</span>' : esc(schedText(p));
    return '<button type="button" class="sk-pr" data-p="' + p.id + '">' + bottle(p.type, p.col) + '<div><b>' + esc(p.name) + '</b><small>' + (p.brand ? esc(p.brand) + ' · ' : '') + sub + '</small></div>' + (p.status === 'use' ? '<span class="sk-when">' + (p.am ? '<i>' + si('sun') + '</i>' : '') + (p.pm ? '<i class="pm">' + si('moon') + '</i>' : '') + '</span>' : '') + '</button>';
  }
  $$('#sh-seg [data-v]').forEach(function (b) { b.onclick = function () { SEG = b.getAttribute('data-v'); renderShelf(); }; });

  var PD = null;
  function openProductPage(id) { PD = id; renderProductPage(); UI.push('pd'); }
  function renderProductPage() {
    var p = S.prods.filter(function (x) { return x.id === PD; })[0]; if (!p) return;
    var T = TYPES[p.type] || TYPES.serum, e = expiry(p), n = uses(p), col = p.col || T[3];
    $('#pd-t').textContent = p.name;
    var html = '<div class="sk-hero" style="background:linear-gradient(180deg,' + col + '55,' + col + '22)">' + bottle(p.type, p.col) + '<h1 class="ui-title1">' + esc(p.name) + '</h1><p>' + esc([p.brand, T[0]].filter(Boolean).join(' · ')) + '</p></div>';
    var chips = [];
    if (p.status === 'use') { if (p.am) chips.push('<span>Morning</span>'); if (p.pm) chips.push('<span>Evening</span>'); chips.push('<span>' + esc(schedText(p)) + '</span>'); }
    (p.act || []).forEach(function (a) { chips.push('<span class="act">' + esc(actName(a)) + '</span>'); });
    if (chips.length) html += '<div class="sk-chips" style="margin-top:16px">' + chips.join('') + '</div>';
    if (p.status !== 'new' && e) {
      var life = between(p.opened, e), used = between(p.opened, today()), et = expText(p);
      html += '<div class="sk-sec" data-f="shelf"><div class="sk-sh"><h2>Since you opened it</h2></div><div class="sk-life"><div class="ui-progress"><i style="width:' + Math.max(2, Math.min(100, used / life * 100)) + '%;background:' + (et[0] === 'bad' ? 'var(--bad)' : et[0] === 'warn' ? 'var(--warn)' : 'var(--accent)') + '"></i></div><p><span>Opened ' + nice(p.opened, { day: 'numeric', month: 'short' }) + '</span><span>' + et[1] + '</span></p></div></div>';
    }
    html += '<div class="sk-sec"><div class="ui-figures"><div class="ui-figure"><b>' + n + '</b><span>Times used</span></div>' + (p.price ? '<div class="ui-figure"><b>£' + (+p.price).toFixed(2) + '</b><span>It cost</span></div><div class="ui-figure"><b>£' + (p.price / Math.max(1, n)).toFixed(2) + '</b><span>A use</span></div>' : '<div class="ui-figure"><b>' + (p.opened ? between(p.opened, p.fin || today()) : 0) + '</b><span>Days open</span></div>') + '</div></div>';
    if ((p.act || []).length) html += '<div class="sk-sec"><div class="sk-sh"><h2>What’s in it</h2></div><div class="sk-alist">' + p.act.map(function (a) { var x = ACT.filter(function (q) { return q[0] === a; })[0]; return x ? '<div class="sk-ar"><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></div>' : ''; }).join('') + '</div></div>';
    html += '<div class="sk-act">' + (p.status === 'new' ? '<button class="ui-btn block" type="button" id="pd-open">Opened it today</button>' : '') + (p.status === 'use' ? '<button class="ui-btn gray block" type="button" id="pd-fin">I’ve finished it</button>' : '') + (p.status === 'done' ? '<button class="ui-btn block" type="button" id="pd-again">Using it again</button>' : '') + '<button class="ui-btn danger block" type="button" id="pd-del" data-confirm="This product, from your routine and your shelf. You can undo it straight after.">Delete it</button></div><div style="height:28px"></div>';
    $('#pd-body').innerHTML = html;
    var o = $('#pd-open'); if (o) o.onclick = function () { p.status = 'use'; p.opened = today(); p.start = today(); save(); renderProductPage(); renderAll(); UI.toast('Opened today. It’s in your routine.'); };
    var f = $('#pd-fin'); if (f) f.onclick = function () { p.status = 'done'; p.fin = today(); save(); renderProductPage(); renderAll(); UI.toast('Finished', { undo: function () { p.status = 'use'; p.fin = null; save(); renderProductPage(); renderAll(); } }); };
    var a = $('#pd-again'); if (a) a.onclick = function () { p.status = 'use'; p.fin = null; p.opened = today(); p.start = today(); save(); renderProductPage(); renderAll(); };
    $('#pd-del').onclick = function () { var i = S.prods.indexOf(p); S.prods.splice(i, 1); save(); UI.pop(); renderAll(); UI.toast('Deleted', { undo: function () { S.prods.splice(i, 0, p); save(); renderAll(); } }); };
  }
  $('#pd-edit').onclick = function () { openProduct(PD, true); };

  /* ---------- adding or changing a product ---------- */
  var PF = null;
  function openProduct(id, fromPage, when, status) {
    var p = id ? S.prods.filter(function (x) { return x.id === id; })[0] : null;
    PF = p ? JSON.parse(JSON.stringify(p)) : { id: null, name: '', brand: '', type: 'serum', act: [], am: when ? when === 'am' : true, pm: when ? when === 'pm' : true, days: 'all', start: today(), opened: status === 'new' ? null : today(), pao: 12, price: null, status: status === 'new' ? 'new' : 'use' };
    if (!p && when) { PF.am = when === 'am'; PF.pm = when === 'pm'; }
    PF.isNew = !p;
    $('#pf-t').textContent = p ? 'Edit product' : 'Add a product';
    renderPF(); UI.sheet('sh-prod');
  }
  function renderPF() {
    var p = PF, body = $('#pf-body'), sc = body.parentNode, y = sc.scrollTop;
    var html = '<div class="sk-lab" style="margin-top:6px">What it is</div><div class="sk-types">' + Object.keys(TYPES).map(function (k) { return '<button type="button" class="sk-ty' + (p.type === k ? ' on' : '') + '" data-ty="' + k + '">' + bottle(k) + TYPES[k][0] + '</button>'; }).join('') + '</div>' +
      '<div class="sk-lab">Name</div><input class="ui-input" id="pf-name" type="text" maxlength="40" placeholder="Like Barrier Cream" value="' + esc(p.name) + '">' +
      '<div class="sk-lab">Brand (if you like)</div><input class="ui-input" id="pf-brand" type="text" maxlength="30" placeholder="Brand" value="' + esc(p.brand || '') + '">' +
      '<div class="sk-lab">When you use it</div><div class="ui-seg" id="pf-when"><button type="button" data-v="am"' + (p.am && !p.pm ? ' class="on"' : '') + '>Morning</button><button type="button" data-v="pm"' + (p.pm && !p.am ? ' class="on"' : '') + '>Evening</button><button type="button" data-v="both"' + (p.am && p.pm ? ' class="on"' : '') + '>Both</button></div>' +
      '<div class="sk-lab">How often</div><div class="ui-chips" id="pf-days">' + [['all', 'Every day'], ['alt', 'Every other day'], ['some', 'Some days'], ['ease', 'Ease in']].map(function (x) { var on = x[0] === 'some' ? Array.isArray(p.days) : p.days === x[0]; return '<button type="button" class="ui-chip' + (on ? ' on' : '') + '" data-dv="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (Array.isArray(p.days) ? '<div class="sk-wds">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button type="button" data-wd="' + d + '"' + (p.days.indexOf(d) >= 0 ? ' class="on"' : '') + '>' + WD[d][0] + '</button>'; }).join('') + '</div>' : '') +
      (p.days === 'ease' ? '<p class="sk-explain" style="margin:10px 4px 0">Two nights a week for two weeks, then three, then every other night. Skin gets used to it with less irritation.</p>' : '') +
      '<div class="sk-lab">What’s in it</div><div class="ui-chips" id="pf-act">' + ACT.map(function (a) { return '<button type="button" class="ui-chip' + ((p.act || []).indexOf(a[0]) >= 0 ? ' on' : '') + '" data-act="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div>' +
      '<div data-f="shelf"><div class="sk-lab">Opened</div><div class="ui-chips" id="pf-open">' + [['new', 'Not yet'], ['today', 'Today'], ['other', 'Another day']].map(function (x) { var on = x[0] === 'new' ? p.status === 'new' : x[0] === 'today' ? p.status !== 'new' && p.opened === today() : p.status !== 'new' && p.opened && p.opened !== today(); return '<button type="button" class="ui-chip' + (on ? ' on' : '') + '" data-op="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (p.status !== 'new' && p.opened && p.opened !== today() ? '<input class="ui-input" type="date" id="pf-od" value="' + p.opened + '" max="' + today() + '" style="margin-top:10px">' : '') +
      '<div class="sk-lab">Use within, once open</div><div class="ui-chips" id="pf-pao">' + [3, 6, 12, 24].map(function (m) { return '<button type="button" class="ui-chip' + (p.pao === m ? ' on' : '') + '" data-pao="' + m + '">' + m + ' months</button>'; }).join('') + '<button type="button" class="ui-chip' + (!p.pao ? ' on' : '') + '" data-pao="0">Not sure</button></div>' +
      '<p class="sk-explain" style="margin:8px 4px 0">It’s the little open jar on the pack, like 12M.</p>' +
      '<div class="sk-lab">Price (if you like)</div><input class="ui-input" id="pf-price" type="text" inputmode="decimal" maxlength="7" placeholder="£" value="' + (p.price == null ? '' : esc(p.price)) + '"></div>' +
      (!p.isNew ? '<button class="ui-btn danger block" type="button" id="pf-del" style="margin-top:22px">Delete this product</button>' : '') + '<div style="height:20px"></div>';
    body.innerHTML = html; sc.scrollTop = y;
    $$('[data-ty]', body).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-ty'), T = TYPES[k], was = TYPES[p.type]; if (!p.name || (was && p.name === was[0])) p.name = ''; p.type = k; if (p.isNew) { p.am = T[2] !== 'pm'; p.pm = T[2] !== 'am'; } renderPF(); }; });
    $('#pf-name').oninput = function () { p.name = this.value; };
    $('#pf-brand').oninput = function () { p.brand = this.value; };
    $$('#pf-when [data-v]', body).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-v'); p.am = v !== 'pm'; p.pm = v !== 'am'; renderPF(); }; });
    $$('#pf-days [data-dv]', body).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-dv'); p.days = v === 'some' ? (Array.isArray(p.days) ? p.days : [1, 3, 5]) : v; if (v === 'ease') p.start = today(); renderPF(); }; });
    $$('[data-wd]', body).forEach(function (b) { b.onclick = function () { var d = +b.getAttribute('data-wd'), i = p.days.indexOf(d); if (i >= 0) { if (p.days.length > 1) p.days.splice(i, 1); } else p.days.push(d); renderPF(); }; });
    $$('[data-act]', body).forEach(function (b) { b.onclick = function () { var a = b.getAttribute('data-act'), i = p.act.indexOf(a); if (i >= 0) p.act.splice(i, 1); else { p.act.push(a); if (p.isNew && S.set.ease && (a === 'ret' || a === 'aha' || a === 'bha') && p.days === 'all') { p.days = a === 'ret' ? 'ease' : [2, 5]; if (p.am && p.pm) p.am = false; } } renderPF(); }; });
    $$('[data-op]', body).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-op'); if (v === 'new') { p.status = 'new'; p.opened = null; } else { if (p.status === 'new') p.status = 'use'; p.opened = v === 'today' ? today() : addDays(today(), -7); } renderPF(); }; });
    var od = $('#pf-od'); if (od) od.onchange = function () { if (od.value) p.opened = od.value > today() ? today() : od.value; };
    $$('[data-pao]', body).forEach(function (b) { b.onclick = function () { p.pao = +b.getAttribute('data-pao') || null; renderPF(); }; });
    $('#pf-price').oninput = function () { var v = parseFloat(this.value.replace(/[£,\\s]/g, '')); p.price = isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : null; };
    var d = $('#pf-del'); if (d) d.onclick = function () { var real = S.prods.filter(function (x) { return x.id === p.id; })[0], i = S.prods.indexOf(real); if (i < 0) return; S.prods.splice(i, 1); save(); UI.close('sh-prod'); if (UI.top() === 'pd') UI.pop(); renderAll(); UI.toast('Deleted', { undo: function () { S.prods.splice(i, 0, real); save(); renderAll(); } }); };
  }
  $('#pf-save').onclick = function () {
    var p = PF;
    if (!p.am && !p.pm) p.am = true;
    if (!(p.name || '').trim()) p.name = TYPES[p.type][0];
    var out = { id: p.id || uid(), name: p.name.trim().slice(0, 40), brand: (p.brand || '').trim().slice(0, 30), type: p.type, act: p.act, am: p.am, pm: p.pm, days: p.days, start: p.start || today(), opened: p.status === 'new' ? null : (p.opened || today()), pao: p.pao || null, price: p.price, status: p.status, fin: p.fin || null, col: p.col || null };
    var old = S.prods.filter(function (x) { return x.id === out.id; })[0];
    if (old) S.prods[S.prods.indexOf(old)] = out; else S.prods.push(out);
    save(); UI.close('sh-prod'); renderAll(); if (UI.top() === 'pd') renderProductPage();
    UI.toast(old ? 'Saved' : out.status === 'new' ? out.name + ' is on your shelf' : out.name + ' is in your ' + (out.am && out.pm ? 'morning and evening' : out.am ? 'morning' : 'evening'));
  };

  /* ---------- the skin diary ---------- */
  var EN = null;
  function openEntry(k, r) {
    var e = S.diary[k];
    EN = { k: k, r: r || (e && e.r) || null, c: e ? (e.c || []).slice() : [], f: e ? (e.f || []).slice() : [], note: e ? e.note || '' : '', ph: e && e.ph ? e.ph : null, had: !!e };
    renderEntry(); UI.sheet('sh-entry');
  }
  function renderEntry() {
    var e = EN, t = today(), body = $('#en-body'), sc = body.parentNode, y = sc.scrollTop;
    $('#en-t').textContent = e.k === t ? 'Your skin today' : nice(e.k, { weekday: 'long', day: 'numeric', month: 'short' });
    var html = '<div class="sk-lab" style="margin-top:6px">When</div><div class="ui-chips"><button type="button" class="ui-chip' + (e.k === t ? ' on' : '') + '" data-ek="' + t + '">Today</button><button type="button" class="ui-chip' + (e.k === addDays(t, -1) ? ' on' : '') + '" data-ek="' + addDays(t, -1) + '">Yesterday</button><button type="button" class="ui-chip' + (e.k < addDays(t, -1) ? ' on' : '') + '" data-ek="other">Another day</button></div>' + (e.k < addDays(t, -1) ? '<input class="ui-input" type="date" id="en-date" value="' + e.k + '" max="' + t + '" style="margin-top:10px">' : '') +
      '<div class="sk-lab">How is it?</div>' + faces(e.r, 'data-er') +
      '<div class="sk-lab">Anything you noticed</div><div class="ui-chips">' + CONC.map(function (c) { return '<button type="button" class="ui-chip' + (e.c.indexOf(c[0]) >= 0 ? ' on' : '') + '" data-ec="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="sk-lab">What else went on</div><div class="ui-chips">' + FACT.map(function (c) { return '<button type="button" class="ui-chip' + (e.f.indexOf(c[0]) >= 0 ? ' on' : '') + '" data-ef="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      (UI.on('photos') && host && typeof host.photo === 'function' ? '<div data-f="photos"><div class="sk-lab">A photo</div><button type="button" class="sk-photo" id="en-ph">' + (e.ph && e.ph.thumb ? '<img alt="" src="' + esc(e.ph.thumb) + '">Take another' : icon('camera') + 'Add a photo, to compare later') + '</button></div>' : '') +
      '<div class="sk-lab">A note</div><textarea class="ui-input" id="en-note" rows="3" maxlength="300" placeholder="Like a new cleanser, or a late night" style="height:auto;padding:12px 14px">' + esc(e.note) + '</textarea>' +
      (e.had ? '<button class="ui-btn danger block" type="button" id="en-del" style="margin-top:20px">Delete this day</button>' : '') + '<div style="height:20px"></div>';
    body.innerHTML = html; sc.scrollTop = y;
    $$('[data-ek]', body).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-ek'); EN.k = v === 'other' ? addDays(t, -2) : v; var old = S.diary[EN.k]; if (old && !EN.r) { EN.r = old.r; EN.c = (old.c || []).slice(); EN.f = (old.f || []).slice(); EN.note = old.note || ''; EN.ph = old.ph || null; EN.had = true; } renderEntry(); }; });
    var dt = $('#en-date'); if (dt) dt.onchange = function () { if (dt.value) { EN.k = dt.value > t ? t : dt.value; renderEntry(); } };
    $$('[data-er]', body).forEach(function (b) { b.onclick = function () { EN.r = +b.getAttribute('data-er'); renderEntry(); }; });
    $$('[data-ec]', body).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-ec'), i = EN.c.indexOf(k); if (i >= 0) EN.c.splice(i, 1); else EN.c.push(k); b.classList.toggle('on', i < 0); }; });
    $$('[data-ef]', body).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-ef'), i = EN.f.indexOf(k); if (i >= 0) EN.f.splice(i, 1); else EN.f.push(k); b.classList.toggle('on', i < 0); }; });
    $('#en-note').oninput = function () { EN.note = this.value; };
    var ph = $('#en-ph'); if (ph) ph.onclick = async function () { var r = null; try { r = await host.photo(); } catch (x) { r = null; } if (r && r.thumb) { EN.ph = { id: r.id || null, thumb: r.thumb }; renderEntry(); } };
    var d = $('#en-del'); if (d) d.onclick = function () { var k = EN.k, old = S.diary[k]; delete S.diary[k]; save(); UI.close('sh-entry'); renderAll(); UI.toast('Deleted', { undo: function () { S.diary[k] = old; save(); renderAll(); } }); };
  }
  $('#en-save').onclick = function () {
    if (!EN.r) { UI.need($('#en-body .sk-faces'), 'Pick how your skin is'); return; }
    S.diary[EN.k] = { r: EN.r, c: EN.c, f: EN.f, note: (EN.note || '').trim(), ph: EN.ph };
    save(); UI.close('sh-entry'); renderAll(); UI.toast('Saved to your diary');
  };
  var CAL = new Date();
  function renderDiary() {
    var keys = Object.keys(S.diary).sort().reverse(), t = today(), html = '';
    if (!S.diary[t]) html += '<div class="sk-sec" style="margin-top:18px"><div class="sk-sh"><h2>How’s your skin today?</h2></div><div class="sk-check">' + faces(null, 'data-dq') + '</div></div>';
    if (keys.length) {
      html += '<div class="sk-sec"><div class="sk-cal" id="dy-cal"></div></div>';
      var shots = keys.filter(function (k) { return S.diary[k].ph && S.diary[k].ph.thumb; });
      if (UI.on('photos') && shots.length >= 2) html += '<div class="ui-pad" data-f="photos" style="margin-top:14px"><button class="ui-btn tinted block" type="button" id="dy-cmp">' + icon('camera') + 'Compare two photos</button></div>';
      html += '<div class="sk-sec"><div class="sk-sh"><h2>Recent days</h2><span>' + keys.length + ' day' + (keys.length === 1 ? '' : 's') + '</span></div><div class="sk-plist">' + keys.slice(0, 14).map(function (k) { var e = S.diary[k], bits = (e.c || []).map(function (c) { return lbl(CONC, c); }).concat((e.f || []).map(function (f) { return lbl(FACT, f); })); return '<button type="button" class="sk-ent" data-ent="' + k + '">' + face(e.r) + '<div><b>' + RATE[e.r] + '</b><small>' + esc(k === t ? 'Today' : k === addDays(t, -1) ? 'Yesterday' : nice(k, { weekday: 'short', day: 'numeric', month: 'short' })) + (bits.length ? ' · ' + esc(bits.join(', ')) : '') + '</small>' + (e.note ? '<p>' + esc(e.note) + '</p>' : '') + '</div>' + (e.ph && e.ph.thumb && UI.on('photos') ? '<img alt="" src="' + esc(e.ph.thumb) + '">' : '') + '</button>'; }).join('') + '</div></div>';
    } else html += '<p class="sk-explain" style="margin-top:14px">A line a day is enough. In a few weeks you’ll see what your skin likes, and what it doesn’t.</p>';
    $('#dy-body').innerHTML = html + '<div style="height:16px"></div>';
    $$('#dy-body [data-dq]').forEach(function (b) { b.onclick = function () { openEntry(t, +b.getAttribute('data-dq')); }; });
    $$('#dy-body [data-ent]').forEach(function (b) { b.onclick = function () { openEntry(b.getAttribute('data-ent')); }; });
    var cal = $('#dy-cal'); if (cal) UI.calendar(cal, { month: CAL, mark: function (k) { var e = S.diary[k]; return e ? 'r' + e.r : ''; }, onTap: function (k) { openEntry(k); } });
    var cm = $('#dy-cmp'); if (cm) cm.onclick = function () { CMP = null; renderCmp(); UI.push('cmp'); };
  }
  $('#dy-add').onclick = function () { openEntry(today()); };
  var CMP = null;
  function renderCmp() {
    var keys = Object.keys(S.diary).filter(function (k) { return S.diary[k].ph && S.diary[k].ph.thumb; }).sort();
    if (!CMP) CMP = [keys[0], keys[keys.length - 1]];
    var fig = function (k) { var e = S.diary[k]; return '<figure><img alt="" src="' + esc(e.ph.thumb) + '"><figcaption>' + esc(nice(k, { day: 'numeric', month: 'short' })) + '</figcaption></figure>'; };
    $('#cmp-body').innerHTML = '<div class="ui-head"><h1 class="ui-largetitle">Compare</h1><p class="ui-subhead">' + between(CMP[0], CMP[1]) + ' days apart</p></div><div class="sk-sec" style="margin-top:16px"><div class="sk-cmp">' + fig(CMP[0]) + fig(CMP[1]) + '</div></div><div class="sk-thumbs">' + keys.map(function (k) { return '<button type="button" data-ck="' + k + '" class="' + (k === CMP[0] ? 'a' : k === CMP[1] ? 'b' : '') + '"><img alt="" src="' + esc(S.diary[k].ph.thumb) + '">' + esc(nice(k, { day: 'numeric', month: 'short' })) + '</button>'; }).join('') + '</div><p class="sk-explain">Tap a day to put it on the left; tap again to put it on the right. Same light and the same spot make the fairest comparison.</p>';
    $$('#cmp-body [data-ck]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-ck'); if (k === CMP[0]) CMP = [CMP[1], k]; else CMP = [k, CMP[1]]; if (CMP[0] > CMP[1]) CMP.reverse(); renderCmp(); }; });
  }

  /* ---------- insights ---------- */
  function renderInsights() {
    var t = today(), days = [], amD = 0, pmD = 0, amN = 0, pmN = 0;
    for (var i = 0; i < 30; i++) { var k = addDays(t, -i); if (k < firstDay()) break; days.push(k); if (steps(k, 'am').length) { amN++; if (full(k, 'am')) amD++; } if (steps(k, 'pm').length) { pmN++; if (full(k, 'pm')) pmD++; } }
    $('#in-sub').textContent = days.length ? 'Your last ' + days.length + ' day' + (days.length === 1 ? '' : 's') : '';
    var html = '';
    if (!S.prods.length) { $('#in-body').innerHTML = '<div class="ui-empty"><div class="mark">' + icon('chart') + '</div><h2 class="ui-title3">Insights start with a routine</h2><p class="ui-subhead">Tick off your steps and note your skin, and this fills up.</p></div>'; return; }
    html += '<div class="sk-sec" style="margin-top:18px"><div class="sk-rings"><div><div class="ui-ring" data-ring="' + (amN ? amD / amN : 0) + '" data-col="var(--am)"><div>' + (amN ? Math.round(amD / amN * 100) + '%' : '–') + '</div></div><b>Mornings</b><small>' + amD + ' of ' + amN + ' days</small></div><div><div class="ui-ring" data-ring="' + (pmN ? pmD / pmN : 0) + '" data-col="var(--pm)"><div>' + (pmN ? Math.round(pmD / pmN * 100) + '%' : '–') + '</div></div><b>Evenings</b><small>' + pmD + ' of ' + pmN + ' days</small></div></div></div>';
    html += '<div class="sk-sec"><div class="sk-sh"><h2>Days you kept it up</h2></div><div class="sk-cal" id="in-cal"></div></div>';
    var ks = Object.keys(S.diary).filter(function (k) { return k > addDays(t, -60); });
    if (UI.on('diary') && ks.length) {
      var cnt = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }; ks.forEach(function (k) { cnt[S.diary[k].r]++; });
      html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>Your skin</h2><span>' + ks.length + ' days noted</span></div><div class="sk-dist">' + [5, 4, 3, 2, 1].map(function (r) { var p = Math.round(cnt[r] / ks.length * 100); return '<div class="sk-dr">' + face(r, 'x') + '<span>' + RATE[r] + '</span><i><em style="width:' + p + '%;background:var(--s' + r + ')"></em></i><b>' + p + '%</b></div>'; }).join('') + '</div></div>';
      var help = [], avg = function (list) { return list.reduce(function (a, k) { return a + S.diary[k].r; }, 0) / list.length; };
      FACT.forEach(function (f) { var w = ks.filter(function (k) { return (S.diary[k].f || []).indexOf(f[0]) >= 0; }), wo = ks.filter(function (k) { return (S.diary[k].f || []).indexOf(f[0]) < 0; }); if (w.length >= 3 && wo.length >= 3) help.push([f[1], avg(w) - avg(wo), w.length]); });
      var after = ks.filter(function (k) { return full(addDays(k, -1), 'pm'); }), skip = ks.filter(function (k) { return steps(addDays(k, -1), 'pm').length && !full(addDays(k, -1), 'pm'); });
      if (after.length >= 3 && skip.length >= 2) help.unshift(['The morning after your evening routine', avg(after) - avg(skip), after.length]);
      help = help.filter(function (h) { return Math.abs(h[1]) >= 0.25; }).sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); }).slice(0, 5);
      if (help.length) html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>What seems to matter</h2></div><div class="sk-help">' + help.map(function (h) { return '<div class="sk-hr"><span>' + esc(h[0]) + '<small>' + h[2] + ' days</small></span><b class="' + (h[1] > 0 ? 'up' : 'dn') + '">' + si(h[1] > 0 ? 'up' : 'down') + (h[1] > 0 ? 'Better skin' : 'Worse skin') + '</b></div>'; }).join('') + '</div><p class="sk-explain">How your skin was on those days, against the rest. A pattern, not proof.</p></div>';
      var cc = {}; ks.forEach(function (k) { (S.diary[k].c || []).forEach(function (c) { cc[c] = (cc[c] || 0) + 1; }); });
      var top = Object.keys(cc).sort(function (a, b) { return cc[b] - cc[a]; }).slice(0, 4);
      if (top.length) html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>Noticed most</h2></div><div class="ui-figures">' + top.slice(0, 3).map(function (c) { return '<div class="ui-figure"><b>' + cc[c] + '</b><span>' + esc(lbl(CONC, c)) + '</span></div>'; }).join('') + '</div></div>';
    }
    var used = S.prods.filter(function (p) { return p.status !== 'new'; }).map(function (p) { var n = 0; days.forEach(function (k) { var d = S.done[k] || {}; if ((d.am || []).indexOf(p.id) >= 0) n++; if ((d.pm || []).indexOf(p.id) >= 0) n++; }); return [p, n]; }).filter(function (x) { return x[1]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3);
    if (used.length) html += '<div class="sk-sec"><div class="sk-sh"><h2>Used most</h2></div><div class="sk-plist">' + used.map(function (x) { return '<div class="sk-pr">' + bottle(x[0].type, x[0].col) + '<div><b>' + esc(x[0].name) + '</b><small>' + x[1] + ' time' + (x[1] === 1 ? '' : 's') + ' in ' + days.length + ' days</small></div></div>'; }).join('') + '</div></div>';
    $('#in-body').innerHTML = html + '<div style="height:16px"></div>';
    $$('#in-body [data-ring]').forEach(function (rg) { UI.ring(rg, +rg.getAttribute('data-ring'), 96, 10, rg.getAttribute('data-col')); });
    UI.calendar($('#in-cal'), { month: new Date(), mark: function (k) { if (k < firstDay() || k > t) return ''; var a = full(k, 'am'), b = full(k, 'pm'); return a && b ? 'both' : a || b ? 'half' : ''; } });
  }
  function firstDay() { var k = today(); S.prods.forEach(function (p) { if (p.start && p.start < k) k = p.start; }); Object.keys(S.done).forEach(function (d) { if (d < k) k = d; }); return k; }

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-skin').innerHTML = ['Dry', 'Oily', 'Combination', 'Normal', 'Sensitive'].map(function (s) { return '<button type="button" class="ui-chip' + (S.set.skin === s ? ' on' : '') + '" data-skin="' + s + '">' + s + '</button>'; }).join('');
    $$('[data-skin]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-skin'); S.set.skin = S.set.skin === v ? '' : v; save(); renderSet(); }; });
    UI.sw($('#st-ease'), !!S.set.ease);
  }
  $('#st-ease').onclick = function () { S.set.ease = !S.set.ease; save(); UI.sw(this, S.set.ease); };
  $('#st-copy').onclick = function () {
    var t = today(), lines = [];
    ['am', 'pm'].forEach(function (w) { var list = S.prods.filter(function (p) { return p.status === 'use' && (w === 'am' ? p.am : p.pm); }).sort(order); lines.push(w === 'am' ? 'Morning' : 'Evening'); list.forEach(function (p, i) { lines.push((i + 1) + '. ' + (TYPES[p.type] || [''])[0] + ': ' + p.name + (p.brand ? ' (' + p.brand + ')' : '') + ((p.days || 'all') !== 'all' ? ', ' + schedText(p, t).toLowerCase() : '')); }); if (!list.length) lines.push('Nothing yet'); lines.push(''); });
    $('#tx-text').value = lines.join('\\n').trim(); UI.sheet('sh-text');
  };
  $('#tx-copy').onclick = function () { var ta = $('#tx-text'); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { UI.toast('Copied'); }, function () { UI.toast(ok ? 'Copied' : 'Select it and copy'); }); else UI.toast(ok ? 'Copied' : 'Select it and copy'); };
  $('#st-wipe').onclick = function () { var keep = JSON.stringify(S); S.prods = []; S.done = {}; S.diary = {}; save(); UI.pop(); renderAll(); UI.toast('Everything deleted', { undo: function () { S = JSON.parse(keep); save(); renderAll(); } }); };

  /* ---------- moving around ---------- */
  function tab(to) {
    if (UI.top() === to) { var sc = document.querySelector('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (to === 'today') renderToday(); else if (to === 'shelf') renderShelf(); else if (to === 'diary') renderDiary(); else renderInsights();
    UI.show(to);
  }
  function renderAll() { renderToday(); renderShelf(); renderDiary(); if (!$('#ins').hidden) renderInsights(); if (!$('#rt').hidden) renderRoutine(); }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-si]').forEach(function (s) { s.outerHTML = si(s.getAttribute('data-si')); });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-tab')); }; });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderAll(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $('#sh-add').innerHTML = icon('add'); $('#sh-add').onclick = function () { openProduct(null, false, null, SEG === 'new' ? 'new' : 'use'); };
  $('#dy-add').innerHTML = icon('add');
  var lastDay = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (today() !== lastDay) { lastDay = today(); SEL = today(); } renderToday(); });
  try { renderAll(); } catch (e) { console.error(e); }
  UI.show('today');
})();
<\/script>
</body>
</html>
`;export{e as default};