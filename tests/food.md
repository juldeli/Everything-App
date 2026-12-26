# How close a photo of a meal is read

**26 December 2026.** Julian's dad photographed a meal of about 1,550 calories and was told 760.

Tried on 16 meals that were weighed (Nutrition5k, Google Research, CC BY 4.0: 124 to 950 calories each), by `supabase/functions/lab/food.ts`, once each:

| | All 16 together | Usual miss on one meal | Lowest | Cost a photo | Wait |
|---|---|---|---|---|---|
| Before | 15% too little | 35% (231 calories) | a third of the truth | 0.03 cents | 2.3 s |
| New words only | 7% too much | 41% | half | 0.04 cents | 3.0 s |
| **New words, thinks first (kept)** | 5% too much | 31% (171 calories) | half | 0.08 cents | 7.8 s |
| Sonnet, on 8 of them | 9% too much | 30% (Haiku on the same 8: 38%) | 61% | 0.9 cents | 4.2 s |

- Sonnet is ten times dearer for a small gain, so Haiku stays.
- What is written in words was right before and after: a Big Mac meal, a whole pizza, a burrito.
- The leading photo apps miss about a third too, nearly always too low (Healio, 4 August 2026). So the answer is always shown as a guess, with the amount one tap away.
- One run each on 16 meals: a change of a few points proves nothing.

**Bigger plates, the same day.** Photos from Wikimedia Commons, whose weight nobody knows, so this shows only which way the answer moved:

| | Before | Now |
|---|---|---|
| Spaghetti bolognese, a home plate | 556 | 870 |
| Spaghetti bolognese, a restaurant dish | 650 | 885 |
| Fish and chips | 1,126 | 1,214 |
| Chicken strips, fries and a beer | 1,313 | 1,467 |
| Tuna and egg salad | 558 | 737 |
| Caesar salad in a box | 750 (the salad and then its parts, counted twice) | 367 |

Oil, sauce and the size of the plate are counted now. A very full bowl can still come out low: the − and + beside the name are there for that.
