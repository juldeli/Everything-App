var e=`<!doctype html>
<!-- NAME: Skincare Routine
IDEA: Your morning and evening steps in the right order with a player to follow, what is in a product, heads-ups when actives clash, and a skin diary with photos to compare.
SHORT: Morning and evening, step by step
PALETTE: #f6f4f5, #b8476b, #ffffff, #221a1e, #f2a65a
MODEL: Skan, SkinSort, Skin Bliss, AcneTrack, FeelinMySkin -->
<html lang="en" data-seed="#b8476b" data-mood="light" data-corners="round" data-density="regular" data-setlook="soft" data-kit="1"
  data-pin="bg:#f6f4f5;surface:#ffffff;surface2:#ffffff;ink:#221a1e;ink2:#6b5f65;ink3:#a3989d;line:#ebe5e8;fill:#efeaec;fill2:#e2dadd;accent:#b8476b;accent-soft:#f6e3ea;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f4f5">
<title>Skincare Routine</title>
<script type="application/json" id="ui-features">
[
{"id":"shelf","label":"Your products","say":"Every product, what is in it, and when it expires","icon":"layers","hide":"[data-tab=shelf], [data-f~=shelf]"},
{"id":"diary","label":"Skin diary","say":"How your skin is each day, and what you noticed","icon":"note","hide":"[data-tab=diary], [data-f~=diary]"},
{"id":"photos","label":"Progress photos","say":"A photo in your diary now and then, and two side by side","icon":"camera","hide":"[data-f~=photos]"},
{"id":"clash","label":"Ingredient clashes","say":"A heads-up when two actives shouldn't share a night","icon":"shield","hide":"[data-f~=clash]"},
{"id":"insights","label":"Progress","say":"How often you keep it up, and what seems to help","icon":"chart","hide":"[data-tab=ins], [data-f~=insights]"},
{"id":"check","label":"Answers to questions","say":"Ask about skin care and get a short answer","icon":"chat","hide":"[data-f~=check]"}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --dots: var(--am); --dots-ink: #fff; --am: #e8893a; --am-soft: #fcefe2; --pm: #5b5fc7; --pm-soft: #ecedfb; --s5: #3aa76d; --s4: #8cc152; --s3: #f2b43c; --s2: #f08a4b; --s1: #e0554f; }
.sk-in { max-width: 720px; margin: 0 auto; }
.sk-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 6px) var(--side) 0; }
.sk-top p { margin: 2px 0 0; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.sk-top .acts { display: flex; align-items: center; gap: 10px; margin-bottom: 2px; flex: none; }
.sk-streak { display: inline-flex; align-items: center; gap: 4px; height: 34px; padding: 0 12px; border-radius: 17px; background: var(--surface); box-shadow: var(--shadow); font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); }
.sk-streak svg.ui-i { width: 18px; height: 18px; color: var(--dots); }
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
.sk-titlerow { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 6px) var(--side) 0; }
.sk-titlerow .ui-roundbtn { margin: 0; }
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
.sk-soon { margin: -4px 0 -14px; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(150px, 1fr); gap: 10px; overflow-x: auto; scrollbar-width: none; padding: 4px var(--side) 16px; scroll-padding: 0 var(--side); }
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
.sk-lab { font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 20px 0 8px; }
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
.sk-cal .ui-cal-d.r5 span { background: var(--s5); color: #fff; } .sk-cal .ui-cal-d.r4 span { background: var(--s4); color: #1d1d1f; }
.sk-cal .ui-cal-d.r3 span { background: var(--s3); color: #1d1d1f; } .sk-cal .ui-cal-d.r2 span { background: var(--s2); color: #1d1d1f; }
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
/* starting a routine, and its player */
.sk-start { display: inline-flex; align-items: center; gap: 5px; height: 32px; padding: 0 12px 0 9px; border-radius: 16px; background: var(--am); color: #fff; font: 600 14px/1 var(--ui-font); flex: none; }
.sk-rt.pm .sk-start { background: var(--pm); }
.sk-start svg.ui-i { width: 16px; height: 16px; }
.sk-start:active { transform: scale(.96); }
.sk-play { display: flex; flex-direction: column; min-height: 100%; padding: 4px var(--side) calc(var(--safe-bottom) + 18px); box-sizing: border-box; }
.sk-pbar { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 4px; margin-top: 4px; }
.sk-pbar i { height: 5px; border-radius: 3px; background: var(--fill2); transition: background var(--t-tick) linear; }
.sk-pbar i.on { background: var(--am); } .pm .sk-pbar i.on { background: var(--pm); }
.sk-pbar i.now { box-shadow: inset 0 0 0 2px var(--am); } .pm .sk-pbar i.now { box-shadow: inset 0 0 0 2px var(--pm); }
.sk-pstep { margin-top: 12px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.sk-part { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 12px 0 16px; }
.sk-part .art { width: clamp(150px, 28vh, 220px); height: clamp(150px, 28vh, 220px); border-radius: 50%; display: grid; place-items: center; }
.sk-part .art .bt { width: 48%; height: auto; }
.sk-part h2 { margin: 16px 0 0; font: 800 28px/33px var(--ui-display); letter-spacing: -0.02em; }
.sk-part .nm { margin-top: 2px; font: 500 16px/21px var(--ui-font); color: var(--ink2); }
.sk-part .how { margin: 12px 0 0; max-width: 340px; font: 400 16px/23px var(--ui-font); color: var(--ink); }
.sk-timer { margin-top: 14px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.sk-timer .ui-ring > div { font: 800 22px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.sk-pacts { display: grid; grid-template-columns: 56px minmax(0, 1fr) 76px; gap: 10px; align-items: center; }
.sk-pacts.one { grid-template-columns: minmax(0, 1fr); }
.sk-pacts .ui-btn { height: 54px; }
.sk-pacts #pl-done, .sk-pacts #pl-home { background: var(--am); } .pm .sk-pacts #pl-done, .pm .sk-pacts #pl-home { background: var(--pm); }
.sk-pdone { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 20px 0; }
.sk-pdone .burst { width: 104px; height: 104px; border-radius: 50%; display: grid; place-items: center; background: var(--am); color: #fff; box-shadow: 0 0 0 12px var(--am-soft); animation: sk-pop 420ms cubic-bezier(.3, 1.5, .5, 1) both; }
.pm .sk-pdone .burst { background: var(--pm); box-shadow: 0 0 0 12px var(--pm-soft); }
.sk-pdone .burst svg { width: 52px; height: 52px; }
.sk-pdone h2 { margin: 26px 0 0; font: 800 28px/33px var(--ui-display); letter-spacing: -0.02em; }
.sk-pdone p { margin: 6px 0 0; font: 400 16px/22px var(--ui-font); color: var(--ink2); }
@keyframes sk-pop { from { transform: scale(.4); opacity: 0; } to { transform: none; opacity: 1; } }
.sk-pdl { margin-top: 24px; width: 100%; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; text-align: left; }
.sk-pdr { display: flex; gap: 12px; align-items: center; padding: 10px 14px; }
.sk-pdr + .sk-pdr { border-top: 1px solid var(--line); }
.sk-pdr .bt { width: 26px; height: 34px; flex: none; }
.sk-pdr span { flex: 1; min-width: 0; }
.sk-pdr b { display: block; font: 600 15px/20px var(--ui-font); }
.sk-pdr small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sk-pdr em { font-style: normal; flex: none; display: grid; place-items: center; color: var(--am); }
.pm .sk-pdr em { color: var(--pm); }
.sk-pdr em svg.ui-i { width: 20px; height: 20px; }
.sk-pdr.skip em { font: 600 13px/18px var(--ui-font); color: var(--ink3); }
.sk-pdr.skip b { color: var(--ink2); }

/* the skin check on Today */
.sk-skin { margin: 14px var(--side) 0; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sk-skin-new { display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 14px; align-items: center; padding: 12px 16px 12px 12px; }
.sk-skin-new img.pt { width: 92px; height: 116px; border-radius: 16px; display: block; }
.sk-skin-new h3 { margin: 0; font: 700 18px/23px var(--ui-display); }
.sk-skin-new p { margin: 3px 0 10px; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.sk-skin-last { display: flex; gap: 12px; align-items: center; width: 100%; padding: 12px 14px; text-align: left; color: var(--ink); }
.sk-skin-last img { width: 52px; height: 66px; border-radius: 12px; object-fit: cover; flex: none; background: var(--fill); }
.sk-skin-last .mid { flex: 1; min-width: 0; }
.sk-skin-last b { display: block; font: 700 16px/21px var(--ui-display); }
.sk-skin-last small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink3); }
.sk-skin-last small.w { color: var(--ink2); font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sk-skin-last svg.ui-i.chev { width: 16px; height: 16px; color: var(--ink3); flex: none; }
.sk-skin-again { display: flex; align-items: center; gap: 8px; width: 100%; padding: 12px 16px; border-top: 1px solid var(--line); font: 600 15px/20px var(--ui-font); color: var(--accent); text-align: left; }
.sk-skin-again svg.ui-i { width: 19px; height: 19px; }
@keyframes sk-scan { from { transform: translateY(0); } to { transform: translateY(221px); } }
.sk-reading { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 26px 0 18px; text-align: center; }
.sk-reading b { font: 700 17px/22px var(--ui-font); }
.sk-reading small { font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.sk-busy { display: inline-flex; gap: 6px; align-items: center; height: 18px; }
.sk-busy i { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); opacity: .3; animation: sk-dot 1s ease-in-out infinite; }
.sk-busy i:nth-child(2) { animation-delay: .15s; } .sk-busy i:nth-child(3) { animation-delay: .3s; }
@keyframes sk-dot { 0%, 100% { opacity: .25; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-3px); } }

/* a skin check's result */
.sk-map { display: block; width: 100%; height: auto; }
.sk-map .zone { fill: var(--accent); fill-opacity: 0; stroke: var(--accent); stroke-opacity: 0; stroke-width: 1.6; transition: fill-opacity var(--t-tick) linear; }
.sk-map .zone.on { fill-opacity: .45; stroke-opacity: .85; }
.sk-map.edit .zone { stroke-opacity: .5; stroke-dasharray: 3 3; cursor: pointer; }
.sk-map.edit .zone.on { stroke-dasharray: none; }
.sk-mapedit { max-width: 200px; margin: 0 auto; }

/* building a routine on the first open */
.sk-tpl.hi { background: var(--accent-soft); margin-bottom: 4px; }
.sk-tpl.hi .bts { width: 28px; justify-content: center; color: var(--accent); }
.sk-qhint { margin: 8px 2px 0; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sk-hello .sk-lab { margin: 16px 2px 8px; }
.sk-plan h4 { display: flex; align-items: center; gap: 8px; margin: 14px 0 4px; font: 700 15px/20px var(--ui-font); }
.sk-plan h4 svg.ui-i { width: 18px; height: 18px; }
.sk-plan h4.am { color: var(--am); } .sk-plan h4.pm { color: var(--pm); }
.sk-pl { display: flex; gap: 10px; align-items: center; padding: 8px 0; }
.sk-pl + .sk-pl { border-top: 1px solid var(--line); }
.sk-pl .bt { width: 26px; height: 34px; flex: none; }
.sk-pl div { min-width: 0; }
.sk-pl b { display: block; font: 600 15px/20px var(--ui-font); color: var(--ink); }
.sk-pl small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }

/* checking a product */
.sk-pcard { margin: 22px var(--side) 0; padding: 14px 16px; border-radius: 22px; background: var(--accent-soft); display: flex; gap: 14px; align-items: center; }
.sk-pcard svg.art { width: 62px; height: 70px; flex: none; }
.sk-pcard b { display: block; font: 700 17px/22px var(--ui-display); color: var(--ink); }
.sk-pcard small { display: block; margin-top: 2px; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.sk-pcard .row { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.sk-snap { display: flex; gap: 14px; align-items: center; width: 100%; padding: 14px 16px; border-radius: 20px; background: var(--accent-soft); text-align: left; color: var(--ink); }
.sk-snap .ic, .sk-snaprow .ic { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; background: var(--accent); color: #fff; flex: none; }
.sk-snap .ic svg.ui-i { width: 23px; height: 23px; }
.sk-snap b, .sk-snaprow b { display: block; font: 600 16px/21px var(--ui-font); }
.sk-snap small, .sk-snaprow small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.sk-or { display: flex; align-items: center; gap: 12px; margin: 18px 2px 12px; font: 600 13px/18px var(--ui-font); color: var(--ink3); }
.sk-or::before, .sk-or::after { content: ''; flex: 1; height: 1px; background: var(--line); }
.sk-snaprow { display: flex; gap: 14px; align-items: center; width: calc(100% - 2 * var(--side)); margin: 0 var(--side); padding: 12px 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); text-align: left; color: var(--ink); }
.sk-snaprow .ic { width: 40px; height: 40px; border-radius: 13px; background: var(--accent-soft); color: var(--accent); }
.sk-snaprow .ic svg.ui-i { width: 21px; height: 21px; }
.sk-snaprow > span:nth-child(2) { flex: 1; min-width: 0; }
.sk-snaprow > svg.ui-i { width: 16px; height: 16px; color: var(--ink3); flex: none; }
.sk-askprof { display: flex; gap: 12px; align-items: center; width: calc(100% - 2 * var(--side)); margin: 14px var(--side) 0; padding: 12px 14px; border-radius: 20px; background: var(--accent-soft); text-align: left; color: var(--ink); }
.sk-askprof > svg.ui-i { width: 22px; height: 22px; color: var(--accent); flex: none; }
.sk-askprof > svg.ui-i:last-child { width: 16px; height: 16px; color: var(--ink3); }
.sk-askprof span { flex: 1; min-width: 0; }
.sk-askprof b { display: block; font: 600 15px/20px var(--ui-font); }
.sk-askprof small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sk-tags { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 var(--side); margin-top: 12px; }
.sk-tags span { display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 12px; border-radius: 15px; font: 600 13px/30px var(--ui-font); background: var(--fill); color: var(--ink2); }
.sk-tags span svg.ui-i { width: 14px; height: 14px; margin-left: -2px; }
.sk-tags span.good { background: color-mix(in srgb, var(--good) 13%, var(--surface)); color: var(--good); }
.sk-tags span.warn { background: color-mix(in srgb, var(--warn) 16%, var(--surface)); color: color-mix(in srgb, var(--warn) 70%, var(--ink)); }
.sk-why { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sk-wy { display: flex; gap: 12px; padding: 12px 16px; align-items: flex-start; }
.sk-wy + .sk-wy { border-top: 1px solid var(--line); }
.sk-wy .dot { width: 24px; height: 24px; border-radius: 50%; flex: none; display: grid; place-items: center; color: #fff; margin-top: 1px; background: var(--ink3); }
.sk-wy .dot.good { background: var(--good); } .sk-wy .dot.warn { background: var(--warn); } .sk-wy .dot.bad { background: var(--bad); } .sk-wy .dot.sug { background: var(--accent); }
.sk-wy .dot svg.ui-i { width: 14px; height: 14px; }
.sk-wy > span:last-child { flex: 1; min-width: 0; }
.sk-wy b { display: block; font: 600 15px/20px var(--ui-font); }
.sk-wy span span { display: block; font: 400 14px/20px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.sk-addsug { margin-top: 8px; padding: 0; font: 600 14px/20px var(--ui-font); color: var(--accent); }
.sk-ar b em { font-style: normal; margin-left: 6px; padding: 1px 7px; border-radius: 9px; font: 600 11px/16px var(--ui-font); vertical-align: 1px; }
.sk-ar b em.fl { background: color-mix(in srgb, var(--warn) 16%, var(--surface)); color: color-mix(in srgb, var(--warn) 70%, var(--ink)); }
.sk-ar b em.gd { background: color-mix(in srgb, var(--good) 14%, var(--surface)); color: var(--good); }
.sk-full { margin: 16px var(--side) 0; font: 400 13px/19px var(--ui-font); color: var(--ink2); }
.sk-full summary { font: 600 14px/20px var(--ui-font); color: var(--accent); cursor: pointer; list-style: none; }
.sk-full summary::-webkit-details-marker { display: none; }
.sk-full p { margin: 8px 0 0; }
.sk-note.ok { background: color-mix(in srgb, var(--good) 11%, var(--surface)); }
.sk-note.ok svg.ui-i { color: var(--good); }
.sk-eff { margin: 0 var(--side); padding: 14px 16px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
.sk-eff div { text-align: center; }
.sk-eff b { display: block; font: 800 26px/1.1 var(--ui-display); font-variant-numeric: tabular-nums; }
.sk-eff span { display: block; margin-top: 4px; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.sk-eff div:last-child b { color: var(--accent); }

/* the tip of the day */
.sk-tip { margin: 14px var(--side) 0; padding: 14px 16px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); display: flex; gap: 12px; align-items: flex-start; }
.sk-tip .ic { width: 36px; height: 36px; border-radius: 12px; flex: none; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); }
.sk-tip .ic svg.ui-i { width: 20px; height: 20px; }
.sk-tip > div { flex: 1; min-width: 0; }
.sk-tip b { display: block; font: 600 13px/18px var(--ui-font); color: var(--ink3); }
.sk-tip p { margin: 2px 0 0; font: 400 15px/21px var(--ui-font); color: var(--ink); }
.sk-tip button { margin-top: 6px; padding: 0; font: 600 14px/20px var(--ui-font); color: var(--accent); }

/* progress: where breakouts come up */
.sk-where { margin: 0 var(--side); padding: 14px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 14px; align-items: center; }
.sk-where .zl { display: grid; gap: 9px; }
.sk-where .zr { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0 8px; font: 500 14px/18px var(--ui-font); }
.sk-where .zr span:last-of-type { font-weight: 700; font-variant-numeric: tabular-nums; }
.sk-where .zr i { grid-column: 1 / -1; height: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; margin-top: 4px; }
.sk-where .zr i em { display: block; height: 100%; background: var(--accent); border-radius: 3px; }
.sk-pr b.sk-eff2 { flex: none; display: flex; align-items: center; color: var(--good); }
.sk-pr b.sk-eff2.dn { color: var(--bad); }
.sk-pr b.sk-eff2 svg.ui-i { width: 20px; height: 20px; }

/*lines>*/
/* asking about their skin */
.sk-askin { display: flex; gap: 8px; align-items: flex-end; margin-top: 4px; }
.sk-askin textarea { flex: 1; min-width: 0; height: auto; min-height: 52px; max-height: 120px; resize: none; padding: 13px 14px; font: 400 16px/22px var(--ui-font); }
.sk-askin .ui-btn { height: 52px; padding: 0 18px; flex: none; }
.sk-sugs { display: grid; gap: 8px; }
.sk-sugs button { text-align: left; padding: 12px 14px; border-radius: 16px; background: var(--fill); font: 500 15px/20px var(--ui-font); color: var(--ink); }
.sk-chat { display: flex; flex-direction: column; gap: 10px; margin-top: 16px; }
.sk-q { align-self: flex-end; max-width: 85%; padding: 10px 14px; border-radius: 18px 18px 6px 18px; background: var(--accent); color: var(--accent-ink); font: 400 15px/21px var(--ui-font); }
.sk-a { align-self: flex-start; max-width: 94%; padding: 12px 14px; border-radius: 18px 18px 18px 6px; background: var(--surface); box-shadow: var(--shadow); font: 400 15px/22px var(--ui-font); color: var(--ink); white-space: pre-wrap; }
.sk-a + .sk-q { margin-top: 10px; }
/*<lines*/
.sk-gpl .sk-why { margin: 0; }
.sk-gpl .sos { margin-top: 14px; padding: 12px 14px; border-radius: 16px; background: color-mix(in srgb, var(--bad) 10%, var(--surface)); font: 600 14px/20px var(--ui-font); color: var(--ink); }
@media (prefers-reduced-motion: reduce) { .sk-fb svg, .sk-tick { transition: none; } .sk-busy i, .sk-pdone .burst { animation: none; } .sk-busy i { opacity: .7; } }
/* the small way to where a fact comes from: as high as a finger, in line with the words above it */
.sk-srcb { display: block; min-height: 44px; margin: 0 0 -8px; padding: 0 12px 0 0; font: 600 14px/19px var(--ui-font); color: var(--accent); }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen has-tabbar" id="today">
    <div class="ui-scroll"><div class="sk-in">
      <div class="sk-top"><div style="min-width:0"><h1 class="ui-largetitle" id="t-title">Today</h1><p id="t-date"></p></div><div class="acts"><span class="sk-streak" id="t-streak" hidden></span><!--lines>--><button class="ui-roundbtn" type="button" id="t-ask" aria-label="Ask about skin care" data-f="check" hidden></button><!--<lines--><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div></div>
      <div class="sk-week" id="t-week"></div>
      <div id="t-body"></div>
    </div></div>
    <nav class="ui-tabbar sk-tabbar">
      <button class="ui-tab on" type="button" data-tab="today"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="shelf"><span data-si="shelf"></span>Products</button>
      <button class="ui-tab" type="button" data-tab="diary"><span data-ti="book"></span>Diary</button>
      <button class="ui-tab" type="button" data-tab="ins"><span data-ti="chart"></span>Progress</button>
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
      <button class="ui-tab" type="button" data-tab="ins"><span data-ti="chart"></span>Progress</button>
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
      <button class="ui-tab" type="button" data-tab="ins"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <section class="ui-screen has-tabbar" id="ins" hidden>
    <div class="ui-scroll"><div class="sk-in">
      <div class="ui-head" style="padding-top:calc(var(--safe-top) + 6px)"><h1 class="ui-largetitle">Progress</h1><p class="ui-subhead" id="in-sub"></p></div>
      <div id="in-body"></div>
    </div></div>
    <nav class="ui-tabbar sk-tabbar">
      <button class="ui-tab" type="button" data-tab="today"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="shelf"><span data-si="shelf"></span>Products</button>
      <button class="ui-tab" type="button" data-tab="diary"><span data-ti="book"></span>Diary</button>
      <button class="ui-tab on" type="button" data-tab="ins"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <section class="ui-screen" id="set" data-sub="Your routine, kept on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sk-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section"><div class="ui-section-head"><h3 class="ui-headline">Your skin</h3></div><div class="ui-pad"><div class="ui-chips" id="st-skin"></div></div></div>
      <div class="ui-section"><div class="ui-section-head"><h3 class="ui-headline">What you’d like to work on</h3></div><div class="ui-pad"><div class="ui-chips" id="st-conc"></div></div></div>
      <div class="ui-section"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Pregnant or breastfeeding</span><span class="ui-row-sub">Retinoids get a heads-up</span></span><button class="ui-switch" type="button" role="switch" id="st-preg" aria-label="Pregnant or breastfeeding"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Ease in new actives</span><span class="ui-row-sub">New retinol and acids start on fewer nights</span></span><button class="ui-switch" type="button" role="switch" id="st-ease" aria-label="Ease in new actives"></button></div>
        <button class="ui-row" type="button" id="st-gp"><span class="ui-row-main"><span class="ui-row-title">When to see a pharmacist or GP</span><span class="ui-row-sub">Signs it’s worth asking</span></span></button>
        <button class="ui-row" type="button" id="s-src"><span class="ui-row-main"><span class="ui-row-title">Sources</span><span class="ui-row-sub">Where the health facts here come from</span></span></button>
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my routine</span><span class="ui-row-sub">As a list, morning and evening</span></span></button>
        <button class="ui-row danger" type="button" id="st-wipe" data-confirm="Your routine, your products and your diary. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button>
      </div></div>
      <p class="sk-explain" style="margin-top:16px">The heads-ups about actives are general guidance, not medical advice. For a skin condition, ask a pharmacist or your GP. What you save stays on this phone.<span id="st-sent"> Only<!--lines>--> <span id="st-ask">a question you type, or</span><!--<lines--> a photo of a pack<!--lines>--><span id="st-ask2">,</span><!--<lines--> is sent to Claude.</span></p>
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

  <section class="ui-screen" id="play" hidden>
    <header class="ui-nav show-title"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="pl-t">Routine</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sk-in sk-play" id="pl-body"></div></div>
  </section>

  <section class="ui-screen" id="sc" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="sc-t">Your photo</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sk-in" id="sc-body"></div></div>
  </section>

  <section class="ui-screen" id="pc" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="pc-t">Product</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sk-in" id="pc-body"></div></div>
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

<div class="ui-sheet full" id="sh-chk" hidden role="dialog" aria-label="Check a product">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-chk">Cancel</button><h2 id="ck-t">Check a product</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="ck-body"></div></div>
</div>

<!--lines>--><div class="ui-sheet full" id="sh-ask" hidden role="dialog" aria-label="Ask about skin care">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-ask">Close</button><h2>Ask about skin care</h2><button class="ui-navbtn" type="button" id="ak-clear" hidden>Clear</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="ak-body"></div></div>
</div><!--<lines-->

<div class="ui-sheet" id="sh-gp" hidden role="dialog" aria-label="When to see someone">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2>When to see someone</h2><button class="ui-navbtn strong" type="button" data-close="sh-gp">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad sk-gpl" id="gp-body"></div></div>
</div>

<!-- where the health facts here come from (22 December 2026). The pages are named in the list below it, and our own page opens them:
     their addresses are in src/lib/sources.ts, never in here -->
<div class="ui-sheet" id="sh-src" hidden role="dialog" aria-label="Sources">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Sources</h2><button class="ui-navbtn strong" type="button" data-close="sh-src">Done</button></div>
  <div class="ui-sheet-body"><p class="ui-footnote ui-pad" id="src-say" style="margin:0 0 12px"></p><div class="ui-list" id="src-list"></div><div style="height:20px"></div></div>
</div>
<script type="application/json" id="ui-sources">
[
{"id":"nhs-acne","by":"NHS","title":"Acne","for":"Washing, picking, salicylic acid and benzoyl peroxide, what brings spots on, and when to see a GP"},
{"id":"nhs-sunscreen","by":"NHS","title":"Sunscreen and sun safety","for":"Factor 30, how to put it on, and every 2 hours"},
{"id":"nhs-moles","by":"NHS","title":"Moles","for":"When to have a mole looked at"},
{"id":"nhs-anaphylaxis","by":"NHS","title":"Anaphylaxis","for":"When to call 999"},
{"id":"bumps-retinoids","by":"UK Teratology Information Service","title":"Retinoid gels and creams","for":"Avoiding retinoids in pregnancy"},
{"id":"aad-retinol","by":"American Academy of Dermatology","title":"Retinoid or retinol?","for":"At night, with sunscreen by day"},
{"id":"aad-patch","by":"American Academy of Dermatology","title":"How to test skin care products","for":"Trying a new product on a small patch first"},
{"id":"aad-dry","by":"American Academy of Dermatology","title":"Tips for relieving dry skin","for":"Warm water, patting dry, and moisturiser on damp skin"},
{"id":"dermnet-aha","by":"DermNet","title":"Alpha hydroxy acid facial treatments","for":"What glycolic and lactic acid do, and using them at night"},
{"id":"fda-aha","by":"US Food and Drug Administration","title":"Alpha Hydroxy Acids","for":"Being careful in the sun with them"},
{"id":"dermnet-salicylic","by":"DermNet","title":"Salicylic acid","for":"What it is used on"},
{"id":"dermnet-benzoyl","by":"DermNet","title":"Benzoyl peroxide","for":"What it is used on, dryness and bleaching"},
{"id":"dermnet-azelaic","by":"DermNet","title":"Azelaic acid","for":"What it is used on"},
{"id":"dermnet-niacinamide","by":"DermNet","title":"Nicotinamide","for":"What niacinamide is used on"},
{"id":"dermnet-vitamin-c","by":"DermNet","title":"Vitamin C cream","for":"What it is used on"},
{"id":"dermnet-melasma","by":"DermNet","title":"Melasma","for":"What is used on dark marks"},
{"id":"dermnet-moisturisers","by":"DermNet","title":"Emollients and moisturisers","for":"What glycerin, urea and oils do"},
{"id":"dermnet-fragrance","by":"DermNet","title":"Fragrance allergy","for":"Being allergic to a scent"}
]
<\/script>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'skincare:v1', host = window.host || null;
  /*lines>*/
  // Nothing came back: was it a "Not now" of theirs? The phone says so (AppFrame.tsx, 22 December 2026), so nobody is told that it failed.
  async function saidNo() { try { return !!host && (await host.get('host:no')) === true; } catch (e) { return false; } }
  /*<lines*/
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
  var ACT = [['ret', 'Retinol', 'A retinoid. Use it at night, eased in, with sunscreen by day.'], ['aha', 'AHA', 'An exfoliating acid, like glycolic or lactic. It helps dead skin cells come away. Use it at night.'], ['bha', 'BHA', 'Salicylic acid, used on spots and blackheads.'], ['vitc', 'Vitamin C', 'An antioxidant. Usually in the morning, under sunscreen.'], ['bp', 'Benzoyl peroxide', 'Used on spots. It can dry the skin, and it bleaches fabric.'], ['nia', 'Niacinamide', 'Vitamin B3, used on spots, shine and uneven tone.'], ['aze', 'Azelaic acid', 'Used on spots, redness and the marks spots leave.'], ['ha', 'Hyaluronic acid', 'Holds water in the skin. Moisturiser goes on top.'], ['pep', 'Peptides', 'Short chains of amino acids, often in creams for fine lines.'], ['cer', 'Ceramides', 'Fats of a kind found in skin, often in moisturisers.'], ['pha', 'PHA', 'An exfoliating acid, often in products for sensitive skin.']];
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
  var SI = { shelf: '<path d="M4 20h16"/><path d="M6 20V10.5h4V20M13 20v-6h5v6"/><path d="M7 10.5V8h2v2.5M14.5 14v-1.6h2V14"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>', moon: '<path d="M19 14.6A7.6 7.6 0 0 1 9.4 5 7.6 7.6 0 1 0 19 14.6z"/>', warn: '<path d="M12 4L2.8 19.5h18.4z"/><path d="M12 10v4.4M12 17v.2"/>', up: '<path d="M12 19V6M7 11l5-5 5 5"/>', down: '<path d="M12 5v13M7 13l5 5 5-5"/>', bang: '<path d="M12 6.5v7"/><path d="M12 17.5v.1"/>', bulb: '<path d="M9.2 18h5.6M10.2 21h3.6"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.8.6 1.2 1.4 1.2 2.2h4.8c0-.8.4-1.6 1.2-2.2A6 6 0 0 0 12 3z"/>' };
  function si(n) { return '<svg class="ui-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SI[n] + '</svg>'; }


  /* ---------- what they want to work on, and the face they mark ---------- */
  // what helps each thing they want to work on, what in a routine already covers it, and the step to add when nothing does
  var NEEDS = {
    breakouts: ['Breakouts', 'The NHS suggests salicylic acid or benzoyl peroxide, and a pharmacist can help you choose. Don’t pick or squeeze: it can leave scars.', ['bha', 'bp', 'aze', 'ret'], { type: 'exfoliant', name: 'BHA (salicylic acid)', act: ['bha'], am: false, days: [2, 6] }],
    redness: ['Redness', 'Keep it gentle: fragrance-free products, no scrubbing, and sunscreen. If your face stays red, ask a pharmacist or your GP.', ['nia', 'aze', 'cer'], { type: 'serum', name: 'Niacinamide serum', act: ['nia'], pm: false }],
    dry: ['Dryness', 'Something that holds water, like hyaluronic acid or glycerin, then a moisturiser on top. Warm water, not hot.', ['ha', 'cer'], { type: 'serum', name: 'Hydrating serum', act: ['ha'] }],
    oil: ['Shine', 'Wash gently twice a day, without scrubbing. Niacinamide is often used for shine.', ['nia', 'bha'], { type: 'serum', name: 'Niacinamide serum', act: ['nia'], pm: false }],
    spots: ['Dark spots', 'Sunscreen every day. Vitamin C, azelaic acid and niacinamide are often used on marks.', ['vitc', 'nia', 'aze', 'ret'], { type: 'serum', name: 'Vitamin C serum', act: ['vitc'], pm: false }],
    dull: ['Dullness', 'An exfoliating acid, once or twice a week at night, helps dead skin cells come away from the surface.', ['aha', 'vitc', 'pha'], { type: 'exfoliant', name: 'AHA (glycolic or lactic)', act: ['aha'], am: false, days: [2, 6] }],
    texture: ['Texture', 'An exfoliating acid at night, or retinol eased in, is often used for this.', ['aha', 'bha', 'ret', 'pha'], { type: 'exfoliant', name: 'AHA (glycolic or lactic)', act: ['aha'], am: false, days: [2, 6] }],
    lines: ['Fine lines', 'Sunscreen every day, and retinol at night, eased in.', ['ret', 'pep'], { type: 'treatment', name: 'Retinol', act: ['ret'], am: false, days: 'ease' }],
    eyes: ['Under eyes', 'A light eye cream can soften dry skin there.', ['eye'], { type: 'eye', name: 'Eye cream' }]
  };
  var GOALS = [['breakouts', 'Breakouts'], ['redness', 'Redness'], ['dry', 'Dryness'], ['oil', 'Shine'], ['spots', 'Dark spots'], ['dull', 'Dullness'], ['texture', 'Texture'], ['lines', 'Fine lines']];
  var SKINS = [['Dry', 'Feels tight, can flake'], ['Oily', 'Shiny all over by midday'], ['Combination', 'Oily T-zone, drier cheeks'], ['Normal', 'Rarely a bother'], ['Sensitive', 'Stings or goes red easily']];
  var ZONES = [['forehead', 'Forehead'], ['nose', 'Nose'], ['lcheek', 'Left cheek'], ['rcheek', 'Right cheek'], ['chin', 'Chin'], ['jaw', 'Jawline']];
  var ZHINT = {
    forehead: 'Hair products that make your skin greasy can bring on spots, says the NHS. Keep them off your forehead.',
    nose: 'Don’t pick or squeeze spots: it can leave scars.',
    cheeks: 'Don’t pick or squeeze spots: it can leave scars.',
    chin: 'Changes in hormones, like around a period, can bring on spots. Your diary can show you if yours do.',
    jaw: 'Changes in hormones, like around a period, can bring on spots. Your diary can show you if yours do.'
  };
  // a face as if in a mirror: tap where the breakouts are
  function faceMap(on, opt) {
    opt = opt || {}; on = on || [];
    var heat = opt.heat || null, z = function (id, shape) {
      var st = heat ? ' style="fill-opacity:' + (heat[id] ? (0.12 + 0.6 * heat[id]).toFixed(2) : 0) + '"' : '';
      return shape.replace('/>', ' class="zone' + (on.indexOf(id) >= 0 ? ' on' : '') + '" data-zone="' + id + '"' + st + '/>');
    };
    return '<svg class="sk-map' + (opt.edit ? ' edit' : '') + '" viewBox="0 0 200 236" aria-hidden="' + (opt.edit ? 'false' : 'true') + '"' + (opt.edit ? ' role="group" aria-label="Where on your face"' : '') + '>' +
      '<path d="M78 196v30h44v-30" fill="#efcdb7"/><ellipse cx="27" cy="114" rx="9" ry="17" fill="#ecc6ae"/><ellipse cx="173" cy="114" rx="9" ry="17" fill="#ecc6ae"/>' +
      '<path d="M100 22C150 22 172 60 172 108c0 42-14 76-44 92-10 6-18 8-28 8s-18-2-28-8c-30-16-44-50-44-92C28 60 50 22 100 22z" fill="#f6dcca"/>' +
      '<path d="M100 22C150 22 172 60 172 108c0 42-14 76-44 92-10 6-18 8-28 8s-18-2-28-8c-30-16-44-50-44-92C28 60 50 22 100 22z" fill="none" stroke="#d9b39b" stroke-width="2"/>' +
      '<path d="M30 98C27 50 58 15 100 15s73 35 70 83c-8-28-34-48-70-48S38 70 30 98z" fill="#6b4b3e"/>' +
      '<path d="M58 104q12-6 24 0M118 104q12-6 24 0" fill="none" stroke="#8a6656" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M60 117q12 7 24 0M116 117q12 7 24 0" fill="none" stroke="#7a5a4d" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M100 118l-5 25q5 4 11 1" fill="none" stroke="#c99a82" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M86 167q14 9 28 0" fill="none" stroke="#c77c78" stroke-width="2.6" stroke-linecap="round"/>' +
      z('forehead', '<ellipse cx="100" cy="77" rx="46" ry="16"/>') + z('nose', '<rect x="88" y="114" width="24" height="36" rx="12"/>') +
      z('lcheek', '<ellipse cx="62" cy="141" rx="20" ry="17"/>') + z('rcheek', '<ellipse cx="138" cy="141" rx="20" ry="17"/>') +
      z('chin', '<ellipse cx="100" cy="191" rx="22" ry="11"/>') +
      z('jaw', '<ellipse cx="56" cy="178" rx="21" ry="9" transform="rotate(42 56 178)"/>') + z('jaw', '<ellipse cx="144" cy="178" rx="21" ry="9" transform="rotate(-42 144 178)"/>') + '</svg>';
  }
  // a drawn portrait for the photo card, and for the example photos (never a real person)
  function portrait(n, bg) {
    var dots = [[57, 99], [65, 97], [45, 91], [76, 90], [56, 56], [67, 58], [41, 82], [80, 80]].slice(0, n || 0).map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? 1.5 : 2) + '" fill="#d9645a" opacity=".72"/>'; }).join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160"><rect width="120" height="160" fill="' + (bg || '#efe4ea') + '"/><circle cx="96" cy="26" r="30" fill="#fff" opacity=".45"/>' +
      '<path d="M10 160c4-26 22-36 50-36s46 10 50 36z" fill="#b8476b"/><path d="M48 112h24v18c-4 5-20 5-24 0z" fill="#e5b79c"/>' +
      '<path d="M24 74c-2-34 14-56 36-56s38 22 36 56c-1 22-8 38-14 46-6-14-6-34-22-34S44 106 38 120c-6-8-13-24-14-46z" fill="#4a3027"/>' +
      '<ellipse cx="60" cy="72" rx="27" ry="33" fill="#f1c9b0"/><ellipse cx="33" cy="74" rx="4" ry="7" fill="#e8bb9f"/><ellipse cx="87" cy="74" rx="4" ry="7" fill="#e8bb9f"/>' +
      '<path d="M34 62c4-20 14-28 26-28 13 0 22 8 26 26-8-10-18-14-26-14-10 0-20 6-26 16z" fill="#4a3027"/>' +
      '<path d="M46 66q5-3 10 0M64 66q5-3 10 0" fill="none" stroke="#5a3d33" stroke-width="1.6" stroke-linecap="round"/>' +
      '<ellipse cx="51" cy="73" rx="2.2" ry="2.6" fill="#3a2a25"/><ellipse cx="69" cy="73" rx="2.2" ry="2.6" fill="#3a2a25"/>' +
      '<path d="M60 74l-2.5 11q2.5 2 5 .6" fill="none" stroke="#d29c82" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M53 92q7 4.5 14 0" fill="none" stroke="#c46f6a" stroke-width="2" stroke-linecap="round"/>' +
      '<ellipse cx="45" cy="84" rx="5" ry="3" fill="#ef8f8a" opacity=".22"/><ellipse cx="75" cy="84" rx="5" ry="3" fill="#ef8f8a" opacity=".22"/>' + dots + '</svg>';
  }
  var dataSvg = function (svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); };

  /* ---------- how each step goes on, for the routine player ---------- */
  var HOW = {
    cleanser: ['Massage onto damp skin for about a minute, then rinse with warm water and pat dry.', 60, 'Massage for a minute'],
    exfoliant: ['Smooth onto clean, dry skin with a cotton pad or your hands, away from your eyes and lips. Leave it on unless the pack says to rinse.', 0],
    toner: ['Press a few drops into your skin with clean hands, or sweep it on with a cotton pad.', 0],
    essence: ['Pat a few drops into your skin until it sinks in.', 0],
    serum: ['Press two or three drops over your face and neck, and give it a minute to sink in.', 60, 'Let it sink in'],
    treatment: ['A thin layer on dry skin, as much as the pack says. Keep it away from your eyes and lips.', 60, 'Let it settle'],
    eye: ['Tap a little along the bone around each eye.', 0],
    moisturiser: ['Smooth over your face and neck while your skin is still a little damp.', 0],
    oil: ['Press two or three drops over your skin, after your moisturiser.', 0],
    spf: ['The last step, over your face, neck and ears. If you’ll be out long enough to burn, put it on 30 minutes before you go, again just before, and then every 2 hours.', 0],
    mask: ['Spread an even layer over clean skin, leave it on for 10 to 15 minutes or as the pack says, then rinse.', 600, 'Leave it on']
  };

  /* ---------- a tip a day, in our own shorter words, each from a page named in Sources (checked on 22 December 2026) ---------- */
  var TIPS = [
    'The NHS says to use sunscreen of at least factor 30, with 4 stars or more for UVA.',
    'Out for long enough to burn? Put sunscreen on 30 minutes before you go out, and again just before.',
    'Put sunscreen on again every 2 hours, and straight after you’ve been in water.',
    'Don’t forget your ears and neck when you put sunscreen on.',
    'Most people don’t put on enough sunscreen. A thin layer protects you less.',
    'For spots, wash twice a day with a gentle cleanser.',
    'Don’t pick or squeeze spots: it can leave scars.',
    'Scrubbing can irritate your skin and make spots worse.',
    'Take your make-up off at the end of the day.',
    'Look for “non-comedogenic” on the pack: it means it won’t clog pores.',
    'A pharmacist can recommend something for spots.',
    'New product? Try it on a small patch twice a day for 7 to 10 days first, like the bend of your elbow.',
    'Retinol goes on at night, with sunscreen in the day: it can make skin more sensitive to the sun.',
    'Exfoliating acids go on at night, and on different nights from retinol.',
    'Benzoyl peroxide bleaches. Let it dry before your skin touches a towel or a pillowcase.',
    'Pat your skin dry instead of rubbing it.',
    'Moisturiser goes on best while your skin is still damp.',
    'If your skin is dry, use warm water, not hot.',
    'Some people are allergic to fragrance. If your skin is dry or sensitive, look for fragrance-free.',
    'The little open jar on a pack says how many months it keeps once it’s open.',
    'Photos in the same spot, in the same light, make changes easier to see.'
  ];

  /* ---------- what is in a product: names on the pack, and what they do ---------- */
  // [pattern, what we call it, what it is, active key (for clashes), what it is often used on, a flag, only an active when this high up the list]
  // Said as what it is and what it is used on, never as what it will do (22 December 2026). Which oils clog pores went: that comes from
  // old tests nobody agrees on, and "non-comedogenic" on the pack says it better.
  var INGR = [
    [/\\bretinol\\b/, 'Retinol', 'A retinoid, made from vitamin A. At night, eased in, with sunscreen by day.', 'ret', ['lines', 'texture', 'breakouts', 'spots']],
    [/\\bretinal(dehyde)?\\b/, 'Retinal', 'A retinoid. At night, eased in, with sunscreen by day.', 'ret', ['lines', 'texture', 'breakouts', 'spots']],
    [/retinyl (palmitate|propionate|acetate|retinoate)/, 'Retinyl ester', 'A retinoid. At night, with sunscreen by day.', 'ret', ['lines', 'texture']],
    [/hydroxypinacolone retinoate/, 'Retinoate', 'A retinoid. At night, with sunscreen by day.', 'ret', ['lines', 'texture', 'breakouts']],
    [/\\badapalene\\b/, 'Adapalene', 'A retinoid medicine for spots. In the UK it’s prescribed.', 'ret', ['breakouts', 'texture']],
    [/\\bbakuchiol\\b/, 'Bakuchiol', 'A plant extract, often sold as an alternative to retinol. It isn’t a retinoid.', '', ['lines', 'texture']],
    [/glycolic acid/, 'Glycolic acid', 'An AHA. It helps dead skin cells come away from the surface.', 'aha', ['dull', 'texture', 'spots']],
    [/lactic acid/, 'Lactic acid', 'An AHA. It helps dead skin cells come away from the surface.', 'aha', ['dull', 'texture', 'dry']],
    [/mandelic acid/, 'Mandelic acid', 'An AHA, an exfoliating acid.', 'aha', ['dull', 'texture', 'breakouts']],
    [/\\b(malic|tartaric) acid/, 'Fruit acid', 'An AHA, an exfoliating acid.', 'aha', ['dull'], '', 10],
    [/gluconolactone|lactobionic acid/, 'PHA', 'An exfoliating acid, often in products for sensitive skin.', 'pha', ['dull', 'texture']],
    [/salicylic acid|betaine salicylate/, 'Salicylic acid', 'A BHA, used on spots and blackheads.', 'bha', ['breakouts', 'oil', 'texture']],
    [/azelaic acid|azeloyl/, 'Azelaic acid', 'Used on spots, redness and the marks spots leave.', 'aze', ['redness', 'breakouts', 'spots']],
    [/benzoyl peroxide/, 'Benzoyl peroxide', 'Used on spots. It can dry the skin, and it bleaches towels and pillowcases.', 'bp', ['breakouts']],
    [/\\bascorbic acid|ascorbyl glucoside|sodium ascorbyl phosphate|magnesium ascorbyl phosphate|ethyl ascorbic|tetrahexyldecyl ascorbate|ascorbyl tetraisopalmitate/, 'Vitamin C', 'An antioxidant, often used on marks and fine lines.', 'vitc', ['spots', 'dull', 'lines']],
    [/niacinamide/, 'Niacinamide', 'Vitamin B3, used on spots, shine and uneven tone.', 'nia', ['redness', 'oil', 'spots', 'breakouts', 'texture']],
    [/tranexamic acid/, 'Tranexamic acid', 'Used on dark marks.', '', ['spots']],
    [/arbutin/, 'Arbutin', 'Often in products for dark marks.', '', ['spots']],
    [/kojic acid/, 'Kojic acid', 'Used on dark marks.', '', ['spots']],
    [/glycyrrhiza|licorice|liquorice|glycyrrhizate/, 'Liquorice', 'A plant extract, often in products for uneven tone.', '', ['redness', 'spots']],
    [/\\bsulfur\\b|\\bsulphur\\b/, 'Sulphur', 'Often in products for spots. It can smell a little.', '', ['breakouts']],
    [/zinc pca|zinc gluconate/, 'Zinc', 'A mineral, often in products for oily skin.', '', ['oil', 'breakouts']],
    [/peptide|palmitoyl (tri|tetra|penta|hexa|oligo)|copper tripeptide|argireline/, 'Peptides', 'Short chains of amino acids, often in creams for fine lines.', 'pep', ['lines']],
    [/hyaluronic acid|hyaluronate/, 'Hyaluronic acid', 'Holds water in the skin.', 'ha', ['dry', 'lines']],
    [/^glycerine?$/, 'Glycerin', 'Draws water into the skin.', '', ['dry']],
    [/^urea$/, 'Urea', 'Draws in water and softens rough skin. It can sting on broken skin.', '', ['dry', 'texture']],
    [/squalane/, 'Squalane', 'A light oil that softens the skin.', '', ['dry']],
    [/ceramide|phytosphingosine/, 'Ceramides', 'Fats of a kind found in skin, often in moisturisers.', 'cer', ['dry', 'redness']],
    [/^cholesterol$/, 'Cholesterol', 'A fat found in skin, often next to ceramides.', '', ['dry']],
    [/panthenol/, 'Panthenol', 'Vitamin B5, often in products for dry skin.', '', ['dry', 'redness']],
    [/allantoin/, 'Allantoin', 'Often in products for sensitive skin.', '', ['redness']],
    [/centella asiatica|madecassoside|asiaticoside|madecassic acid/, 'Centella', 'A plant extract, often in products for sensitive skin.', '', ['redness', 'breakouts']],
    [/avena sativa|colloidal oat/, 'Oat', 'Used on dry, itchy skin.', '', ['dry', 'redness']],
    [/camellia sinensis|green tea/, 'Green tea', 'An antioxidant.', '', ['redness', 'oil']],
    [/^tocopherol$|tocopheryl acetate/, 'Vitamin E', 'An antioxidant that also keeps the formula fresh.', '', ['dry']],
    [/ferulic acid/, 'Ferulic acid', 'An antioxidant, often next to vitamin C.', '', ['spots', 'lines']],
    [/resveratrol/, 'Resveratrol', 'An antioxidant.', '', ['lines']],
    [/snail secretion filtrate|snail mucin/, 'Snail mucin', 'Made from snail slime, often in products for dry skin.', '', ['dry']],
    [/beta-?glucan/, 'Beta-glucan', 'Often in products for dry skin.', '', ['dry', 'redness']],
    [/aloe barbadensis|aloe vera/, 'Aloe', 'From the aloe plant, often in soothing gels.', '', ['redness']],
    [/caffeine/, 'Caffeine', 'Often in eye creams.', '', []],
    [/butyrospermum parkii|shea butter/, 'Shea butter', 'Rich and softening.', '', ['dry']],
    [/(cetyl|cetearyl|stearyl|behenyl|myristyl) alcohol/, 'Fatty alcohol', 'Softens and thickens. Not the drying kind of alcohol.', '', []],
    [/melaleuca alternifolia|tea tree/, 'Tea tree oil', 'An essential oil, often in products for spots. Some people are allergic to it.', '', ['breakouts'], 'eo'],
    [/theobroma cacao/, 'Cocoa butter', 'Rich and softening.', '', ['dry']],
    [/cocos nucifera|coconut oil/, 'Coconut oil', 'An oil that softens the skin.', '', ['dry']],
    [/isopropyl (myristate|palmitate|isostearate|lanolate)|myristyl myristate|laureth-4|acetylated lanolin|triticum vulgare germ oil|wheat germ oil/, '', 'Softens the skin and helps a cream spread.', '', []],
    [/^parfum$|^fragrance$|^aroma$|\\bparfum\\b|\\(fragrance\\)/, 'Fragrance', 'Added scent. Some people are allergic to it.', '', [], 'frag'],
    [/^(limonene|linalool|citronellol|geraniol|eugenol|isoeugenol|citral|coumarin|farnesol|hexyl cinnamal|benzyl salicylate|benzyl benzoate|benzyl cinnamate|cinnamyl alcohol|amyl cinnamal|hydroxycitronellal|alpha-isomethyl ionone|butylphenyl methylpropional|anise alcohol)$/, '', 'Part of a scent. Some people are allergic to it.', '', [], 'frag'],
    [/lavandula|lavender oil|citrus .*(peel|fruit|leaf) oil|bergamot|mentha piperita|peppermint|eucalyptus|rosmarinus officinalis leaf oil|cinnamomum|ylang|eugenia caryophyllus|cymbopogon|pelargonium graveolens|rosa damascena flower oil/, '', 'An essential oil. Some people are allergic to these.', '', [], 'eo'],
    [/^alcohol denat\\.?$|^alcohol$|denatured alcohol|^sd alcohol|^ethanol$|isopropyl alcohol/, 'Drying alcohol', 'High up the list it can dry the skin.', '', [], 'alc'],
    [/zinc oxide|titanium dioxide|butyl methoxydibenzoylmethane|avobenzone|octocrylene|homosalate|ethylhexyl salicylate|ethylhexyl methoxycinnamate|octinoxate|bis-ethylhexyloxyphenol methoxyphenyl triazine|methylene bis-benzotriazolyl|diethylamino hydroxybenzoyl hexyl benzoate|ethylhexyl triazone|diethylhexyl butamido triazone|drometrizole trisiloxane|terephthalylidene dicamphor|phenylbenzimidazole sulfonic acid|tris-biphenyl triazine|benzophenone-3|oxybenzone/, '', 'A sunscreen filter.', '', [], 'spf'],
    [/^aqua\\b|^water\\b|^eau\\b/, 'Water', 'The base of most products.', '', []]
  ];

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  if (!S || typeof S !== 'object') S = {};
  S.set = Object.assign({ skin: '', ease: true, conc: [], preg: false }, S.set || {});
  S.checks = Array.isArray(S.checks) ? S.checks : [];
  S.chat = Array.isArray(S.chat) ? S.chat : [];
  S.prods = Array.isArray(S.prods) ? S.prods : [];
  S.done = S.done && typeof S.done === 'object' ? S.done : {};
  S.diary = S.diary && typeof S.diary === 'object' ? S.diary : {};
  var save = function () { UI.store.set(KEY, S); };

  /* ---------- example content, for a look at it only ---------- */
  if (DEMO && !S.prods.length) {
    var t0 = today(), P = function (o) { return Object.assign({ id: uid(), brand: '', act: [], am: true, pm: true, days: 'all', start: addDays(t0, -60), opened: null, pao: 12, price: null, status: 'use' }, o); };
    S.prods = [
      P({ name: 'Gentle Foam Cleanser', brand: 'Kindskin', type: 'cleanser', opened: addDays(t0, -64), price: 12, ing: ['Aqua', 'Glycerin', 'Cocamidopropyl Betaine', 'Sodium Cocoyl Glycinate', 'Panthenol', 'Allantoin', 'Ceramide NP', 'Citric Acid', 'Phenoxyethanol'] }),
      P({ name: 'Hydrating Toner', brand: 'Dewlab', type: 'toner', act: ['ha'], opened: addDays(t0, -41) }),
      P({ name: 'Vitamin C 15% Serum', brand: 'Northlight', type: 'serum', act: ['vitc'], pm: false, opened: addDays(t0, -163), pao: 6, price: 24, ing: ['Aqua', 'Ascorbic Acid', 'Ethoxydiglycol', 'Propylene Glycol', 'Glycerin', 'Ferulic Acid', 'Tocopherol', 'Sodium Hyaluronate', 'Panthenol', 'Triethanolamine', 'Phenoxyethanol', 'Parfum', 'Limonene'] }),
      P({ name: 'Retinol 0.3% Serum', brand: 'Northlight', type: 'treatment', act: ['ret'], am: false, days: 'ease', start: addDays(t0, -18), opened: addDays(t0, -18), price: 22 }),
      P({ name: 'BHA 2% Liquid', brand: 'Dewlab', type: 'exfoliant', act: ['bha'], am: false, days: [5, 6], opened: addDays(t0, -90), ing: ['Aqua', 'Methylpropanediol', 'Butylene Glycol', 'Salicylic Acid', 'Polysorbate 20', 'Camellia Sinensis Leaf Extract', 'Sodium Hydroxide', 'Tetrasodium EDTA'] }),
      P({ name: 'Barrier Cream', brand: 'Kindskin', type: 'moisturiser', act: ['cer', 'nia'], opened: addDays(t0, -30), price: 18, ing: ['Aqua', 'Glycerin', 'Caprylic/Capric Triglyceride', 'Cetearyl Alcohol', 'Squalane', 'Ceramide NP', 'Ceramide AP', 'Ceramide EOP', 'Phytosphingosine', 'Cholesterol', 'Sodium Hyaluronate', 'Panthenol', 'Niacinamide', 'Butyrospermum Parkii Butter', 'Tocopherol', 'Carbomer', 'Xanthan Gum', 'Phenoxyethanol', 'Ethylhexylglycerin'] }),
      P({ name: 'Daily Fluid SPF 50', brand: 'Sunday Light', type: 'spf', pm: false, am: true, opened: addDays(t0, -52), price: 16, ing: ['Aqua', 'Homosalate', 'Alcohol Denat.', 'Ethylhexyl Salicylate', 'Butyl Methoxydibenzoylmethane', 'Octocrylene', 'Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine', 'Glycerin', 'Silica', 'Niacinamide', 'Tocopherol', 'Parfum'] }),
      P({ name: 'Peptide Eye Cream', brand: 'Dewlab', type: 'eye', act: ['pep'], status: 'new', opened: null, ing: ['Aqua', 'Glycerin', 'Dimethicone', 'Caffeine', 'Palmitoyl Tripeptide-1', 'Palmitoyl Tetrapeptide-7', 'Sodium Hyaluronate', 'Isopropyl Myristate', 'Phenoxyethanol'] }),
      P({ name: 'Clay Mask', brand: 'Kindskin', type: 'mask', am: false, days: [0], status: 'done', opened: addDays(t0, -120), fin: addDays(t0, -10), price: 18 })
    ];
    var seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var lastPm = true;
    for (var i = 35; i >= 1; i--) {
      var k = addDays(t0, -i), am = rnd() < 0.88, pm = rnd() < 0.72, prev = lastPm; lastPm = pm;
      S.done[k] = { am: am ? S.prods.filter(function (p) { return due(p, k, 'am'); }).map(function (p) { return p.id; }) : [], pm: pm ? S.prods.filter(function (p) { return due(p, k, 'pm'); }).map(function (p) { return p.id; }) : [] };
      if (rnd() < 0.8) {
        var f = []; if (rnd() < 0.25) f.push('sleep'); if (rnd() < 0.3) f.push('water'); if (rnd() < 0.2) f.push('sugar'); if (rnd() < 0.15) f.push('stress'); if (rnd() < 0.25) f.push('workout'); if (rnd() < 0.2) f.push('makeup');
        var r = 3.1 + (prev ? 0.7 : -0.5) + (f.indexOf('sleep') >= 0 ? -0.9 : 0) + (f.indexOf('water') >= 0 ? 0.6 : 0) + (f.indexOf('sugar') >= 0 ? -0.6 : 0) + (i <= 11 ? 0.5 : -0.15) + (rnd() - 0.5);
        r = Math.max(1, Math.min(5, Math.round(r)));
        var c = []; if (r <= 3 && rnd() < 0.6) c.push('breakouts'); if (rnd() < 0.3) c.push('dry'); if (rnd() < 0.2) c.push('redness'); if (r >= 4 && rnd() < 0.2) c.push('dull');
        S.diary[k] = { r: r, c: c, f: f, note: i === 3 ? 'Skin felt calm after the barrier cream.' : '', z: c.indexOf('breakouts') >= 0 ? [['chin', 'jaw'], ['chin'], ['forehead', 'chin'], ['jaw'], ['chin', 'lcheek']][Math.floor(rnd() * 5)] : [] };
      }
    }
    S.done[t0] = { am: S.prods.filter(function (p) { return due(p, t0, 'am'); }).slice(0, 3).map(function (p) { return p.id; }), pm: [] };
    S.set.skin = 'Combination'; S.set.conc = ['breakouts', 'spots', 'dry'];
    [[32, 7, '#ece3e8', 2], [17, 4, '#e9e5ec', 3], [3, 1, '#e6e8ee', 4]].forEach(function (x) { var k = addDays(t0, -x[0]); S.diary[k] = S.diary[k] || { r: x[3], c: ['breakouts'], f: [], note: '', z: ['chin'] }; S.diary[k].ph = { id: null, thumb: dataSvg(portrait(x[1], x[2])) }; });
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
  // days in a row with any step ticked; the kit gives one missed day a week a freeze (22 December 2026)
  function run(but) { return UI.streak(Object.keys(S.done).filter(function (k) { var d = S.done[k] || {}; return k !== but && ((d.am || []).length || (d.pm || []).length); })); }
  function expiry(p) { if (!p.opened || !p.pao) return null; var d = new Date(p.opened + 'T12:00'); d.setMonth(d.getMonth() + p.pao); return ymd(d); }
  function expText(p) { var e = expiry(p); if (!e) return null; var n = between(today(), e); return n < 0 ? ['bad', 'Expired ' + (n === -1 ? 'yesterday' : -n + ' days ago')] : n === 0 ? ['bad', 'Expires today'] : n <= 30 ? ['warn', 'Use within ' + n + ' day' + (n === 1 ? '' : 's')] : ['', 'Good until ' + nice(e, { month: 'short', year: 'numeric' })]; }
  function uses(p) { var n = 0; Object.keys(S.done).forEach(function (k) { var d = S.done[k]; if ((d.am || []).indexOf(p.id) >= 0) n++; if ((d.pm || []).indexOf(p.id) >= 0) n++; }); return n; }
  // which actives should not share a routine: general guidance, kept short
  function clashes(list, when) {
    var has = function (a) { return list.filter(function (p) { return (p.act || []).indexOf(a) >= 0; }); }, out = [];
    var ret = has('ret'), aha = has('aha'), bha = has('bha'), bp = has('bp');
    if (ret.length && (aha.length || bha.length)) out.push(['Retinol and an exfoliating acid together', 'Both can dry and irritate the skin. Try them on different nights.']);
    else if (aha.length && bha.length && aha.some(function (p) { return bha.indexOf(p) < 0; })) out.push(['Two exfoliating acids together', 'Try one a night.']);
    if (ret.length && bp.length) out.push(['Retinol and benzoyl peroxide together', 'Both can dry the skin. Try them at different times of day.']);
    if (when === 'am' && (ret.length || aha.length)) out.push(['Retinol or an AHA in the morning', 'Skin can be more sensitive to the sun with these, so they go on at night.']);
    return out;
  }
  function needsSpf() { var inUse = S.prods.filter(function (p) { return p.status === 'use'; }); return inUse.some(function (p) { return (p.act || []).some(function (a) { return ['ret', 'aha', 'bha'].indexOf(a) >= 0; }); }) && !inUse.some(function (p) { return p.type === 'spf' && p.am; }); }
  function weekClashes() {
    var seen = {}, out = [];
    for (var i = 0; i < 7; i++) { var k = addDays(today(), i); ['am', 'pm'].forEach(function (w) { clashes(steps(k, w), w).forEach(function (c) { var key = c[0] + w; if (!seen[key]) { seen[key] = { c: c, days: [] }; out.push(seen[key]); } seen[key].days.push(dow(k)); }); }); }
    return out.map(function (x) { var d = x.days.sort(function (a, b) { return ((a + 6) % 7) - ((b + 6) % 7); }); return [x.c[0], (d.length >= 7 ? 'Every day' : d.length === 1 ? 'On ' + WDL[d[0]] : 'On ' + d.map(function (q) { return WD[q]; }).join(', ')) + '. ' + x.c[1]]; });
  }

  /* ---------- today ---------- */
  var SEL = today(), PLANV = false;
  function renderToday() {
    var t = today(); if (SEL > t) SEL = t;
    var r = run(), sk = $('#t-streak');
    $('#t-date').textContent = (SEL === t ? nice(t) : nice(SEL)) + (r.state(SEL) === 'freeze' ? '. Your freeze covered it.' : '');
    $('#t-title').textContent = SEL === t ? 'Today' : SEL === addDays(t, -1) ? 'Yesterday' : nice(SEL, { weekday: 'long' });
    sk.hidden = r.n < 2; sk.innerHTML = icon('flame') + r.n; sk.setAttribute('role', 'img'); sk.setAttribute('aria-label', r.n + ' days in a row');
    /*lines>*/
    $('#t-ask').hidden = !(UI.on('check') && canAsk());
    /*<lines*/
    UI.week($('#t-week'), { sel: SEL, frac: frac, run: r, onTap: function (k) { SEL = k; renderToday(); }, onWeek: function (d) { var k = addDays(SEL, 7 * d); SEL = k > t ? t : k; renderToday(); } });
    var html = '';
    if (!S.prods.some(function (p) { return p.status === 'use'; })) html += helloCard();
    else {
      var hour = new Date().getHours(), first = SEL === t && hour >= 15 ? ['pm', 'am'] : ['am', 'pm'];
      first.forEach(function (w) { html += routineCard(w); });
      if (S.set.preg && S.prods.some(function (p) { return p.status === 'use' && (p.act || []).indexOf('ret') >= 0; })) html += '<div class="sk-note">' + si('warn') + '<span><b>Retinoids and pregnancy</b><span>The advice is to avoid them in pregnancy, to be on the safe side. Ask your midwife, GP or pharmacist about yours, also if you’re breastfeeding.</span></span></div>';
      if (UI.on('clash')) {
        var notes = clashes(steps(SEL, 'pm'), 'pm').concat(clashes(steps(SEL, 'am'), 'am'));
        notes.forEach(function (n) { html += '<div class="sk-note" data-f="clash">' + si('warn') + '<span><b>' + esc(n[0]) + '</b><span>' + esc(n[1]) + '</span></span></div>'; });
        if (needsSpf()) html += '<div class="sk-note sun" data-f="clash">' + si('sun') + '<span><b>Sunscreen every morning</b><span>Skin can be more sensitive to the sun with retinol or an exfoliating acid. Add a sunscreen to your morning.</span></span></div>';
      }
      html += photoCard();
      if (UI.on('diary')) {
        var e = S.diary[SEL];
        html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>' + (SEL === t ? 'How’s your skin today?' : 'Your skin that day') + '</h2></div>' + (e ? loggedCard(SEL, e) : '<div class="sk-check">' + faces(null, 'data-qr') + '</div>') + '</div>';
      }
      if (SEL === t) html += '<div class="sk-tip"><span class="ic">' + si('bulb') + '</span><div><b>Tip of the day</b><p id="t-tipx">' + esc(tipToday()) + '</p><button type="button" id="t-tip">Another tip</button></div></div>';
    }
    $('#t-body').innerHTML = html + '<div style="height:8px"></div>';
    $$('#t-body [data-tpl]').forEach(function (b) { b.onclick = function () { template(b.getAttribute('data-tpl')); }; });
    $$('#t-body [data-tick]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); tick(b.getAttribute('data-w'), b.getAttribute('data-tick')); }; });
    $$('#t-body [data-step]').forEach(function (b) { b.onclick = function () { tick(b.getAttribute('data-w'), b.getAttribute('data-step')); }; });
    $$('#t-body [data-edit]').forEach(function (b) { b.onclick = function () { openRoutine(b.getAttribute('data-edit')); }; });
    $$('#t-body [data-play]').forEach(function (b) { b.onclick = function () { openPlay(b.getAttribute('data-play')); }; });
    $$('#t-body [data-qr]').forEach(function (b) { b.onclick = function () { openEntry(SEL, +b.getAttribute('data-qr')); }; });
    $$('#t-body [data-ring]').forEach(function (rg) { UI.ring(rg, +rg.getAttribute('data-ring'), 46, 5, rg.getAttribute('data-col')); });
    var lg = $('#t-body [data-log]'); if (lg) lg.onclick = function () { openEntry(lg.getAttribute('data-log')); };
    var ck = $('#t-check'); if (ck) ck.onclick = takePhoto;
    var la = $('#t-last'); if (la) la.onclick = function () { var L = photoList(), x = L[L.length - 1]; if (L.length >= 2) { CMP = null; renderCmp(); UI.push('cmp'); } else if (S.diary[x.k]) openEntry(x.k); else openCheckResult(x.check); };
    var tp = $('#t-tip'); if (tp) tp.onclick = function () { tipOff++; var x = $('#t-tipx'); x.textContent = tipToday(); x.classList.remove('ui-rise'); void x.offsetWidth; x.classList.add('ui-rise'); };
    $$('#t-body [data-qs]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-qs'); S.set.skin = S.set.skin === v ? '' : v; save(); renderToday(); }; });
    $$('#t-body [data-qc]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-qc'), i = S.set.conc.indexOf(v); if (i >= 0) S.set.conc.splice(i, 1); else S.set.conc.push(v); save(); b.classList.toggle('on', i < 0); }; });
    var bp = $('#t-plan'); if (bp) bp.onclick = function () { PLANV = true; renderToday(); var c = $('.sk-hello'); if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    var rd = $('#t-redo'); if (rd) rd.onclick = function () { PLANV = false; renderToday(); };
    var us = $('#t-use'); if (us) us.onclick = function () {
      var made = plan().map(function (o) { var p = mkStep(o); delete p.why; return p; });
      S.prods = S.prods.concat(made); PLANV = false; save(); renderAll();
      UI.toast('Your routine is ready. Swap in your own products any time.', { undo: function () { S.prods = S.prods.filter(function (p) { return made.indexOf(p) < 0; }); save(); renderAll(); } });
    };
  }
  function helloCard() {
    var P = prof(), html = '<div class="sk-hello"><svg class="art" viewBox="0 0 320 132" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect width="320" height="132" rx="20" fill="var(--accent-soft)"/><g transform="translate(70 30) scale(1.6)">' + bottle('cleanser').replace(/^<svg[^>]*>|<\\/svg>$/g, '') + '</g><g transform="translate(130 22) scale(1.9)">' + bottle('serum').replace(/^<svg[^>]*>|<\\/svg>$/g, '') + '</g><g transform="translate(196 44) scale(1.5)">' + bottle('moisturiser').replace(/^<svg[^>]*>|<\\/svg>$/g, '') + '</g><circle cx="262" cy="34" r="12" fill="#fff" opacity=".7"/><circle cx="44" cy="96" r="8" fill="#fff" opacity=".6"/></svg>';
    if (PLANV) {
      var pl = plan(), am = pl.filter(function (o) { return stepWhen(o).am; }), pm = pl.filter(function (o) { return stepWhen(o).pm; }), row = function (o) { return '<div class="sk-pl">' + bottle(o.type) + '<div><b>' + esc(o.name) + '</b><small>' + esc(whyText(o)) + '</small></div></div>'; };
      var goals = P.conc.map(function (g) { return NEEDS[g] ? NEEDS[g][0].toLowerCase() : ''; }).filter(Boolean);
      html += '<h3>Your routine</h3><p>' + esc((P.type ? 'For ' + P.type.toLowerCase() + ' skin' : 'The basics, done well') + (goals.length ? ', working on ' + (goals.length > 1 ? goals.slice(0, -1).join(', ') + ' and ' + goals[goals.length - 1] : goals[0]) : '') + '. The steps go in the right order; swap in your own products any time.') + '</p>' +
        '<div class="sk-plan"><h4 class="am">' + si('sun') + 'Morning</h4>' + am.map(row).join('') + '<h4 class="pm">' + si('moon') + 'Evening</h4>' + pm.map(row).join('') + '</div>' +
        (P.preg ? '<p class="sk-qhint">No retinoids, as you’re pregnant or breastfeeding.</p>' : '') + (P.type === 'Sensitive' ? '<p class="sk-qhint">Patch test anything new, and start one active at a time.</p>' : '') +
        '<button class="ui-btn block" type="button" id="t-use" style="margin-top:16px">Use this routine</button><button class="ui-btn plain block" type="button" id="t-redo" style="margin-top:4px">Change my answers</button>';
    } else {
      html += '<h3>Build your routine</h3><p>Two quick questions and we’ll put together the steps for your skin, in the right order.</p>' +
        '<div class="sk-lab">Your skin type</div><div class="ui-chips">' + SKINS.map(function (s) { return '<button type="button" class="ui-chip' + (P.type === s[0] ? ' on' : '') + '" data-qs="' + s[0] + '">' + s[0] + '</button>'; }).join('') + '</div>' + (P.type ? '<p class="sk-qhint">' + esc(SKINS.filter(function (s) { return s[0] === P.type; })[0][1]) + '</p>' : '') +
        '<div class="sk-lab">What would you like to work on?</div><div class="ui-chips">' + GOALS.map(function (g) { return '<button type="button" class="ui-chip' + (P.conc.indexOf(g[0]) >= 0 ? ' on' : '') + '" data-qc="' + g[0] + '">' + g[1] + '</button>'; }).join('') + '</div>' +
        '<button class="ui-btn block" type="button" id="t-plan" style="margin-top:18px">Build my routine</button>' +
        '<div class="sk-lab" style="margin-top:24px">Or start simple</div>' +
        [['basic', 'The basics', 'Cleanser, moisturiser, and sunscreen in the morning', ['cleanser', 'moisturiser', 'spf']], ['serum', 'Basics and a serum', 'Adds a hydrating serum, morning and evening', ['cleanser', 'serum', 'moisturiser', 'spf']], ['ret', 'With retinol, eased in', 'Adds retinol at night, two nights a week to start', ['cleanser', 'treatment', 'moisturiser', 'spf']]].map(function (x) { return '<button type="button" class="sk-tpl" data-tpl="' + x[0] + '"><span class="bts">' + x[3].map(function (ty) { return bottle(ty); }).join('') + '</span><div><b>' + x[1] + '</b><small>' + x[2] + '</small></div></button>'; }).join('') +
        '<button type="button" class="sk-tpl" data-tpl="own"><span class="bts" style="width:28px;justify-content:center;color:var(--accent)">' + icon('add') + '</span><div><b>Add my own products</b><small>One at a time, with when you use each</small></div></button>';
    }
    return html + '</div>';
  }
  function routineCard(w) {
    var list = steps(SEL, w), tk = ticks(SEL, w), n = list.filter(function (p) { return tk.indexOf(p.id) >= 0; }).length, all = list.length && n === list.length;
    var later = S.prods.filter(function (p) { return p.status === 'use' && (w === 'am' ? p.am : p.pm) && !due(p, SEL, w); });
    var nextOf = function (p) { for (var i = 1; i <= 14; i++) { var k = addDays(SEL, i); if (due(p, k, w)) return i === 1 ? (w === 'pm' ? 'tomorrow night' : 'tomorrow') : WD[dow(k)]; } return ''; };
    return '<div class="sk-rt ' + w + '"><div class="sk-rt-h"><span class="sk-rt-ic">' + si(w === 'am' ? 'sun' : 'moon') + '</span><div><b>' + (w === 'am' ? 'Morning' : 'Evening') + '</b><small>' + (list.length ? (all ? 'All ' + list.length + ' done' : n ? n + ' of ' + list.length + ' done' : list.length + (list.length === 1 ? ' step' : ' steps')) : 'Nothing ' + (w === 'am' ? 'this morning' : 'tonight')) + '</small></div>' + (list.length && !all ? '<button type="button" class="sk-start" data-play="' + w + '">' + icon('play') + 'Start</button>' : '') + '<button type="button" class="edit" data-edit="' + w + '">Edit</button></div>' +
      (list.length ? '<div class="sk-bar"><i style="width:' + Math.round(n / list.length * 100) + '%"></i></div>' : '') +
      list.map(function (p, i) { var on = tk.indexOf(p.id) >= 0; return '<div class="sk-step' + (on ? ' done' : '') + '" data-step="' + p.id + '" data-w="' + w + '" role="button" tabindex="0">' + bottle(p.type, p.col) + '<div><b>' + (i + 1) + '. ' + esc(TYPES[p.type] ? TYPES[p.type][0] : 'Step') + '</b><small>' + esc(p.name === (TYPES[p.type] || [])[0] ? (p.days === 'ease' ? schedText(p, SEL) : 'Your ' + TYPES[p.type][0].toLowerCase()) : p.name) + '</small></div><button type="button" class="sk-tick" data-tick="' + p.id + '" data-w="' + w + '" aria-label="' + (on ? 'Not done' : 'Done') + '">' + icon('check') + '</button></div>'; }).join('') +
      (all ? '<div class="sk-alldone">' + icon('check') + (w === 'am' ? 'Morning done. Nice.' : 'Evening done. Sleep well.') + '</div>' : '') +
      (!list.length && !later.length ? '<div class="sk-rt-empty">Add a step and it shows here, in the right order.</div>' : '') +
      (later.length ? '<div class="sk-rt-foot">Not ' + (w === 'am' ? 'today' : 'tonight') + ': ' + later.map(function (p) { var nx = nextOf(p); return esc(p.name) + (nx ? ' (' + nx + ')' : ''); }).join(', ') + '</div>' : '') + '</div>';
  }
  // The sheet at 3, 7, 30 and 100 days, once each. It waits until they have stopped ticking, and never breaks into the
  // step-by-step player: a routine is several taps, and only the last of them is the end of it.
  var MW = 0;
  function mile() { clearTimeout(MW); MW = setTimeout(function () { if (UI.top() === 'play') { mile(); return; } UI.milestone(run(today()), run(), { icon: 'flame' }); }, 1600); }
  function tick(w, id) {
    var d = S.done[SEL] = S.done[SEL] || { am: [], pm: [] }; d[w] = d[w] || [];
    var i = d[w].indexOf(id); if (i >= 0) d[w].splice(i, 1); else d[w].push(id);
    var was = full(SEL, w) && i < 0; save(); renderToday();
    if (was) UI.toast(w === 'am' ? 'Morning routine done' : 'Evening routine done');
    if (i < 0 && SEL === today()) mile();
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
    var gp = gaps().filter(function (g) { return stepWhen(g.step)[w]; });
    if (gp.length) html += '<div class="sk-sec"><div class="sk-sh"><h2>For your skin</h2></div><div class="sk-why">' + gp.map(function (g, i) { return '<div class="sk-wy"><span class="dot sug">' + icon('add') + '</span><span><b>' + esc(g.t) + '</b><span>' + esc(g.say) + '</span><button type="button" class="sk-addsug" data-sug="' + i + '">Add ' + esc(g.step.name.replace(/ \\(.*\\)$/, '').replace(/, SPF.*$/, '')) + '</button></span></div>'; }).join('') + '</div>' + (hasProf() ? '' : '<p class="sk-explain">Tell us your skin type and what you’d like to work on in Settings for more.</p>') + '</div>';
    html += '<div class="sk-act"><button class="ui-btn block" type="button" id="rt-new">' + icon('add') + 'Add a step</button></div><p class="sk-explain">Steps go on from thinnest to thickest: cleanser, toner, serums, moisturiser, then sunscreen in the morning.</p><div style="height:24px"></div>';
    $('#rt-body').innerHTML = html;
    $$('#rt-body [data-sug]').forEach(function (b) { b.onclick = function () { addStep(gp[+b.getAttribute('data-sug')].step); renderRoutine(); }; });
    $$('#rt-body [data-p]').forEach(function (b) { b.onclick = function () { openProduct(b.getAttribute('data-p'), true); }; });
    $('#rt-new').onclick = function () { openProduct(null, false, RT); };
  }

  /* ---------- products ---------- */
  var SEG = 'use';
  function renderShelf() {
    $$('#sh-seg [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === SEG); });
    var list = S.prods.filter(function (p) { return p.status === SEG; }).sort(order), html = '';
    if (SEG === 'use') html += '<div class="sk-pcard"><svg class="art" viewBox="0 0 64 72" aria-hidden="true"><g transform="translate(2 4) scale(1.12)">' + bottle('serum').replace(/^<svg[^>]*>|<\\/svg>$/g, '') + '</g><circle cx="44" cy="45" r="12" fill="#fff" fill-opacity=".75" stroke="var(--accent)" stroke-width="4"/><path d="M53 54l7 7" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/></svg><div><b>Check a product</b><small>' + (canSnap() ? 'Snap the ingredients, or paste them,' : 'Paste the ingredients') + ' to see what’s in it, next to your skin type.</small><div class="row"><button class="ui-btn sm" type="button" id="shelf-chk">' + icon(canSnap() ? 'camera' : 'search') + (canSnap() ? 'Snap ingredients' : 'Check one') + '</button></div></div></div>';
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
    var ck = $('#shelf-chk'); if (ck) ck.onclick = function () { openCheck(null); };
  }
  function prodRow(p) {
    var e = expText(p), sub = p.status === 'done' ? 'Finished ' + nice(p.fin || today(), { day: 'numeric', month: 'short' }) + (p.price ? ' · £' + (p.price / Math.max(1, uses(p))).toFixed(2) + ' a use' : '') : p.status === 'new' ? 'Not opened yet' + (p.pao ? ' · lasts ' + p.pao + ' months once open' : '') : e ? '<span class="exp ' + e[0] + '">' + e[1] + '</span>' : esc(schedText(p));
    return '<button type="button" class="sk-pr" data-p="' + p.id + '">' + bottle(p.type, p.col) + '<div><b>' + esc(p.name) + '</b><small>' + (p.brand ? esc(p.brand) + ' · ' : '') + sub + '</small></div>' + (p.status === 'use' ? '<span class="sk-when">' + (p.am ? '<i>' + si('sun') + '</i>' : '') + (p.pm ? '<i class="pm">' + si('moon') + '</i>' : '') + '</span>' : '') + '</button>';
  }
  $$('#sh-seg [data-v]').forEach(function (b) { b.onclick = function () { SEG = b.getAttribute('data-v'); renderShelf(); }; });

  var PD = null;
  var PDALL = false;
  function openProductPage(id) { PD = id; PDALL = false; renderProductPage(); UI.push('pd'); }
  function renderProductPage() {
    var p = S.prods.filter(function (x) { return x.id === PD; })[0]; if (!p) return;
    var T = TYPES[p.type] || TYPES.serum, e = expiry(p), n = uses(p), col = p.col || T[3];
    $('#pd-t').textContent = p.name;
    var html = '<div class="sk-hero" style="background:linear-gradient(180deg,' + col + '55,' + col + '22)">' + bottle(p.type, p.col) + '<h1 class="ui-title1">' + esc(p.name) + '</h1><p>' + esc([p.brand, T[0]].filter(Boolean).join(' · ')) + '</p></div>';
    var chips = [];
    if (p.status === 'use') { if (p.am) chips.push('<span>Morning</span>'); if (p.pm) chips.push('<span>Evening</span>'); chips.push('<span>' + esc(schedText(p)) + '</span>'); }
    (p.act || []).forEach(function (a) { chips.push('<span class="act">' + esc(actName(a)) + '</span>'); });
    if (chips.length) html += '<div class="sk-chips" style="margin-top:16px">' + chips.join('') + '</div>';
    if (p.how) html += '<div class="sk-sec"><div class="sk-sh"><h2>How you use it</h2></div><p class="sk-explain" style="margin-top:0">' + esc(p.how) + '</p></div>';
    if (UI.on('shelf')) {
      if (p.ing && p.ing.length) html += '<div class="sk-sec" data-f="shelf"><div class="sk-sh"><h2>For your skin</h2><button type="button" id="pd-ing">Change</button></div><div class="sk-pdan">' + analysisHtml(analyse(p.ing), !PDALL) + (p.ingAi ? BYAI : '') + '</div></div>';
      else html += '<div class="sk-sec" data-f="shelf"><button type="button" class="sk-snaprow" id="pd-ing"><span class="ic">' + icon('search') + '</span><span><b>Check its ingredients</b><small>What’s in it, next to your skin type</small></span>' + icon('forward') + '</button></div>';
    }
    var ef = UI.on('diary') ? effects().filter(function (x) { return x.p === p; })[0] : null;
    if (ef) html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>Since you started it</h2></div><div class="sk-eff"><div><b>' + Math.round(ef.b * 100) + '%</b><span>Good skin days before</span></div><div><b>' + Math.round(ef.a * 100) + '%</b><span>Good skin days since</span></div></div><p class="sk-explain">From your diary, in the weeks before and after you started it. A pattern, not proof.</p></div>';
    if (p.status !== 'new' && e) {
      var life = between(p.opened, e), used = between(p.opened, today()), et = expText(p);
      html += '<div class="sk-sec" data-f="shelf"><div class="sk-sh"><h2>Since you opened it</h2></div><div class="sk-life"><div class="ui-progress"><i style="width:' + Math.max(2, Math.min(100, used / life * 100)) + '%;background:' + (et[0] === 'bad' ? 'var(--bad)' : et[0] === 'warn' ? 'var(--warn)' : 'var(--accent)') + '"></i></div><p><span>Opened ' + nice(p.opened, { day: 'numeric', month: 'short' }) + '</span><span>' + et[1] + '</span></p></div></div>';
    }
    html += '<div class="sk-sec"><div class="ui-figures"><div class="ui-figure"><b>' + n + '</b><span>Times used</span></div>' + (p.price ? '<div class="ui-figure"><b>£' + (+p.price).toFixed(2) + '</b><span>It cost</span></div><div class="ui-figure"><b>£' + (p.price / Math.max(1, n)).toFixed(2) + '</b><span>A use</span></div>' : '<div class="ui-figure"><b>' + (p.opened ? between(p.opened, p.fin || today()) : 0) + '</b><span>Days open</span></div>') + '</div></div>';
    if ((p.act || []).length) html += '<div class="sk-sec"><div class="sk-sh"><h2>' + (UI.on('shelf') && p.ing && p.ing.length ? 'Good to know' : 'What’s in it') + '</h2></div><div class="sk-alist">' + p.act.map(function (a) { var x = ACT.filter(function (q) { return q[0] === a; })[0]; return x ? '<div class="sk-ar"><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></div>' : ''; }).join('') + '</div></div>';
    html += '<div class="sk-act">' + (p.status === 'new' ? '<button class="ui-btn block" type="button" id="pd-open">Opened it today</button>' : '') + (p.status === 'use' ? '<button class="ui-btn gray block" type="button" id="pd-fin">I’ve finished it</button>' : '') + (p.status === 'done' ? '<button class="ui-btn block" type="button" id="pd-again">Using it again</button>' : '') + '<button class="ui-btn danger block" type="button" id="pd-del" data-confirm="This product, from your routine and your shelf. You can undo it straight after.">Delete it</button></div><div style="height:28px"></div>';
    $('#pd-body').innerHTML = html;
    $$('#pd-body [data-ring]').forEach(function (rg) { UI.ring(rg, +rg.getAttribute('data-ring'), 84, 9, rg.getAttribute('data-col')); });
    var pi = $('#pd-ing'); if (pi) pi.onclick = function () { openCheck(p.id); };
    $$('#pd-body [data-allin]').forEach(function (b) { b.onclick = function () { PDALL = true; renderProductPage(); }; });
    $$('#pd-body [data-prof]').forEach(function (b) { b.onclick = function () { renderSet(); UI.push('set'); }; });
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
      '<div class="sk-lab">Name</div><input enterkeyhint="done" class="ui-input" id="pf-name" type="text" maxlength="40" placeholder="Like Barrier Cream" value="' + esc(p.name) + '">' +
      '<div class="sk-lab">Brand (if you like)</div><input enterkeyhint="done" class="ui-input" id="pf-brand" type="text" maxlength="30" placeholder="Brand" value="' + esc(p.brand || '') + '">' +
      '<div class="sk-lab">When you use it</div><div class="ui-seg" id="pf-when"><button type="button" data-v="am"' + (p.am && !p.pm ? ' class="on"' : '') + '>Morning</button><button type="button" data-v="pm"' + (p.pm && !p.am ? ' class="on"' : '') + '>Evening</button><button type="button" data-v="both"' + (p.am && p.pm ? ' class="on"' : '') + '>Both</button></div>' +
      '<div class="sk-lab">How often</div><div class="ui-chips" id="pf-days">' + [['all', 'Every day'], ['alt', 'Every other day'], ['some', 'Some days'], ['ease', 'Ease in']].map(function (x) { var on = x[0] === 'some' ? Array.isArray(p.days) : p.days === x[0]; return '<button type="button" class="ui-chip' + (on ? ' on' : '') + '" data-dv="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (Array.isArray(p.days) ? '<div class="sk-wds">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button type="button" data-wd="' + d + '"' + (p.days.indexOf(d) >= 0 ? ' class="on"' : '') + '>' + WD[d][0] + '</button>'; }).join('') + '</div>' : '') +
      (p.days === 'ease' ? '<p class="sk-explain" style="margin:10px 0 0">A slow start: two nights a week for two weeks, then three, then every other night. If the pack says something else, follow the pack.</p>' : '') +
      '<div class="sk-lab">What’s in it</div><div class="ui-chips" id="pf-act">' + ACT.map(function (a) { return '<button type="button" class="ui-chip' + ((p.act || []).indexOf(a[0]) >= 0 ? ' on' : '') + '" data-act="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div>' +
      '<div class="sk-lab">How you use it (if you like)</div><input enterkeyhint="done" class="ui-input" id="pf-how" type="text" maxlength="140" placeholder="Like: two pumps, on damp skin" value="' + esc(p.how || '') + '">' +
      '<div data-f="shelf"><div class="sk-lab">Opened</div><div class="ui-chips" id="pf-open">' + [['new', 'Not yet'], ['today', 'Today'], ['other', 'Another day']].map(function (x) { var on = x[0] === 'new' ? p.status === 'new' : x[0] === 'today' ? p.status !== 'new' && p.opened === today() : p.status !== 'new' && p.opened && p.opened !== today(); return '<button type="button" class="ui-chip' + (on ? ' on' : '') + '" data-op="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (p.status !== 'new' && p.opened && p.opened !== today() ? '<input class="ui-input" type="date" id="pf-od" value="' + p.opened + '" max="' + today() + '" style="margin-top:10px">' : '') +
      '<div class="sk-lab">Use within, once open</div><div class="ui-chips" id="pf-pao">' + [3, 6, 12, 24].map(function (m) { return '<button type="button" class="ui-chip' + (p.pao === m ? ' on' : '') + '" data-pao="' + m + '">' + m + ' months</button>'; }).join('') + '<button type="button" class="ui-chip' + (!p.pao ? ' on' : '') + '" data-pao="0">Not sure</button></div>' +
      '<p class="sk-explain" style="margin:8px 0 0">It’s the little open jar on the pack, like 12M.</p>' +
      '<div class="sk-lab">Price (if you like)</div><input enterkeyhint="done" class="ui-input" id="pf-price" type="text" inputmode="decimal" maxlength="7" placeholder="£" value="' + (p.price == null ? '' : esc(p.price)) + '"></div>' +
      (!p.isNew ? '<button class="ui-btn danger block" type="button" id="pf-del" style="margin-top:22px">Delete this product</button>' : '') + '<div style="height:20px"></div>';
    body.innerHTML = html; sc.scrollTop = y;
    $$('[data-ty]', body).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-ty'), T = TYPES[k], was = TYPES[p.type]; if (!p.name || (was && p.name === was[0])) p.name = ''; p.type = k; if (p.isNew) { p.am = T[2] !== 'pm'; p.pm = T[2] !== 'am'; } renderPF(); }; });
    $('#pf-name').oninput = function () { p.name = this.value; };
    $('#pf-brand').oninput = function () { p.brand = this.value; };
    $('#pf-how').oninput = function () { p.how = this.value; };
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
    var out = { id: p.id || uid(), name: p.name.trim().slice(0, 40), brand: (p.brand || '').trim().slice(0, 30), type: p.type, act: p.act, am: p.am, pm: p.pm, days: p.days, start: p.start || today(), opened: p.status === 'new' ? null : (p.opened || today()), pao: p.pao || null, price: p.price, status: p.status, fin: p.fin || null, col: p.col || null, ing: p.ing || null, how: (p.how || '').trim().slice(0, 140) };
    var old = S.prods.filter(function (x) { return x.id === out.id; })[0];
    if (old) S.prods[S.prods.indexOf(old)] = out; else S.prods.push(out);
    save(); UI.close('sh-prod'); renderAll(); if (UI.top() === 'pd') renderProductPage();
    UI.toast(old ? 'Saved' : out.status === 'new' ? out.name + ' is on your shelf' : out.name + ' is in your ' + (out.am && out.pm ? 'morning and evening' : out.am ? 'morning' : 'evening'));
  };

  /* ---------- the skin diary ---------- */
  var EN = null;
  function openEntry(k, r) {
    var e = S.diary[k];
    EN = { k: k, r: r || (e && e.r) || null, c: e ? (e.c || []).slice() : [], f: e ? (e.f || []).slice() : [], z: e ? (e.z || []).slice() : [], note: e ? e.note || '' : '', ph: e && e.ph ? e.ph : null, had: !!e };
    renderEntry(); UI.sheet('sh-entry');
  }
  function renderEntry() {
    var e = EN, t = today(), body = $('#en-body'), sc = body.parentNode, y = sc.scrollTop;
    $('#en-t').textContent = e.k === t ? 'Your skin today' : nice(e.k, { weekday: 'long', day: 'numeric', month: 'short' });
    var html = '<div class="sk-lab" style="margin-top:6px">When</div><div class="ui-chips"><button type="button" class="ui-chip' + (e.k === t ? ' on' : '') + '" data-ek="' + t + '">Today</button><button type="button" class="ui-chip' + (e.k === addDays(t, -1) ? ' on' : '') + '" data-ek="' + addDays(t, -1) + '">Yesterday</button><button type="button" class="ui-chip' + (e.k < addDays(t, -1) ? ' on' : '') + '" data-ek="other">Another day</button></div>' + (e.k < addDays(t, -1) ? '<input class="ui-input" type="date" id="en-date" value="' + e.k + '" max="' + t + '" style="margin-top:10px">' : '') +
      '<div class="sk-lab">How is it?</div>' + faces(e.r, 'data-er') +
      '<div class="sk-lab">Anything you noticed</div><div class="ui-chips">' + CONC.map(function (c) { return '<button type="button" class="ui-chip' + (e.c.indexOf(c[0]) >= 0 ? ' on' : '') + '" data-ec="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      (e.c.indexOf('breakouts') >= 0 ? '<div class="sk-lab">Where? Tap as if looking in a mirror</div><div class="sk-mapedit">' + faceMap(e.z, { edit: true }) + '</div>' : '') +
      '<div class="sk-lab">What else went on</div><div class="ui-chips">' + FACT.filter(function (c) { return c[0] !== 'alcohol' || root.getAttribute('data-who') !== 'young' || e.f.indexOf(c[0]) >= 0; }).map(function (c) { return '<button type="button" class="ui-chip' + (e.f.indexOf(c[0]) >= 0 ? ' on' : '') + '" data-ef="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      (UI.on('photos') && host && typeof host.photo === 'function' ? '<div data-f="photos"><div class="sk-lab">A photo</div><button type="button" class="sk-photo" id="en-ph">' + (e.ph && e.ph.thumb ? '<img alt="" src="' + esc(e.ph.thumb) + '">Take another' : icon('camera') + 'Add a photo, to compare later') + '</button></div>' : '') +
      '<div class="sk-lab">A note</div><textarea class="ui-input" id="en-note" rows="3" maxlength="300" placeholder="Like a new cleanser, or a late night" style="height:auto;padding:12px 14px">' + esc(e.note) + '</textarea>' +
      (e.had ? '<button class="ui-btn danger block" type="button" id="en-del" style="margin-top:20px">Delete this day</button>' : '') + '<div style="height:20px"></div>';
    body.innerHTML = html; sc.scrollTop = y;
    $$('[data-ek]', body).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-ek'); EN.k = v === 'other' ? addDays(t, -2) : v; var old = S.diary[EN.k]; if (old && !EN.r) { EN.r = old.r; EN.c = (old.c || []).slice(); EN.f = (old.f || []).slice(); EN.z = (old.z || []).slice(); EN.note = old.note || ''; EN.ph = old.ph || null; EN.had = true; } renderEntry(); }; });
    var dt = $('#en-date'); if (dt) dt.onchange = function () { if (dt.value) { EN.k = dt.value > t ? t : dt.value; renderEntry(); } };
    $$('[data-er]', body).forEach(function (b) { b.onclick = function () { EN.r = +b.getAttribute('data-er'); renderEntry(); }; });
    $$('[data-ec]', body).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-ec'), i = EN.c.indexOf(k); if (i >= 0) EN.c.splice(i, 1); else EN.c.push(k); if (k === 'breakouts') renderEntry(); else b.classList.toggle('on', i < 0); }; });
    $$('[data-zone]', body).forEach(function (b) { b.addEventListener('click', function () { var z = b.getAttribute('data-zone'), i = EN.z.indexOf(z); if (i >= 0) EN.z.splice(i, 1); else EN.z.push(z); $$('[data-zone="' + z + '"]', body).forEach(function (q) { q.classList.toggle('on', i < 0); }); }); });
    $$('[data-ef]', body).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-ef'), i = EN.f.indexOf(k); if (i >= 0) EN.f.splice(i, 1); else EN.f.push(k); b.classList.toggle('on', i < 0); }; });
    $('#en-note').oninput = function () { EN.note = this.value; };
    var ph = $('#en-ph'); if (ph) ph.onclick = async function () { var r = null; try { r = await host.photo(); } catch (x) { r = null; } if (r && r.thumb) { EN.ph = { id: r.id || null, thumb: r.thumb }; renderEntry(); } };
    var d = $('#en-del'); if (d) d.onclick = function () { var k = EN.k, old = S.diary[k]; delete S.diary[k]; save(); UI.close('sh-entry'); renderAll(); UI.toast('Deleted', { undo: function () { S.diary[k] = old; save(); renderAll(); } }); };
  }
  $('#en-save').onclick = function () {
    if (!EN.r) { UI.need($('#en-body .sk-faces'), 'Pick how your skin is'); return; }
    S.diary[EN.k] = { r: EN.r, c: EN.c, f: EN.f, z: EN.c.indexOf('breakouts') >= 0 ? EN.z : [], note: (EN.note || '').trim(), ph: EN.ph };
    save(); UI.close('sh-entry'); renderAll(); UI.toast('Saved to your diary');
  };
  var CAL = new Date();
  function renderDiary() {
    var keys = Object.keys(S.diary).sort().reverse(), t = today(), html = '';
    if (!S.diary[t]) html += '<div class="sk-sec" style="margin-top:18px"><div class="sk-sh"><h2>How’s your skin today?</h2></div><div class="sk-check">' + faces(null, 'data-dq') + '</div></div>';
    if (keys.length) {
      html += '<div class="sk-sec"><div class="sk-cal" id="dy-cal"></div></div>';
      var shots = photoList();
      if (UI.on('photos') && shots.length >= 2) html += '<div class="ui-pad" data-f="photos" style="margin-top:14px"><button class="ui-btn tinted block" type="button" id="dy-cmp">' + icon('camera') + 'Compare two photos</button></div>';
      html += '<div class="sk-sec"><div class="sk-sh"><h2>Recent days</h2><span>' + keys.length + ' day' + (keys.length === 1 ? '' : 's') + '</span></div><div class="sk-plist">' + keys.slice(0, 14).map(function (k) { var e = S.diary[k], bits = (e.c || []).map(function (c) { return lbl(CONC, c) + (c === 'breakouts' && (e.z || []).length ? ' (' + zoneWords(e.z) + ')' : ''); }).concat((e.f || []).map(function (f) { return lbl(FACT, f); })); return '<button type="button" class="sk-ent" data-ent="' + k + '">' + face(e.r) + '<div><b>' + RATE[e.r] + '</b><small>' + esc(k === t ? 'Today' : k === addDays(t, -1) ? 'Yesterday' : nice(k, { weekday: 'short', day: 'numeric', month: 'short' })) + (bits.length ? ' · ' + esc(bits.join(', ')) : '') + '</small>' + (e.note ? '<p>' + esc(e.note) + '</p>' : '') + '</div>' + (e.ph && e.ph.thumb && UI.on('photos') ? '<img alt="" src="' + esc(e.ph.thumb) + '">' : '') + '</button>'; }).join('') + '</div></div>';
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
    var L = photoList(), keys = L.map(function (x) { return x.k; }), th = {}; L.forEach(function (x) { th[x.k] = x.thumb; });
    if (keys.length < 2) { $('#cmp-body').innerHTML = '<div class="ui-empty"><h2 class="ui-title3">Two photos to compare</h2><p class="ui-subhead">Add a photo to your diary on two different days.</p></div>'; return; }
    if (!CMP || keys.indexOf(CMP[0]) < 0 || keys.indexOf(CMP[1]) < 0) CMP = [keys[0], keys[keys.length - 1]];
    var fig = function (k) { return '<figure><img alt="" src="' + esc(th[k]) + '"><figcaption>' + esc(nice(k, { day: 'numeric', month: 'short' })) + '</figcaption></figure>'; };
    $('#cmp-body').innerHTML = '<div class="ui-head"><h1 class="ui-largetitle">Compare</h1><p class="ui-subhead">' + between(CMP[0], CMP[1]) + ' days apart</p></div><div class="sk-sec" style="margin-top:16px"><div class="sk-cmp">' + fig(CMP[0]) + fig(CMP[1]) + '</div></div><div class="sk-thumbs">' + keys.map(function (k) { return '<button type="button" data-ck="' + k + '" class="' + (k === CMP[0] ? 'a' : k === CMP[1] ? 'b' : '') + '"><img alt="" src="' + esc(th[k]) + '">' + esc(nice(k, { day: 'numeric', month: 'short' })) + '</button>'; }).join('') + '</div><p class="sk-explain">Tap a day to put it on the left; tap again to put it on the right. Same light and the same spot make the fairest comparison.</p>';
    $$('#cmp-body [data-ck]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-ck'); if (k === CMP[0]) CMP = [CMP[1], k]; else CMP = [k, CMP[1]]; if (CMP[0] > CMP[1]) CMP.reverse(); renderCmp(); }; });
  }

  /* ---------- insights ---------- */
  function renderInsights() {
    var t = today(), days = [], amD = 0, pmD = 0, amN = 0, pmN = 0;
    for (var i = 0; i < 30; i++) { var k = addDays(t, -i); if (k < firstDay()) break; days.push(k); if (steps(k, 'am').length) { amN++; if (full(k, 'am')) amD++; } if (steps(k, 'pm').length) { pmN++; if (full(k, 'pm')) pmD++; } }
    $('#in-sub').textContent = days.length ? 'Your last ' + days.length + ' day' + (days.length === 1 ? '' : 's') : '';
    var html = '';
    if (!S.prods.length && !S.checks.length) { $('#in-body').innerHTML = '<div class="ui-empty"><div class="mark">' + icon('chart') + '</div><h2 class="ui-title3">Progress starts with a routine</h2><p class="ui-subhead">Tick off your steps and note your skin, and this fills up.</p></div>'; return; }
    // selfies kept from before: the pictures and their days, never a level or a score
    var OLD = S.checks.filter(function (c) { return c.thumb || c.sum; }).slice(-8);
    if (OLD.length) html += '<div class="sk-sec" style="margin-top:18px"><div class="sk-sh"><h2>Earlier selfies</h2><span>' + S.checks.length + '</span></div><div class="sk-thumbs">' + OLD.map(function (c) { return '<button type="button" data-ck="' + c.id + '" aria-label="The selfie from ' + esc(nice(c.d, { day: 'numeric', month: 'long' })) + '"><img alt="" src="' + esc(c.thumb || dataSvg(portrait(0))) + '">' + esc(nice(c.d, { day: 'numeric', month: 'short' })) + '</button>'; }).join('') + '</div></div>';
    if (S.prods.length) html += '<div class="sk-sec" style="margin-top:' + (OLD.length ? 26 : 18) + 'px"><div class="sk-rings"><div><div class="ui-ring" data-ring="' + (amN ? amD / amN : 0) + '" data-col="var(--am)"><div>' + (amN ? Math.round(amD / amN * 100) + '%' : '–') + '</div></div><b>Mornings</b><small>' + amD + ' of ' + amN + ' days</small></div><div><div class="ui-ring" data-ring="' + (pmN ? pmD / pmN : 0) + '" data-col="var(--pm)"><div>' + (pmN ? Math.round(pmD / pmN * 100) + '%' : '–') + '</div></div><b>Evenings</b><small>' + pmD + ' of ' + pmN + ' days</small></div></div></div>';
    if (S.prods.length) html += '<div class="sk-sec"><div class="sk-sh"><h2>Days you kept it up</h2></div><div class="sk-cal" id="in-cal"></div></div>';
    var ks = Object.keys(S.diary).filter(function (k) { return k > addDays(t, -60); });
    if (UI.on('diary') && ks.length) {
      var cnt = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }; ks.forEach(function (k) { cnt[S.diary[k].r]++; });
      html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>Your skin</h2><span>' + ks.length + ' days noted</span></div><div class="sk-dist">' + [5, 4, 3, 2, 1].map(function (r) { var p = Math.round(cnt[r] / ks.length * 100); return '<div class="sk-dr">' + face(r, 'x') + '<span>' + RATE[r] + '</span><i><em style="width:' + p + '%;background:var(--s' + r + ')"></em></i><b>' + p + '%</b></div>'; }).join('') + '</div></div>';
      var help = [], avg = function (list) { return list.reduce(function (a, k) { return a + S.diary[k].r; }, 0) / list.length; };
      FACT.forEach(function (f) { var w = ks.filter(function (k) { return (S.diary[k].f || []).indexOf(f[0]) >= 0; }), wo = ks.filter(function (k) { return (S.diary[k].f || []).indexOf(f[0]) < 0; }); if (w.length >= 3 && wo.length >= 3) help.push([f[1], avg(w) - avg(wo), w.length]); });
      var after = ks.filter(function (k) { return full(addDays(k, -1), 'pm'); }), skip = ks.filter(function (k) { return steps(addDays(k, -1), 'pm').length && !full(addDays(k, -1), 'pm'); });
      if (after.length >= 3 && skip.length >= 2) help.unshift(['The morning after your evening routine', avg(after) - avg(skip), after.length]);
      help = help.filter(function (h) { return Math.abs(h[1]) >= 0.25; }).sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); }).slice(0, 5);
      if (help.length) html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>What seems to matter</h2></div><div class="sk-help">' + help.map(function (h) { return '<div class="sk-hr"><span>' + esc(h[0]) + '<small>' + h[2] + ' days</small></span><b class="' + (h[1] > 0 ? 'up' : 'dn') + '">' + si(h[1] > 0 ? 'up' : 'down') + (h[1] > 0 ? 'Better days' : 'Worse days') + '</b></div>'; }).join('') + '</div><p class="sk-explain">How your skin was on those days, against the rest. A pattern, not proof.</p></div>';
      var zc = { forehead: 0, nose: 0, lcheek: 0, rcheek: 0, chin: 0, jaw: 0 }, zr = { forehead: 0, nose: 0, cheeks: 0, chin: 0, jaw: 0 }, zn = 0;
      var addZ = function (z) { if (!z || !z.length) return; zn++; z.forEach(function (q) { if (zc[q] != null) zc[q]++; }); ['forehead', 'nose', 'chin', 'jaw'].forEach(function (q) { if (z.indexOf(q) >= 0) zr[q]++; }); if (z.indexOf('lcheek') >= 0 || z.indexOf('rcheek') >= 0) zr.cheeks++; };
      ks.forEach(function (k) { var e = S.diary[k]; if ((e.c || []).indexOf('breakouts') >= 0) addZ(e.z); });
      if (zn >= 2) {
        var heat = {}, mx = 0; Object.keys(zc).forEach(function (q) { mx = Math.max(mx, zc[q]); }); Object.keys(zc).forEach(function (q) { heat[q] = mx ? zc[q] / mx : 0; });
        var zrows = Object.keys(zr).filter(function (q) { return zr[q]; }).sort(function (a, b) { return zr[b] - zr[a]; }), zlab = { forehead: 'Forehead', nose: 'Nose', cheeks: 'Cheeks', chin: 'Chin', jaw: 'Jawline' };
        html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>Where breakouts come up</h2><span>' + zn + ' days</span></div><div class="sk-where"><div>' + faceMap([], { heat: heat }) + '</div><div class="zl">' + zrows.slice(0, 4).map(function (q) { var p = Math.round(zr[q] / zn * 100); return '<div class="zr"><span>' + zlab[q] + '</span><span>' + p + '%</span><i><em style="width:' + p + '%"></em></i></div>'; }).join('') + '</div></div>' + (zrows.length ? '<p class="sk-explain">' + esc(ZHINT[zrows[0]]) + '</p>' : '') + '</div>';
      }
      var cc = {}; ks.forEach(function (k) { (S.diary[k].c || []).forEach(function (c) { cc[c] = (cc[c] || 0) + 1; }); });
      var top = Object.keys(cc).sort(function (a, b) { return cc[b] - cc[a]; }).slice(0, 4);
      if (top.length) html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>Noticed most</h2></div><div class="ui-figures">' + top.slice(0, 3).map(function (c) { return '<div class="ui-figure"><b>' + cc[c] + '</b><span>' + esc(lbl(CONC, c)) + '</span></div>'; }).join('') + '</div></div>';
    }
    var used = S.prods.filter(function (p) { return p.status !== 'new'; }).map(function (p) { var n = 0; days.forEach(function (k) { var d = S.done[k] || {}; if ((d.am || []).indexOf(p.id) >= 0) n++; if ((d.pm || []).indexOf(p.id) >= 0) n++; }); return [p, n]; }).filter(function (x) { return x[1]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3);
    if (used.length) html += '<div class="sk-sec"><div class="sk-sh"><h2>Used most</h2></div><div class="sk-plist">' + used.map(function (x) { return '<div class="sk-pr">' + bottle(x[0].type, x[0].col) + '<div><b>' + esc(x[0].name) + '</b><small>' + x[1] + ' time' + (x[1] === 1 ? '' : 's') + ' in ' + days.length + ' days</small></div></div>'; }).join('') + '</div></div>';
    var ef = UI.on('diary') ? effects() : [];
    if (ef.length) html += '<div class="sk-sec" data-f="diary"><div class="sk-sh"><h2>What seems to help</h2></div><div class="sk-plist">' + ef.map(function (x) { return '<button type="button" class="sk-pr" data-pp="' + x.p.id + '">' + bottle(x.p.type, x.p.col) + '<div><b>' + esc(x.p.name) + '</b><small>Good skin days: ' + Math.round(x.b * 100) + '% before, ' + Math.round(x.a * 100) + '% since</small></div><b class="sk-eff2' + (x.a > x.b ? '' : ' dn') + '">' + si(x.a > x.b ? 'up' : 'down') + '</b></button>'; }).join('') + '</div><p class="sk-explain">From your diary, in the weeks before and after you started each one. A pattern, not proof.</p></div>';
    $('#in-body').innerHTML = html + '<div style="height:16px"></div>';
    $$('#in-body [data-ck]').forEach(function (b) { b.onclick = function () { openCheckResult(b.getAttribute('data-ck')); }; });
    $$('#in-body [data-pp]').forEach(function (b) { b.onclick = function () { openProductPage(b.getAttribute('data-pp')); }; });
    $$('#in-body [data-ring]').forEach(function (rg) { UI.ring(rg, +rg.getAttribute('data-ring'), 96, 10, rg.getAttribute('data-col')); });
    if ($('#in-cal')) UI.calendar($('#in-cal'), { month: new Date(), mark: function (k) { if (k < firstDay() || k > t) return ''; var a = full(k, 'am'), b = full(k, 'pm'); return a && b ? 'both' : a || b ? 'half' : ''; } });
  }
  function firstDay() { var k = today(); S.prods.forEach(function (p) { if (p.start && p.start < k) k = p.start; }); Object.keys(S.done).forEach(function (d) { if (d < k) k = d; }); return k; }

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-skin').innerHTML = SKINS.map(function (s) { return '<button type="button" class="ui-chip' + (S.set.skin === s[0] ? ' on' : '') + '" data-skin="' + s[0] + '">' + s[0] + '</button>'; }).join('');
    $$('[data-skin]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-skin'); S.set.skin = S.set.skin === v ? '' : v; save(); renderSet(); }; });
    $('#st-conc').innerHTML = GOALS.map(function (g) { return '<button type="button" class="ui-chip' + (S.set.conc.indexOf(g[0]) >= 0 ? ' on' : '') + '" data-sc="' + g[0] + '">' + g[1] + '</button>'; }).join('');
    $$('[data-sc]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-sc'), i = S.set.conc.indexOf(v); if (i >= 0) S.set.conc.splice(i, 1); else S.set.conc.push(v); save(); renderSet(); }; });
    UI.sw($('#st-ease'), !!S.set.ease);
    UI.sw($('#st-preg'), !!S.set.preg);
  }
  $('#st-ease').onclick = function () { S.set.ease = !S.set.ease; save(); UI.sw(this, S.set.ease); };
  $('#st-preg').onclick = function () { S.set.preg = !S.set.preg; save(); UI.sw(this, S.set.preg); };
  $('#st-gp').onclick = function () { UI.sheet('sh-gp'); };
  $('#st-copy').onclick = function () {
    var t = today(), lines = [];
    ['am', 'pm'].forEach(function (w) { var list = S.prods.filter(function (p) { return p.status === 'use' && (w === 'am' ? p.am : p.pm); }).sort(order); lines.push(w === 'am' ? 'Morning' : 'Evening'); list.forEach(function (p, i) { lines.push((i + 1) + '. ' + (TYPES[p.type] || [''])[0] + ': ' + p.name + (p.brand ? ' (' + p.brand + ')' : '') + ((p.days || 'all') !== 'all' ? ', ' + schedText(p, t).toLowerCase() : '')); }); if (!list.length) lines.push('Nothing yet'); lines.push(''); });
    $('#tx-text').value = lines.join('\\n').trim(); UI.sheet('sh-text');
  };
  $('#tx-copy').onclick = function () { var ta = $('#tx-text'); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { UI.toast('Copied'); }, function () { UI.toast(ok ? 'Copied' : 'Select it and copy'); }); else UI.toast(ok ? 'Copied' : 'Select it and copy'); };
  $('#st-wipe').onclick = function () { var keep = JSON.stringify(S); S.prods = []; S.done = {}; S.diary = {}; S.checks = []; S.chat = []; save(); UI.pop(); renderAll(); UI.toast('Everything deleted', { undo: function () { S = JSON.parse(keep); save(); renderAll(); } }); };


  /* ---------- their skin, and what a routine needs for it ---------- */
  function prof() { return { type: S.set.skin || '', conc: (S.set.conc || []).slice(), preg: !!S.set.preg }; }
  var hasProf = function () { var P = prof(); return !!(P.type || P.conc.length); };
  function inUseActs(when) { var a = []; S.prods.forEach(function (p) { if (p.status === 'use' && (!when || (when === 'am' ? p.am : p.pm))) (p.act || []).forEach(function (x) { if (a.indexOf(x) < 0) a.push(x); }); }); return a; }
  function covered(g) {
    var n = NEEDS[g]; if (!n) return true;
    if (n[2][0] === 'eye') return S.prods.some(function (p) { return p.status === 'use' && p.type === 'eye'; });
    var acts = inUseActs(); return n[2].some(function (a) { return acts.indexOf(a) >= 0; });
  }
  // the step to add for something they want to work on, swapped for sensitive skin and pregnancy
  function stepFor(g) {
    var n = NEEDS[g]; if (!n) return null;
    var s = JSON.parse(JSON.stringify(n[3])), P = prof();
    if (s.act && s.act[0] === 'ret' && P.preg) s = { type: 'serum', name: 'Peptide serum', act: ['pep'] };
    if (s.act && s.act[0] === 'aha' && P.type === 'Sensitive') s = { type: 'exfoliant', name: 'PHA (a gentle acid)', act: ['pha'], am: false, days: [2, 6] };
    return s;
  }
  function mkStep(o) { var T = TYPES[o.type] || TYPES.serum; return Object.assign({ id: uid(), name: T[0], brand: '', type: o.type, act: [], am: T[2] !== 'pm', pm: T[2] !== 'am', days: 'all', start: today(), opened: null, pao: null, price: null, status: 'use' }, JSON.parse(JSON.stringify(o)), { why: undefined }); }
  function stepWhen(o) { var T = TYPES[o.type] || TYPES.serum; return { am: o.am !== undefined ? o.am : T[2] !== 'pm', pm: o.pm !== undefined ? o.pm : T[2] !== 'am' }; }
  function daysText(o) { var d = o.days || 'all'; if (d === 'ease') return 'Two nights a week to start'; if (Array.isArray(d)) return d.map(function (x) { return WD[x]; }).join(' and ') + ' nights'; return ''; }
  // a whole routine from their answers: the basics, then one step for each thing they want to work on
  function plan() {
    var P = prof(), out = [];
    var add = function (o, why) { var have = out.filter(function (x) { return x.name === o.name; })[0]; if (have) { if (why && have.why.indexOf(why) < 0) have.why.push(why); return; } out.push(Object.assign({ why: why ? [why] : [] }, o)); };
    var withAct = function (list) { return out.filter(function (x) { return list.indexOf((x.act || [])[0]) >= 0; })[0]; };
    add({ type: 'cleanser', name: 'Gentle cleanser' });
    P.conc.forEach(function (g) {
      var s = stepFor(g); if (!s) return;
      var w = NEEDS[g][0].toLowerCase(), a = (s.act || [])[0];
      // one exfoliating acid is plenty: a BHA also smooths texture
      if ((a === 'aha' || a === 'pha') && withAct(['bha'])) { withAct(['bha']).why.push(w); return; }
      if (a === 'bha' && withAct(['aha', 'pha'])) { var x = withAct(['aha', 'pha']); x.name = s.name; x.act = ['bha']; x.why.push(w); return; }
      add(s, w);
    });
    add({ type: 'moisturiser', name: P.type === 'Oily' ? 'Light gel moisturiser' : P.type === 'Dry' ? 'Rich moisturiser' : 'Moisturiser' });
    add({ type: 'spf', name: 'Sunscreen, SPF 30 or higher', pm: false });
    return out.sort(function (a, b) { return (TYPES[a.type] || TYPES.serum)[1] - (TYPES[b.type] || TYPES.serum)[1]; });
  }
  function whyText(o) {
    if (o.why && o.why.length) return 'For your ' + (o.why.length > 1 ? o.why.slice(0, -1).join(', ') + ' and ' + o.why[o.why.length - 1] : o.why[0]) + (daysText(o) ? ' · ' + daysText(o) : '');
    return o.type === 'spf' ? 'Every morning, whatever the weather' : o.type === 'cleanser' ? 'Morning and night, or just at night' : 'Morning and night';
  }
  // what is missing from the routine they have, for what they want to work on
  function gaps() {
    var out = [], seen = {};
    if (!S.prods.some(function (p) { return p.status === 'use' && p.type === 'spf' && p.am; })) out.push({ g: 'spf', t: 'Sunscreen every morning', say: 'The last step of the morning. The NHS says at least factor 30.', step: { type: 'spf', name: 'Sunscreen, SPF 30 or higher', pm: false } });
    prof().conc.forEach(function (g) { var s = stepFor(g); if (!s || covered(g) || seen[s.name]) return; seen[s.name] = 1; out.push({ g: g, t: 'For your ' + NEEDS[g][0].toLowerCase(), say: NEEDS[g][1], step: s }); });
    return out;
  }
  function addStep(o, msg) {
    var p = mkStep(o); delete p.why; S.prods.push(p); save(); renderAll();
    UI.toast(msg || (p.name + ' is in your ' + (p.am && p.pm ? 'morning and evening' : p.am ? 'morning' : 'evening')), { undo: function () { var i = S.prods.indexOf(p); if (i >= 0) S.prods.splice(i, 1); save(); renderAll(); if (UI.top() === 'sc') renderSC(); if (UI.top() === 'rt') renderRoutine(); } });
    return p;
  }

  /* ---------- reading an ingredients list ---------- */
  function titleCase(s) { return String(s).toLowerCase().replace(/(^|[\\s\\-(/])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function splitIng(txt) {
    var s = String(txt || '').replace(/\\r/g, '').replace(/^[\\s\\S]{0,60}?\\bingredients?\\s*[:\\-–]/i, '').replace(/\\bmay contain\\b[\\s\\S]*$/i, '').replace(/\\s*\\n\\s*/g, ', ');
    var out = [], cur = '', depth = 0;
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch === '(' || ch === '[') depth++;
      if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
      if ((ch === ',' || ch === '•' || ch === ';' || ch === '·') && !depth) { out.push(cur); cur = ''; } else cur += ch;
    }
    out.push(cur);
    return out.map(function (x) { return x.replace(/[*†‡]+/g, '').replace(/\\s+/g, ' ').replace(/^[\\s.]+|[\\s.]+$/g, '').trim(); }).filter(function (x) { return x && x.length < 90 && /[a-z]/i.test(x); }).slice(0, 80);
  }
  function matchIng(name) { var n = String(name).toLowerCase(); for (var i = 0; i < INGR.length; i++) if (INGR[i][0].test(n)) return INGR[i]; return null; }
  function analyse(list) {
    var P = prof(), found = [], acts = [], flags = { frag: [], eo: [], alc: [] }, filters = 0, helps = {};
    (list || []).forEach(function (raw, pos) {
      var x = matchIng(raw); if (!x) return;
      if (x[6] && pos >= x[6]) return; // this low down it's there to balance the formula, not to work on skin
      var nm = x[1] || titleCase(raw), fl = x[5] || '';
      if (fl === 'spf') { filters++; return; }
      if (fl === 'alc' && pos > 5) fl = '';
      if (fl && flags[fl] && flags[fl].indexOf(nm) < 0) flags[fl].push(nm);
      if (x[3] && acts.indexOf(x[3]) < 0) acts.push(x[3]);
      (x[4] || []).forEach(function (g) { if (P.conc.indexOf(g) >= 0) { helps[g] = helps[g] || []; if (helps[g].indexOf(nm) < 0) helps[g].push(nm); } });
      if (nm !== 'Water' && !found.some(function (f) { return f.n === nm; })) found.push({ n: nm, say: fl === '' && x[5] === 'alc' ? 'A small amount, low down the list.' : x[2], raw: raw, pos: pos, flag: fl, act: x[3] || '', good: (x[4] || []).some(function (g) { return P.conc.indexOf(g) >= 0; }) });
    });
    if (filters) found.push({ n: 'Sunscreen filters', say: filters + ' UV filter' + (filters === 1 ? '' : 's') + ': it protects from the sun.', raw: '', pos: 99, flag: '', act: '', good: false });
    var why = [], sens = P.type === 'Sensitive', dryT = P.type === 'Dry';
    var has = function (re) { return found.some(function (f) { return re.test(f.n); }); };
    if (P.preg && acts.indexOf('ret') >= 0) why.push(['bad', 'Not for now', 'The advice is to avoid retinoids in pregnancy, to be on the safe side. Ask your midwife, GP or pharmacist, also if you’re breastfeeding.']);
    Object.keys(helps).forEach(function (g) { why.push(['good', 'Often used for ' + NEEDS[g][0].toLowerCase(), helps[g].join(', ')]); });
    var hold = /Hyaluronic|Glycerin|Ceramides|Squalane|Shea|Urea|Panthenol/, soft = /Centella|Panthenol|Oat|Allantoin|Ceramides|Aloe|Beta-glucan/, named = function (re) { return found.filter(function (f) { return re.test(f.n); }).map(function (f) { return f.n; }).slice(0, 3).join(', '); };
    if (dryT && has(hold) && !helps.dry) why.push(['good', 'Moisturising, for dry skin', named(hold)]);
    if (sens && has(soft)) why.push(['good', 'Often in products for sensitive skin', named(soft)]);
    if (flags.frag.length) why.push(['warn', 'Has a scent', 'Some people are allergic to fragrance. (' + flags.frag.slice(0, 3).join(', ') + ')']);
    else if (found.length) why.push(['good', 'No scent we know of', 'None of the scents we know are on its list.']);
    if (flags.eo.length) why.push(['warn', 'Essential oils', 'Some people are allergic to these. (' + flags.eo.slice(0, 3).join(', ') + ')']);
    if (flags.alc.length) why.push(['warn', 'Drying alcohol near the top', 'It can dry the skin.']);
    if (sens && acts.some(function (a) { return ['ret', 'aha', 'bha', 'bp'].indexOf(a) >= 0; })) why.push(['warn', 'A strong active', 'Try it on a small patch first, and ease it in.']);
    var tags = [];
    tags.push(flags.frag.length ? ['warn', 'Fragrance'] : ['good', 'No scent we know of']);
    tags.push(flags.alc.length ? ['warn', 'Drying alcohol'] : ['good', 'No drying alcohol']);
    if (flags.eo.length) tags.push(['warn', 'Essential oils']);
    if (filters) tags.push(['good', 'Sun protection']);
    if (acts.indexOf('ret') >= 0) tags.push(['', 'Has a retinoid']);
    return { found: found, acts: acts, flags: flags, filters: filters, why: why, tags: tags };
  }
  function guessType(name, kind, an) {
    if (kind && TYPES[kind]) return kind;
    var n = String(name || '').toLowerCase();
    var R = [[/cleansing (oil|balm)|cleanser|face wash|\\bwash\\b|foam|micellar/, 'cleanser'], [/\\bspf\\b|sunscreen|sun cream|sun fluid|sunblock|\\buv\\b/, 'spf'], [/exfoliant|exfoliat|\\bpeel\\b|\\baha\\b|\\bbha\\b|acid toner/, 'exfoliant'], [/toner|tonic|\\bmist\\b/, 'toner'], [/essence/, 'essence'], [/\\beye\\b/, 'eye'], [/mask|masque/, 'mask'], [/retinol|retinal|treatment|\\bspot\\b/, 'treatment'], [/serum|ampoule|booster|drops/, 'serum'], [/face oil|facial oil|\\boil\\b/, 'oil'], [/moistur|cream|lotion|balm|emulsion|\\bgel\\b/, 'moisturiser']];
    for (var i = 0; i < R.length; i++) if (R[i][0].test(n)) return R[i][1];
    if (an) { if (an.filters) return 'spf'; if (an.acts.indexOf('ret') >= 0) return 'treatment'; if (an.acts.indexOf('aha') >= 0 || an.acts.indexOf('bha') >= 0) return 'exfoliant'; }
    return 'serum';
  }
  // which of their products this one shouldn't share a routine with
  function routineClashes(acts, when) {
    if (!acts.length) return [];
    var me = { id: '__me', act: acts }, out = [];
    (when ? [when] : ['am', 'pm']).forEach(function (w) {
      var others = S.prods.filter(function (p) { return p.status === 'use' && (w === 'am' ? p.am : p.pm); });
      others.forEach(function (o) { clashes([me, o], w).forEach(function (c) { if (c[0].indexOf('morning') < 0 && !out.some(function (x) { return x[0] === o.name; })) out.push([o.name, c[1]]); }); });
    });
    return out;
  }
  function whenFor(acts) { if (acts.indexOf('ret') >= 0 || acts.indexOf('aha') >= 0 || acts.indexOf('bha') >= 0 || acts.indexOf('pha') >= 0) return 'pm'; if (acts.indexOf('vitc') >= 0) return 'am'; return ''; }
  function analysisHtml(an, compact) {
    var html = '';
    // said in words, with what it is read from: it was a match out of 100, from a sum of ours that no source gives (22 December 2026)
    if (hasProf()) html += '<p class="sk-explain" style="margin:16px var(--side) 0">From its ingredients, next to what you told us: ' + esc((prof().type ? prof().type.toLowerCase() + ' skin' : 'your skin') + (prof().conc.length ? ', working on ' + prof().conc.map(function (g) { return NEEDS[g] ? NEEDS[g][0].toLowerCase() : ''; }).filter(Boolean).join(', ') : '')) + '. It isn’t a test of the product.</p>';
    else html += '<button type="button" class="sk-askprof" data-prof>' + icon('person') + '<span><b>Set it next to your skin</b><small>Add your skin type and what you’re working on</small></span>' + icon('forward') + '</button>';
    html += '<div class="sk-tags">' + an.tags.map(function (t) { return '<span class="' + t[0] + '">' + (t[0] === 'good' ? icon('check') : '') + esc(t[1]) + '</span>'; }).join('') + '</div>';
    var why = an.why.filter(function (w) { return w[0] !== 'note' || !compact; });
    if (why.length) html += '<div class="sk-sec" style="margin-top:16px"><div class="sk-why">' + why.slice(0, compact ? 4 : 8).map(function (w) { return '<div class="sk-wy"><span class="dot ' + w[0] + '">' + (w[0] === 'good' ? icon('check') : w[0] === 'bad' ? icon('x') : si('bang')) + '</span><span><b>' + esc(w[1]) + '</b><span>' + esc(w[2]) + '</span></span></div>'; }).join('') + '</div></div>';
    if (an.found.length) {
      var rows = an.found.slice(0).sort(function (a, b) { return (b.act ? 2 : 0) + (b.good ? 1 : 0) + (b.flag ? 1 : 0) - ((a.act ? 2 : 0) + (a.good ? 1 : 0) + (a.flag ? 1 : 0)) || a.pos - b.pos; });
      html += '<div class="sk-sec"><div class="sk-sh"><h2>What’s in it</h2><span>' + an.found.length + ' we know</span></div><div class="sk-alist">' + rows.slice(0, compact ? 6 : 40).map(function (f) { return '<div class="sk-ar"><b>' + esc(f.n) + (f.flag ? ' <em class="fl">' + (f.flag === 'alc' ? 'Drying' : 'Scent') + '</em>' : f.good ? ' <em class="gd">For you</em>' : '') + '</b><span>' + esc(f.say) + '</span></div>'; }).join('') + '</div>' + (compact && rows.length > 6 ? '<div class="ui-pad" style="margin-top:10px"><button class="ui-btn gray block sm" type="button" data-allin>See all ' + rows.length + '</button></div>' : '') + '</div>';
    } else html += '<p class="sk-explain" style="margin-top:16px">None of these are ingredients we know yet. Check the list is complete, from the first ingredient to the last.</p>';
    return html;
  }

  /* ---------- checking a product ---------- */
  var CK = { pid: null, text: '', busy: false };
  var canSnap = function () { return !!(host && typeof host.photo === 'function' && typeof host.ai === 'function'); };
  function openCheck(pid) { CK = { pid: pid || null, text: '', busy: false }; renderCheckSheet(); UI.sheet('sh-chk'); }
  function renderCheckSheet() {
    var p = CK.pid ? S.prods.filter(function (x) { return x.id === CK.pid; })[0] : null;
    $('#ck-t').textContent = p ? 'Its ingredients' : 'Check a product';
    var html;
    if (CK.busy) html = '<div class="sk-reading"><span class="sk-busy"><i></i><i></i><i></i></span><b>Reading the ingredients</b><small>This takes a few seconds</small></div>';
    else {
      html = '<p class="sk-explain" style="margin:4px 0 14px">' + (p ? 'Add ' + esc(p.name) + '’s ingredients to see what’s in it, next to your skin type.' : 'See what’s in it, next to your skin type, before you buy it or while it’s on your shelf.') + '</p>';
      if (canSnap()) html += '<button type="button" class="sk-snap" id="ck-snap"><span class="ic">' + icon('camera') + '</span><span><b>Take a photo of the ingredients</b><small>On the back of the pack, usually starting with Aqua or Water</small></span></button><p class="sk-explain" style="margin:8px 0 0">Claude reads the photo, and Anthropic deletes it within 30 days. A list you paste is read on this phone.</p><div class="sk-or"><span>or paste them</span></div>';
      else html += '<div class="sk-lab" style="margin-top:0">Paste the ingredients</div>';
      html += '<textarea class="ui-input" id="ck-text" rows="6" maxlength="4000" placeholder="Aqua, Glycerin, Niacinamide…" style="height:auto;min-height:132px;padding:12px 14px;font:400 15px/21px var(--ui-font)">' + esc(CK.text) + '</textarea><button class="ui-btn block" type="button" id="ck-go" style="margin-top:12px">Check it</button><div style="height:12px"></div>';
    }
    $('#ck-body').innerHTML = html;
    var tx = $('#ck-text'); if (tx) tx.oninput = function () { CK.text = tx.value; };
    var go = $('#ck-go'); if (go) go.onclick = function () { var list = splitIng(CK.text); if (list.length < 2) { UI.need($('#ck-text'), 'Paste the list of ingredients, separated by commas'); return; } checked({ ing: list }); };
    var sn = $('#ck-snap'); if (sn) sn.onclick = snapIngredients;
  }
  async function snapIngredients() {
    var ph = null; try { ph = await host.photo(); } catch (e) { ph = null; } if (!ph) return;
    CK.busy = true; renderCheckSheet();
    // the one named job that reads a list off a pack. What the product is called and what kind it is are the person's to say.
    var a = null; try { a = await host.ai('', { job: 'read', what: 'ingredients', photo: ph }); } catch (e) { a = null; }
    CK.busy = false; renderCheckSheet();
    if (a && a.no) { UI.toast(a.no); return; }
    var list = a && (a.lines || a.ingredients) || []; list = (Array.isArray(list) ? list : []).map(String).join(', '); list = splitIng(list);
    if (!a) { UI.toast('Nothing was read. Try again, or paste them.'); return; }
    if (list.length < 3) { UI.toast('Couldn’t read the ingredients. Try a closer, sharper photo, or paste them.'); return; }
    checked({ ing: list, ai: true });
  }
  var PC = null, BYAI = '<p class="sk-explain">Read from your photo by AI, so it can be wrong. Check it against the pack.</p>';
  function checked(r) {
    var p = CK.pid ? S.prods.filter(function (x) { return x.id === CK.pid; })[0] : null;
    if (p) {
      var an = analyse(r.ing); p.ing = r.ing; if (r.ai) p.ingAi = true; else delete p.ingAi; an.acts.forEach(function (a) { if ((p.act || []).indexOf(a) < 0 && ACT.some(function (q) { return q[0] === a; })) (p.act = p.act || []).push(a); });
      save(); UI.close('sh-chk'); renderAll(); if (UI.top() === 'pd') renderProductPage(); UI.toast('Ingredients saved to ' + p.name); return;
    }
    PC = r; UI.close('sh-chk'); renderPC(); setTimeout(function () { UI.push('pc'); }, 220);
  }
  function renderPC() {
    var r = PC; if (!r) return;
    var an = analyse(r.ing), type = guessType(r.name, r.kind, an), T = TYPES[type];
    $('#pc-t').textContent = r.name || 'This product';
    var html = '<div class="sk-hero" style="background:' + T[3] + '33">' + bottle(type) + '<h1 class="ui-title1">' + esc(r.name || 'This product') + '</h1><p>' + esc([r.brand, T[0]].filter(Boolean).join(' · ')) + '</p></div>';
    html += analysisHtml(an, false) + (r.ai ? BYAI : '');
    var cl = routineClashes(an.acts, whenFor(an.acts));
    if (UI.on('clash') && S.prods.some(function (p) { return p.status === 'use'; })) html += '<div class="sk-sec" data-f="clash"><div class="sk-sh"><h2>With your routine</h2></div>' + (cl.length ? cl.map(function (c) { return '<div class="sk-note">' + si('warn') + '<span><b>Not with your ' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></span></div>'; }).join('') : '<div class="sk-note ok">' + icon('check') + '<span><b>Goes with what you use</b><span>Nothing in it clashes with your routine.</span></span></div>') + '</div>';
    html += '<details class="sk-full"><summary>Full list, as printed</summary><p>' + esc(r.ing.join(', ')) + '</p></details>';
    html += '<div class="sk-act"><button class="ui-btn block" type="button" id="pc-add">' + icon('add') + 'Add to my products</button><button class="ui-btn gray block" type="button" id="pc-again">Check another</button></div><p class="sk-explain">A guide to what’s in it, not medical advice. Try anything new on a small patch first.</p><div style="height:28px"></div>';
    $('#pc-body').innerHTML = html;
    $$('#pc-body [data-ring]').forEach(function (rg) { UI.ring(rg, +rg.getAttribute('data-ring'), 84, 9, rg.getAttribute('data-col')); });
    $$('#pc-body [data-prof]').forEach(function (b) { b.onclick = function () { renderSet(); UI.push('set'); }; });
    $('#pc-add').onclick = function () { openProduct(null, false, null, 'use'); Object.assign(PF, { name: r.name || '', brand: r.brand || '', type: type, act: an.acts.filter(function (a) { return ACT.some(function (q) { return q[0] === a; }); }), ing: r.ing, ingAi: r.ai || undefined }); var w = stepWhen({ type: type }); PF.am = w.am; PF.pm = w.pm; if ((an.acts.indexOf('ret') >= 0 || an.acts.indexOf('aha') >= 0 || an.acts.indexOf('bha') >= 0) && ['cleanser', 'mask', 'spf'].indexOf(type) < 0) { PF.am = false; PF.pm = true; } renderPF(); };
    $('#pc-again').onclick = function () { UI.pop(); setTimeout(function () { openCheck(null); }, 260); };
  }

  /* ---------- a photo for the diary, for them to compare (22 December 2026). It was a selfie the AI read area by area, with a score for
     adults. A phone's picture is no measure of anybody's skin, so that went, for every age: they say what they see, in the diary, and
     no photo of a face is sent anywhere from here ---------- */
  var canPhoto = function () { return UI.on('photos') && UI.on('diary') && !!(host && typeof host.photo === 'function'); };
  async function takePhoto() {
    var r = null; try { r = await host.photo(); } catch (e) { r = null; } if (!r || !r.thumb) return;
    openEntry(today()); EN.ph = { id: r.id || null, thumb: r.thumb }; renderEntry();
  }
  var zoneWords = function (z) { var n = []; z.forEach(function (q) { var w = q === 'lcheek' || q === 'rcheek' ? 'cheeks' : q === 'jaw' ? 'jawline' : q; if (n.indexOf(w) < 0) n.push(w); }); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || ''; };
  var SCID = null;
  function openCheckResult(id) { SCID = id; renderSC(); UI.push('sc'); }
  // a selfie from before then, as it was kept: the picture, its day and the sentence said about it. Its levels and scores stay where they
  // were saved and are not shown
  function renderSC() {
    var c = S.checks.filter(function (x) { return x.id === SCID; })[0]; if (!c) return;
    $('#sc-t').textContent = c.d === today() ? 'Today' : nice(c.d, { day: 'numeric', month: 'short' });
    $('#sc-body').innerHTML = '<div class="ui-head"><h1 class="ui-largetitle">Your photo</h1><p class="ui-subhead">' + esc(nice(c.d)) + '</p></div><img alt="Your selfie" src="' + esc(c.thumb || dataSvg(portrait(0))) + '" style="display:block;width:min(260px,64vw);aspect-ratio:3/4;object-fit:cover;border-radius:22px;margin:18px auto 0">' +
      (c.sum ? '<div class="sk-note" style="margin-top:18px"><span><b>What the app said then</b><span>' + esc(c.sum) + '</span></span></div>' : '') +
      '<p class="sk-explain" style="margin-top:14px">Photos aren’t read by AI here any more. This one stays on your phone until you delete it.</p>' +
      '<div class="sk-act">' + (photoList().length >= 2 && UI.on('photos') ? '<button class="ui-btn gray block" type="button" id="sc-cmp">' + icon('camera') + 'Compare photos</button>' : '') + '<button class="ui-btn danger block" type="button" id="sc-del">Delete this photo</button></div><div style="height:28px"></div>';
    var cm = $('#sc-cmp'); if (cm) cm.onclick = function () { var L = photoList(); CMP = [L[0].k, L[L.length - 1].k]; renderCmp(); UI.push('cmp'); };
    $('#sc-del').onclick = function () { var j = S.checks.indexOf(c); if (j < 0) return; S.checks.splice(j, 1); save(); UI.pop(); renderAll(); UI.toast('Photo deleted', { undo: function () { S.checks.splice(j, 0, c); save(); renderAll(); } }); };
  }
  function photoCard() {
    if (!canPhoto()) return '';
    var L = photoList(), last = L[L.length - 1];
    if (!last) return '<div class="sk-skin" data-f="photos"><div class="sk-skin-new"><img class="pt" alt="" src="' + dataSvg(portrait(0)) + '"><div><h3>A photo for your diary</h3><p>Same spot, same light, every week or two. Then put two side by side.</p><button class="ui-btn sm" type="button" id="t-check">' + icon('camera') + 'Take a photo</button></div></div></div>';
    var ago = between(last.k, today());
    return '<div class="sk-skin" data-f="photos"><button type="button" class="sk-skin-last" id="t-last"><img alt="" src="' + esc(last.thumb) + '"><span class="mid"><b>Your last photo</b><small>' + (ago === 0 ? 'Taken today' : ago === 1 ? 'Taken yesterday' : 'Taken ' + ago + ' days ago') + '</small><small class="w">' + (L.length >= 2 ? 'Compare it with your first' : 'See that day') + '</small></span>' + icon('forward').replace('class="ui-i"', 'class="ui-i chev"') + '</button>' +
      (ago >= 6 ? '<button type="button" class="sk-skin-again" id="t-check">' + icon('camera') + (ago >= 14 ? 'It’s been ' + Math.floor(ago / 7) + ' weeks. Take another' : 'It’s been a week. Take another') + '</button>' : '') + '</div>';
  }
  function photoList() {
    var by = {};
    Object.keys(S.diary).forEach(function (k) { var e = S.diary[k]; if (e.ph && e.ph.thumb) by[k] = { k: k, thumb: e.ph.thumb }; });
    S.checks.forEach(function (c) { if (c.thumb) by[c.d] = { k: c.d, thumb: c.thumb, check: c.id }; });
    return Object.keys(by).sort().map(function (k) { return by[k]; });
  }

  /* ---------- a routine, step by step ---------- */
  var PL = null, PLT = null;
  function openPlay(w) {
    var list = steps(SEL, w); if (!list.length) return;
    var tk = ticks(SEL, w), first = 0; for (var i = 0; i < list.length; i++) if (tk.indexOf(list[i].id) < 0) { first = i; break; }
    PL = { w: w, ids: list.map(function (p) { return p.id; }), i: first, end: 0, dur: 0, done: false };
    renderPlay(); UI.push('play');
  }
  function stopTimer() { if (PLT) { clearInterval(PLT); PLT = null; } }
  function setRing(el, frac) { var bar = el.querySelector('.bar'); if (!bar) return; var c = +bar.getAttribute('stroke-dasharray') || 0; bar.style.transition = 'stroke-dashoffset 260ms linear'; bar.style.strokeDashoffset = c * (1 - Math.max(0, Math.min(1, frac))); }
  function chime() { try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; var c = chime.c || (chime.c = new C()); [659.3, 987.8].forEach(function (f, i) { var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.16; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1); }); } catch (e) { /* no sound here */ } }
  function renderPlay() {
    stopTimer();
    if (!PL) return;
    var w = PL.w, tk = ticks(SEL, w), list = PL.ids.map(function (id) { return S.prods.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean);
    $('#play').classList.toggle('pm', w === 'pm');
    $('#pl-t').textContent = w === 'am' ? 'Morning' : 'Evening';
    var bar = '<div class="sk-pbar">' + list.map(function (p, i) { return '<i class="' + (tk.indexOf(p.id) >= 0 ? 'on' : '') + (i === PL.i && !PL.done ? ' now' : '') + '"></i>'; }).join('') + '</div>';
    var html;
    if (PL.done || !list.length) {
      var n = list.filter(function (p) { return tk.indexOf(p.id) >= 0; }).length, all = n === list.length && list.length, st = run().n;
      html = bar + '<div class="sk-pdone"><div class="burst">' + icon('check') + '</div><h2>' + (all ? (w === 'am' ? 'Morning done' : 'Evening done') : n + ' of ' + list.length + ' done') + '</h2><p>' + (all ? (st >= 2 ? st + ' days in a row. ' : '') + (w === 'am' ? 'Have a good day.' : 'Sleep well.') : 'The rest can wait. Every step counts.') + '</p>' +
        '<div class="sk-pdl">' + list.map(function (p) { var on = tk.indexOf(p.id) >= 0, T = TYPES[p.type] || TYPES.serum; return '<div class="sk-pdr' + (on ? '' : ' skip') + '">' + bottle(p.type, p.col) + '<span><b>' + esc(T[0]) + '</b><small>' + esc(p.name) + '</small></span><em>' + (on ? icon('check') : 'Skipped') + '</em></div>'; }).join('') + '</div></div><div class="sk-pacts one"><button class="ui-btn block" type="button" id="pl-home">Back to today</button></div>';
    } else {
      var p = list[PL.i], T = TYPES[p.type] || TYPES.serum, H = HOW[p.type] || HOW.serum, on = tk.indexOf(p.id) >= 0;
      var how = p.how ? p.how : H[0] + ((p.act || []).indexOf('ret') >= 0 && p.type !== 'treatment' ? ' Use it on dry skin.' : '');
      var wait = p.how ? 0 : H[1];
      html = bar + '<div class="sk-pstep">Step ' + (PL.i + 1) + ' of ' + list.length + '</div><div class="sk-part"><div class="art" style="background:' + (p.col || T[3]) + '30">' + bottle(p.type, p.col).replace('class="bt"', 'class="bt ui-bob"') + '</div><h2>' + esc(T[0]) + '</h2><div class="nm">' + esc(p.name === T[0] ? (p.brand || 'Your ' + T[0].toLowerCase()) : p.name) + '</div><p class="how">' + esc(how) + '</p>' +
        (wait ? '<div class="sk-timer"><div class="ui-ring" id="pl-ring" data-col="' + (w === 'am' ? 'var(--am)' : 'var(--pm)') + '"><div id="pl-left">' + (wait >= 60 ? Math.round(wait / 60) + ':00' : wait + 's') + '</div></div><button type="button" class="ui-btn gray sm" id="pl-time">' + icon('timer') + esc(H[2] || 'Start the timer') + '</button></div>' : '') + '</div>' +
        '<div class="sk-pacts"><button type="button" class="ui-btn gray" id="pl-back"' + (PL.i ? '' : ' disabled') + ' aria-label="Back a step">' + icon('back') + '</button><button type="button" class="ui-btn" id="pl-done">' + icon('check') + (on ? 'Done, next' : 'Done') + '</button><button type="button" class="ui-btn gray" id="pl-skip" aria-label="Skip this step">Skip</button></div>';
    }
    $('#pl-body').innerHTML = html;
    var home = $('#pl-home'); if (home) home.onclick = function () { UI.pop(); renderAll(); };
    var rg = $('#pl-ring'); if (rg) UI.ring(rg, 1, 92, 8, rg.getAttribute('data-col'));
    var nextOpen = function (from) { for (var j = from; j < list.length; j++) if (ticks(SEL, w).indexOf(list[j].id) < 0) return j; return -1; };
    var go = function (j) { if (j < 0 || j >= list.length) { PL.done = true; } else PL.i = j; renderPlay(); };
    var dn = $('#pl-done'); if (dn) dn.onclick = function () { var p = list[PL.i]; var d = S.done[SEL] = S.done[SEL] || { am: [], pm: [] }; d[w] = d[w] || []; if (d[w].indexOf(p.id) < 0) d[w].push(p.id); save(); if (SEL === today()) mile(); var j = nextOpen(PL.i + 1); if (j < 0) j = nextOpen(0); go(j); };
    var sk = $('#pl-skip'); if (sk) sk.onclick = function () { go(PL.i + 1 < list.length ? PL.i + 1 : -1); };
    var bk = $('#pl-back'); if (bk) bk.onclick = function () { if (PL.i > 0) go(PL.i - 1); };
    var tm = $('#pl-time'); if (tm) tm.onclick = function () {
      var p = list[PL.i], dur = (HOW[p.type] || HOW.serum)[1]; PL.end = Date.now() + dur * 1000; tm.disabled = true;
      PLT = setInterval(function () {
        var left = Math.max(0, PL.end - Date.now()), el = $('#pl-left'), r2 = $('#pl-ring'); if (!el || !r2 || UI.top() !== 'play') { stopTimer(); return; }
        var s = Math.ceil(left / 1000); el.textContent = s >= 60 ? Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2) : s + 's';
        setRing(r2, left / (dur * 1000));
        if (!left) { stopTimer(); chime(); el.textContent = 'Ready'; tm.innerHTML = icon('check') + 'Time’s up'; }
      }, 250);
    };
  }

  /*lines>*/
  // No box that asks an AI in the App Store version (lib/host.ts). What stands between two marks like these is not in the iPhone app at all
  // (vite.config.ts, 23 December 2026).
  /* ---------- asking about skin care: what is sent is the question they typed and nothing else (22 December 2026): not their skin type,
     their routine, their diary, that they are pregnant, or what they asked before ---------- */
  var canAsk = function () { return !!(host && typeof host.ai === 'function') && !document.documentElement.getAttribute('data-store'); };
  var ASKB = false;
  var SUGQ = ['What order should my products go in?', 'Can I use retinol and vitamin C together?', 'How long until a new product works?', 'What can help my breakouts?', 'Do I need sunscreen in winter?'];
  function openAsk() { renderAsk(); UI.sheet('sh-ask'); }
  function renderAsk() {
    var html = '<div class="sk-askin"><textarea enterkeyhint="send" class="ui-input" id="ak-q" rows="2" maxlength="400" placeholder="Ask a question about skin care"></textarea><button class="ui-btn" type="button" id="ak-go"' + (ASKB ? ' disabled' : '') + '>Ask</button></div>';
    if (!S.chat.length && !ASKB) html += '<div class="sk-lab">Try asking</div><div class="sk-sugs">' + SUGQ.map(function (q, i) { return '<button type="button" data-sq="' + i + '">' + esc(q) + '</button>'; }).join('') + '</div>';
    var pairs = [], cur = null;
    S.chat.forEach(function (m) { if (m.me) { cur = { q: m.t, a: null }; pairs.push(cur); } else if (cur) cur.a = m.t; });
    if (ASKB && pairs.length) pairs[pairs.length - 1].busy = true;
    if (pairs.length) html += '<div class="sk-chat">' + pairs.reverse().map(function (x) { return '<div class="sk-q">' + esc(x.q) + '</div>' + (x.busy ? '<div class="sk-a"><span class="sk-busy"><i></i><i></i><i></i></span></div>' : x.a != null ? '<div class="sk-a">' + esc(x.a) + '</div>' : ''); }).join('') + '</div>';
    html += '<p class="sk-explain" style="margin:16px 0 0">Only the question you type is sent to Claude, never your routine, your diary or your photos. Anthropic deletes what we send within 30 days. Written by AI, so it can be wrong. It isn’t medical advice: for a skin problem, ask a pharmacist or your GP.</p><div style="height:16px"></div>';
    $('#ak-body').innerHTML = html;
    $('#ak-clear').hidden = !S.chat.length || ASKB;
    var q = $('#ak-q'), go = $('#ak-go');
    go.onclick = function () { sendAsk(q.value); };
    q.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAsk(q.value); } };
    $$('#ak-body [data-sq]').forEach(function (b) { b.onclick = function () { sendAsk(SUGQ[+b.getAttribute('data-sq')]); }; });
  }
  async function sendAsk(q) {
    q = String(q || '').trim(); if (ASKB) return;
    if (!q) { UI.need($('#ak-q'), 'Type a question first'); return; }
    S.chat.push({ me: 1, t: q.slice(0, 400) }); ASKB = true; renderAsk();
    var a = null; try { a = await host.ai(q.slice(0, 400), { job: 'coach', about: 'skin care' }); } catch (e) { a = null; }
    ASKB = false;
    // its few sentences, one of ours when it was not asked, or words on their own (the old way)
    var t = typeof a === 'string' ? a : a && typeof a === 'object' ? (a.no || a.text || a.answer || '') : '';
    S.chat.push({ me: 0, t: t ? String(t).replace(/\\*\\*/g, '').slice(0, 1400) : await saidNo() ? 'Nothing was asked. Send it again when you want to.' : 'It couldn’t answer just now. Try again in a moment.' });
    S.chat = S.chat.slice(-30); save(); renderAsk();
  }
  /*<lines*/

  /* ---------- what seems to help: their skin before and after a product ---------- */
  function effects() {
    var out = [], t = today();
    S.prods.forEach(function (p) {
      if (!p.start || p.status === 'new' || between(p.start, t) < 10) return;
      var b = [], a = [];
      Object.keys(S.diary).forEach(function (k) { var d = between(p.start, k); if (d < 0 && d >= -28) b.push(S.diary[k].r); else if (d >= 7 && d <= 56) a.push(S.diary[k].r); });
      if (b.length < 4 || a.length < 4) return;
      var good = function (l) { return l.filter(function (r) { return r >= 4; }).length / l.length; }, gb = good(b), ga = good(a);
      if (Math.abs(ga - gb) < 0.15) return;
      out.push({ p: p, b: gb, a: ga });
    });
    return out.sort(function (x, y) { return Math.abs(y.a - y.b) - Math.abs(x.a - x.b); }).slice(0, 4);
  }
  var tipOff = 0;
  function tipToday() { var d = new Date(), n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); return TIPS[(n + tipOff) % TIPS.length]; }

  /* ---------- Sources: the pages the health facts here come from, each opened by our own page (host.open) ---------- */
  function openSources() {
    var H = window.host, go = !!(H && typeof H.open === 'function'), list = JSON.parse($('#ui-sources').textContent);
    $('#src-say').textContent = "The health facts here come from these pages, in our own shorter words. The rest is counted from what you log. Checked in December 2026.";
    $('#src-list').innerHTML = list.map(function (s) {
      var row = '<span class="ui-row-main"><span class="ui-row-title">' + esc(s.title) + '</span><span class="ui-row-sub">' + esc(s.by + '. ' + s.for) + '</span></span>';
      return go ? '<button class="ui-row" type="button" data-src="' + esc(s.id) + '">' + row + icon('forward', 'ui-chev') + '</button>' : '<div class="ui-row">' + row + '</div>';
    }).join('');
    $$('#src-list [data-src]').forEach(function (b) { b.onclick = function () { H.open(b.getAttribute('data-src')); }; });
    UI.sheet('sh-src');
  }
  $('#s-src').onclick = openSources;

  /* ---------- moving around ---------- */
  function tab(to) {
    if (UI.top() === to) { var sc = document.querySelector('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (to === 'today') renderToday(); else if (to === 'shelf') renderShelf(); else if (to === 'diary') renderDiary(); else renderInsights();
    UI.show(to);
  }
  function renderAll() { renderToday(); renderShelf(); renderDiary(); if (!$('#ins').hidden) renderInsights(); if (!$('#rt').hidden) renderRoutine(); if (!$('#sc').hidden) renderSC(); }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-si]').forEach(function (s) { s.outerHTML = si(s.getAttribute('data-si')); });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-tab')); }; });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { stopTimer(); UI.pop(); renderAll(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $('#sh-add').innerHTML = icon('add'); $('#sh-add').onclick = function () { openProduct(null, false, null, SEG === 'new' ? 'new' : 'use'); };
  $('#dy-add').innerHTML = icon('add');
  /*lines>*/
  $('#t-ask').innerHTML = icon('chat'); $('#t-ask').onclick = openAsk; $('#st-ask').hidden = $('#st-ask2').hidden = !canAsk(); $('#st-sent').hidden = !canSnap() && !canAsk();
  $('#ak-clear').onclick = function () { var keep = S.chat.slice(); S.chat = []; save(); renderAsk(); UI.toast('Cleared', { undo: function () { S.chat = keep; save(); renderAsk(); } }); };
  /*<lines*/
  $('#gp-body').innerHTML = '<p class="sk-explain" style="margin:4px 0 12px">This app gives general guidance. Ask a pharmacist or your GP if:</p><div class="sk-why">' + [
    ['Your spots are deep, painful or leaving scars', 'See your GP. They can prescribe stronger treatments than you can buy.'],
    ['You’ve tried treating spots and they aren’t getting better', 'A pharmacist can suggest something else, or see your GP.'],
    ['Your skin is hot, swollen and red', 'It can be a sign of infection. Redness can be harder to see on brown and black skin.'],
    ['A product makes your skin sting, swell or blister', 'Stop using it and ask a pharmacist.'],
    ['A mole changes size, shape or colour, or it’s painful, itchy, bleeding or crusty', 'See your GP.'],
    ['You’re pregnant or breastfeeding', 'Check any treatment with your midwife, GP or pharmacist first.'],
    ['Your skin is getting you down', 'Your GP can help with that too.']
  ].map(function (x) { return '<div class="sk-wy"><span class="dot warn">' + si('bang') + '</span><span><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></span></div>'; }).join('') + '</div><div class="sos">If your throat or tongue swells, or you find it hard to breathe, call 999. Outside the UK, call your local emergency number.</div><button class="sk-srcb" type="button" data-srcs>Sources</button><div style="height:16px"></div>';
  $('#gp-body [data-srcs]').onclick = function () { UI.close('sh-gp'); setTimeout(openSources, 240); };
  var lastDay = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (today() !== lastDay) { lastDay = today(); SEL = today(); } renderToday(); });
  try { renderAll(); } catch (e) { console.error(e); }
  UI.show('today');
})();
<\/script>
</body>
</html>
`;export{e as default};