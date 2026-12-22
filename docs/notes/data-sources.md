# Where look-ups come from, and whether a paid app may use them

Read on each source's own pages on 22 December 2026 (row 1.13), with `curl`. "Paid app" means Everything once it has plans to buy. This is a careful reading, not a lawyer's. The look-ups are in `supabase/functions/net/index.ts` (every one of them in the iPhone app) and, on the web link only, `src/lib/net.ts`, `src/pieces/Brief.tsx` and `src/pieces/Tracker.tsx`.

**Two must be settled before plans can be bought: Open-Meteo and CoinGecko.** ESPN must stay out of the iPhone app, as it is.

| Source | What for | Licence, as it says itself | May a paid app use it? | What we do now |
|---|---|---|---|---|
| **Open-Meteo**: forecast, air quality, finding a town | weather, the morning brief | Data CC BY 4.0. The free service is for non-commercial use only, under 10,000 calls a day | **No, not the free service.** Its terms count an app with subscriptions as commercial, whether or not this person pays. A paid plan gives a key and another address (`customer-api.open-meteo.com`), same questions and answers. The price is not in the page's text, so not known here | Free service. Credited in the brief |
| **CoinGecko**: price of Bitcoin and others | money in the brief | Its own terms | **Not safely.** The way without a key, which we use, is for quick testing, about 5 calls a minute, and commercial licences come with a paid plan. A credit is required either way. The full terms page (`coingecko.com/en/api_terms`) refused this machine, so they are **not read** | No key. Named in the brief's own line of sources, not beside the price |
| **ESPN**: scores and tables | web link only | Disney's terms: personal, non-commercial; no copying by a program | **No.** | Not in the iPhone app. On the web link it is against those terms today as well |
| **Apple's App Store search** | web link only | Apple's terms: personal, non-commercial, no copying by a program; pictures only to promote the store's own things | **No, not for this.** | Off in the App Store version |
| **Open Food Facts** | foods and barcodes | Database: Open Database Licence. Contents: Database Contents Licence. Pictures: CC BY-SA | **Yes**, it says commercial use is allowed, with a credit; a database made from it has to be shared the same way. Asks for the app's name in each request (we send it) and for a short form saying how it is used | Credited in Calories. We keep answers for a short while and publish no database. Form: not sent, as far as the notes say |
| **Frankfurter**: exchange rates | Split, the brief | Free, no key, no quota | **Yes**, it says so, paid products included. Rates taken from one bank stay under that bank's terms. We ask its older address (`/v1`), which gives the European Central Bank's rates (from memory, not read there). The Bank allows free use with its name, but where its figures are in something sold, buyers must be told, before paying and each time, that they are free on its own site | Named in the brief's line of sources. **Split names nobody** |
| **Wikipedia** | news, facts, on this day | Text CC BY-SA, with a link or the authors | **Yes**, with the credit and the licence. Its interfaces want a named program (we send one) and are slowed for heavy use; a firm that needs more is sent to Wikimedia Enterprise | Credited in the brief. An app made with AI may not credit it: nothing checks |
| **Wikimedia Commons** | pictures | Each picture has its own free licence | **Yes**, with the maker's name and the licence, picture by picture | The credit comes with each picture |
| **Wikidata** | who is a person | CC0: no conditions | **Yes** | Nothing needed |
| **Open Library** | books | Claims no rights of its own over the data; others may have some | **Unclear.** It welcomes tools that help people find books, one search for one person. It asks not to be the engine of a busy commercial service. A small app looking up one book fits; a large one should ask (openlibrary@archive.org) | Credited in Books. We send our name and email |
| **Hacker News, through Algolia** | tech news in the brief | None found: the page is a program with no text to read, and Algolia's terms do not name it | **Could not tell.** The official Hacker News interface is another address, and its terms were not read either | Named in the brief's line of sources |
| **Free Dictionary API** | word meanings | Says it is free and always will be. No word on commercial use or on where its meanings come from | **Could not tell.** It runs on gifts and says its costs are a strain, so it may stop | **Named nowhere** in the brief |

## What to do, cheapest first

1. **Before plans are switched on:** either buy Open-Meteo's smallest plan (Julian's money) and move three addresses, or take weather out. While everything is free and has no adverts, its own examples allow the free service, but an app that is about to sell plans is close to the line: ask them (info@open-meteo.com).
2. **CoinGecko:** take the crypto line out of the brief. It is one row, and costs nothing. Or read the terms by hand in a browser first.
3. **Split:** add "Rates from the European Central Bank, free on ecb.europa.eu" beside the rate, and the same words in the brief.
4. **Hacker News and the dictionary:** write to both, or leave them out of what a plan pays for.
5. Fill in Open Food Facts' form (it is public: Julian's yes first).

Pages read: open-meteo.com/en/terms, /licence, /pricing; world.openfoodfacts.org/terms-of-use and openfoodfacts.github.io/openfoodfacts-server/api; frankfurter.dev; ecb.europa.eu (disclaimer); docs.coingecko.com (keyless public API, rate limits); foundation.wikimedia.org (Terms of Use); mediawiki.org (rate limits); wikidata.org (Licensing); openlibrary.org/developers/api and /licensing; hn.algolia.com/api; dictionaryapi.dev and its README; disneytermsofuse.com; apple.com (media services terms) and Apple's search interface guide.
