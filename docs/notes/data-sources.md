# Where look-ups come from, and whether a paid app may use them

Read on each source's own pages on 22 December 2026 (row 1.13), with `curl`. "Paid app" means Everything once it has plans to buy. This is a careful reading, not a lawyer's. The look-ups are in `supabase/functions/net/index.ts` (every one of them in the iPhone app) and, on the web link only, `src/lib/net.ts`, `src/pieces/Brief.tsx` and `src/pieces/Tracker.tsx`.

In short:

- **Not allowed in a paid app as we use them: Open-Meteo's free service and CoinGecko without a key.** Both must be settled before plans can be bought. ESPN and Apple's store search are not allowed either, and are not in the iPhone app; they must stay out.
- **Unclear: Hacker News through Algolia, and Open Library** once we are busy.
- **Credits put right in 0.89.0:** the exchange rates in Split, and the dictionary.
- **Fine as it is:** Open Food Facts, Wikipedia, Wikimedia Commons, Wikidata.

| Source | What for | Licence, as it says itself | May a paid app use it? | What we do now | Link, all read 22 December 2026 |
|---|---|---|---|---|---|
| **Open-Meteo**: forecast, air quality, finding a town | weather, the morning brief | Data CC BY 4.0. The free service is for non-commercial use only, under 10,000 calls a day | **No, not the free service.** Its terms count an app with subscriptions as commercial, whether or not this person pays. A paid plan gives a key and another address (`customer-api.open-meteo.com`), same questions and answers. The page shows no price in its text; a post of its own from when plans began says $29 a month for a million calls, which may have changed | Free service. Credited in the brief | open-meteo.com/en/terms, /en/pricing |
| **CoinGecko**: price of Bitcoin and others | money in the brief | Its own terms | **Not safely.** The way without a key, which we use, is for quick testing, about 5 calls a minute, and commercial licences come with a paid plan. A credit is required either way. The full terms page (`coingecko.com/en/api_terms`) refused this machine, so they are **not read** | No key. Named in the brief's own line of sources, not beside the price | docs.coingecko.com/docs/keyless-public-api |
| **ESPN**: scores and tables | web link only | Disney's terms: personal, non-commercial; no copying by a program | **No.** | Not in the iPhone app. On the web link it is against those terms today as well | disneytermsofuse.com |
| **Apple's App Store search** | web link only | Apple's terms: personal, non-commercial, no copying by a program; pictures only to promote the store's own things | **No, not for this.** | Off in the App Store version | apple.com/legal, media services terms |
| **Open Food Facts** | foods and barcodes | Database: Open Database Licence. Contents: Database Contents Licence. Pictures: CC BY-SA | **Yes**, it says commercial use is allowed, with a credit; a database made from it has to be shared the same way. Asks for the app's name in each request (we send it) and for a short form saying how it is used | Credited in Calories. We keep answers for a short while and publish no database. Form: not sent, as far as the notes say | world.openfoodfacts.org/terms-of-use |
| **Frankfurter**: exchange rates | Split, the brief | Free, no key, no quota | **Yes**, it says so, paid products included. Rates taken from one bank stay under that bank's terms. We ask its older address (`/v1`), which gives the European Central Bank's rates (from memory, not read there). The Bank allows free use with its name, but where its figures are in something sold, buyers must be told, before paying and each time, that they are free on its own site | Named in the brief's line of sources. **Split names nobody** | frankfurter.dev; ecb.europa.eu, disclaimer |
| **Wikipedia** | news, facts, on this day | Text CC BY-SA, with a link or the authors | **Yes**, with the credit and the licence. Its interfaces want a named program (we send one) and are slowed for heavy use; a firm that needs more is sent to Wikimedia Enterprise | Credited in the brief. An app made with AI may not credit it: nothing checks | foundation.wikimedia.org, Terms of Use |
| **Wikimedia Commons** | pictures | Each picture has its own free licence | **Yes**, with the maker's name and the licence, picture by picture | The credit comes with each picture | the same, and on each picture |
| **Wikidata** | who is a person | CC0: no conditions | **Yes** | Nothing needed | wikidata.org, Licensing |
| **Open Library** | books | Claims no rights of its own over the data; others may have some | **Unclear.** It welcomes tools that help people find books, one search for one person. It asks not to be the engine of a busy commercial service. A small app looking up one book fits; a large one should ask (openlibrary@archive.org) | Credited in Books. We send our name and email | openlibrary.org/developers/licensing |
| **Hacker News, through Algolia** | tech news in the brief | None found for Algolia's copy: the page is a program with no text to read, and Algolia's terms do not name it. Hacker News has an official interface of its own at another address: open to all, no limit today, its papers under the MIT licence, and not a word against a paid app | **Unclear as we do it.** The official one looks safe | Named in the brief's line of sources | hn.algolia.com/api; github.com/HackerNews/API |
| **Free Dictionary API** | word meanings | Each answer says it: CC BY-SA 3.0, from Wiktionary, with the page's address in it. The service itself is free and always will be, it says | **Yes, with the credit**: "Wiktionary, CC BY-SA 3.0" and a link. It runs on gifts and says its costs are a strain, so it may stop | **Not credited.** Our server drops the licence and the address and says only "Free Dictionary API"; the brief names nobody | dictionaryapi.dev, and one of its own answers |

## What to do, cheapest first

1. **Before plans are switched on:** either buy Open-Meteo's smallest plan (Julian's money) and move three addresses, or take weather out. While everything is free and has no adverts, its own examples allow the free service, but an app that is about to sell plans is close to the line: ask them (info@open-meteo.com).
2. **CoinGecko:** take the crypto line out of the brief. It is one row, and costs nothing. Or read the terms by hand in a browser first.
3. **Done in 0.89.0. Split:** add "Rates from the European Central Bank, free on ecb.europa.eu" beside the rate, and the same words in the brief.
4. **Done in 0.89.0. The dictionary:** say "Wiktionary, CC BY-SA 3.0" under a meaning, with the link that comes with it. **Hacker News:** move to its own interface (one address in `supabase/functions/net/index.ts`), or leave tech news out of the iPhone app.
5. Fill in Open Food Facts' form (it is public: Julian's yes first).

## What is inside the app already, and not looked up

| What | Licence | May a paid app use it? | Credit |
|---|---|---|---|
| Fonts to pick from (`public/fonts`) | SIL Open Font License 1.1 | **Yes**, as part of an app; the licence travels with them | `LICENSE.txt` beside them. No screen names them, and none has to |
| 3D pictures of things (`public/kit3d`) | Microsoft's Fluent Emoji, MIT | **Yes** | `LICENSE.txt` beside them, which is what MIT asks for |
| Pictures of example apps (`public/gallery`) | our own screens | **Yes** | none |
| Health lines in our own apps | not copied: links to the NHS and others (`src/lib/sources.ts`) | **Yes**, links are free. Whether any sentence is the NHS's own word for word was not checked here | each app's Sources page |
| Answers, apps and texts from Claude | Anthropic's commercial terms | **Yes**, it is what we pay for (not read again here) | the AI-made mark, and the AI question |

Pages read: open-meteo.com/en/terms, /licence, /pricing; world.openfoodfacts.org/terms-of-use and openfoodfacts.github.io/openfoodfacts-server/api; frankfurter.dev; ecb.europa.eu (disclaimer); docs.coingecko.com (keyless public API, rate limits); foundation.wikimedia.org (Terms of Use); mediawiki.org (rate limits); wikidata.org (Licensing); openlibrary.org/developers/api and /licensing; hn.algolia.com/api; dictionaryapi.dev and its README; disneytermsofuse.com; apple.com (media services terms) and Apple's search interface guide.
