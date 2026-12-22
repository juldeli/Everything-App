// The brand door (22 December 2026, rows 4.1 and 4.2 of tests/launch.md): in the App Store version a named app, game,
// character, club, company or person becomes plain words for the job before anything is written. The names are found by the
// read of the wish (wish.ts), which knows far more of them than any list; the plain parts are here: taking a name out of a
// text, and a list for when that read cannot be had, which is also a second look at what it says. No name is written down
// anywhere on the server, and nothing here asks Apple's store for one.
//
// Plain code, with no network and no Deno, so scripts/server-check.mjs can try it.
import { PLAINWORDS } from './names.ts';

/** A name as they typed it, and what it is in plain words ("a flashcards app"). */
export type Named = { name: string; is: string };

// Names that mean one thing only, by what they are. To add one: put it, in small letters, on the line that says what it is.
const LIST = `
a flashcards app: quizlet, anki, brainscape, noji, algo app, knowt, remnote, seneca learning
a language lessons app: duolingo, babbel, memrise, rosetta stone, busuu, lingodeer
a quiz game: kahoot, blooket, quizizz, gimkit
a food diary: my fitness pal, cal ai, lose it app, yazio, lifesum, nutracheck, cronometer
a weight plan: noom, weight watchers, slimming world, happy scale
a period tracker: my flo app, stardust app
a baby tracker: huckleberry, nara baby
a pregnancy guide: baby centre, emmas diary
a gym log: hevy, fitbod, jefit, stronglifts
a running log: strava, runkeeper, runna, nike run club
a beginner's running plan: couch to 5k
a workout timer: peloton, smart wod, tabata timer pro
a steps log: fitbit, garmin connect, google fit
a meditation app: insight timer
a mood diary: daylio
a habit tracker: habitica, habit kit, habitify, way of life app
a quitting counter: quittr, smoke free app
a fasting timer: body fast, fastic
a water tracker: waterllama, water minder, plant nanny
a sleep log: sleep cycle app, shut eye app, sleepwatch
a day planner: tiimo, timebloc, sunsama
a to-do list: todoist, tick tick, microsoft to do, wunderlist, any do
a task board: trello, jira, monday dot com
a notes and lists app: evernote, onenote, obsidian app, goodnotes, notability, google keep
a calendar: google calendar, outlook calendar, fantastical app
a budget: ynab, snoop app, spendee
a spending tracker: monzo, starling bank, revolut
a bill splitter: splitwise, tricount, splid, settle up app
a reading log: goodreads, story graph, bookly, bookmory
a films diary: letterboxd, imdb
a films list: netflix, disney plus, prime video, bbc iplayer
a music player: spotify, apple music, soundcloud
a song spotter: shazam
a videos app: youtube, tik tok
a photo diary: instagram, be real app, bereal
a photo messages app: snapchat, snap chat
a messages app: whatsapp, whats app, telegram app
a social network: facebook, linkedin, mastodon
an ideas board: pinterest
a questions board: reddit, quora
an AI chat: chat gpt, claude ai, google gemini, microsoft copilot, character ai
a design tool: canva, photoshop, figma
an online shop: ebay, etsy, shein, temu
a second-hand clothes app: vinted, depop
a takeaway app: deliveroo, uber eats
a taxi app: uber, bolt taxi
a holiday homes list: airbnb, booking dot com
a house hunting list: rightmove, zoopla
a journey planner: citymapper, google maps, trainline
a supermarket: tesco, sainsburys, asda, aldi, lidl, waitrose, morrisons
a shopping list: any list app, listonic
a recipe book: reci me, mealime, paprika app, samsung food, neat eat
a dating app: tinder, hinge app, bumble, grindr
a word guessing game: wordle
a word tiles game: scrabble, words with friends
a matching sweets game: candy crush
a block building game: minecraft
a battle game: fortnite, apex legends, league of legends, overwatch, valorant
a games world: roblox
a flying bird game: flappy bird
a falling blocks game: tetris
a maze game: pac man
a catapult game: angry birds
a village building game: clash of clans, clash royale
a monster collecting game: pokemon go, pokemon
a soldier game: call of duty, battlefield game
a city driving game: grand theft auto, gta 5, gta 6, gta v, gta vi
a football game: fifa, ea fc
a football manager game: football manager game
an American football game: retro bowl, madden nfl
a basketball game: dunk shot, nba 2k
a life building game: the sims
a cosy village game: animal crossing
a farm game: stardew valley, farmville
a detective board game: cluedo
a fantasy role-play game: dungeons and dragons, dungeons dragons
a tabletop battle game: warhammer
an endless runner game: subway surfers, temple run
a road crossing game: crossy road
a jumping blocks game: geometry dash
a cowboy game: red dead redemption
an adventure game: legend of zelda
a fast racing game: mario kart
a music timing game: guitar hero, beat saber
a pocket pet: tamagotchi
a cartoon mouse: mickey mouse, minnie mouse
a web-slinging hero: spider man
a masked hero: batman, iron man, captain america, deadpool
a flying hero: superman, wonder woman
a school of magic: harry potter, hogwarts
a yellow electric creature: pikachu
a jumping plumber: super mario
a fast blue hedgehog: sonic the hedgehog
a cartoon pig family: peppa pig
a small bear in a hat: paddington, winnie the pooh
a dark space lord: darth vader
a wise little alien: yoda, baby yoda
a space adventure: star wars, star trek
a cheerful sponge: sponge bob
a green ogre: shrek
a white cartoon cat: hello kitty
a secret agent: james bond
a great detective: sherlock holmes
an old wizard: gandalf, dumbledore
a fantasy world: lord of the rings, game of thrones
building bricks: lego
a football club in red and white: arsenal fc
a football club in red: liverpool fc, manchester united, man united, man utd
a football club in blue: chelsea fc, everton fc
a football club in sky blue: manchester city, man city
a football club in white: tottenham hotspur, real madrid, leeds united
a football club in blue and red: barcelona fc, fc barcelona, crystal palace fc
a football club in green and white: celtic fc
a football club in black and white: newcastle united, juventus
a football club in claret and blue: aston villa, west ham united
a basketball team in purple and gold: la lakers, los angeles lakers
a basketball team in red: chicago bulls
a baseball team: new york yankees
an American football team: dallas cowboys
a sports car maker: ferrari, lamborghini, porsche
a watch maker: rolex, omega watch, patek philippe
a sportswear maker: nike, adidas, gymshark
a phone maker: samsung galaxy
a pop singer: taylor swift, harry styles, ariana grande, justin bieber, ed sheeran, olivia rodrigo, sabrina carpenter
a singer: beyonce, billie eilish, rihanna, adele singer
a rapper: kanye west, travis scott, stormzy
a footballer: cristiano ronaldo, ronaldo, lionel messi, kylian mbappe, mbappe, erling haaland, haaland, jude bellingham, bukayo saka, marcus rashford, harry kane
a basketball player: lebron james, lebron, michael jordan, steph curry
a tennis player: serena williams, emma raducanu, roger federer
a racing driver: lewis hamilton, max verstappen
a nature presenter: david attenborough
a chef: gordon ramsay, jamie oliver, mary berry, nigella lawson
a fitness coach: joe wicks, chris bumstead
a businessman: elon musk, jeff bezos, bill gates, mark zuckerberg
an inventor: steve jobs
a former president: barack obama, donald trump
a politician: keir starmer, boris johnson, nigel farage, vladimir putin
a princess: kate middleton, meghan markle
a scientist: albert einstein
a celebrity: kim kardashian, kylie jenner, andrew tate
a video maker: mr beast, mrbeast, ksi, logan paul`;
/** Names that are also everyday words: they count only where the words round them say an app is meant ("like Calm"). */
const EVERYDAY = `
a meditation app: calm, balance
a period tracker: clue
a fasting timer: zero, window
a sleep log: rise, pillow
a focus timer: forest, flora
a habit tracker: streaks, fabulous
a gym log: strong
a day planner: structured, things, sorted
a photo a day app: be real
a budget: emma, plum
a subscriptions list: bobby, orbit
a recipe book: paprika, mob
a reading log: fable, bookmarks
a baby tracker: sprout
an adventure game: journey
a rapper: drake, future
a football club: chelsea, everton, celtic, liverpool, spurs, villa, rangers`;
/**
 * And names that are everyday words, school subjects or people's own names as well: "monopoly and oligopoly" became "a property board
 * game and oligopoly", and a chart for a daughter called Elsa one for "a snow queen" (22 December 2026). They count where an app is
 * meant, and when they are all that was asked for ("make me uno"). For the rest, the read of the wish knows which is meant.
 */
const BOTH = `
a meditation app: headspace
a period tracker: natural cycles, flo
an adventure game: zelda
a running log: map my run
a mood diary: daily bean
a quitting counter: i am sober
a task board: asana
a notes and lists app: notion
a videos app: twitch
a messages app: discord
an online shop: amazon
a takeaway app: just eat
a card game: uno
a property board game: monopoly
a find the impostor game: among us
a clever student: hermione
a snow queen: elsa
a cartoon puppy family: bluey
a fashion doll: barbie
an island explorer: moana
a football club in red and white: arsenal
a footballer: messi
a former president: trump
a king: king charles
a scientist: einstein`;
const parse = (t: string): Named[] =>
  t
    .trim()
    .split('\n')
    .flatMap((l) => {
      const [is, names] = l.split(/:\s*/);
      return names.split(/,\s*/).map((name) => ({ name, is }));
    });
export const KNOWN: Named[] = parse(LIST).sort((a, b) => b.name.length - a.name.length);
const ALONE: Named[] = parse(BOTH);
export const COMMON: Named[] = [...parse(EVERYDAY), ...ALONE];

const LETTER: Record<string, string> = { a: 'aàáâãäå', e: 'eèéêë', i: 'iìíîï', o: 'oòóôõöø', u: 'uùúûü', c: 'cç', n: 'nñ', y: 'yýÿ', s: 'sš', z: 'zž' };
const NOT = '(?![\\p{L}\\p{N}])';
/** The words of a name, in small letters without accents: MyFitnessPal is my, fitness, pal. */
const wordsOf = (name: string): string[] =>
  name
    .replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2') // MyFitnessPal
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9\u0370-\uffff]+/)
    .filter(Boolean)
    .slice(0, 6);
/** A name however they space it, write its accents or run it together: "my fitness pal" is MyFitnessPal too. */
function likeName(name: string): string {
  return wordsOf(name).map((w) => [...w.slice(0, 40)].map((c) => (LETTER[c] ? `[${LETTER[c]}]` : /[a-z0-9]/.test(c) ? c : c.replace(/[^\p{L}\p{N}]/gu, ''))).join('')).join('[^\\p{L}\\p{N}]{0,3}');
}
const compiled = new Map<string, RegExp | null>();
function patternOf(name: string): RegExp | null {
  if (!compiled.has(name)) {
    const core = likeName(name);
    // Only the name itself, with what may stand before it ("a quizlet", "the Fabulous app") and an owner's s after it. Never
    // a plain s: "canvas" is not two of Canva.
    if (compiled.size > 2000) compiled.clear();
    compiled.set(name, core.replace(/\[[^\]]*\]/g, 'x').length >= 2 ? new RegExp(`(^|[^\\p{L}\\p{N}])((?:an?|the|my|our|your|his|her|their|some|this|that)\\s+)?${core}(['\u2019]s|s['\u2019])?${NOT}`, 'giu') : null);
  }
  return compiled.get(name) || null;
}
// A long app's words are looked through for hundreds of names, so there is a quick look first: the text run together, letters
// and figures only. A name that is not in that cannot be in the text, and the slow look is only for the few that are.
let last = { text: '', flat: '' };
const flatOf = (text: string): string => {
  if (text !== last.text) last = { text, flat: text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '') };
  return last.flat;
};
const flats = new Map<string, string>();
const maybe = (text: string, name: string): boolean => {
  let f = flats.get(name);
  if (f === undefined) {
    if (flats.size > 4000) flats.clear();
    flats.set(name, (f = wordsOf(name).map((w) => w.slice(0, 40).replace(/[^\p{L}\p{N}]/gu, '')).join('')));
  }
  return !!f && flatOf(text).includes(f);
};
const has = (text: string, name: string): boolean => {
  if (!maybe(text, name)) return false;
  const re = patternOf(name);
  if (!re) return false;
  re.lastIndex = 0;
  return re.test(text);
};

/** The names on the lists that are in these words. An everyday word counts only as "like Calm", "the Calm app", "Calm clone". */
export function knownIn(text: string): Named[] {
  if (!text) return [];
  const out = KNOWN.filter((n) => has(text, n.name));
  const lines = text.toLowerCase().split('\n');
  for (const n of COMMON) {
    const near = lines.filter((l) => l.includes(n.name)).join('\n');
    if (!near) continue;
    const w = likeName(n.name);
    if (new RegExp(`(?:^|[^\\p{L}\\p{N}])(?:(?:like|copy|copy of|clone|clone of|version of|same as|similar to)\\s+(?:an?\\s+|the\\s+)?${w}|the\\s+${w}\\s+app|${w}\\s+(?:app\\s+)?clone|${w}\\s+(?:fc|afc))${NOT}`, 'iu').test(near) || (ALONE.includes(n) && new RegExp(`^\\s*(?:(?:make|build|give|get|play)\\s+(?:me\\s+)?)?(?:the\\s+)?${w}(?:\\s+(?:app|game|card game|board game))?[ .!]*(?:\\n|$)`, 'iu').test(text))) out.push(n);
  }
  return out;
}

/** The same words with each name in them said as what it is: "make me a quizlet for French" is "make me a flashcards app for French". */
export function takeOut(text: string, names: Named[]): string {
  let out = text;
  for (const n of [...names].sort((a, b) => b.name.length - a.name.length)) {
    const re = patternOf(n.name);
    if (!re) continue;
    re.lastIndex = 0;
    const is = n.is.trim() || 'an app';
    const bare = is.replace(/^(?:an?|the)\s+/i, '');
    out = out.replace(re, (_all, before: string, word = '', own = '') => {
      const theirs = /^(?:an?)\s+$/i.test(word) || !word ? is : word + bare; // "my quizlet" stays "my …"
      return before + theirs + (/['\u2019]/.test(own) ? '\u2019s' : '');
    });
  }
  return out === text ? text : out.replace(/\b(app|game|club|list|log|diary|tracker)(\s+\1\b)+/gi, '$1').replace(/\s{2,}/g, ' ').trim();
}
/** Whether any of these names is still in the words. */
export const stillIn = (text: string, names: Named[]): boolean => names.some((n) => has(text, n.name));

/** Old games that belong to nobody, under their plain names: never somebody's name, whatever the read says (row R47). */
const PUBLIC = new Set('chess|draughts|checkers|patience|solitaire|sudoku|snake|noughts and crosses|tic tac toe|pairs|snap|hangman|dominoes|backgammon|ludo|snakes and ladders|crossword|crosswords|word search|wordsearch|i spy|charades|bingo|marbles|hopscotch|dots and boxes|go fish|old maid|happy families|rummy|hearts|spades|bridge|whist|cribbage|mancala|nine mens morris|rock paper scissors|hide and seek|simon says'.split('|'));
export const isPublicGame = (name: string): boolean => PUBLIC.has(name.toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z]+/g, ' ').replace(/^(?:an? |the )?(?:game of )?/, '').replace(/ game $| game$/, '').trim());

/** A list of names as an AI gave it, made safe: at most twelve, each really in the words they typed, and not a plain kind of app. */
export function namesOf(v: unknown, typed: string): Named[] {
  const out: Named[] = [];
  for (const x of Array.isArray(v) ? v.slice(0, 20) : []) {
    const o = (x && typeof x === 'object' ? x : { name: x }) as Record<string, unknown>;
    const line = (y: unknown, max: number): string => String(y ?? '').replace(/[\u0000-\u001f<>{}[\]"\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
    const name = line(o.name, 60);
    if (name.length < 2 || out.some((n) => n.name.toLowerCase() === name.toLowerCase()) || !has(typed, name)) continue;
    // "water" or "to do list" is a kind of app, not a name, whatever the read says: taking it out would lose the wish.
    if (name === name.toLowerCase() && name.split(/\s+/).every((w) => PLAINWORDS.has(w.toLowerCase())) && !knownIn(typed).some((k) => k.name === name)) continue;
    const is = line(o.is, 60);
    out.push({ name, is: is && !has(is, name) ? is : '' });
    if (out.length >= 12) break;
  }
  return out;
}

/** The names a short wish holds when nobody could read it: those on the lists, or a wish that is little more than one name. */
export function namesAlone(typed: string): Named[] {
  const known = knownIn(typed);
  if (known.length) return known;
  const own = typed.replace(/^\s*(?:please\s+)?(?:can you\s+)?(?:make|build|create|give|copy|clone)\s+(?:me\s+)?(?:an?|the|my)?\s*/i, '').replace(/[.!?]+$/, '').trim();
  const words = own.toLowerCase().replace(/[^a-z0-9&'+ ]+/g, ' ').split(/\s+/).filter(Boolean);
  const cue = /(?:^|\s)(?:like|copy|copy of|clone of|version of)\s+(?:the\s+)?((?:[\p{L}\p{N}'+&-]+\s?){1,3}?)(?:\s+(?:app|game|but|for|with|without|that|and|in|on|from)\b|[,.]|$)/iu.exec(typed)?.[1]?.trim() || '';
  const odd = (t: string): boolean => !!t && !t.toLowerCase().split(/\s+/).every((w) => PLAINWORDS.has(w.replace(/[^a-z0-9]/g, '')));
  if (cue && odd(cue) && !/^(?:my|our|his|her|their|your|this|that)\s/i.test(cue)) return [{ name: cue, is: '' }];
  // One or two odd words and nothing else ("make me retro bowl") is a name; a plain description is not.
  return words.length > 0 && words.length <= 2 && words.every((w) => !PLAINWORDS.has(w)) && /^(?:make|build|create|copy|clone)\b/i.test(typed.trim()) ? [{ name: own, is: '' }] : [];
}
