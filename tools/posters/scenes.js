// The pictures of Make another and of a library card with no picture of its own: one for every idea the ranker can put in the row. Each is one of
// Microsoft's 3D objects (Fluent Emoji, MIT; tools/posters/objects, from @lobehub/fluent-emoji-3d 1.1.0) on a field of the app's own colour. Until
// 25 December 2026 they were drawings by the AI; Julian: "nothing in the entire app should be made purely by AI". 248 by 330 points, the card's size;
// its name stands under it, so the object is in the middle, and the colour is deep at the foot.
//
// Movement: Motion's `animate` (motion 15.0.3, MIT), four seconds that end where they began. tools/posters/record.py steps them by hand and films them.
const T = 4;
const soft = (o = {}) => ({ duration: T, ease: 'easeInOut', ...o });
const even = (o = {}) => ({ duration: T, ease: 'linear', ...o });
const bg = (a, b, { lx = 0.3, ly = 0.18, light = '#ffffff', lo = 0.32, r = 0.75 } = {}) => `<defs><linearGradient id="bg" x1=".2" y1="0" x2=".62" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="li" cx="${lx}" cy="${ly}" r="${r}"><stop offset="0" stop-color="${light}" stop-opacity="${lo}"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient></defs><rect width="248" height="330" fill="url(#bg)"/><rect width="248" height="330" fill="url(#li)"/>`;
const floor = (x, y, rx, o = 0.24) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${o}" filter="url(#bl)"/>`;
const bob = (q, d = 6, more = {}) => [q, { y: [0, -d, 0] }, soft(more)];
/** key: [the light colour, the deep one, [[object, x, y, size, turn], ...]]. The last object stands in front. */
const CARDS = {
  'kit-calories': ['#35c987', '#053f2d', [['1f957', 124, 160, 140, 0]]],
  'kit-meals': ['#ffc24a', '#a82c06', [['1f35d', 124, 160, 140, 0]]],
  'kit-workouts': ['#4b93ff', '#081f66', [['1f4aa', 124, 160, 136, 0]]],
  'kit-running': ['#3c4aa0', '#0a0e26', [['1f45f', 124, 164, 140, -8]]],
  'zombies': ['#5a2472', '#120a24', [['1f9df', 84, 156, 104, -6], ['1f3c3', 172, 174, 88, 4]]],
  'kit-intervals': ['#ff7a45', '#9c1204', [['23f1', 124, 158, 138, 6]]],
  'kit-weight': ['#33cbb6', '#053f3c', [['1f4c9', 124, 160, 134, 0]]],
  'kit-fasting': ['#4a1c0c', '#0b0403', [['23f3', 124, 158, 136, 8]]],
  'kit-water': ['#5fd0ff', '#07408c', [['1f4a7', 124, 158, 138, 0]]],
  'kit-skincare': ['#ffb7cf', '#7d234c', [['1f9f4', 124, 158, 138, 6]]],
  'kit-periods': ['#ff8fae', '#7f0f38', [['1f338', 170, 116, 54, 14], ['1fa78', 114, 168, 118, -6]]],
  'walk': ['#8fd3f0', '#0f4a35', [['1f97e', 124, 164, 138, -6]]],
  'kit-sleep': ['#5646b8', '#0b0826', [['1f319', 124, 156, 136, 0]]],
  'sleepy': ['#3d3a94', '#0d0b30', [['1f4a4', 180, 108, 60, 8], ['1f43b', 112, 174, 118, -8]]],
  'kit-journal': ['#47d3b0', '#06463f', [['1f4d4', 112, 160, 124, -8], ['1f58a', 182, 180, 74, 0]]],
  'kit-meditate': ['#9db4ff', '#172365', [['1fab7', 124, 160, 142, 0]]],
  'kit-habits': ['#ffe08a', '#0b5a3d', [['1fab4', 124, 158, 140, 0]]],
  'kit-quit': ['#5a357e', '#0e0828', [['1f98b', 124, 158, 138, -8]]],
  'kit-flashcards': ['#7383ff', '#131a80', [['1f9e0', 124, 158, 138, 0]]],
  'kit-focus': ['#3fae74', '#07291b', [['1f3af', 124, 158, 138, 0]]],
  'cat1': ['#ffcf70', '#9c3f18', [['1f431', 124, 160, 138, 0]]],
  'kit-revision': ['#8d7bff', '#20106b', [['1f393', 124, 158, 144, -4]]],
  'kit-budget': ['#7386ff', '#0f1868', [['1f4b7', 124, 160, 138, 0]]],
  'kit-savings': ['#46cf9d', '#043f2a', [['1f437', 124, 158, 140, 0]]],
  'kit-subs': ['#3a2d6e', '#07050f', [['1f4b3', 124, 160, 140, -10]]],
  'kit-split': ['#2fd3a2', '#033f30', [['1f9fe', 124, 158, 138, 6]]],
  'kit-shopping': ['#ff9d7e', '#9c1717', [['1f9fa', 124, 160, 140, 0]]],
  'kit-chores': ['#ffc65c', '#b03f06', [['1f43b', 64, 148, 80, -10], ['1f430', 186, 146, 80, 10], ['1f98a', 124, 176, 104, 0]]],
  'kit-baby': ['#8f97ff', '#20236b', [['1f37c', 124, 158, 138, 8]]],
  'kit-pregnancy': ['#ffc2a8', '#99284d', [['1f351', 124, 158, 138, 0]]],
  'kit-todo': ['#ff8470', '#8c1023', [['1f4cb', 124, 158, 138, 6]]],
  'kit-planner': ['#ff9f8a', '#6d1c4c', [['1f5d3', 124, 158, 138, -6]]],
  'kit-brief': ['#6fc0ff', '#103a94', [['1f324', 124, 156, 146, 0]]],
  'grumpy': ['#4d6675', '#0a1216', [['1f327', 168, 112, 72, 0], ['1f916', 112, 172, 122, -6]]],
  'kit-countdown': ['#ff6fa0', '#7a0634', [['1f389', 124, 158, 140, 0]]],
  'kit-books': ['#ffbe72', '#4a170c', [['1f4da', 124, 160, 144, 0]]],
  'kit-golf': ['#9fe0f7', '#0a4a2c', [['26f3', 124, 158, 144, 0]]],
  'game-hoop': ['#4560d8', '#0a0f33', [['1f3c0', 124, 158, 140, 0]]],
};
const thing = ([code, x, y, w, turn], i) =>
  `<g class="o${i}">${floor(x, y + w * 0.53, w * 0.36)}<image href="/objects/${code}.webp" x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" transform="rotate(${turn} ${x} ${y})"/></g>`;
const SCENES = Object.fromEntries(
  Object.entries(CARDS).map(([key, [a, b, things]]) => [key, () => ({ svg: bg(a, b) + things.map(thing).join(''), move: things.map((_, i) => bob(`.o${i}`, 5, { delay: 0 })) })]),
);
