# Design themes (30 December 2026)

Julian, on a video of five design themes (https://www.tiktok.com/@charles.unemployed/video/7725154630820236565): "There are so many design themes out there that we can use, just researching is the barrier", then "u don't need to show me. Just ficking do them".

A theme is a look that changes letters, lines, corners and boxes, not only colours. It is the fourth look of 28 of our own apps (`THEMED` in `src/lib/ours.ts`); the theme itself is in `src/lib/themes.ts`. It is written into the page once, as the app is made (`wearTheme`, called by `themeModel`), so an app already on a phone never changes. Its font is the app's own font unless another is picked.

| Theme | Where it comes from | Seen, or only known |
|---|---|---|
| Swiss Poster | Swiss posters of the 1950s, Braun, Windows Phone's Metro | [Braun Audio](https://apps.apple.com/gb/app/braun-audio/id1489286563)'s store pictures seen (one rating, so no proof that people like it) |
| Control Panel | "Utilitarian" in the video; Nothing's black casing | [Nothing X](https://apps.apple.com/us/app/nothing-x/id1568033706), [(Not Boring) Habits](https://apps.apple.com/us/app/not-boring-habits/id1593891243) (Apple Design Award), store pictures seen |
| Magazine | Food and news magazines | [NYT Cooking](https://apps.apple.com/us/app/nyt-cooking-quick-tasty-meals/id911422904), 554,124 ratings, store pictures seen |
| Stone Room | "Japandi" in the video | [Oak](https://apps.apple.com/gb/app/oak-meditation-breathing/id1210209691), store pictures seen: near, not the same |
| Pebbles | "Biomorphic" in the video | [How We Feel](https://apps.apple.com/us/app/how-we-feel/id1562706384), round coloured shapes, store pictures seen |
| Station Signs | [Schiphol airport's signs](https://en.wikipedia.org/wiki/Benno_Wissing) by Benno Wissing | Read about, not from an app; Citymapper has big clear signs too, but in green |
| Typewriter | One width of letter, a white page, one blue mark | [iA Writer](https://apps.apple.com/us/app/ia-writer/id775737172), store pictures seen |

**Tried and left out:** Bauhaus (looked like any other look once on a real app), bento boxes (our own rules bar uneven boxes; it is also on the lists of AI signs), Water in Stone (brown water), Weight in Swiss (every kilo lost in warning red). Both apps keep the fourth look they had. Calories, our best app, was left as it is.

**Never:** another brand's name, logo or artwork. We take the way of designing.

**Checking:** `node scripts/themes-pages.mjs OUT` writes every themed app, dressed by the app's own code. Build each with `kit/build.py ... --demo` and look.
