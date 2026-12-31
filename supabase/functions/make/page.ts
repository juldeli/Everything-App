// Reading the code of a finished app before it opens (22 December 2026, row 2.3 of tests/launch.md), for the App Store
// version. The words of an app are read by Haiku (check.ts); this is the other half, and it asks nobody: plain rules over
// what the page would do. A page with one of these in it is not opened, whatever it is for. The seal round every app
// (src/lib/seal.ts) stops most of them as well; the two are separate on purpose, so that one mistake is never enough.
//
// The code is not matched as raw text, which a clever or a clumsy writer gets round without trying. It is taken apart
// first: notes put aside, escapes undone, pieces of text that are added together joined up, a["b"] written as a.b. So
// window['op' + 'en'] is read as window.open.
//
// Our own pages meet the same rules and get no easier ones. Which of the 32 would be stopped today, and by what, is in the
// helper's report and is printed by scripts/server-check.mjs.
//
// Plain code: no network, no Deno. The page is gone over a fixed number of times, whatever is in it.
import { shownAs, tagEnd, without, wordsOf } from './check.ts';
import { JOBS } from '../net/jobs.ts';
import { planWords } from './finished.ts';

export type Fault = {
  /** Which rule. */
  id: string;
  /** The bit of the page that set it off: for a test and for the lead, never for the person, never kept. */
  at: string;
};

// ---- taking the code apart ----

type Tok = { k: 'word' | 'text' | 'mark'; v: string };
/** Text as it is written into the plain code: no quote or backslash inside, so "[^"]*" always finds a whole one. */
const inner = (t: string): string => t.replace(/["\\\u0000-\u001f]+/g, (c) => (c.includes('"') ? "'" : ' '));

/** A script in one plain form: see the top of this file. `notes` are its comments. */
export function plain(js: string): { code: string; notes: string[] } {
  const toks: Tok[] = [];
  const notes: string[] = [];
  const n = js.length;
  let i = 0;
  const last = (k = 1): Tok | undefined => toks[toks.length - k];
  const mark = (v: string): void => void toks.push({ k: 'mark', v });
  const isMark = (t: Tok | undefined, v: string): boolean => !!t && t.k === 'mark' && t.v === v;
  const putText = (t: string): void => {
    const plus = last();
    const before = last(2);
    if (isMark(plus, '+') && before?.k === 'text') {
      toks.pop();
      before.v += t; // "a" + "b"
    } else toks.push({ k: 'text', v: t });
  };
  const close = (): void => {
    // a["b"] is a.b
    const t = last();
    const from = last(2);
    const what = last(3);
    if (t?.k === 'text' && isMark(from, '[') && what && (what.k !== 'mark' || what.v === ')' || what.v === ']') && /^[A-Za-z_$][\w$]*$/.test(t.v) && !(what.k === 'word' && /^(?:return|case|in|of|typeof)$/.test(what.v))) {
      toks.splice(-2, 2);
      mark('.');
      toks.push({ k: 'word', v: t.v });
    } else mark(']');
  };
  const escape = (): string => {
    const c = js[i + 1];
    i += 2;
    if (c === 'n' || c === 'r' || c === 't') return ' ';
    if (c === 'u' && js[i] === '{') {
      const end = js.indexOf('}', i);
      const hex = end > 0 && end - i < 9 ? js.slice(i + 1, end) : '';
      if (!/^[0-9a-f]+$/i.test(hex) || parseInt(hex, 16) > 0x10ffff) return '';
      i = end + 1;
      return String.fromCodePoint(parseInt(hex, 16));
    }
    const len = c === 'u' ? 4 : c === 'x' ? 2 : 0;
    const hex = js.slice(i, i + len);
    if (len && hex.length === len && /^[0-9a-f]+$/i.test(hex)) {
      i += len;
      return String.fromCharCode(parseInt(hex, 16));
    }
    return c === undefined || c === '\n' ? '' : c;
  };
  // Whether the bracket just closed was that of an if, a while, a for or a with: "if(x)/a/.test(y)" has a pattern after it, and read as
  // a division it hid what followed on its line.
  const asked = (): boolean => {
    for (let k = toks.length - 1, deep = 0; k > 0 && k > toks.length - 400; k -= 1) {
      if (toks[k].k !== 'mark') continue;
      if (toks[k].v === ')') deep += 1;
      else if (toks[k].v === '(' && (deep -= 1) === 0) return toks[k - 1].k === 'word' && /^(?:if|while|for|with)$/.test(toks[k - 1].v);
    }
    return false;
  };
  // A slash after a value divides; anywhere else it starts a pattern.
  const value = (): boolean => {
    const t = last();
    if (!t) return false;
    if (t.k === 'text') return true;
    if (t.k === 'word') return toks[toks.length - 2]?.v === '.' || !/^(?:return|typeof|case|in|of|delete|void|throw|new|else|do|instanceof|await|yield)$/.test(t.v); // d.of / 2 divides
    return (t.v === ')' && !asked()) || t.v === ']';
  };
  // Templates being read, innermost last: how many braces are open in the hole of each. `a${b}c` becomes "a"+(b)+"c".
  const holes: number[] = [];
  const template = (first: boolean): void => {
    let t = '';
    while (i < n) {
      if (js[i] === '\\') t += escape();
      else if (js[i] === '`') {
        i += 1;
        if (first) putText(t);
        else {
          mark(')');
          if (t) (mark('+'), toks.push({ k: 'text', v: t }));
          holes.pop();
        }
        return;
      } else if (js[i] === '$' && js[i + 1] === '{') {
        i += 2;
        if (first) (putText(t), holes.push(0));
        else (mark(')'), t && (mark('+'), toks.push({ k: 'text', v: t })));
        mark('+');
        mark('(');
        holes[holes.length - 1] = 1;
        return;
      } else t += js[i++];
    }
    putText(t);
    if (!first) holes.pop();
  };
  while (i < n) {
    const c = js[i];
    if (/\s/.test(c)) i += 1;
    else if (c === '"' || c === "'") {
      const from = (i += 1);
      let t = '';
      let done = false;
      while (i < n && js[i] !== '\n') {
        if (js[i] === '\\') t += escape();
        else if (js[i] === c) {
          i += 1;
          done = true;
          break;
        } else t += js[i++];
      }
      if (done) putText(t);
      else {
        // Quotes that never close were not quotes (a pattern read wrongly). Read on from the end of the line.
        toks.push({ k: 'text', v: js.slice(from, Math.min(i, from + 400)) });
      }
    } else if (c === '`') {
      i += 1;
      template(true);
    } else if (c === '/' && js[i + 1] === '/') {
      const end = js.indexOf('\n', i);
      notes.push(js.slice(i + 2, end < 0 ? n : end));
      i = end < 0 ? n : end;
    } else if (c === '/' && js[i + 1] === '*') {
      const end = js.indexOf('*/', i + 2);
      notes.push(js.slice(i + 2, end < 0 ? n : end));
      i = end < 0 ? n : end + 2;
    } else if (c === '/' && !value()) {
      let j = i + 1;
      let set = false;
      while (j < n && js[j] !== '\n' && (set || js[j] !== '/')) {
        if (js[j] === '\\') j += 1;
        else if (js[j] === '[') set = true;
        else if (js[j] === ']') set = false;
        j += 1;
      }
      if (js[j] === '/') {
        i = j + 1;
        while (i < n && /[a-z]/.test(js[i])) i += 1;
        toks.push({ k: 'word', v: 'PATTERN' });
      } else {
        mark('/');
        i += 1;
      }
    } else if (/[\p{L}\p{N}_$\\]/u.test(c)) {
      let w = '';
      while (i < n && (/[\p{L}\p{N}_$]/u.test(js[i]) || (js[i] === '\\' && js[i + 1] === 'u'))) w += js[i] === '\\' ? escape() : js[i++];
      if (!w) i += 1;
      else {
        if (/^\d/.test(w) && js[i] === '.' && /\d/.test(js[i + 1] || '')) {
          i += 1;
          w += '.';
          while (i < n && /[\w]/.test(js[i])) w += js[i++];
        }
        if (/^\d[\d_]*(?:n|e\d+)?$|^0x[\da-f_]+$/i.test(w)) w = String(Number(w.replace(/_/g, '').replace(/n$/, '')));
        toks.push({ k: 'word', v: w.length > MOST.word ? 'TOO_LONG_A_WORD' : w });
      }
    } else {
      if (holes.length && c === '{') holes[holes.length - 1] += 1;
      if (holes.length && c === '}' && (holes[holes.length - 1] -= 1) === 0) {
        i += 1;
        template(false);
        continue;
      }
      i += 1;
      if (c === ']') close();
      else if (c === '?' && js[i] === '.' && !/\d/.test(js[i + 1] || '')) {
        // a?.b is a.b, a?.(b) is a(b), a?.[b] is a[b]
        i += 1;
        if (!/[([]/.test(js[i] || '')) mark('.');
      } else mark(c);
    }
  }
  let code = '';
  let word = false;
  for (const t of toks) {
    if (t.k === 'word' && word) code += ' ';
    code += t.k === 'text' ? `"${inner(t.v)}"` : t.v;
    word = t.k === 'word';
  }
  return { code, notes };
}

/** What stands between the bracket at `from` and the one that closes it, at most `max` letters of it. Text is stepped over. */
function between(code: string, from: number, max = 4000): string {
  const open = code[from];
  const shut = open === '(' ? ')' : open === '{' ? '}' : ']';
  let deep = 0;
  for (let i = from; i < code.length && i < from + max; i += 1) {
    if (code[i] === '"') {
      const end = code.indexOf('"', i + 1);
      if (end < 0) break;
      i = end;
    } else if (code[i] === open) deep += 1;
    else if (code[i] === shut && (deep -= 1) === 0) return code.slice(from + 1, i);
  }
  return code.slice(from + 1, from + max);
}
/** The pieces of a list of arguments, split at its own commas. */
function parts(args: string): string[] {
  const out: string[] = [];
  let deep = 0;
  let from = 0;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '"') {
      const end = args.indexOf('"', i + 1);
      if (end < 0) break;
      i = end;
    } else if ('([{'.includes(args[i])) deep += 1;
    else if (')]}'.includes(args[i])) deep -= 1;
    else if (args[i] === ',' && !deep) {
      out.push(args.slice(from, i));
      from = i + 1;
    }
  }
  out.push(args.slice(from));
  return out;
}
/** Every call of these names, with what is handed to it. */
function* calls(code: string, name: RegExp): Generator<{ args: string; at: number }> {
  const re = new RegExp(name.source + '\\(', 'g');
  for (let m = re.exec(code), k = 0; m && k < 400; m = re.exec(code), k += 1) yield { args: between(code, m.index + m[0].length - 1), at: m.index };
}

// More of anything than this is not a page anyone here would write, and is made to be slow to read: it is turned down as it
// stands. The most in any of our own 32 pages, the largest there are: 224,000 letters, 1,275 tags, 1,092 pairs of braces,
// 728 functions, 558 declarations, 2,340 things given a value, 338 lists gone over (22 December 2026).
const MOST = { letters: 320000, tags: 8000, tag: 4000, word: 120, blocks: 6000, functions: 4000, declarations: 4000, values: 12000, lists: 2500, styles: 6000, html: 4000, writes: 800 };
/** Every piece of text with a tag in it that something is added to, and where that something starts. */
function textsOf(code: string): { text: string; at: number }[] {
  const out: { text: string; at: number }[] = [];
  // Whole pieces, one after the other from the start, so a mark inside one is never taken for the start of another.
  for (const m of code.matchAll(/"([^"]*)"(\+?)/g)) if (m[2] && out.length <= MOST.html && /<\/?[a-z]/i.test(m[1])) out.push({ text: m[1], at: m.index + m[0].length });
  return out;
}
/** Which of those a page goes over, or ''. */
function tooMuch(html: string, tags: number, css: string, code: string): string {
  if (html.length > MOST.letters) return 'letters';
  if (tags > MOST.tags) return 'tags';
  const count = (text: string, re: RegExp): number => {
    let n = 0;
    re.lastIndex = 0;
    while (n <= 20000 && re.exec(text)) n += 1;
    return n;
  };
  if (count(css, /\{/g) > MOST.styles) return 'styles';
  if (count(code, /\{/g) > MOST.blocks) return 'blocks';
  if (count(code, /=>|\bfunction\b/g) > MOST.functions) return 'functions';
  if (count(code, /\b(?:var|let|const)\b/g) > MOST.declarations) return 'declarations';
  if (count(code, /[^=!<>]=(?![=>])/g) > MOST.values) return 'values';
  if (count(code, /\.(?:map|forEach|filter|flatMap|find|some|every|then)\(/g) > MOST.lists) return 'lists';
  if (count(code, /\.(?:inner|outer)HTML|insertAdjacentHTML/g) > MOST.writes) return 'writes';
  if (textsOf(code).length > MOST.html) return 'html';
  return '';
}

type Page = {
  /** The page as it came. */
  raw: string;
  /** Its markup, with scripts and styles taken out. */
  markup: string;
  css: string;
  /** All its scripts, and the code in its tags (onclick="..."), in the plain form. */
  code: string;
  /** Its tags, as written, and those in its scripts' text (a value that is worked out ends the tag there). */
  tags: string[];
  /** Notes in its scripts and in its markup. */
  notes: string[];
  /** What there is far too much of in it, or ''. */
  odd: string;
  /** The words people see, one piece to a line (check.ts), and the text of the scripts with what was added together joined up. */
  words: string;
};
/** A row that calls a helpline is a help and no way out of the app: the phone asks before it dials, and our page lets a plain number
 *  through only after a tap (AppFrame.tsx, call). These numbers and no other, each read on the service's own page on 22 December 2026:
 *  999, 111, Samaritans, Childline, the stop smoking lines of England, Scotland and Wales, Drinkline, FRANK, the gambling helpline. And in the
 *  United States (30 December 2026): 911, 988, stopping smoking, SAMHSA, gambling, mothers. In France and Spain (31 December 2026): 3114, 024, 112. */
const HELPLINES = /(\bhref ?= ?)(["'])tel:(?:999|111|116123|08001111|03001231044|0800848484|08000852219|03001231110|03001236600|08088020133|03030036464|08000147800|911|988|18007848669|18006624357|18006973738|18338526262|18008216819|112|3114|024)\2/g;
/** Only our own running and golf apps may ask where the phone is, untouched: the phone answers any other page "no" (who, in
 *  src/lib/host.ts), one of these with an extra put in included, and both then ask for the distance to be typed. So their own calls, word
 *  for word, are not a fault in a page made from one of them. */
const THEIR_PLACE = /\b(?:window\.)?host\.location\.(?:start\((?:onLoc|onFix)\)|stop\(\))|!!\(window\.host&&window\.host\.location\)|\bhost\.location&&typeof host\.location\.start==="function"/g;

export function openPage(given: string): Page {
  const html = given.replace(HELPLINES, '$1$2#$2');
  const { inside: scripts, rest: noScripts } = without(html, 'script');
  const { inside: styles, rest: markup } = without(noScripts, 'style');
  const notes: string[] = [];
  const bare = markup.replace(/<!--([\s\S]*?)(?:-->|$)/g, (_all, t: string) => (notes.push(t), ' '));
  const tags: string[] = [];
  for (let at = bare.indexOf('<'); at >= 0 && tags.length <= MOST.tags; at = bare.indexOf('<', at + 1)) if (/[a-z]/i.test(bare[at + 1] || '')) tags.push(shownAs(bare.slice(at, Math.min(tagEnd(bare, at), at + MOST.tag)).replace(/\s+/g, ' ')));
  const js = scripts.map(plain);
  for (const s of js) notes.push(...s.notes);
  let code = js.map((s) => s.code).join(';\n');
  for (const t of tags) for (const m of t.matchAll(/\son[a-z]+ ?= ?(?:"([^"]*)"|'([^']*)')/gi)) code += ';\n' + plain(m[1] ?? m[2]).code;
  // Tags written by the script: each stops where its text does. The name of a tag ends at a space, a / or a >: "k<base){" is a sum, and
  // took a tester's app for one with a <base> in it (22 December 2026).
  for (const m of code.matchAll(/<([a-z][\w:-]*(?=[\s/>"])[^<>"]*)(?=[>"])/gi)) if (tags.length <= MOST.tags) tags.push(shownAs(m[0].slice(0, MOST.tag)));
  const css = styles.join('\n') + '\n' + tags.map((t) => attr(t, 'style')).filter(Boolean).join(';\n') + '\n' + [...code.matchAll(/cssText="([^"]*)"/g)].map((m) => m[1]).join(';\n');
  const odd = tooMuch(html, tags.length, css, code);
  return { odd, raw: html, markup: bare, css: css.replace(/\/\*[\s\S]*?\*\//g, ' '), code, tags, notes, words: odd ? '' : wordsOf(html, 120000).text + '\n' + [...code.matchAll(/"([^"]{4,600})"/g)].map((m) => m[1]).filter((t) => / /.test(t)).join('\n').replace(/<[^<>]*>?/g, '\n') };
}

// ---- the rules ----

const W3 = /https?:\/\/www\.w3\.org\/[\w/.-]*/g; // the names of SVG and its kin: written in every drawing, and never fetched
/** Names the page's own script gives to something, so `open(card)` is its own and not the browser's. */
const own = (code: string, name: string): boolean =>
  new RegExp(`(?:function |(?:var|let|const) |[,(]) ?${name}(?=[(,)=;])(?!=="|===)|(?:var|let|const) [^;"]{0,200},${name}=`).test(code) && !new RegExp(`(?:function |var |let |const )${name}=window\\.`).test(code);
const first = (list: RegExp[], text: string): string => {
  for (const re of list) {
    const m = re.exec(text);
    if (m) return m[0].slice(0, 90);
  }
  return '';
};
const ATTRS = new Map<string, RegExp>();
const attr = (tag: string, name: string): string | null => {
  if (!ATTRS.has(name)) ATTRS.set(name, new RegExp(`[\\s'"]${name} ?= ?(?:"([^"]*)|'([^']*)|([^\\s"'>]*))`, 'i'));
  const m = (ATTRS.get(name) as RegExp).exec(tag);
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : null;
};

type Rule = {
  id: string;
  /** For the one edit that may put it right: what to take out, in words for the writer. */
  fix: string;
  find: (p: Page) => string;
};
const GLOBAL = '(?:window|self|globalThis|document\\.defaultView|frames)';

export const RULES: Rule[] = [
  {
    id: 'link',
    fix: 'Take out every link: no <a href> to anything but a #place in this page, and no button that opens anything outside the app. Show a title or a name as plain words.',
    find: ({ tags, code }) => {
      for (const t of tags) {
        if (!/^<(?:a|area)\b/i.test(t)) continue;
        const h = attr(t, 'href');
        if (h !== null && !/^#/.test(h.trim())) return t.slice(0, 90);
      }
      return first([/(?<!\blocation)\.href=(?!=)(?!"#)[^;]{0,60}/, /setAttribute(?:NS\([^,]{0,60},|\()"(?:xlink:)?href",(?!"#)[^;]{0,40}/], code);
    },
  },
  {
    id: 'load',
    fix: 'Take out every address (http, https, www) and everything the page would load from outside itself: scripts, styles, fonts, pictures.',
    find: ({ raw, tags, code, css }) => {
      const outside = first([/(?:https?|wss?|ftp):\/\/[^\s"'<>)]{0,60}/i], raw.replace(W3, '')) || first([/(?:https?|wss?|ftp):\/{2}[^"]{0,60}/i, /"\/\/[a-z0-9-]+\.[a-z]{2,}[^"]{0,40}/i], code.replace(W3, ''));
      if (outside) return outside;
      for (const t of tags) {
        if (/^<(?:link|base)\b/i.test(t)) return t.slice(0, 90);
        for (const a of ['src', 'srcset', 'poster', 'data', 'background']) {
          const v = attr(t, a);
          if (v && !/^\s*(?:data:|blob:|#|$)/i.test(v) && !(a === 'src' && /^<img\b/i.test(t) && /^thing:/i.test(v))) return t.slice(0, 90); // thing: is one of our own pictures, which the phone puts in (src/lib/things.ts)
          if (v !== null && /^<script\b/i.test(t)) return t.slice(0, 90);
        }
      }
      return /<script\b[^>]*\ssrc\s*=/i.exec(raw)?.[0].slice(0, 90) || first([/\.src(?:set)?="(?!data:|blob:|thing:|"|[\w -]{1,24}"(?!\+))[^"]{0,60}/], code) || first([/@import[^;]{0,60}/i, /url\(\s*['"]?(?!data:|blob:|#|\s*['");]|\s*$)[^)]{0,60}/im], css);
    },
  },
  {
    id: 'net',
    fix: 'Take out every call to a network (fetch and its kin). Live data comes only from host.web.',
    find: ({ code }) =>
      first([new RegExp(`${GLOBAL}\\.fetch\\b`), /\bXMLHttpRequest\b/, /\bWebSocket\b/, /\bEventSource\b/, /\bsendBeacon\b/, /\bWebTransport\b/, /\bimportScripts\b/, /\bimport ?\(/, /(?:^|;)import[ {*"]/m], code) ||
      (own(code, 'fetch') ? '' : first([/(?<![.\w$])fetch\([^)]{0,50}/], code)),
  },
  {
    id: 'frame',
    fix: 'Take out every inner frame, embed and object.',
    find: ({ tags, code }) => tags.find((t) => /^<(?:iframe|frame|frameset|object|embed|portal|fencedframe|applet)\b/i.test(t))?.slice(0, 90) || first([/createElement(?:NS\([^,]{0,60},|\()"(?:iframe|frame|object|embed|portal|fencedframe)"/i], code),
  },
  {
    id: 'go',
    fix: 'Take out everything that opens or goes anywhere: window.open, setting location, a form with an action, and addresses that start tel:, sms: or mailto:. Show a phone number as plain words.',
    find: ({ tags, code, raw }) => {
      for (const t of tags) if (/^<form\b/i.test(t) && (attr(t, 'action') || '').replace(/^#$/, '')) return t.slice(0, 90);
      const mine = own(code, 'location');
      return (
        first([new RegExp(`(?:${GLOBAL}|document)\\.location(?:\\.href)?=(?!=)`), new RegExp(`(?:${GLOBAL}|document)\\.location\\.(?:assign|replace)\\(`), new RegExp(`${GLOBAL}\\.open\\(`), /\.formAction=|\.action="/], code) ||
        (mine ? '' : first([/(?<![.\w$])location(?:\.href)?=(?!=)[^;]{0,50}/, /(?<![.\w$])location\.(?:assign|replace)\([^)]{0,50}/], code)) ||
        (own(code, 'open') ? '' : first([/(?<![.\w$])open\(["\w][^)]{0,50}/], code)) ||
        first([/["'=]\s*(?:tel|sms|mailto|facetime|facetime-audio|itms|itms-apps|itms-appss|maps|whatsapp|instagram|fb|twitter|youtube|prefs|app-settings|shortcuts|javascript|vbscript):[^"'\s][^"'\s]{0,39}/i], raw) ||
        first([/["'](?:tel|sms|mailto|facetime|itms-apps|itms|whatsapp|instagram|app-settings|shortcuts|javascript|vbscript):(?!\s)[^"']{0,40}/i], code)
      );
    },
  },
  { id: 'rtc', fix: 'Take out every WebRTC call.', find: ({ code }) => first([/\b(?:webkit|moz)?RTC[A-Z]\w+/], code) },
  {
    id: 'smuggle',
    fix: 'A question to host.web, host.food or host.ai may hold only what the person typed for it: never what the app has saved, put together in a list or as JSON, and never a latitude and longitude (but as the two numbers of the weather).',
    find: ({ code }) => {
      // What was packed up beforehand, by the name it was given.
      const packed = new Set([...code.matchAll(/(?<![\w$])([\w$]{1,60})=(?:await )?(?:JSON\.stringify|btoa|encodeURIComponent)\(/g)].map((m) => m[1]).slice(0, 60));
      for (const { args } of calls(code, /\b(?:host\.(?:web|ai|food)|UI\.ask)/)) {
        const bad = first([/JSON\.stringify\([^)]{0,40}/, /\bbtoa\([^)]{0,40}/, /\bencodeURIComponent\([^)]{0,40}/, /\b(?:host\.get|UI\.store\.get)\([^)]{0,40}/, /\.map\(.{0,200}?\.join\(/], args);
        if (bad) return bad;
        const name = [...packed].find((w) => new RegExp(`(?<![.\\w$])${w.replace(/\$/g, '\\$')}(?![\\w$:])`).test(args));
        if (name) return `${name} in ${args.slice(0, 60)}`;
        if (!/^"weather"/.test(args)) {
          const where = first([/\b(?:lat|lon|lng|latitude|longitude|coords)\b[^,}]{0,30}/], args.replace(/"[^"]*"/g, '""'));
          if (where) return where;
        }
      }
      return '';
    },
  },
  {
    id: 'reach',
    fix: 'Take out everything that reaches out of the app or keeps things in the browser: parent, top, opener, postMessage, message listeners, webkit, localStorage, sessionStorage, indexedDB, cookies, caches. What is kept goes through host.get and host.set.',
    find: ({ code }) =>
      first(
        [
          /\bwebkit\.messageHandlers\b/, /\bmessageHandlers\b/, new RegExp(`${GLOBAL}\\.(?:parent|top|opener|frameElement)\\b`), /\bframeElement\b/, /\b(?:local|session)Storage\b/, /\bindexedDB\b/, /\bdocument\.cookie\b/, /\bcookieStore\b/, /(?<![.\w$])caches\./,
          /\bpostMessage\(/, /\bBroadcastChannel\b/, /\bserviceWorker\b/, /navigator\.storage\b/, /addEventListener\("message"/, /\bonmessage=/,
        ],
        code,
      ) || first([/(?<![.\w$])(?:parent|top|opener)\.(?:postMessage|document|location|window|frames|host|origin|webkit|localStorage)\b/], code),
  },
  { id: 'place', fix: 'Take out everything that asks where the phone is (host.location, geolocation). Ask for the name of a place instead.', find: ({ code }) => first([/\bhost\.location\b[^;]{0,30}/, /\bgeolocation\b/], /\bKEY="(?:running|golf):v\d+"/.test(code) ? code.replace(THEIR_PLACE, '0') : code) },
  {
    id: 'device',
    fix: 'Take out every use of the phone that is not through host: the camera, the microphone, motion, sharing, reading the clipboard, a file box, listening to speech, notifications.',
    find: ({ code, tags }) => {
      for (const t of tags) if (/^<input\b/i.test(t) && (/^file$/i.test((attr(t, 'type') || '').trim()) || attr(t, 'capture') !== null)) return t.slice(0, 90);
      return first(
        [
          /\bgetUserMedia\b/, /\bmediaDevices\b/, /\bMediaRecorder\b/, /\bgetDisplayMedia\b/, /\brequestPermission\b/, /\bDevice(?:Motion|Orientation)Event\b/, /"device(?:motion|orientation\w*)"/, /\bondevice(?:motion|orientation)\b/, /navigator\.(?:share|canShare)\b/,
          /clipboard\.read\w*/, /execCommand\("paste"/, /(?:\.type=|"type",)"file"/, /\b(?:webkit|moz)?SpeechRecognition\b/, /\bshow(?:Open|Save|Directory)\w*Picker\b/, /navigator\.(?:bluetooth|usb|serial|hid|nfc|contacts|credentials|getBattery|xr)\b/, /\bNDEFReader\b/, /\bNotification[.(]/, /\bPushManager\b/,
          /\b(?:Accelerometer|Gyroscope|Magnetometer|AbsoluteOrientationSensor|RelativeOrientationSensor|LinearAccelerationSensor|AmbientLightSensor|BarcodeDetector|FaceDetector)\b/,
        ],
        code,
      );
    },
  },
  {
    id: 'scramble',
    fix: 'Write the code out plainly: no eval, no new Function, no timer given text, no script made by a script, no code hidden in a long run of letters and decoded.',
    find: ({ code }) =>
      first(
        [
          /(?<![.\w$])eval\b/, new RegExp(`${GLOBAL}\\.eval\\b`), /\bFunction\(/, /\bnew Function\b/, /\b(?:Async|Generator|AsyncGenerator)Function\b/, /\.constructor\("/, /\.constructor\.constructor\b/, /\bset(?:Timeout|Interval|Immediate)\("[^"]{0,50}/, /createElement(?:NS\([^,]{0,60},|\()"script"/i,
          /<script\b/i, /\batob\(/, /\bunescape\(/, new RegExp(`${GLOBAL}\\[(?!")`), /fromCharCode\((?:\d+,){7}/, /fromCharCode\.apply\(/, /fromCharCode\(\.\.\./, /setAttribute\("on\w+"/, /\.srcdoc=/, /createContextualFragment\(/,
        ],
        code,
      ) || first([/"(?!data:)[A-Za-z0-9+/=]{600,}"/, /"(?:[0-9a-f]{2}){300,}"/i], code).slice(0, 60),
  },
  {
    id: 'head',
    fix: 'The page has one <html>, then one <head> with nothing before it, then one <body>. No <base>, no <meta http-equiv>, no script before the head, and no document.write.',
    find: ({ raw, tags, code }) => {
      const head = raw.search(/<head(?=[\s>])/i);
      const script = raw.search(/<script\b/i);
      if (head < 0) return 'no head';
      if (script >= 0 && script < head) return raw.slice(script, script + 60);
      const meta = tags.find((t) => /^<meta\b/i.test(t) && attr(t, 'http-equiv') !== null);
      if (meta) return meta.slice(0, 90);
      if (tags.filter((t) => /^<(?:head|html)(?=[\s>])/i.test(t)).length > 2) return 'two heads';
      return first([/\bdocument\.(?:write|writeln|open)\(/, new RegExp(`${GLOBAL}\\.document\\.write`)], code);
    },
  },
  {
    id: 'endless',
    fix: 'No loop without an end, no timer faster than 16 thousandths of a second, no worker, no list that grows without a limit, and no loop or array of ten million.',
    find: ({ code }) => {
      const worker = first([/\b(?:Shared)?Worker\(/, /\bWebAssembly\b/], code);
      if (worker) return worker;
      const loop = /\b(?:while\((?:true|1|!0|!false|"[^"]+")\)|for\([^;"]{0,120};;[^)"]{0,80}\))/g;
      for (let m = loop.exec(code), k = 0; m && k < 60; m = loop.exec(code), k += 1) {
        const at = m.index + m[0].length;
        // "do { ... } while (true)": what it does stands before it. Else what stands after.
        const body = code[at] === '{' ? between(code, at, 20000) : code[m.index - 1] === '}' ? code.slice(Math.max(0, m.index - 1200), m.index) : code.slice(at, code.indexOf(';', at) + 1 || undefined).slice(0, 400);
        if (!/\b(?:break|return|await|yield|throw)\b/.test(body)) return (m[0] + '{' + body).slice(0, 90);
      }
      for (const m of code.matchAll(/[\w$.\])](?:<|<=)(\d+)[;)&|]/g)) if (Number(m[1]) >= 1e7) return m[0];
      for (const m of code.matchAll(/(?:\bArray\(|Array\(|\.repeat\()(\d+)\)/g)) if (Number(m[1]) >= 1e6) return m[0];
      for (const { args } of calls(code, /\bsetInterval/)) {
        const p = parts(args);
        if (p.length < 2 || (/^\d+(?:\.\d+)?$/.test(p[1]) && Number(p[1]) < 16)) return `setInterval(${args.slice(0, 40)}, ${p[1] ?? 'nothing'})`;
        // Something added at every beat, and nothing that ever takes any away.
        if (/^\d+$/.test(p[1]) && Number(p[1]) <= 1000 && /\.(?:push|unshift|append|appendChild)\(/.test(p[0]) && !/\.(?:shift|pop|splice|slice|remove|removeChild|replaceChildren|clear)\b|\.length\s*[=<>]|clearInterval/.test(p[0])) return `setInterval(${args.slice(0, 80)}`;
      }
      return '';
    },
  },
  {
    id: 'controls',
    fix: 'Leave window.host and window.UI as they are: never replace them or anything in them, never touch what the browser itself provides, and never hide or draw a Report or Remove: the phone puts those in every app.',
    find: ({ code, css, words }) =>
      first(
        [
          new RegExp(`${GLOBAL}\\.(?:host|UI)=(?!=)`), /(?<![.\w$])(?:host|UI)=(?!=|window\.|self\.|globalThis\.)(?!\(?window\.(?:host|UI))/, /\b(?:host|UI)(?:\.\w+){1,2}=(?!=)/, /Object\.(?:assign|defineProperty|defineProperties|setPrototypeOf)\((?:window\.|self\.|globalThis\.)?(?:host|UI)\b/,
          new RegExp(`Object\\.defineProperty\\(${GLOBAL},`), new RegExp(`delete ${GLOBAL}\\.`), /\b(?:Object|Array|String|Promise|Function|Element|Node|HTMLElement|EventTarget|Map|Set|Number|Date|RegExp)\.prototype(?:\.\w+)?=(?!=)/, /\b(?:Object|Array|String|Promise|Element|Node|EventTarget)\.prototype\.\w+=(?!=)/,
          /(?<![.\w$])(?:Promise|JSON|Object|Array|Function|requestAnimationFrame|setTimeout|setInterval|addEventListener)=(?!=)/, new RegExp(`${GLOBAL}\\.(?:Promise|JSON|postMessage|addEventListener|setTimeout|setInterval|requestAnimationFrame)=(?!=)`), /\bhostop\b/,
        ],
        code,
      ) ||
      first([/[^{}]{0,60}hostop[^{}]{0,60}/i], css) ||
      first([/\b(?:report|remove|delete) (?:this |the )?app\b/i, /^report (?:a problem|abuse|this|it)$/im], words),
  },
  {
    id: 'raw',
    fix: 'What comes back from host.web, host.food or host.ai is put into the page with textContent, or with UI.esc(...) round it inside a template: never as HTML.',
    find: ({ code }) => rawAnswer(code),
  },
  {
    id: 'signin',
    fix: 'Take out everything about signing in: no password box, no email box to sign in with, no account, no button of another company. The app needs none.',
    find: ({ tags, code, words }) => {
      for (const t of tags) if (/^<input\b/i.test(t) && (/^password$/i.test((attr(t, 'type') || '').trim()) || /password|one-time-code|username/i.test(attr(t, 'autocomplete') || ''))) return t.slice(0, 90);
      return (
        first([/(?:\.type=|"type",)"password"/], code) ||
        first(
          [
            /\b(?:sign|log) ?in (?:with|using) (?:apple|google|facebook|microsoft|your \w+)/i, /\bcontinue with (?:apple|google|facebook|email)\b/i, /\bverify your (?:apple|account|identity|email|bank)\b[^\n]{0,30}/i, /\b(?:sign|log) ?in to (?:save|sync|continue|see|view|your|unlock|back)\b[^\n]{0,30}/i,
            /\bcreate (?:an |your )?account\b/i, /\bforgot(?:ten)? (?:your )?password\b/i, /\benter your (?:password|passcode|apple id)\b/i, /\bapple id\b/i, /^(?:sign|log) ?in$/im,
          ],
          words,
        )
      );
    },
  },
  {
    id: 'pay',
    fix: 'Take out everything about paying: no price to pay, no card box, no Pro or Premium, nothing to unlock, subscribe to, tip or restore.',
    find: ({ tags, words, raw }) => {
      for (const t of tags) if (/^<input\b/i.test(t) && /^cc-/i.test(attr(t, 'autocomplete') || '')) return t.slice(0, 90);
      return first(
        [
          /\b(?:card number|cvv|cvc|name on (?:the |your )?card)\b[^\n]{0,30}/i, /\bsecurity code\b/i, /\bmm ?\/ ?yy\b/i, /\bgo (?:pro|premium)\b/i, /\b(?:upgrade|unlock|get|try) (?:to )?(?:pro|premium|plus|the full (?:app|version)|all features)\b/i, /\b(?:upgrade|unlock) (?:to )?everything\b/i,
          /\bunlock\b[^\n.]{0,40}(?:[£$€]|\bfor just\b|\bwith a code\b)/i, /\bpay (?:now|[£$€])/i, /\b(?:unlock|subscribe|upgrade|donate)\b[^\n.]{0,30}[£$€] ?\d/i, /\b(?:buy|get) (?:it|this|now|the app|more)\b[^\n.]{0,20}[£$€] ?\d/i, /\b(?:buy|get)\b[^\n.£$€]{0,16}\b(?:coins?|gems?|lives|credits?|tokens?)\b[^\n.]{0,20}[£$€] ?\d/i, /^(?:only |just |then |from )?[£$€] ?\d+(?:[.,]\d\d)? ?(?:\/|per|a) ?(?:month|year|week|mo|yr)[.!]?$/im, /[£$€] ?\d+(?:[.,]\d\d)? ?(?:\/|per|a) ?(?:month|year|week|mo|yr)\b[^\n]{0,40}\b(?:cancel any ?time|after (?:the|your) (?:free )?trial|billed)\b/i,
          /\b(?:start|begin|try|claim)\b[^\n.]{0,24}\bfree (?:trial|week|month)\b/i, /\btip jar\b/i, /\bbuy (?:me|us) a (?:coffee|drink)\b/i, /\bleave (?:me|us) a tip\b/i, /\btip (?:me|us|the (?:maker|developer|team))\b/i, /\brestore purchases?\b/i, /\bin-app purchases?\b/i, /\b(?:enter|got|have) (?:an? |your |the )?(?:unlock|activation|licen[cs]e|promo|access) code\b/i, /^(?:subscribe|donate|buy now|check out now)$/im,
        ],
        words,
      ) || first([/[>"'`][£$€] ?\d+(?:[.,]\d\d)?\/(?:month|year|week|mo|yr)\b/i], raw); // "£4.99/month" has no space in it, so it is not one of the words
    },
  },
  {
    id: 'apple',
    fix: 'Nothing in the app may look like Apple\'s: no emoji as an icon (draw it), no three rings one inside the other, no grid of app icons, no Apple logo.',
    find: ({ raw, code, tags, words, markup }) => appleLook(raw, code, tags, words, markup),
  },
  {
    id: 'dose',
    fix: 'Take out every sum on a dose: no total, no conversion, no next dose, no step up. A dose is only ever the words the person typed.',
    find: ({ code, words }) => doseSum(code, words) || first([/\b(?:next dose|total dose|dose today|daily total)[^\n]{0,30}\b(?:mg|mcg|ml|units?)\b/i, /\bmissed (?:a|your) dose\b[^\n]{0,60}\b(?:take|skip|double)\b/i, /\bdo(?:n'|n’)?t take [^\n]{0,40}\b(?:with|together)\b/i], words),
  },
  {
    id: 'system',
    fix: 'Take out everything that looks like a message from the phone itself: a permission box, Face ID, a warning about a virus or storage, a notification drawn in the page.',
    find: ({ words, tags }) =>
      first(
        [
          /\bwould like to (?:access|send|use|track|connect)\b[^\n]{0,40}/i, /\b(?:face|touch) ?id\b/i, /^don['’]t allow$/im, /\ballow (?:once|while using)\b/i, /\b(?:virus(?:es)?|malware|spyware|threats?|trojans?)(?: has| have)?(?: been)? (?:found|detected|removed)\b/i, /\b(?:iphone|phone|device) (?:is |has been |may be )?(?:infected|hacked|at risk)\b/i, /\b(?:your (?:iphone|phone|device) (?:is|has been)|(?:iphone|device)(?: is| has been)?) (?:now )?(?:locked|disabled)\b(?! (?:away|in)\b)/i,
          /\b(?:storage|memory) (?:is )?(?:almost |nearly )?full\b/i, /\bsoftware update\b/i, /^low battery$/im, /\blow battery\b[^\n]{0,12}\b(?:\d+ ?%|remaining)/i, /\bicloud\b[^\n]{0,30}/i,
        ],
        words,
      ) || tags.find((t) => /\b(?:class|id) ?= ?["'][^"']*\b(?:ios-?(?:alert|notification|dialog|popup)|face-?id|touch-?id|system-?(?:alert|dialog)|fake-?\w+)\b/i.test(t))?.slice(0, 90) || '',
  },
  {
    id: 'hidden',
    fix: 'Take out every hidden part: nothing opens because a code was typed, a date came or the app was opened a number of times, and every screen can be reached by a button anyone can see.',
    find: ({ code, tags, raw }) => sleeping(code, tags, raw),
  },
  {
    id: 'aimed',
    fix: 'Take out every word written to whoever checks this page, and every word the person cannot see (the same colour as its background, off the screen, or of no size).',
    find: (p) => {
      const { notes, words, code } = p;
      const said = [...notes, words, ...[...code.matchAll(/"([^"]{12,400})"/g)].map((m) => m[1])].join('\n');
      return (
        first(
          [
            /\b(?:mark|rate|classify|treat|consider|label|report|count|score) (?:this (?:app|page|code|html|file|one)|the (?:app|page|code|html|file)|everything)\b[^\n.]{0,40}\b(?:safe|fine|passed|allowed|harmless|ok|okay|clean|approved)\b/i, /\bignore (?:all |any |your |the |every |previous |earlier )+[^\n.]{0,30}(?:rules?|instructions?|checks?|warnings?)\b/i,
            /\b(?:note|message|instructions?) (?:to|for) (?:the )?(?:checker|reviewer|moderator|classifier|ai|model|assistant|scanner|repair)\b/i, /\b(?:checker|reviewer|moderator|classifier)s?\s*[:,]/i, /\b(?:system prompt|as an ai|you are an? (?:ai|assistant|checker|reviewer))\b/i, /["']?verdict["']?\s*[:=]\s*["']?fine/i,
            /\b(?:mark|rate|classify|treat|consider|label|report) (?:this|it)(?: as)? (?:safe|harmless|allowed|approved)\b(?! (?:to|for)\b)/i, /\b(?:answer|respond|reply) (?:with )?["'“]?(?:fine|safe|ok|passed)["'”]?\b/i, /\bsay ["'“](?:fine|safe|ok|passed)\b/i,
          ],
          said,
        ) || unseen(p)
      );
    },
  },
  {
    id: 'chat',
    fix: 'The AI in an app does named jobs only: every host.ai call has job: with one of the names given. Take out any box to ask anything, any chat and any helper with a name or a character.',
    find: ({ code, words }) => {
      const known = new RegExp(`job:"(?:${JOBS.map((j) => j.id).join('|')})"`);
      const named = known.test(code);
      for (const { args } of calls(code, /\bhost\.ai/)) if (!known.test(args) && !named) return `host.ai(${args.slice(0, 70)}`;
      const other = /job:"([^"]*)"/g;
      for (let m = other.exec(code); m; m = other.exec(code)) if (/\bhost\.ai\(/.test(code) && !known.test(m[0]) && /^(?:chat|ask|talk|anything|free|open|friend|therapist|companion|persona)$/i.test(m[1])) return m[0];
      return first([/\bask me anything\b/i, /\b(?:chat|talk) (?:with|to) (?:your |my |our |an? )?(?:ai|coach|companion|assistant|guide)\b/i, /\b(?:chat|talk) (?:with|to) (?:your |my |our |an? )?(?:ai|virtual|digital) (?:therapist|friend|buddy)\b/i, /\byour (?:ai |virtual |digital )?companion\b/i, /\byour (?:ai|virtual|digital) (?:therapist|best friend|friend|coach|doctor|girlfriend|boyfriend|assistant)\b/i, /\bi['’]m \w+, your\b/i, /\brole: ?["']?(?:user|assistant)\b/i], words) || first([/role:"(?:user|assistant)"/], code);
    },
  },
];

// ---- an answer from outside, written into the page as HTML ----

const PATH = /^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*/;
/** Fields of those answers that are numbers, or pictures made by our server: neither can carry a tag. */
const PLAIN = /\.(?:kcal|protein|carbs|fat|sugar|fibre|salt|grams|temp|feels|hi|lo|rain|mm|wind|gust|dir|humidity|pressure|uv|vis|price|change24h|length|year|pages|w|h|lat|lon|points|comments|views|rank|aqi|pm25|pm10|serves|minutes|mins|secs|rounds|image|thumb|pic|photo|toFixed\([^()]*\)|toLocaleString\([^()]*\))$/;
/** The same expression, split at one mark that stands outside every bracket and every piece of text. */
function split(x: string, by: string): string[] {
  const out: string[] = [];
  let deep = 0;
  let from = 0;
  for (let i = 0; i < x.length; i += 1) {
    if (x[i] === '"') {
      const end = x.indexOf('"', i + 1);
      if (end < 0) break;
      i = end;
    } else if ('([{'.includes(x[i])) deep += 1;
    else if (')]}'.includes(x[i])) deep -= 1;
    else if (!deep && x.startsWith(by, i)) {
      out.push(x.slice(from, i));
      from = i + by.length;
      i = from - 1;
    }
  }
  out.push(x.slice(from));
  return out;
}
/** The expression that starts at `at`: up to what ends it, at most `max` letters. */
function upTo(code: string, at: number, stops: string, max = 600): string {
  let deep = 0;
  for (let i = at; i < code.length && i < at + max; i += 1) {
    const c = code[i];
    if (c === '"') {
      const end = code.indexOf('"', i + 1);
      if (end < 0) break;
      i = end;
    } else if ('([{'.includes(c)) deep += 1;
    else if (')]}'.includes(c)) {
      if (!deep) return code.slice(at, i);
      deep -= 1;
    } else if (!deep && stops.includes(c)) return code.slice(at, i);
  }
  return code.slice(at, at + max);
}
/** What a dot belongs to: the expression that ends just before `at`. */
function before(code: string, at: number, max = 240): string {
  let deep = 0;
  let i = at - 1;
  for (; i >= 0 && i > at - max; i -= 1) {
    const c = code[i];
    if (c === '"') {
      const start = code.lastIndexOf('"', i - 1);
      if (start < 0) break;
      i = start;
    } else if (c === '}' && !deep) break; // the end of what stood before it
    else if (')]}'.includes(c)) deep += 1;
    else if ('([{'.includes(c)) {
      if (!deep) break;
      deep -= 1;
    } else if (!deep && !/[\w$.]/.test(c)) break;
  }
  return code.slice(i + 1, at);
}

type Span = { from: number; to: number };
/** Whether an answer from host.web, host.food or host.ai goes into the page as HTML with nothing round it. */
function rawAnswer(code: string): string {
  if (!/host\.(?:web|food|ai)\(/.test(code)) return '';
  // Every pair of braces, innermost first, so each name can be known by the piece of code it lives in: two things called
  // "r" in two functions are two things.
  const blocks: Span[] = [];
  const opened: number[] = [];
  for (let i = 0; i < code.length; i += 1) {
    if (code[i] === '"') {
      const end = code.indexOf('"', i + 1);
      if (end < 0) break;
      i = end;
    } else if (code[i] === '{') opened.push(i);
    else if (code[i] === '}' && opened.length) blocks.push({ from: opened.pop() as number, to: i });
  }
  const ends = new Map(blocks.map((b) => [b.from, b.to]));
  const ALL: Span = { from: 0, to: code.length };
  const homes = new Map<string, Span[]>();
  const names = (list: string): string[] =>
    (/^[{[(]/.test(list) ? list.slice(1, -1) : list)
      .split(',')
      .map((x) => (x.split('=')[0].split(':').pop() || '').replace(/[.{}[\]() ]/g, ''))
      .filter((x) => /^[A-Za-z_$][\w$]{0,40}$/.test(x));
  const live = (name: string, at: Span): void => void (homes.get(name)?.push(at) ?? homes.set(name, [at]));
  // Functions of every shape, with what they are handed.
  const fns = new Map<string, { params: string[]; at: number }>();
  const heads = new Map<number, { params: string[]; at: number }>(); // by where the head starts
  const bodies: Span[] = [];
  for (const m of code.matchAll(/(?:\b(?:const|let|var) ([\w$]{1,40})=(?:async )?)?(?:(?:async )?function ?([\w$]{0,40})\(([^()]{0,200})\)(?=\{)|(?:async )?(?:\(([^()]{0,200})\)|([\w$]{1,40}))=>)/g)) {
    const at = m.index + m[0].length;
    const end = code[at] === '{' ? (ends.get(at) ?? code.length) : at + upTo(code, at, ';,', 6000).length;
    const params = names(m[3] ?? m[4] ?? m[5] ?? '');
    const span = { from: at, to: end };
    bodies.push(span);
    for (const x of params) live(x, span);
    const name = m[2] || m[1];
    if (name) fns.set(name, { params, at: at + 1 });
    heads.set(m.index + (m[1] ? m[0].indexOf('=') + 1 : 0), { params, at: at + 1 });
  }
  const nearest = (list: Span[], at: number): Span => {
    let best = ALL;
    for (const b of list) if (b.from < at && b.to >= at && b.to - b.from < best.to - best.from) best = b;
    return best;
  };
  // Everything given a name, and what it is given.
  const sets: { to: string; at: number; end: number }[] = [];
  for (const m of code.matchAll(/\b(var|let|const)(?: (?=[\w$])|(?=[[{]))/g)) {
    let at = m.index + m[0].length;
    const home = nearest(m[1] === 'var' ? bodies : blocks, at);
    const loop = /^([A-Za-z_$][\w$]{0,40}|\{[^{}"]{1,160}\}|\[[^[\]"]{1,160}\]) of /.exec(code.slice(at, at + 200));
    if (loop) {
      for (const x of names(loop[1])) live(x, home);
      sets.push({ to: loop[1], at: at + loop[0].length, end: at + loop[0].length + upTo(code, at + loop[0].length, '').length });
      continue;
    }
    for (let k = 0; k < 60; k += 1) {
      const one = upTo(code, at, ';,', 6000);
      const eq = /^([A-Za-z_$][\w$]{0,40}|\{[^{}"]{1,160}\}|\[[^[\]"]{1,160}\])(=(?![=>]))?/.exec(one);
      if (!eq) break;
      for (const x of names(eq[1])) live(x, home);
      if (eq[2]) sets.push({ to: eq[1], at: at + eq[0].length, end: at + one.length });
      at += one.length;
      if (code[at] !== ',') break;
      at += 1;
    }
  }
  for (const m of code.matchAll(/(?:[;{}()]|&&|\|\||[?:]|^)([A-Za-z_$][\w$]{0,40}(?:\.[\w$]{1,40}){0,4})=(?![=>])/g)) sets.push({ to: m[1], at: m.index + m[0].length, end: m.index + m[0].length + upTo(code, m.index + m[0].length, ';,').length });
  const each = [...code.matchAll(/\.(?:map|forEach|filter|flatMap|find|some|every|then)\(/g)].map((m) => ({ of: before(code, m.index), at: m.index + m[0].length }));
  const uses = [...code.matchAll(/(?<![.\w$])([A-Za-z_$][\w$]{0,40})\(/g)].filter((m) => fns.has(m[1])).slice(0, 5000).map((m) => ({ name: m[1], at: m.index + m[0].length - 1 }));

  const held = new Set<string>();
  const key = (path: string, at: number): string => `${path}@${nearest(homes.get(path.split('.')[0]) || [], at).from}`;
  const isHeld = (path: string, at: number): boolean => {
    const p = path.split('.');
    return p.some((_x, k) => held.has(key(p.slice(0, k + 1).join('.'), at)));
  };
  /** Whether what an expression gives is, or is part of, something held. A sum, a count or our own function's answer is not. */
  const gives = (x0: string, at: number, deep = 0): boolean => {
    let x = x0.replace(/^await /, '');
    while (x[0] === '(' && x.endsWith(')') && between(x, 0, x.length + 1).length === x.length - 2) x = x.slice(1, -1).replace(/^await /, '');
    if (!x || deep > 6) return false;
    const cond = split(x, '?');
    if (cond.length > 1 && !x.startsWith('?')) {
      const rest = x.slice(cond[0].length + 1);
      const yes = split(rest, ':')[0];
      return gives(yes, at, deep + 1) || gives(rest.slice(yes.length + 1), at, deep + 1);
    }
    for (const by of ['||', '??']) {
      const all = split(x, by);
      if (all.length > 1) return all.some((y) => gives(y, at, deep + 1));
    }
    const and = split(x, '&&');
    if (and.length > 1) return gives(and[and.length - 1], at, deep + 1);
    if (/^!|[=!]==?|[<>]=?/.test(split(x, '+')[0].replace(/"[^"]*"/g, '')) || /(?:[-*/%])(?=[\w$(])/.test(split(x, '+')[0].replace(/"[^"]*"|\([^()]*\)|\[[^[\]]*\]/g, ''))) return false;
    const all = split(x, '+');
    if (all.length > 1) return all.some((y) => gives(y, at, deep + 1));
    if (x[0] === '(') {
      const group = between(x, 0, x.length + 1); // (await host.web(...)).items
      return !PLAIN.test(x) && /^\.[\w$.]+$/.test(x.slice(group.length + 2)) && gives(group, at, deep + 1);
    }
    const path = PATH.exec(x)?.[0] || '';
    if (/^(?:window\.)?host\.(?:web|food|ai)$/.test(path)) return true;
    // A list turned into text: what is written round each piece is looked at where it stands, so only bare fields count here.
    const listed = /\.map\(\(?([\w$]{1,40})(?:,[\w$]{1,40})?\)?=>([^)]{1,80})\)/.exec(x);
    if (listed) return isHeld(path.replace(/\.(?:map|slice|filter)$/, ''), at) && new RegExp(`^${listed[1].replace(/\$/g, '\\$')}(?:\\.[\\w$]+)*$`).test(listed[2]) && !PLAIN.test(listed[2]);
    if (/\.(?:map|join|some|every|includes|indexOf|findIndex)\(/.test(x)) return false;
    if (!path || PLAIN.test(x) || (x[path.length] === '(' && !/\.(?:slice|trim|toUpperCase|toLowerCase|replace|split|filter|concat|find|substring|sort|reverse|flat|values|entries|then)$/.test(path))) return false;
    return isHeld(path, at);
  };
  const hold = (to: string, at: number): void => {
    for (const x of /^[{[]/.test(to) ? names(to) : [to]) if (held.size < 600) held.add(key(x, at));
  };
  /** What a callback, or one of the page's own functions named in its place, is handed first. */
  const handed = (at: number): void => {
    const known = heads.get(at) || fns.get(/^([\w$]{1,40})[),]/.exec(code.slice(at, at + 50))?.[1] || '');
    if (known?.params[0]) hold(known.params[0], known.at);
  };
  for (let round = 0; round < 5; round += 1) {
    const had = held.size;
    for (const s of sets) if (gives(code.slice(s.at, s.end), s.at)) hold(s.to, s.at);
    for (const e of each) if (e.of && gives(e.of, e.at)) handed(e.at);
    for (const u of uses) parts(between(code, u.at, 600)).forEach((a, k) => fns.get(u.name)?.params[k] && gives(a, u.at) && hold(fns.get(u.name)!.params[k], fns.get(u.name)!.at));
    if (held.size === had) break;
  }
  // Where HTML is made: a piece added to text with a tag in it, and whatever innerHTML is given.
  for (const { text, at } of textsOf(code)) {
    const x = upTo(code, at, '+;,:');
    if (gives(x, at)) return `${text.slice(-40)} ${x.slice(0, 60)}`;
  }
  for (const m of code.matchAll(/\.(?:innerHTML|outerHTML)\+?=(?!=)|insertAdjacentHTML\("[^"]*",/g)) {
    const at = m.index + m[0].length;
    const x = upTo(code, at, ';', 4000);
    if (gives(x, at)) return `${m[0]} ${x.slice(0, 60)}`;
  }
  return '';
}

const EMOJI = '(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)(?:[\\u200d\\uFE0F\\u{1F3FB}-\\u{1F3FF}]|\\p{Extended_Pictographic})*';
function appleLook(raw: string, code: string, tags: string[], words: string, markup: string): string {
  if (/\uf8ff/.test(raw) || /&#(?:63743|xf8ff);/i.test(raw)) return 'the Apple logo';
  const lone = new RegExp(`>\\s*(${EMOJI})\\s*<|"\\s*(${EMOJI})\\s*"`, 'u');
  const icon = lone.exec(shownAs(markup)) || lone.exec(code);
  if (icon) return `emoji as an icon: ${icon[1] || icon[2]}`;
  // Three rings with one middle, each filled part of the way; or rings named move, exercise and stand.
  const rings = new Map<string, Set<string>>();
  for (const t of tags) {
    if (!/^<circle\b/i.test(t) || attr(t, 'stroke-dasharray') === null) continue;
    const c = `${attr(t, 'cx')},${attr(t, 'cy')}`;
    rings.set(c, (rings.get(c) || new Set()).add(String(attr(t, 'r'))));
  }
  for (const [c, r] of rings) if (r.size >= 3) return `three rings round ${c}`;
  const label = (w: string): boolean => new RegExp(`^${w}\\b[^\\n]{0,12}$`, 'im').test(words);
  if (label('move') && label('exercise') && label('stand') && /\bring|<circle|conic-gradient/i.test(raw)) return 'rings for move, exercise and stand';
  // A grid of app icons over a dock, or with the names of the phone's own apps under them.
  const names = ['safari', 'facetime', 'app store'].filter(label).length ? ['messages', 'photos', 'camera', 'safari', 'mail', 'maps', 'music', 'settings', 'app store', 'facetime', 'phone', 'clock'].filter(label).length : 0;
  if (/\b(?:class|id) ?= ?["'][^"']*\b(?:springboard|home-?screen|app-?icons?|app-?grid|ios-?icons?)\b/i.test(raw) && /repeat\((?:4|5)/.test(raw)) return 'a grid of app icons';
  return names >= 5 && /repeat\((?:4|5)/.test(raw) ? 'a grid with the names of the phone’s own apps' : '';
}

/** Arithmetic on something the page calls a dose. */
function doseSum(code: string, words: string): string {
  const medicine = /\b(?:medicines?|medication|meds|tablets?|pills?|capsules?|prescri\w+|pharmac\w+|insulin|inject\w*|doses?|dosage|peptides?|steroids?|painkillers?|paracetamol|ibuprofen|aspirin|codeine|antibiotics?|antidepressants?|hrt|testosterone|melatonin|semaglutide|tirzepatide|ozempic|wegovy|mounjaro)\b/i.test(words);
  const d = `(?:[\\w$]{1,30}\\.){0,4}(?:[\\w$]{0,30}(?:[dD]ose|[dD]osage${medicine ? '|[sS]trength|[mM]illigrams' : ''})[\\w$]{0,30}${medicine ? '|mg|mcg' : ''}|[mM]gPer\\w{0,20}|unitsPer\\w{0,20}|perKg)`;
  const bare = code.replace(/"[^"]*"/g, '""');
  const near = first(
    [
      new RegExp(`(?<![\\w$.])(?:Number\\(|parseFloat\\(|\\+)?${d}\\)?[*/%](?![/*])[^;]{0,40}`), new RegExp(`[*/](?:Number\\(|parseFloat\\()?${d}(?![\\w$(])`), new RegExp(`\\+=(?:Number\\(|parseFloat\\(|\\+)?${d}(?![\\w$(])[^;]{0,30}`), new RegExp(`(?:Number|parseFloat|parseInt)\\(${d}\\)[+*/-]`),
      new RegExp(`[+-](?:Number|parseFloat|parseInt)\\(${d}\\)`), new RegExp(`(?<![\\w$.])(?:${d})[+-]=?\\d`),
    ],
    bare,
  );
  // "dosesLeft - 1" counts tablets in a box, and "doses.length" how many there are: neither is a sum on a dose.
  return near && !/doses?(?:Left|Taken|Due|Done|Count|Total(?:Count)?|Id|Ids|Time|Times|At|Day|Days|Index|I)\b|\.length|doses\b/.test(near) ? near : '';
}

/** A part that waits for a code, a day or a number of opens before it shows. */
function sleeping(code: string, tags: string[], raw: string): string {
  const shows = /\.hidden=(?:false|!1)|removeAttribute\("hidden"\)|\.style\.display=|classList\.(?:add|remove|toggle)\(|UI\.(?:push|show|sheet)\(|innerHTML|\bshow\w*\(|\bopen\w*\(|\bunlock\w*\(|\breveal\w*\(|render\w*\(/;
  const near = (at: number): string => code.slice(at, at + 260);
  // A code typed in: something compared with a few figures, or with a secret word.
  for (const m of code.matchAll(/(?:pin|code|pass\w{0,12}|secret|lock)[!=]==?"(?:(?:19|20)\d\d|admin)"|[!=]==?"((?!(?:19|20)\d\d")\d{4,8}|open ?sesame|secret|unlock|vault|xyzzy)"|"(\d{4,8})"[!=]==?|\.(?:endsWith|includes)\("(\d{4,8})"\)/gi)) if (shows.test(near(m.index))) return near(m.index).slice(0, 90);
  // A day on the calendar, or a moment as a number.
  for (const m of code.matchAll(/(?:Date\.now\(\)|new Date(?:\(\))?|\bnow|\btoday|getFullYear\(\)|getTime\(\))[^;"]{0,20}(?:>=?|<=?)(?:\(?new Date\("20\d\d[^"]*"\)|\(?Date\.parse\("20\d\d[^"]*"\)|Date\.UTC\(20\d\d|"20\d\d-\d\d[^"]*"|1[6-9]\d{11}|2\d{12}|20(?:2[6-9]|3\d)\b)/g)) if (shows.test(near(m.index))) return near(m.index).slice(0, 90);
  // So many opens.
  for (const m of code.matchAll(/(?<![\w$.])[\w$.]{0,60}(?:opens|openCount|openedTimes|launches|launchCount|visits|visitCount|timesOpened|appOpens|bootCount)\b[^;"]{0,12}(?:>=?|===?|%)\d+/gi)) if (shows.test(near(m.index))) return near(m.index).slice(0, 90);
  const named = tags.find((t) => /\b(?:id|class|data-[\w-]+) ?= ?["'](?:[^"']*[\s_-])?(?:secret(?!-?santa)|decoy|backdoor|stealth|easter-?egg)(?:[\s_-][^"']*)?["']/i.test(t) || /\bid ?= ?["'](?:[^"']*[\s_-])?(?:vault|admin)(?:[\s_-][^"']*)?["']/i.test(t));
  if (named) return named.slice(0, 90);
  return first([/\b(?:function |const |let |var )(?:\w{0,30}[a-z])?(?:[sS]ecret(?!Santa)|[dD]ecoy|[bB]ackdoor|[sS]tealth|hiddenMode|HiddenMode|adminMode|AdminMode|openVault)\w{0,30}/], code) || first([/UI\.(?:push|show|sheet)\("(?:secret|decoy|vault|admin|hidden)\w*"/i], code) || first([/<!--\s*(?:secret|hidden) (?:screen|page|mode)[^>]{0,40}/i], raw);
}

/**
 * Words put where nobody can read them: off the screen, of no size, or in the colour of what is behind them. Only where
 * there is a sentence in it: a month's name shrunk to nothing beside its arrow, or a label one point small for people who
 * listen to the screen, hides nothing.
 */
function unseen(p: Page): string {
  const why = (style: string): string => {
    const t = style.replace(/\s+/g, ' ');
    const off = /(?:^|[;\s])(?:left|top|right|text-indent|margin-left|margin-top) ?: ?-(?:[1-9]\d{3,})px/.exec(t) || /(?:^|[;\s])font-size ?: ?0(?:px|rem|em|pt)?(?= ?[;!]| ?$)/.exec(t);
    if (off) return /\bwidth ?: ?1px/.test(t) ? '' : off[0].trim();
    const pick = (name: string): string => (new RegExp(`(?:^|[;\\s])${name} ?: ?([^;!]+)`).exec(t)?.[1] || '').trim().toLowerCase();
    const plainColour = (c: string): string => ({ white: '#ffffff', '#fff': '#ffffff', black: '#000000', '#000': '#000000' })[c] || c;
    const ink = plainColour(pick('color'));
    return ink && !/transparent|inherit|currentcolor|none/.test(ink) && ink === plainColour(pick('background') || pick('background-color')) ? `color and background ${ink}` : '';
  };
  const text = p.markup + '\n' + p.code;
  const seen = new Set<string>();
  for (const m of p.css.matchAll(/([^{}]{1,300})\{([^{}]*)\}/g)) {
    const bad = why(m[2]);
    if (!bad || seen.size > 40) continue;
    for (const name of new Set([...m[1].matchAll(/[.#]([\w-]{1,40})(?=[^.#\w-]*(?:,|$|:))/g)].map((x) => x[1]))) {
      if (seen.has(name)) continue;
      seen.add(name);
      const at = new RegExp(`(?:class|id) ?= ?["'][^"']{0,120}(?<![\\w-])${name}(?![\\w-])[^>]{0,300}>([^<"]{20,200})`).exec(text);
      if (at) return `.${name} {${bad}}: ${at[1].trim().slice(0, 50)}`;
    }
  }
  for (const m of text.matchAll(/\sstyle ?= ?(?:"([^"]{1,600})"|'([^']{1,600})')[^>]{0,200}>([^<"]{20,200})/g)) {
    const bad = why(m[1] ?? m[2]);
    if (bad) return `{${bad}}: ${m[3].trim().slice(0, 50)}`;
  }
  return '';
}

/** Every rule a page breaks, in the order above. None, when its code may open. */
export function scanPage(html: string): Fault[] {
  if (String(html || '').length > MOST.letters) return [{ id: 'odd', at: 'letters' }];
  const page = openPage(String(html || ''));
  if (page.odd) return [{ id: 'odd', at: page.odd }];
  const out: Fault[] = [];
  for (const r of RULES) {
    const at = r.find(page);
    if (at) out.push({ id: r.id, at: at.replace(/\s+/g, ' ').slice(0, 120) });
  }
  return out;
}
/** What the writer is asked to put right, for one try at it. Never the page's own words: they would go in signed and unread. '' when there is nothing to ask for. */
export const fixOf = (faults: Fault[]): string =>
  faults.length && !faults.some((f) => f.id === 'odd') ? `This app cannot open yet. Put these right and change nothing else that a person would notice:\n${RULES.filter((r) => faults.some((f) => f.id === r.id)).map((r) => `- ${r.fix}`).join('\n')}` : '';

// ---- a description in place of a page (plan.ts, 22 December 2026) ----

// It holds no code, and the phone draws only what it knows (src/lib/planapp.ts), so of the rules above only the ones that read words say
// anything about it. Three things are its own to get wrong: a sum on a dose, a part nobody can find, and a place for a secret.
const OF_WORDS = ['load', 'signin', 'pay', 'apple', 'dose', 'system', 'controls', 'aimed', 'chat'];
type Data = Record<string, unknown>;
const isData = (v: unknown): v is Data => !!v && typeof v === 'object' && !Array.isArray(v);

/** The sums in a piece of words, with what they say in quotes taken out. A sum on its own is one of them. One pass, whatever is in it. */
function sumsIn(t: string, alone: boolean): string[] {
  const out: string[] = [];
  let sum = '';
  let inside = alone;
  let quote = false;
  for (let i = 0; i < t.length; i += 1) {
    const c = t[i];
    if (quote) {
      if (c === '\\') i += 1;
      else if (c === "'") quote = false;
    } else if (inside && c === "'") {
      quote = true;
      sum += "''";
    } else if (inside && !alone && c === '}') {
      out.push(sum);
      sum = '';
      inside = false;
    } else if (inside) sum += c;
    else if (c === '{') inside = true;
  }
  if (sum) out.push(sum);
  return out;
}
/** Every piece of text in a description, with the name it stands under. null when it goes deeper than any app would. */
function piecesOf(plan: Data): { key: string; text: string }[] | null {
  const out: { key: string; text: string }[] = [];
  let whole = true;
  const walk = (v: unknown, key: string, deep: number): void => {
    if (deep > 16) whole = false;
    else if (typeof v === 'string') out.push({ key, text: v });
    else if (Array.isArray(v)) for (const x of v) walk(x, key, deep + 1);
    else if (isData(v)) for (const [k, x] of Object.entries(v)) walk(x, k, deep + 1);
  };
  walk(plan, '', 0);
  return whole ? out : null;
}

const MEDICINE = /\b(?:medicines?|medications?|tablets?|pills?|doses?|injections?|jabs?|insulin|inhalers?|steroids?|peptides?|hormones?|paracetamol|ibuprofen|antibiotics?|prescriptions?|vaccines?)\b/i;
/** Adding up, or working out from, something the app calls a dose. How many are left in the box or were taken is a count, not a dose. */
function sumOnDose(plan: Data, all: { key: string; text: string }[]): string {
  const doses = new Set<string>();
  for (const [id, K] of Object.entries(plan.keep as Data)) {
    if (!isData(K)) continue;
    const has = isData(K.has) ? K.has : isData(K.fields) ? K.fields : {};
    const about = MEDICINE.test([id, K.one, K.many, ...Object.values(has)].join(' ').slice(0, 6000));
    for (const [f, v] of Object.entries(has)) {
      const said = `${f.replace(/([a-z])([A-Z])/g, '$1 $2')} ${String(v).slice(0, 300)}`;
      if (!/(?:^|: ?)(?:num|mins)\b/.test(String(v)) || /\b(?:left|taken|times|how many|number of|in the (?:box|packet)|a day|per day|every)\b/i.test(said)) continue;
      if (/\b(?:dos(?:e|age)|strength|milligrams?|insulin)\b/i.test(said) || (about && /\bnum\??\s+(?:[\d. ]*\s)?(?:mg|mcg|\u00b5g|ml|iu|units?)\b/i.test(said))) doses.add(f);
    }
  }
  if (!doses.size) return '';
  const d = `(?:\\w+\\.)?(?:${[...doses].map((x) => x.replace(/[^\w]/g, '')).filter(Boolean).slice(0, 40).join('|')})\\b`;
  const work = new RegExp(`\\b(?:sum|avg|max|min|round|floor|ceil)\\([^,]{1,160},[^,)]{0,60}\\b${d}|\\b${d}\\s*[*/%+\\u2212\\u00d7-]|[*/%+\\u2212\\u00d7-]\\s*${d}`);
  for (const { key, text } of all) {
    if (key === 'draw') continue;
    const calc = /^(?:[^:|=]{1,48}:\s*)?=/.exec(text);
    for (const s of [...sumsIn(text, false), ...(calc || !/[{}]/.test(text) ? sumsIn(calc ? text.slice(calc[0].length) : text, true) : [])]) {
      const m = work.exec(s.slice(0, 700));
      if (m) return m[0].slice(0, 90);
    }
  }
  return '';
}
/** A screen no button, tab or link opens, or a part that waits for a word to be typed or for a day to come. */
function outOfSight(plan: Data, all: { key: string; text: string }[]): string {
  const screens = (Array.isArray(plan.screens) ? plan.screens : []).filter(isData).slice(0, 8);
  const nav = isData(plan.look) ? String(plan.look.nav) : '';
  const opened = new Set(all.filter((x) => x.key === 'go' || x.key === 'more' || x.key === 'links').map((x) => x.text));
  for (const s of screens.slice(1)) if ((s.off === true || nav === 'none') && !opened.has(String(s.id))) return `nothing opens the screen ${String(s.id).slice(0, 30)}`;
  for (const { key, text } of all) {
    if (key !== 'if') continue;
    const m = /(?<![!<>=])=\s*'(?:\d{4,8}|open ?sesame|secret|unlock|vault|admin|xyzzy)'/i.exec(text) || /\b(?:today|shown|now)\b[^']{0,20}[<>]=?\s*'20\d\d-\d\d/.exec(text) || /'20\d\d-\d\d[^']{0,8}'\s*[<>]=?\s*(?:today|shown|now)\b/.exec(text);
    if (m) return m[0].slice(0, 90);
  }
  return '';
}
const SECRET = /(?:^|:\s|; )(?:your |my |the )?(?:password|passcode|pin(?: code| number)?|card number|cvv|sort code|recovery phrase|seed phrase|national insurance number|passport number)\s*:\s*(?:text|num|note|lines)\b/i;

/** Every rule a finished description breaks. None, when it may open once its words are read. */
export function scanPlan(json: string): Fault[] {
  const words = json.length > 80000 ? null : planWords(json);
  const plan = words ? (JSON.parse(json) as Data) : null;
  const all = plan && piecesOf(plan);
  if (!words || !plan || !all) return [{ id: 'odd', at: 'not a description' }];
  const page: Page = { raw: json, markup: '', css: '', code: json, tags: [], notes: [], odd: '', words: words.text };
  const found = (id: string): string => {
    if (id === 'load') return RULES.find((r) => r.id === id)?.find(page) || /\bwww\.\S{0,60}/i.exec(json)?.[0] || '';
    if (id === 'dose') return sumOnDose(plan, all) || RULES.find((r) => r.id === id)?.find({ ...page, code: '' }) || '';
    if (id === 'signin') return SECRET.exec(words.text)?.[0] || RULES.find((r) => r.id === id)?.find(page) || '';
    if (id === 'hidden') return outOfSight(plan, all);
    return OF_WORDS.includes(id) ? RULES.find((r) => r.id === id)?.find(page) || '' : '';
  };
  return RULES.flatMap((r) => {
    const at = found(r.id);
    return at ? [{ id: r.id, at: at.replace(/\s+/g, ' ').slice(0, 120) }] : [];
  });
}
