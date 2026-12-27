// A finished game for the writer to build from (26 December 2026; job 5 of the plan Julian said yes to that night). Until then a wish for a game was handed the
// first screen of one of our apps as its example, a budget or a diary, and the AI made up the way to play, the art and the feel each time.
//
// Eight pages made by hand on the game kit, one for each way to play, each after a game with 60,000 to three million ratings (design/games, scripts/games.py):
// robots play them (tests/games8.py). The design step gets the page without its script, the code step the script. Only for a phone whose kit has what they
// use (`gameart`: g.thing, g.tile, g.text, g.push). Plain code: no network, no Deno.
import { GAMES } from './games-list.ts';

const WAYS: [way: string, words: RegExp][] = [
  ['quiz', /\b(?:quiz\w*|trivia|general knowledge|true or false|guess(?:es|ing)? (?:the|which|what|who|where)|flags?|capitals?|multiple choice|higher or lower|would you rather)\b/i],
  ['words', /\b(?:words?|letters?|anagrams?|spell\w*|crosswords?|hangman|wordle|scrabble|vocab\w*|rhym\w*)\b/i],
  ['logic', /\b(?:sudoku|logic|number puzzles?|nonograms?|minesweeper|noughts|tic.?tac|connect (?:four|4)|chess|draughts|checkers|maths?|sums|times tables?|arithmetic|kakuro|memory|pairs|simon|spot the diff\w*|odd one out|hidden objects?|codebreak\w*|mastermind)\b/i],
  ['cards', /\b(?:cards?|solitaire|patience|blackjack|poker|rummy|snap|uno|whist|hearts|deck)\b/i],
  ['throw', /\b(?:throw\w*|toss\w*|flick\w*|shoot\w*|shot|kick\w*|penalt\w*|goals?|football|basket ?ball|hoops?|dunk\w*|darts?|archery|bow(?:s|ling)?|golf|putt\w*|pool|snooker|slingshot|catapult|launch\w*|cannon\w*|axe|bin)\b/i],
  ['stack', /\b(?:stack\w*|towers?|balanc\w*|pil(?:e|es|ing)|timing|tap at the right|build (?:up|a tower))\b/i],
  ['fit', /\b(?:blocks?|tetris|bricks?|fit\w*|pack\w*|jigsaws?|tiles?|merge\w*|2048|match ?(?:3|three)|match\w*|swap\w*|sort\w*|slid(?:e|es|ing)|puzzles?|snake|tidy\w*|parcels?|luggage)\b/i],
  ['cross', /\b(?:cross\w*|dodg\w*|avoid\w*|run\w*|jump\w*|hop\w*|flap\w*|fly\w*|driv\w*|rac(?:e|es|ing)|catch\w*|collect\w*|maze|escape|chase\w*|road|river|space|ship|climb\w*|dungeon|platform\w*|surf\w*|ski\w*)\b/i],
];
/** Which finished game is nearest: by the wish, then by what the app was called and what they answered. Something that moves, when no word says. */
export function wayOf(wish: string, more = ''): string {
  for (const t of [wish, more]) for (const [way, words] of WAYS) if (words.test(t)) return way;
  return 'cross';
}

const cut = (page: string): { head: string; script: string } => {
  const at = page.lastIndexOf('<script>');
  return { head: page.slice(0, at).trimEnd(), script: page.slice(at + 8, page.lastIndexOf('</script>')).trim() };
};

/** For the design step, in place of a screen of one of our apps. */
export function gameLook(way: string): string {
  const it = GAMES[way];
  return `A FINISHED GAME AT THE LEVEL, FOR ANOTHER WISH
This is one of our own games, made by hand after a leading one (${it.of}). Keep how it is built: one strong ground over the whole screen, the score alone in large figures at the top middle, the best at the left, the pause at the right, the field or board as wide as the phone, and nothing else. A board of tiles, letters or cards lies on that one ground. A game that happens somewhere (a room, a street, a garden, the sea) shows the place, the way its leaders do: the ground in two or three flat shades of its own colour, that is the far part, the floor or the land under it, and one to three very large plain shapes only that place has (a window with its light, a skirting board, a line of hills, rooftops). Pale beside what is played with, no outlines, no detail, never something that could be taken for a thing to touch, and calm behind the score. In the opening note the shape is "SHAPE: game". Never take its subject, its words, its colours or its rules: those come from the wish.
In #stage, put a still of the game a few moves in, for somebody to look at while it is written: tiles, cards and platforms as plain divs in their places (rounded, with a darker edge of 4 points below), things as <img class="ui-thing" src="thing:duck" alt="" width="48" height="48"> from the list under PICTURES, as many as the game has. The script draws the same on a canvas afterwards, so the still and the game look alike.
${cut(it.page).head}`;
}

/** For the code step, after the game kit. */
export function gameCode(way: string): string {
  const it = GAMES[way];
  return `A FINISHED GAME'S SCRIPT, FOR ANOTHER WISH
The whole script of "${it.name}", one of our own games, on the same kit. It is here for its level: how the first touch plays at once, how a hit is felt, seen and counted in one moment, how it gets harder, how it ends and starts again. Where the wish is played much the same way, build on this script and change what it is about, its rules, its numbers and at least one thing about how it is played, so that it is their game and not this one. Where it is played another way, take only the shell (show, over, again, pause) and the habits.
Its page has #score, #best, #pause, #stage with #tip in it, #end with #say, #made and #again, and the sheet #rest with #on and #anew; if your page names them otherwise, follow your page.
${cut(it.page).script}`;
}

/** What the kit has besides, for a phone that can. Goes on the end of the game kit's own list (play.ts). */
export const GAME_ART = `- Draw with these, never with shapes you make up: g.thing('duck', x, y, 48, { a: angle, sx: -1, sy: 1, see: 0.5 }) draws one of the objects in the list under PICTURES with its middle at x, y (name every one you use in the options, things: ['duck', 'tree'], so that it is there from the first picture; most look to the left, and sx: -1 turns them round). g.tile(x, y, w, h, colour, { text: '7', ink: '#fff', size: 28, round: 10, deep: 4 }) draws a block, a tile, a platform or a button with its thickness below it. g.text('Undo', x, y, 17, colour, { weight: 600 }) writes in the app's own letters. A player, a prize, a danger or a vehicle is an object from the list wherever it has the thing; the board, the pieces and the ground are tiles and plain colour. Where the still shows a place behind the game, draw that same place, in the same shades, before anything else in draw: rectangles, circles and one curve at most, still or moving much slower than the game. In a game they may be used as often as the game needs.
- A thing on the ground has a soft flat shadow under it (an ellipse in rgba(0,0,0,.16)), and hops with a small squash. Things that move sideways face the way they go.
- g.push(body, ax, ay), called in step, is wind, a current or a pull, in points a second each second. ready: show in the options puts the best score up as soon as it is known. holds: function () { return ring; } in the options says which places { x, y } a finger is meant for, when only a part of the canvas answers it.`;
