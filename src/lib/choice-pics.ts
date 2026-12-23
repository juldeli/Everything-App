// A small picture for every choice in the build (23 December 2026; Julian: "Visuals do a lot more, and make it a lot easier to
// make choices than text with a bunch of descriptions"). Written by tools/parts/choices.py: do not edit by hand.
//
// Two sets with one look, 118 x 83 points at 3x with nothing behind them, so each sits in any tile from 118 x 83 to
// 181 x 83 with object-fit: contain, on its tint or on the pale fill of a picked one:
// 1. the parts of our own ready-made apps (kit/models, ui-features), photographed from the page itself by tools/parts/shoot.py;
// 2. the icon words the AI picks from for its own choices (ui/icons.tsx), drawn by tools/parts/draw.py.
// The objects are Microsoft's Fluent Emoji, MIT: public/choices/LICENSE.txt. Nothing is loaded until a tile asks for it.

export type ChoicePic = {
  /** The address, for a light phone. */
  src: string;
  /** For a dark phone; the same as src where one picture does for both. */
  dark: string;
  /** The ground it lies on: light, dark. */
  tint: readonly [string, string];
};

/** The shadow under every one of them, as a CSS filter on the picture (never in the file, or two would not match). */
export const PIC_SHADOW = 'drop-shadow(0 2px 3px rgba(18, 20, 38, 0.2))';

// Each app's tint, then its parts; a part with * after it has a dark picture of its own.
const PARTS: Record<string, readonly [string, string, string]> = {
  flashcards: ['#e6e9ff', '#202449', 'notes*'],
  habits: ['#e2eeea', '#192c28', 'parts notes*'],
  calories: ['#fff0e5', '#462f20', 'snap* barcode* exercise'],
  periods: ['#fce7ec', '#41212b', 'temp*'],
  workouts: ['#e2eefd', '#192c45', 'lift body*'],
  journal: ['#e2f2ec', '#19332c', 'photo* lock*'],
  budget: ['#e6e8fa', '#1f2340', 'photo*'],
  weight: ['#e0f0ee', '#162f2f', 'pred* body*'],
  planner: ['#fdecec', '#43292b', 'ai* repeat*'],
  todo: ['#fae8e6', '#3f2222', 'repeat photos*'],
  meals: ['#e3f0e6', '#1c2f22', 'cook have'],
  water: ['#e2f0fa', '#193040', 'nut'],
  pregnancy: ['#fae9ee', '#3f252e', 'bump*'],
  shopping: ['#fce7e6', '#422122', 'photos*'],
  intervals: ['#ffeae5', '#462520', 'say'],
  chores: ['#fdeee0', '#442c19', 'photo*'],
  split: ['#e0f3ee', '#17342f', 'fx photo* repeat'],
  golf: ['#e1ece7', '#192923', 'gps*'],
  skincare: ['#f6e7ec', '#38212b', 'check*'],
};

const WORDS: Record<string, readonly [string, string, string]> = {
  chart: ['#e6effe', '#1f2d47', '*'],
  trend: ['#e2f5ed', '#1a372d', '*'],
  target: ['#ffe8ee', '#46232e', ''],
  calendar: ['#e6effe', '#1f2d47', ''],
  clock: ['#ffe8ee', '#46232e', ''],
  timer: ['#eeeaff', '#2c2649', ''],
  repeat: ['#e0f5f3', '#173636', ''],
  sun: ['#fff7e3', '#46391e', ''],
  moon: ['#eeeaff', '#2c2649', ''],
  bolt: ['#fff0e5', '#462f20', ''],
  list: ['#eeeaff', '#2c2649', '*'],
  check: ['#e2f5ed', '#1a372d', '*'],
  grid: ['#fff0e5', '#462f20', ''],
  layers: ['#eeeaff', '#2c2649', ''],
  filter: ['#e6effe', '#1f2d47', '*'],
  search: ['#e6effe', '#1f2d47', ''],
  book: ['#e6effe', '#1f2d47', ''],
  cards: ['#ffe8ee', '#46232e', '*'],
  pencil: ['#fff0e5', '#462f20', ''],
  keyboard: ['#eeeaff', '#2c2649', ''],
  question: ['#ffe8ee', '#46232e', ''],
  bulb: ['#fff7e3', '#46391e', ''],
  mic: ['#eeeaff', '#2c2649', ''],
  speaker: ['#e6effe', '#1f2d47', ''],
  image: ['#e2f5ed', '#1a372d', ''],
  camera: ['#eeeaff', '#2c2649', ''],
  flame: ['#fff0e5', '#462f20', ''],
  trophy: ['#fff7e3', '#46391e', ''],
  star: ['#fff7e3', '#46391e', ''],
  heart: ['#ffe8ee', '#46232e', ''],
  bell: ['#fff7e3', '#46391e', ''],
  flag: ['#ffe8ee', '#46232e', ''],
  person: ['#fff0e5', '#462f20', ''],
  people: ['#e6effe', '#1f2d47', ''],
  coin: ['#fff7e3', '#46391e', ''],
  wallet: ['#fff0e5', '#462f20', ''],
  tag: ['#fff7e3', '#46391e', ''],
  home: ['#fff0e5', '#462f20', ''],
  pin: ['#ffe8ee', '#46232e', ''],
  globe: ['#e2f5ed', '#1a372d', ''],
  leaf: ['#e2f5ed', '#1a372d', ''],
  drop: ['#e6effe', '#1f2d47', ''],
  cup: ['#fff0e5', '#462f20', ''],
  food: ['#e2f5ed', '#1a372d', ''],
  dumbbell: ['#e6effe', '#1f2d47', ''],
  bed: ['#e6effe', '#1f2d47', ''],
  music: ['#eeeaff', '#2c2649', ''],
  game: ['#eeeaff', '#2c2649', ''],
  upload: ['#ffe8ee', '#46232e', ''],
  download: ['#ffe8ee', '#46232e', ''],
  lock: ['#fff7e3', '#46391e', ''],
  shield: ['#e6effe', '#1f2d47', ''],
  sliders: ['#e0f5f3', '#173636', '*'],
  note: ['#fff0e5', '#462f20', ''],
  chat: ['#e6effe', '#1f2d47', '*'],
  eye: ['#eeeaff', '#2c2649', ''],
  sparkle: ['#fff0e5', '#462f20', ''],
  plus: ['#e6effe', '#1f2d47', ''],
  smile: ['#fff7e3', '#46391e', ''],
  shuffle: ['#ffe8ee', '#46232e', ''],
  scale: ['#e0f5f3', '#173636', ''],
  ruler: ['#eeeaff', '#2c2649', ''],
  pill: ['#ffe8ee', '#46232e', ''],
  folder: ['#fff7e3', '#46391e', ''],
  link: ['#eeeaff', '#2c2649', ''],
};

const at = (name: string) => `${import.meta.env.BASE_URL}choices/${name}.webp`;
const pic = (name: string, own: boolean, light: string, dark: string): ChoicePic => ({ src: at(name), dark: at(own ? name + '-d' : name), tint: [light, dark] });
const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** The picture of one part of a ready-made app; null for a part that has none yet (show its icon instead). */
export function partPic(kind: string, id: string): ChoicePic | null {
  if (!has(PARTS, kind)) return null;
  const [light, dark, ids] = PARTS[kind];
  const own = ids.split(' ').find((x) => x === id || x === id + '*');
  return own ? pic(`${kind}-${id}`, own.endsWith('*'), light, dark) : null;
}

/** The picture of one icon word; null for a word that is not in the set. */
export function wordPic(word: string): ChoicePic | null {
  if (!has(WORDS, word)) return null;
  const [light, dark, own] = WORDS[word];
  return pic('i-' + word, own === '*', light, dark);
}

/** Has the next screen's pictures ready before it slides in. Never waits for one that does not come: a second at most. */
export function readyPics(list: readonly (ChoicePic | null)[], dark: boolean): Promise<void> {
  const one = (p: ChoicePic) =>
    new Promise<void>((ok) => {
      const i = new Image();
      i.onload = i.onerror = () => ok();
      i.src = dark ? p.dark : p.src;
    });
  const all = Promise.all(list.filter((p): p is ChoicePic => !!p).map(one)).then(() => undefined);
  return Promise.race([all, new Promise<void>((ok) => window.setTimeout(ok, 1000))]);
}
