// The posters of Make another (?lib=1, 23 December 2026; screens/Lib2.tsx): one for every idea the ranker can put in the row. Each is a field of the
// app's own colour with one big thing on it: a drawing of our own ready-made app wherever it has one (art.json, tools/posters/grab.py), or the best thing
// in it drawn again large, where the app itself is a list. 248 by 330 points, the card's size; its name stands over the lower third, so nothing that
// matters is there, and the colour is deep at the foot.
//
// Movement: every one is Motion's `animate` (motion 15.0.3, MIT), four seconds that end where they began, with the library's own "easeInOut" or an even
// pace. Nothing else moves. tools/posters/record.py steps them by hand and films them.
/* global ART */
const T = 4;
const soft = (o = {}) => ({ duration: T, ease: 'easeInOut', ...o });
const even = (o = {}) => ({ duration: T, ease: 'linear', ...o });
const bg = (a, b, { lx = 0.3, ly = 0.18, light = '#ffffff', lo = 0.32, r = 0.75 } = {}) => `<defs><linearGradient id="bg" x1=".2" y1="0" x2=".62" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="li" cx="${lx}" cy="${ly}" r="${r}"><stop offset="0" stop-color="${light}" stop-opacity="${lo}"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient></defs><rect width="248" height="330" fill="url(#bg)"/><rect width="248" height="330" fill="url(#li)"/>`;
const at = (x, y, s, r, inner, more = '') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" ${more}>${inner}</g>`;
const g = (cls, inner, more = '') => `<g class="${cls}" ${more}>${inner}</g>`;
const SH = 'filter="url(#sh)"';
const S2 = 'filter="url(#s2)"';
/** A drawing of ours, its middle at x, y. `map`: colours changed for the field it stands on. */
const art = (name, x, y, w, map = {}) => {
  let s = ART[name];
  for (const [a, b] of Object.entries(map)) s = s.replaceAll(a, b);
  const [, , vw, vh] = /viewBox="([^"]+)"/.exec(s)[1].split(' ').map(Number);
  const h = (w * vh) / vw;
  return s.replace('<svg ', `<svg x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" overflow="visible" `);
};
const floor = (x, y, rx, o = 0.24) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.12}" fill="#000" opacity="${o}" filter="url(#bl)"/>`;
const NONE = 'rgba(0,0,0,0)';
const stars = (list) => list.map(([x, y, r, k]) => `<circle class="st${k}" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('');
const star5 = (r) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; return (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(1) + ' ' + (Math.sin(a) * q).toFixed(1); }).join('')}Z" stroke-linejoin="round" stroke-width="${r * 0.22}"/>`;
const wave = (y, h, w) => { let d = `M${-2 * w} ${y}`; for (let x = -2 * w; x < 248 + 2 * w; x += w) d += ` q${w / 4} ${-h} ${w / 2} 0 t${w / 2} 0`; return d + ' V400 H' + -2 * w + 'Z'; };
const bob = (q, d = 6, more = {}) => [q, { y: [0, -d, 0] }, soft(more)];

// Food, seen from above, drawn by us: every piece has its own light, its own shade and what makes it that food (grain, seeds, skin).
const FOOD = `<defs><radialGradient id="pl" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#f4efe6"/><stop offset="1" stop-color="#d9cfbf"/></radialGradient><radialGradient id="bw" cx=".5" cy=".56" r=".55"><stop offset="0" stop-color="#fffdf8"/><stop offset=".78" stop-color="#efe7d9"/><stop offset="1" stop-color="#c9bba4"/></radialGradient><linearGradient id="sa" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#ffa06f"/><stop offset=".55" stop-color="#f9764a"/><stop offset="1" stop-color="#d9512c"/></linearGradient><radialGradient id="yo" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ffdc6b"/><stop offset=".6" stop-color="#ffb11f"/><stop offset="1" stop-color="#e8830c"/></radialGradient><radialGradient id="to" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#ff8468"/><stop offset=".55" stop-color="#e93a2c"/><stop offset="1" stop-color="#a9160f"/></radialGradient><linearGradient id="av" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3f0a4"/><stop offset=".62" stop-color="#c9dc72"/><stop offset="1" stop-color="#8fbb3f"/></linearGradient><linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fd35a"/><stop offset="1" stop-color="#2f7f2c"/></linearGradient><radialGradient id="cu" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#f3fbdc"/><stop offset="1" stop-color="#cfe9a2"/></radialGradient><radialGradient id="pe" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c6ee86"/><stop offset="1" stop-color="#5a9e2f"/></radialGradient><linearGradient id="po" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".6" stop-color="#f2b23d"/><stop offset="1" stop-color="#b96f14"/></linearGradient><filter id="fs" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx=".6" dy="2.2" stdDeviation="1.7" flood-color="#3a1a05" flood-opacity=".42"/></filter><filter id="ri" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".2 .34" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .62  0 0 0 0 .52  0 0 0 0 .36  0 0 0 2.6 -1.35"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>`;
const FS = 'filter="url(#fs)"';
const leaf = (x, y, s, r) => at(x, y, s, r, '<path d="M0 0 C-13 -8 -14 -26 0 -40 C14 -26 13 -8 0 0z" fill="url(#lf)"/><path d="M0 -1 V-34 M0 -11 l-6 -6 M0 -11 l6 -6 M0 -20 l-6 -6 M0 -20 l6 -6" stroke="#d4f2a6" stroke-width="1.1" stroke-linecap="round" fill="none" opacity=".75"/>', FS);
const salmon = (x, y, s, r) => at(x, y, s, r, '<path d="M-22 -9 C-10 -17 12 -17 23 -8 C26 2 20 11 10 12 C-4 14 -18 12 -24 4z" fill="url(#sa)"/><path d="M-15 -11 C-10 -3 -12 6 -16 10 M-5 -14 C1 -5 0 6 -4 12 M7 -14 C13 -5 12 5 7 12 M17 -11 C21 -4 20 3 17 8" stroke="#ffe0cc" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".9"/><path d="M-18 -9 C-8 -14 8 -15 18 -9" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".5"/>', FS);
const egg = (x, y, s, r) => at(x, y, s, r, '<ellipse rx="19" ry="23" fill="#fff"/><ellipse rx="19" ry="23" fill="none" stroke="#dccfb8" stroke-width="1.2"/><circle cy="3" r="11.4" fill="url(#yo)"/><ellipse cx="-3.6" cy="-1.4" rx="3.4" ry="2.2" fill="#fff" opacity=".65" transform="rotate(-30 -3.6 -1.4)"/>', FS);
const tomato = (x, y, s, r) => at(x, y, s, r, '<circle r="12" fill="url(#to)"/><ellipse cx="-4" cy="-5" rx="3.6" ry="2.2" fill="#fff" opacity=".7" transform="rotate(-34 -4 -5)"/><path d="M0 -10 l2 5 5 -2 -3 5 4 3 -6 0 -1 5 -3 -4 -5 2 2 -5 -4 -3 6 -1z" fill="#3f8f34" transform="translate(3 -2) scale(.62)"/>', FS);
const avo = (x, y, s, r) => [-16, -8, 0, 8, 16].map((d, i) => at(x, y, s, r + d * 1.9, `<path d="M-4 -26 C6 -24 9 -6 3 15 C1 19 -5 19 -6 14 C-3 0 -5 -14 -4 -26z" transform="translate(${d * 1.15} ${Math.abs(d) * 0.22})" fill="url(#av)" stroke="#4e7d25" stroke-width=".9"/>`, FS)).join('');
const cuke = (x, y, s) => at(x, y, s, 0, `<circle r="11.4" fill="#3b8a3a"/><circle r="10" fill="url(#cu)"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-4.8" rx="1.1" ry="2.3" fill="#fffdf0" stroke="#b9d68a" stroke-width=".5" transform="rotate(${a})"/>`).join('')}`, FS);
const peas = (list) => list.map(([x, y, r = 4.6]) => `<g ${FS}><circle cx="${x}" cy="${y}" r="${r}" fill="url(#pe)"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.26}" fill="#fff" opacity=".8"/></g>`).join('');
const seeds = (list) => list.map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="1.9" ry="1" transform="rotate(${r} ${x} ${y})" fill="${i % 3 ? '#fff3d0' : '#3a2a1c'}"/>`).join('');
const plateOf = (x, y, r, well) => `<g ${SH}><circle cx="${x}" cy="${y}" r="${r}" fill="url(#pl)"/></g><circle cx="${x}" cy="${y}" r="${r - 1.5}" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/><circle cx="${x}" cy="${y}" r="${well}" fill="url(#bw)"/><circle cx="${x}" cy="${y}" r="${well}" fill="none" stroke="#b9a888" stroke-opacity=".45" stroke-width="1.4"/>`;

const SCENES = {
  'kit-calories': () => ({
    svg: bg('#35c987', '#053f2d') + FOOD + floor(124, 222, 84) + '<circle cx="124" cy="120" r="97" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="13"/><g transform="rotate(-90 124 120)"><circle class="ar" cx="124" cy="120" r="97" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="34"/></g>' +
      plateOf(124, 120, 79, 66) +
      g('f', `<circle cx="124" cy="120" r="66" fill="none"/><path d="M66 128 C64 92 92 62 128 60 C158 60 182 84 184 114 C186 150 158 180 124 180 C92 180 68 158 66 128z" fill="#fbf3e2" ${FS}/><path d="M66 128 C64 92 92 62 128 60 C158 60 182 84 184 114 C186 150 158 180 124 180 C92 180 68 158 66 128z" fill="#000" filter="url(#ri)"/>` +
        leaf(88, 98, 0.86, -52) + leaf(98, 86, 0.9, -28) + leaf(84, 114, 0.8, -84) + avo(160, 102, 1.02, 26) + salmon(108, 150, 1.06, 14) + salmon(118, 134, 1.06, 6) + salmon(98, 164, 0.9, 20) + egg(148, 148, 0.98, 24) + cuke(116, 82, 0.92) + cuke(131, 77, 0.92) + tomato(97, 118, 0.86, 0) + tomato(113, 107, 0.72, 30) + peas([[132, 104], [139, 112], [130, 114, 4.2], [168, 134, 4.2], [172, 126, 4]]) + seeds([[106, 146, 20], [117, 131, 70], [126, 138, 10], [101, 160, 50], [111, 155, 120], [122, 128, 150]])),
    move: [['.ar', { strokeDashoffset: [34, 14, 34] }, soft()], ['.f', { rotate: [0, 9, 0] }, soft()]],
  }),
  'kit-meals': () => {
    const steel = '<linearGradient id="fk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffdf8"/><stop offset=".5" stop-color="#d9d2c6"/><stop offset="1" stop-color="#f7f2ea"/></linearGradient>';
    const fork = '<path d="M-12 -66 q0 34 6 38 q4 3 3 12 L-5 60 q0 6 5 6 q5 0 5 -6 L3 -16 q-1 -9 3 -12 q6 -4 6 -38 M-4 -66 V-36 M4 -66 V-36" stroke="url(#fk)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-4 -14 h8 L6 62 q-6 7 -12 0z" fill="#e9e3d8"/>';
    const knife = '<path d="M-5 64 V2 V-64 C10 -58 14 -28 9 0 H4 V64 q-5 5 -9 0z" fill="url(#fk)"/><path d="M-2 -52 V0" stroke="#fff" stroke-width="1.6" opacity=".8"/>';
    const bean = (x, y, r, w = 46) => at(x, y, 1, r, `<rect x="${-w / 2}" y="-3" width="${w}" height="6" rx="3" fill="url(#lf)"/><path d="M${-w / 2 + 5} -1 H${w / 2 - 6}" stroke="#dcf7b0" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`, FS);
    const spud = (x, y, s, r) => at(x, y, s, r, '<ellipse rx="13" ry="10.5" fill="url(#po)"/><path d="M-7 -4 q5 -5 11 -3" stroke="#fff3c9" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="4" cy="3" r="1" fill="#8a4f0c"/><circle cx="-3" cy="5" r=".8" fill="#8a4f0c"/>', FS);
    return {
      svg: bg('#ffc24a', '#a82c06') + FOOD + `<defs>${steel}</defs>` + `<g ${S2}>${at(21, 122, 0.98, -3, fork)}${at(226, 124, 0.98, 3, knife)}</g>` + plateOf(124, 122, 84, 64) +
        g('f', '<circle cx="124" cy="122" r="66" fill="none"/>' + bean(150, 88, 28) + bean(154, 96, 20) + bean(152, 104, 32) + bean(160, 111, 24, 40) + spud(92, 158, 1, 10) + spud(114, 166, 1.04, -20) + spud(103, 146, 0.92, 40) + spud(130, 156, 0.88, 14) + salmon(106, 112, 2.02, -16) +
          at(152, 140, 1, 14, '<circle r="15" fill="#ffd23c"/><circle r="12.6" fill="#fff6c7"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -1.6 L-3.6 -10.4 Q0 -12.6 3.6 -10.4z" fill="#ffdf55" transform="rotate(${a})"/>`).join(''), FS) +
          at(98, 104, 0.6, -40, '<path d="M0 26 V-20 M0 14 l-11 -9 M0 14 l11 -9 M0 4 l-11 -9 M0 4 l11 -9 M0 -6 l-9 -8 M0 -6 l9 -8" stroke="#2f7f2c" stroke-width="3.6" stroke-linecap="round" fill="none"/>', FS) + tomato(80, 134, 0.8, 0) + tomato(73, 118, 0.66, 20)),
      move: [['.f', { rotate: [0, 9, 0] }, soft()]],
    };
  },
  'kit-workouts': () => {
    const plate = (x, w, h, a, b) => `<rect x="${x}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="url(#pl${a})"/><rect x="${x + 2}" y="${-h / 2 + 8}" width="2.4" height="${h - 16}" rx="1.2" fill="#fff" opacity="${b}"/>`;
    const half = `${plate(46, 21, 150, 1, 0.55)}${plate(69, 16, 118, 2, 0.5)}${plate(87, 12, 84, 1, 0.5)}<rect x="37" y="-13" width="9" height="26" rx="3" fill="#e9eef7"/><rect x="101" y="-10" width="11" height="20" rx="3" fill="#c3cddf"/><rect x="112" y="-6.5" width="60" height="13" rx="4" fill="url(#bar)"/>`;
    return {
      svg: bg('#4b93ff', '#081f66') + `<defs><linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#cfd8e8"/><stop offset="1" stop-color="#7a89a6"/></linearGradient><linearGradient id="pl1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd34d"/><stop offset="1" stop-color="#e88a00"/></linearGradient><linearGradient id="pl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c8e6"/></linearGradient></defs>` +
        at(118, 122, 0.98, -16, g('b', `<rect x="-60" y="-5.5" width="120" height="11" fill="url(#bar)"/>${half}<g transform="scale(-1 1)">${half}</g>`), SH),
      move: [bob('.b', 12), ['.b', { rotate: [0, 3, 0] }, soft()]],
    };
  },
  'kit-running': () => ({
    svg: bg('#3c4aa0', '#0a0e26', { lo: 0.2 }) + stars([[30, 40, 1.4, 1], [208, 84, 1.2, 2], [64, 98, 1, 2], [188, 28, 1.2, 1], [22, 150, 1.2, 1]]) + '<path d="M-10 236 Q70 196 150 222 T260 208 V330 H-10z" fill="#26346d"/><path d="M-10 262 Q90 232 260 250 V330 H-10z" fill="#18224c"/>' +
      g('m', `<rect x="24" y="-240" width="200" height="480" fill="none"/><path d="M84 -12 h30 l22 84 h-26z" fill="#ff5a4d"/><path d="M164 -12 h-30 l-22 84 h26z" fill="#e23b36"/><circle cx="124" cy="132" r="67" fill="url(#go)"/><circle cx="124" cy="132" r="67" fill="none" stroke="#fff3c4" stroke-opacity=".7" stroke-width="2.5"/><circle cx="124" cy="132" r="50" fill="none" stroke="#a76a00" stroke-opacity=".45" stroke-width="3"/><text x="124" y="150" text-anchor="middle" font-family="Inter,system-ui" font-weight="800" font-size="50" letter-spacing="-2.4" fill="#7a4a00">5K</text>`, SH) +
      `<defs><linearGradient id="go" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset=".5" stop-color="#ffc533"/><stop offset="1" stop-color="#e29a00"/></linearGradient></defs>`,
    move: [['.m', { rotate: [-5, 5, -5] }, soft()], ['.st1', { opacity: [1, 0.3, 1] }, soft()], ['.st2', { opacity: [0.35, 1, 0.35] }, soft()]],
  }),
  zombies: () => {
    const z = (x, y, s, c, shirt, k) => at(x, y, s, 0, g('z' + k, `<rect x="-13" y="26" width="11" height="34" rx="5" fill="#2a2140"/><rect x="3" y="26" width="11" height="34" rx="5" fill="#2a2140"/><rect x="-17" y="-10" width="34" height="44" rx="11" fill="${shirt}"/><path d="M8 0 L44 -8" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M8 12 L40 10" stroke="${c}" stroke-width="10" stroke-linecap="round"/><circle cx="0" cy="-30" r="22" fill="${c}"/><circle cx="4" cy="-34" r="6.4" fill="#fff"/><circle cx="17" cy="-33" r="4.6" fill="#fff"/><circle cx="6" cy="-34" r="2.4" fill="#1d1630"/><circle cx="18" cy="-33" r="2" fill="#1d1630"/><path d="M3 -19 h15" stroke="#1d1630" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="2.5 4.6"/><path d="M-14 -48 l5 6 5 -8 6 7 6 -6" stroke="#2a2140" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`));
    return {
      svg: bg('#5a2472', '#120a24', { lx: 0.62, ly: 0.52, light: '#ff8b4a', lo: 0.95, r: 0.62 }) + `<circle cx="160" cy="160" r="58" fill="#ffc46b"/><path d="M0 176 q40 -26 84 -8 t84 -4 80 -8 V330 H0z" fill="#3a1a4d"/><path d="M0 206 q70 -16 130 -4 t118 -6 V330 H0z" fill="#1c1030"/>` +
        z(30, 148, 0.78, '#79a86b', '#6d4a86', 1) + z(78, 160, 0.96, '#8fc07c', '#8a4f6b', 2) + z(24, 188, 1.16, '#a4d08e', '#4e5f97', 1) +
        at(190, 168, 1.12, 8, g('r', `<g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M-2 18 L-22 34 L-36 26" stroke="#ffd9b8" stroke-width="10"/><path d="M0 18 L18 32 L14 54" stroke="#ffd9b8" stroke-width="10"/><path d="M4 -14 L22 0 L34 -10" stroke="#ffd9b8" stroke-width="8"/><path d="M0 -14 L-16 0 L-26 -10" stroke="#ffd9b8" stroke-width="8"/><path d="M2 -14 L-1 16" stroke="#ff5a36" stroke-width="20"/><path d="M-36 26 l-6 -5 M14 54 h9" stroke="#fff" stroke-width="9"/></g><circle cx="7" cy="-36" r="13" fill="#ffd9b8"/><path d="M-6 -38 q2 -14 15 -13 q10 1 11 9 q-14 -4 -26 4z" fill="#3b1c1c"/><path d="M-5 -36 h25" stroke="#fff" stroke-width="4"/>`)),
      move: [bob('.z1', 5), ['.z2', { y: [-5, 0, -5] }, soft()], ['.r', { y: [0, -8, 0, -8, 0] }, soft()], ['.r', { x: [0, 5, 0] }, soft()]],
    };
  },
  'kit-intervals': () => ({
    svg: bg('#ff7a45', '#9c1204') + `<g ${SH}><rect x="109" y="16" width="30" height="16" rx="6" fill="#fff"/><rect x="117" y="28" width="14" height="18" fill="#ffd9cc"/><rect x="190" y="50" width="14" height="22" rx="5" fill="#fff" transform="rotate(42 197 61)"/><circle cx="124" cy="132" r="88" fill="#fff"/><circle cx="124" cy="132" r="74" fill="#fff1ec"/></g><path d="M124 132 V60 A72 72 0 0 1 186.4 168z" fill="#ff5a36"/><path d="M124 132 L186.4 168 A72 72 0 0 1 124 204z" fill="#2fbf8a"/>${Array.from({ length: 12 }, (_, i) => `<rect x="122.4" y="62" width="3.2" height="9" rx="1.6" fill="#7a1c0c" opacity=".6" transform="rotate(${i * 30} 124 132)"/>`).join('')}` +
      g('h', `<circle cx="124" cy="132" r="74" fill="none"/><path d="M124 146 V70" stroke="#3a0d05" stroke-width="6" stroke-linecap="round"/>`) + '<circle cx="124" cy="132" r="9" fill="#3a0d05"/><circle cx="124" cy="132" r="3.4" fill="#fff"/>',
    move: [['.h', { rotate: [40, 400] }, even()]],
  }),
  'kit-weight': () => ({
    svg: bg('#33cbb6', '#053f3c') + floor(124, 220, 88) + g('s', at(124, 122, 1, -7, `<rect x="-88" y="-84" width="176" height="172" rx="38" fill="#cfdedb"/><rect x="-88" y="-90" width="176" height="172" rx="38" fill="url(#wh)"/><rect x="-46" y="-70" width="92" height="46" rx="14" fill="#10201e"/><rect x="-46" y="-70" width="92" height="46" rx="14" fill="none" stroke="#0a1413" stroke-width="2"/>${['72.8', '72.6', '72.4'].map((n, i) => `<text class="n${i}" x="0" y="-37" text-anchor="middle" font-family="Inter,system-ui" font-weight="700" font-size="30" letter-spacing="-.6" fill="#4ff0cf" ${i ? 'opacity="0"' : ''}>${n}</text>`).join('')}<g fill="#dbe7e4"><rect x="-52" y="-4" width="38" height="70" rx="19"/><rect x="14" y="-4" width="38" height="70" rx="19"/></g>`), SH) + '<defs><linearGradient id="wh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#eef5f3"/></linearGradient></defs>',
    move: [['.n0', { opacity: [1, 1, 0, 0, 1, 1] }, even({ times: [0, 0.28, 0.29, 0.94, 0.95, 1] })], ['.n1', { opacity: [0, 0, 1, 1, 0, 0] }, even({ times: [0, 0.28, 0.29, 0.5, 0.51, 1] })], ['.n2', { opacity: [0, 0, 1, 1, 0, 0] }, even({ times: [0, 0.5, 0.51, 0.94, 0.95, 1] })], ['.s', { scaleY: [1, 0.985, 1] }, soft()]],
  }),
  'kit-fasting': () => ({
    svg: bg('#4a1c0c', '#0b0403', { lx: 0.5, ly: 0.36, light: '#ff6b2d', lo: 0.55, r: 0.6 }) + `<defs><linearGradient id="fi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc24a"/><stop offset="1" stop-color="#ff4d1f"/></linearGradient></defs><circle cx="124" cy="122" r="84" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="20"/><circle class="gl" cx="124" cy="122" r="84" fill="none" stroke="#ff6a2b" stroke-width="26" stroke-linecap="round" pathLength="100" stroke-dasharray="78 100" transform="rotate(-90 124 122)" opacity=".5" filter="url(#bl)"/><g transform="rotate(-90 124 122)"><circle class="ar" cx="124" cy="122" r="84" fill="none" stroke="url(#fi)" stroke-width="20" stroke-linecap="round" pathLength="100" stroke-dasharray="78 100"/></g>` +
      `<text x="124" y="139" text-anchor="middle" font-family="Inter,system-ui" font-weight="800" font-size="50" letter-spacing="-2.4" fill="#fff">13:11</text>`,
    move: [['.gl', { opacity: [0.35, 0.8, 0.35] }, soft()]],
  }),
  'kit-water': () => ({
    svg: bg('#5fd0ff', '#07408c') + floor(124, 226, 60) + `<defs><clipPath id="gc"><path d="M58 22 h132 l-14 186 a14 14 0 0 1 -14 13 H86 a14 14 0 0 1 -14 -13z"/></clipPath><linearGradient id="wa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3cc2ff"/><stop offset="1" stop-color="#0a5fc4"/></linearGradient></defs><g ${SH}><path d="M58 22 h132 l-14 186 a14 14 0 0 1 -14 13 H86 a14 14 0 0 1 -14 -13z" fill="#fff" fill-opacity=".34"/></g><g clip-path="url(#gc)">${g('w2', `<path d="${wave(92, 9, 80)}" fill="#bff0ff" opacity=".75"/>`)}${g('w1', `<path d="${wave(100, 10, 80)}" fill="url(#wa)"/>`)}${[[92, 0], [128, 1], [156, 2], [110, 3]].map(([x, i]) => `<circle class="b${i}" cx="${x}" cy="206" r="${3 + (i % 3)}" fill="#fff" opacity="0"/>`).join('')}</g><path d="M58 22 h132 l-14 186 a14 14 0 0 1 -14 13 H86 a14 14 0 0 1 -14 -13z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M76 38 l11 150" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>`,
    move: [['.w1', { x: [0, 80] }, even()], ['.w2', { x: [0, -80] }, even()], ...[0, 1, 2, 3].map((i) => ['.b' + i, { y: [0, -96], opacity: [0, 0.8, 0] }, even({ duration: 2.4 + (i % 2) * 0.4, delay: i * 0.4 })])],
  }),
  'kit-skincare': () => ({
    svg: bg('#ffb7cf', '#7d234c') + '<circle class="o1" cx="40" cy="48" r="22" fill="#fff" opacity=".26"/><circle class="o2" cx="222" cy="96" r="11" fill="#fff" opacity=".3"/><rect y="212" width="248" height="130" fill="#5e1638" opacity=".5"/><rect y="212" width="248" height="5" fill="#ffd3e2" opacity=".5"/>' + floor(124, 214, 96, 0.34) +
      '<defs><linearGradient id="b1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fd0f7"/><stop offset="1" stop-color="#5a9bd8"/></linearGradient><linearGradient id="b2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffcf9e"/><stop offset="1" stop-color="#f08f5a"/></linearGradient><linearGradient id="b3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffaf4"/><stop offset="1" stop-color="#f3dccb"/></linearGradient></defs>' +
      `<g ${SH}><path d="M44 58 h34 v11 h-15 v14" stroke="#4b2438" stroke-width="8" fill="none" stroke-linejoin="round" stroke-linecap="round"/><rect x="52" y="80" width="22" height="16" rx="4" fill="#4b2438"/><rect x="30" y="94" width="66" height="118" rx="17" fill="url(#b1)"/><rect x="30" y="134" width="66" height="44" fill="#fff" opacity=".9"/><rect x="41" y="146" width="36" height="6" rx="3" fill="#8fb8de"/><rect x="41" y="158" width="24" height="5" rx="2.5" fill="#c5daee"/><rect x="38" y="102" width="7" height="100" rx="3.5" fill="#fff" opacity=".45"/></g>` +
      `<g ${SH}><rect x="124" y="34" width="20" height="34" rx="10" fill="#4b2438"/><rect x="117" y="62" width="34" height="20" rx="5" fill="#6b3a52"/><path d="M112 212 a14 14 0 0 1 -14 -14 V106 q0 -22 20 -24 h32 q20 2 20 24 v92 a14 14 0 0 1 -14 14z" fill="url(#b2)"/><rect x="98" y="122" width="72" height="50" fill="#fff" opacity=".9"/><rect x="110" y="135" width="40" height="6" rx="3" fill="#f0a884"/><rect x="110" y="148" width="26" height="5" rx="2.5" fill="#f9d3c0"/><rect x="106" y="98" width="7" height="104" rx="3.5" fill="#fff" opacity=".45"/></g>` +
      `<g ${SH}><rect x="160" y="150" width="72" height="22" rx="7" fill="#4b2438"/><rect x="164" y="170" width="64" height="42" rx="13" fill="url(#b3)"/><rect x="176" y="184" width="40" height="7" rx="3.5" fill="#e3b9a2"/></g>`,
    move: [bob('.o1', 12), ['.o2', { y: [-9, 5, -9] }, soft()]],
  }),
  'kit-periods': () => ({
    svg: bg('#ff8fae', '#7f0f38') + `<g>${Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2 - Math.PI / 2; return `<circle cx="${124 + Math.cos(a) * 94}" cy="${120 + Math.sin(a) * 94}" r="${i < 5 ? 7.5 : 4.6}" fill="#fff" opacity="${i < 5 ? 1 : 0.45}"/>`; }).join('')}</g>` + g('t', '<circle cx="124" cy="120" r="101" fill="none"/><circle cx="124" cy="26" r="12" fill="none" stroke="#fff" stroke-width="3"/>') +
      g('d', `<path d="M124 50 C150 88 172 112 172 138 a48 48 0 0 1 -96 0 C76 112 98 88 124 50z" fill="url(#dr)"/><path d="M96 138 a28 28 0 0 0 22 28" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".75"/>`, SH) + '<defs><linearGradient id="dr" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ff6d90"/><stop offset="1" stop-color="#c4124a"/></linearGradient></defs>',
    move: [bob('.d', 7), ['.t', { rotate: [64, 116, 64] }, soft()]],
  }),
  walk: () => ({
    svg: bg('#8fd3f0', '#0f4a35', { light: '#fff6d6', lo: 0.7, lx: 0.72, ly: 0.12 }) + `<circle cx="184" cy="66" r="24" fill="#fff3c4"/>` + g('c', '<g fill="#fff" opacity=".9"><circle cx="50" cy="52" r="13"/><circle cx="68" cy="46" r="17"/><circle cx="86" cy="54" r="12"/><rect x="42" y="52" width="54" height="13" rx="6.5"/></g>') +
      `<path d="M-10 138 Q50 76 118 124 T260 104 V330 H-10z" fill="#79c08a"/><path d="M-10 168 Q80 112 150 154 T260 146 V330 H-10z" fill="#4c9f6b"/><path d="M-10 206 Q60 164 140 194 T260 186 V330 H-10z" fill="#2b7a52"/><path id="way" d="M70 240 C14 206 214 212 176 184 C146 162 74 176 92 152 C102 138 144 142 140 122" fill="none" stroke="#fff3d6" stroke-width="16" stroke-linecap="round"/><path d="M70 240 C14 206 214 212 176 184 C146 162 74 176 92 152 C102 138 144 142 140 122" fill="none" stroke="#d99b4a" stroke-width="2.4" stroke-dasharray="7 8" stroke-linecap="round"/>` +
      at(140, 122, 1, 0, `<path d="M0 0 V-52" stroke="#7a3d1a" stroke-width="4" stroke-linecap="round"/>` + g('f', '<path d="M2 -52 h34 l-9 11 9 11 h-34z" fill="#ff5a4d"/>')) + at(96, 214, 1.5, 0, g('w', '<circle cx="0" cy="-26" r="7" fill="#ffd9b8"/><path d="M-8 -30 q8 -9 16 0z" fill="#c4412f"/><path d="M0 -16 V-6" stroke="#2f5fd0" stroke-width="13" stroke-linecap="round"/><path d="M-9 -14 v10" stroke="#f2a93b" stroke-width="8" stroke-linecap="round"/><path d="M-2 0 l-5 13 M3 0 l5 12" stroke="#3a2a20" stroke-width="5" stroke-linecap="round"/><path d="M8 -10 l8 24" stroke="#7a3d1a" stroke-width="2.6" stroke-linecap="round"/>'), S2),
    move: [['.c', { x: [0, 16, 0] }, soft()], ['.f', { skewY: [0, 7, 0] }, soft()], ['.w', { y: [0, -3, 0, -3, 0] }, soft()]],
  }),
  'kit-sleep': () => ({
    svg: bg('#5646b8', '#0b0826', { lo: 0.16 }) + stars([[36, 48, 1.8, 1], [70, 26, 1.2, 2], [204, 92, 1.6, 2], [30, 122, 1.2, 1], [180, 22, 1.4, 1], [222, 150, 1.3, 1], [96, 200, 1, 2]]) + `<circle cx="124" cy="112" r="92" fill="#ffc97a" opacity=".12"/><circle cx="124" cy="112" r="76" fill="#ffc97a" opacity=".12"/>` +
      g('m', `<path d="M150 50 A66 66 0 1 0 184 142 A56 56 0 0 1 150 50z" fill="url(#mo)"/><circle cx="92" cy="104" r="8" fill="#d9883a" opacity=".45"/><circle cx="108" cy="146" r="6" fill="#d9883a" opacity=".4"/><circle cx="82" cy="134" r="4" fill="#d9883a" opacity=".4"/>`, SH) + g('c', '<g fill="#cfc8ff"><circle cx="150" cy="178" r="20"/><circle cx="178" cy="168" r="27"/><circle cx="208" cy="180" r="19"/><rect x="132" y="176" width="96" height="24" rx="12"/></g>', SH) + g('c2', '<g fill="#8f84e6"><circle cx="24" cy="204" r="18"/><circle cx="48" cy="194" r="24"/><circle cx="74" cy="206" r="16"/><rect x="6" y="202" width="86" height="20" rx="10"/></g>') + '<defs><linearGradient id="mo" x1=".1" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ffe3a8"/><stop offset="1" stop-color="#f59f45"/></linearGradient></defs>',
    move: [bob('.m', 5), ['.c', { x: [0, -10, 0] }, soft()], ['.c2', { x: [0, 12, 0] }, soft()], ['.st1', { opacity: [1, 0.25, 1] }, soft()], ['.st2', { opacity: [0.3, 1, 0.3] }, soft()]],
  }),
  sleepy: () => {
    const lids = (c) => `<circle cx="37" cy="49" r="7.4" fill="${c}"/><circle cx="63" cy="49" r="7.4" fill="${c}"/><path d="M31 49 q6 5 12 0 M57 49 q6 5 12 0" stroke="#3a2a20" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
    const face = (n, x, y, s, c, k) => at(x, y, s, 0, g('f' + k, `<svg x="-50" y="-50" width="100" height="100" overflow="visible" viewBox="0 0 100 100">${art(n, 50, 50, 100)}${lids(c)}</svg>`));
    const Q = ['#ff8a7a', '#ffd06b', '#7cc7a8', '#7fa7f0', '#f2a3c4'];
    return {
      svg: bg('#3d3a94', '#0d0b30', { lo: 0.14 }) + stars([[34, 34, 1.5, 1], [72, 22, 1.2, 2], [206, 66, 1.4, 1], [160, 20, 1.2, 2]]) + '<path d="M44 44 a20 20 0 1 0 22 26 a16 16 0 0 1 -22 -26z" fill="#ffdf9a"/>' +
        `<g ${SH}><rect x="10" y="92" width="228" height="96" rx="26" fill="#9a5a36"/><rect x="22" y="104" width="204" height="70" rx="26" fill="#fff"/></g>` + face('bear', 62, 140, 0.82, 'rgb(168, 117, 77)', 1) + face('rabbit', 190, 138, 0.8, 'rgb(242, 238, 233)', 2) + face('fox', 126, 134, 0.98, 'rgb(242, 139, 60)', 3) +
        g('q', `<g ${SH}><path d="M0 176 q124 -26 248 0 V330 H0z" fill="#5b7fe0"/></g><g>${Array.from({ length: 12 }, (_, i) => { const c = i % 6, r = Math.floor(i / 6); return `<rect x="${c * 41.4 + 1.5}" y="${184 + r * 42 - (c === 2 || c === 3 ? 10 : c === 1 || c === 4 ? 6 : 0)}" width="38.4" height="39" rx="6" fill="${Q[(i * 2 + r) % 5]}"/>`; }).join('')}</g><path d="M0 178 q124 -26 248 0" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round"/>`),
      move: [['.q', { y: [0, -3, 0] }, soft()], ['.f1', { y: [0, -2, 0] }, soft()], ['.f2', { y: [-2, 0, -2] }, soft()], ['.f3', { y: [0, -3, 0] }, soft()], ['.st1', { opacity: [1, 0.3, 1] }, soft()], ['.st2', { opacity: [0.3, 1, 0.3] }, soft()]],
    };
  },
  'kit-journal': () => ({
    svg: bg('#47d3b0', '#06463f') + at(30, 50, 1, -14, g('a', art('meh', 0, 0, 92)), S2) + at(218, 92, 1, 12, g('b', art('bad', 0, 0, 82)), S2) + at(24, 176, 1, 10, g('c', art('awful', 0, 0, 78)), S2) + at(208, 202, 1, -10, g('b', art('good', 0, 0, 88)), S2) + at(122, 124, 1, -6, g('d', art('rad', 0, 0, 152)), SH),
    move: [bob('.a', 7), ['.b', { y: [-6, 0, -6] }, soft()], bob('.c', 5), ['.d', { rotate: [0, 8, 0] }, soft()]],
  }),
  'kit-meditate': () => ({
    svg: bg('#9db4ff', '#172365', { lx: 0.5, ly: 0.34, lo: 0.6, r: 0.6 }) + [98, 74, 52].map((r, i) => `<circle class="r${i}" cx="124" cy="112" r="${r}" fill="#fff" opacity="${0.14 + i * 0.05}"/>`).join('') + '<circle class="r3" cx="124" cy="112" r="34" fill="#fff"/>' + g('w1', `<path d="${wave(176, 16, 248)}" fill="#6f8cf0"/>`) + g('w2', `<path d="${wave(204, 18, 248)}" fill="#4560cf"/>`) + g('w3', `<path d="${wave(238, 16, 248)}" fill="#2a3c96"/>`),
    move: [['.r0', { scale: [0.86, 1.1, 0.86] }, soft()], ['.r1', { scale: [0.9, 1.1, 0.9] }, soft()], ['.r2', { scale: [0.94, 1.08, 0.94] }, soft()], ['.w1', { x: [0, 248] }, even()], ['.w2', { x: [0, -248] }, even()], ['.w3', { x: [0, 248] }, even()]],
  }),
  'kit-habits': () => ({
    svg: bg('#ffe08a', '#0b5a3d', { lx: 0.72, ly: 0.14, light: '#fff7d9', lo: 0.85 }) + g('s', '<circle cx="186" cy="74" r="34" fill="#ffc53d"/><circle cx="186" cy="74" r="50" fill="#ffc53d" opacity=".22"/>') + '<path d="M-10 196 Q70 158 150 184 T260 176 V330 H-10z" fill="#3fae7c"/><path d="M-10 222 Q90 190 260 216 V330 H-10z" fill="#1d8559"/>' + floor(108, 224, 58, 0.3) +
      `<g ${SH}><path d="M66 166 h84 l-9 50 a9 9 0 0 1 -9 8 H84 a9 9 0 0 1 -9 -8z" fill="#f27a2b"/><rect x="58" y="152" width="100" height="20" rx="8" fill="#ff9a52"/></g>` +
      g('l', '<rect x="8" y="20" width="200" height="264" fill="none"/><path d="M108 152 C108 116 106 92 110 58" stroke="#157a50" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M108 132 C70 130 48 108 46 76 C84 78 106 98 108 132z" fill="#1f9d6b"/><path d="M109 108 C142 108 166 88 168 56 C132 58 110 76 109 108z" fill="#4fc28e"/><path d="M110 70 C88 62 80 44 86 22 C108 30 118 48 110 70z" fill="#8fdcb6"/>', S2),
    move: [['.l', { rotate: [-2.5, 2.5, -2.5] }, soft()], ['.s', { scale: [1, 1.05, 1] }, soft()]],
  }),
  'kit-quit': () => ({
    svg: bg('#5a357e', '#0e0828') + art('night', 124, 92, 330) + '<rect y="262" width="248" height="80" fill="rgb(25, 18, 64)"/>' + g('u', '<circle cx="228" cy="154" r="56" fill="#ffd27a" opacity=".3" filter="url(#bl)"/>'),
    move: [['.u', { opacity: [0.4, 1, 0.4] }, soft()], ['.u', { scale: [0.94, 1.08, 0.94] }, soft()]],
  }),
  'kit-flashcards': () => ({
    svg: bg('#7383ff', '#131a80') + at(136, 104, 1, 13, g('c', '<rect x="-84" y="-56" width="168" height="116" rx="18" fill="#ffcd1f"/>'), SH) + at(120, 118, 1, 4, g('b', '<rect x="-84" y="-56" width="168" height="116" rx="18" fill="#c9d0ff"/>'), S2) +
      at(116, 134, 1, -7, g('f', `<rect x="-86" y="-58" width="172" height="120" rx="18" fill="#fff"/><text class="t1" x="0" y="17" text-anchor="middle" font-family="Inter,system-ui" font-weight="700" font-size="44" letter-spacing="-1.6" fill="#20264f">hola</text><text class="t2" x="0" y="17" text-anchor="middle" font-family="Inter,system-ui" font-weight="700" font-size="44" letter-spacing="-1.6" fill="#4255ff" opacity="0">hello</text>`), SH),
    move: [['.f', { scaleX: [1, 1, 0, 1, 1, 0, 1] }, { duration: T, times: [0, 0.3, 0.38, 0.46, 0.82, 0.9, 0.98], ease: 'easeInOut' }], ['.t1', { opacity: [1, 1, 0, 0, 1, 1] }, even({ times: [0, 0.38, 0.381, 0.9, 0.901, 1] })], ['.t2', { opacity: [0, 0, 1, 1, 0, 0] }, even({ times: [0, 0.38, 0.381, 0.9, 0.901, 1] })]],
  }),
  'kit-focus': () => ({
    svg: bg('#3fae74', '#07291b') + `<circle cx="124" cy="120" r="92" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="13"/><g transform="rotate(-90 124 120)"><circle class="ar" cx="124" cy="120" r="92" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="38"/></g><defs><radialGradient id="wi" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf0"/><stop offset="1" stop-color="#bfe6c8"/></radialGradient><clipPath id="wc"><circle cx="124" cy="120" r="74"/></clipPath></defs><circle cx="124" cy="120" r="74" fill="url(#wi)" ${SH}/><g clip-path="url(#wc)"><rect x="40" y="176" width="168" height="40" fill="#8a5a3a" opacity=".3"/>${g('l', art('focus', 124, 108, 158))}</g>`,
    move: [['.ar', { strokeDashoffset: [38, 22, 38] }, soft()], ['.l', { scale: [1, 1.03, 1] }, soft()]],
  }),
  cat1: () => ({
    svg: bg('#ffcf70', '#9c3f18', { lx: 0.76, ly: 0.12, light: '#fffbe0', lo: 0.9 }) + `<g ${S2}><rect x="22" y="18" width="204" height="150" rx="18" fill="#fff3d6"/><rect x="32" y="28" width="184" height="130" rx="10" fill="#8fd3f5"/></g>` + g('u', '<circle cx="176" cy="66" r="22" fill="#ffd23f"/><circle cx="176" cy="66" r="33" fill="#ffd23f" opacity=".3"/>') + '<path d="M32 130 q50 -26 100 -8 t84 -6 v32 a10 10 0 0 1 -10 10 H42 a10 10 0 0 1 -10 -10z" fill="#8cc98f"/><rect x="120" y="28" width="8" height="130" fill="#fff3d6"/>' + `<rect x="8" y="164" width="232" height="16" rx="8" fill="#fff3d6"/><path d="M0 208 h248 v130 H0z" fill="#7d2c10" opacity=".28"/>` +
      `<g ${SH}><ellipse cx="124" cy="222" rx="104" ry="22" fill="#d9483b"/><ellipse cx="124" cy="214" rx="104" ry="20" fill="#f0685a"/></g>` +
      g('b', '<rect x="30" y="90" width="190" height="246" fill="none"/><path d="M44 214 C36 156 92 138 140 142 C196 146 216 180 208 214z" fill="#f09a45"/><path d="M118 143 q6 18 0 30 M142 142 q7 18 2 31 M166 147 q7 16 3 28" stroke="#c96f22" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M206 208 C214 226 160 224 116 219" stroke="#e08630" stroke-width="17" stroke-linecap="round" fill="none"/>', S2) +
      g('h', '<path d="M44 158 L46 120 L70 138z M104 158 L104 120 L80 138z" fill="#f09a45" stroke="#f09a45" stroke-width="6" stroke-linejoin="round"/><path d="M51 142 L52 129 L62 137z M98 142 L98 129 L88 137z" fill="#ffc9b0"/><ellipse cx="75" cy="172" rx="43" ry="37" fill="#f5a552"/><path d="M75 137 v14 M62 139 l3 11 M88 139 l-3 11" stroke="#c96f22" stroke-width="6" stroke-linecap="round"/><ellipse cx="75" cy="187" rx="19" ry="13" fill="#fff0dc"/><path d="M50 172 q8 7 16 0 M84 172 q8 7 16 0" stroke="#4a2412" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M70 180 h10 l-5 6z" fill="#e2607a"/><path d="M75 186 v4 q-5 5 -10 2 M75 190 q5 5 10 2" stroke="#4a2412" stroke-width="2.6" stroke-linecap="round" fill="none"/>', S2),
    move: [['.b', { scaleY: [1, 1.025, 1] }, soft()], ['.h', { y: [0, 2.5, 0] }, soft()], ['.u', { scale: [1, 1.06, 1] }, soft()]],
  }),
  'kit-revision': () => {
    const C = ['#ff5a7a', '#ffb224', '#2fbf8a', '#3f8cff', '#8f6bff'];
    const B = [[0, 0, 0], [2, 0, 3], [3, 0, 1], [1, 1, 4], [4, 1, 0], [0, 2, 2], [2, 2, 1], [3, 2, 3], [1, 3, 0], [4, 3, 2]];
    return {
      svg: bg('#8d7bff', '#20106b') + at(112, 124, 1, -8, `<rect x="-96" y="-92" width="192" height="180" rx="20" fill="#fff"/><path d="M-96 -58 V-72 a20 20 0 0 1 20 -20 H76 a20 20 0 0 1 20 20 V-58z" fill="#efeaff"/>${[0, 1, 2, 3, 4].map((c) => `<rect x="${-84 + c * 35}" y="-79" width="26" height="8" rx="4" fill="#a99cf0"/>`).join('')}${B.map(([c, r, k]) => `<rect x="${-86 + c * 35}" y="${-48 + r * 33}" width="31" height="27" rx="8" fill="${C[k]}"/>`).join('')}`, SH) +
        g('p', at(196, 176, 1, 32, '<rect x="-17" y="-66" width="34" height="86" rx="10" fill="#ffd43b"/><rect x="-17" y="-66" width="34" height="24" rx="10" fill="#f59f00"/><rect x="-17" y="-50" width="34" height="10" fill="#f59f00"/><path d="M-13 20 h26 l-5 18 h-16z" fill="#2b2140"/><path d="M-8 38 h16 l0 12 -16 -7z" fill="#ffd43b"/><rect x="-11" y="-36" width="5" height="48" rx="2.5" fill="#fff" opacity=".6"/>'), SH),
      move: [['.p', { x: [0, -34, 0] }, soft()], ['.p', { y: [0, 5, 0] }, soft()]],
    };
  },
  'kit-budget': () => {
    const seg = (c, a, l, k) => `<g transform="rotate(${a} 124 120)">${g('g' + k, `<circle cx="124" cy="120" r="78" fill="none" stroke="${c}" stroke-width="34" pathLength="100" stroke-dasharray="${l} 100" stroke-linecap="butt"/>`)}</g>`;
    return {
      svg: bg('#7386ff', '#0f1868') + floor(124, 220, 78) + `<g ${SH}>${seg('#ffb224', -90, 31, 1)}${seg('#ff5a7a', 26, 23, 2)}${seg('#2fcf98', 113, 20, 3)}${seg('#ffffff', 189, 20.4, 4)}</g><circle cx="124" cy="120" r="94" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>` +
        g('c', '<circle cx="124" cy="123" r="44" fill="#d18e00"/><circle cx="124" cy="118" r="44" fill="#ffc533"/><circle cx="124" cy="118" r="34" fill="none" stroke="#e0a000" stroke-width="3"/><text x="124" y="137" text-anchor="middle" font-family="Inter,system-ui" font-weight="800" font-size="53" fill="#855000">£</text>', SH),
      move: [bob('.c', 7), ['.g1', { scale: [1, 1.045, 1] }, soft()], ['.g3', { scale: [1.03, 1, 1.03] }, soft()]],
    };
  },
  'kit-savings': () => ({
    svg: bg('#46cf9d', '#043f2a') + `<rect y="222" width="248" height="120" fill="#032c1e" opacity=".45"/>` + floor(124, 224, 110, 0.34) + g('j', art('savings', 122, 112, 520, { 'rgb(223, 241, 233)': NONE }), S2),
    move: [['.j', { scale: [1, 1.03, 1] }, soft()]],
  }),
  'kit-subs': () => {
    const card = (c, k, y, r, logo) => at(116, y, 1, r, g('c' + k, `<rect x="-92" y="-34" width="184" height="72" rx="20" fill="${c}"/><rect x="-92" y="-34" width="184" height="72" rx="20" fill="url(#cs)"/><rect x="-78" y="-20" width="44" height="44" rx="13" fill="#fff" fill-opacity=".28"/><g transform="translate(-56 2)" fill="#fff" stroke="#fff">${logo}</g><rect x="-22" y="-10" width="56" height="9" rx="4.5" fill="#fff" opacity=".95"/><rect x="-22" y="7" width="38" height="7" rx="3.5" fill="#fff" opacity=".6"/><rect x="52" y="-6" width="28" height="11" rx="5.5" fill="#fff" opacity=".95"/>`), SH);
    return {
      svg: bg('#3a2d6e', '#07050f', { light: '#8f6bff', lo: 0.7, lx: 0.4, ly: 0.3 }) + '<defs><linearGradient id="cs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' + card('#8e4ec6', 1, 64, -6, '<path d="M-6 9 V-9 l13 -3 V6" fill="none" stroke-width="3.4"/><circle cx="-9" cy="9" r="3.6"/><circle cx="4" cy="6" r="3.6"/>') + card('#ff7a1a', 2, 110, 4, '<path d="M-6 -10 L11 0 L-6 10z" stroke-width="3" stroke-linejoin="round"/>') + card('#1e90ff', 3, 156, -3, '<path d="M-9 5 a7 7 0 0 1 1 -13 a9 9 0 0 1 17 3 a5.6 5.6 0 0 1 -1 10z" stroke-width="2"/>') + card('#30a46c', 4, 202, 2, '<path d="M-12 0 h24 M-10 -8 v16 M10 -8 v16" fill="none" stroke-width="4" stroke-linecap="round"/>'),
      move: [['.c1', { x: [0, 7, 0] }, soft()], ['.c2', { x: [0, -8, 0] }, soft()], ['.c3', { x: [0, 7, 0] }, soft()], ['.c4', { x: [0, -5, 0] }, soft()]],
    };
  },
  'kit-split': () => {
    const teeth = (s) => { let d = ''; for (let i = 0; i < 8; i++) d += `l${s * (i % 2 ? 8 : -8)} 24 `; return d; };
    const rows = (x, w) => [0, 1, 2, 3].map((i) => `<rect x="${x}" y="${-50 + i * 24}" width="${w - (i % 2) * 14}" height="9" rx="4.5" fill="#c9d6d1"/>`).join('');
    return {
      svg: bg('#2fd3a2', '#033f30') + g('l', at(82, 124, 1, -6, `<path d="M8 -96 ${teeth(1)} L-58 96 V-86 a10 10 0 0 1 10 -10z" fill="#fff"/>${rows(-44, 40)}<rect x="-44" y="52" width="34" height="14" rx="7" fill="#3b6fd8"/>`), SH) + g('r', at(150, 128, 1, 6, `<path d="M-4 -96 ${teeth(1)} L62 96 V-86 a10 10 0 0 0 -10 -10z" fill="#fff"/>${rows(10, 40)}<rect x="16" y="52" width="34" height="14" rx="7" fill="#ff6a1f"/>`), SH) + g('c', '<circle cx="28" cy="206" r="22" fill="#d99a06"/><circle cx="28" cy="203" r="22" fill="#ffd34d"/><circle cx="28" cy="203" r="15.5" fill="none" stroke="#d99a06" stroke-width="2.4"/>', S2),
      move: [['.l', { x: [0, -8, 0] }, soft()], ['.r', { x: [0, 8, 0] }, soft()], bob('.c', 8)],
    };
  },
  'kit-shopping': () => ({
    svg: bg('#ff9d7e', '#9c1717') + floor(124, 214, 84, 0.3) + g('b', art('shopping', 124, 130, 252, { 'color(srgb 0.975529 0.872627 0.868863)': '#fff', 'color(srgb 0.121569 0.0705882 0.0627451 / 0.08)': NONE, 'rgb(232, 69, 60)': 'rgb(208, 40, 40)' }), SH),
    move: [['.b', { rotate: [-2, 2, -2] }, soft()], bob('.b', 5)],
  }),
  'kit-chores': () => ({
    svg: bg('#ffc65c', '#b03f06') + [[40, 40, 17, 1], [214, 60, 14, 2], [22, 200, 13, 2]].map(([x, y, r, k]) => at(x, y, 1, -10, g('s' + k, star5(r), 'fill="#fff6d1" stroke="#fff6d1"'), S2)).join('') + at(58, 136, 1, -8, g('a', art('bear', 0, 0, 118)), S2) + at(194, 138, 1, 8, g('b', art('rabbit', 0, 0, 114)), S2) + at(126, 134, 1, 0, g('c', art('fox', 0, 0, 158)), SH),
    move: [bob('.a', 7), ['.b', { y: [-7, 0, -7] }, soft()], ['.c', { rotate: [-3, 3, -3] }, soft()], ['.s1', { scale: [1, 1.18, 1] }, soft()], ['.s2', { scale: [1.15, 0.95, 1.15] }, soft()]],
  }),
  'kit-baby': () => ({
    svg: bg('#8f97ff', '#20236b') + stars([[28, 40, 1.8, 1], [224, 110, 1.6, 2], [40, 196, 1.3, 2], [210, 200, 1.5, 1]]) + `<circle cx="124" cy="120" r="94" fill="#ffd9b0" opacity=".22"/>` + g('b', art('baby', 124, 118, 268), S2),
    move: [['.b', { rotate: [-2.5, 2.5, -2.5] }, soft()], ['.st1', { opacity: [1, 0.3, 1] }, soft()], ['.st2', { opacity: [0.3, 1, 0.3] }, soft()]],
  }),
  'kit-pregnancy': () => ({
    svg: bg('#ffc2a8', '#99284d') + floor(142, 206, 66, 0.26) + `<g ${S2}><circle cx="24" cy="182" r="8" fill="#4d5bd0"/><circle cx="21" cy="179" r="2.4" fill="#fff" opacity=".7"/><circle cx="54" cy="172" r="17" fill="#8ccf4d"/><path d="M44 166 a13 13 0 0 1 9 -7" stroke="#fff" stroke-width="3.6" stroke-linecap="round" fill="none" opacity=".7"/></g>` + g('p', art('peach', 146, 110, 208, { 'rgb(45, 27, 38)': NONE }), SH),
    move: [bob('.p', 7), ['.p', { rotate: [-3, 3, -3] }, soft()]],
  }),
  'kit-todo': () => {
    const row = (i, c, w) => `<circle cx="-56" cy="${-46 + i * 46}" r="16" fill="none" stroke="${c}" stroke-width="5"/>` + g('k' + i, `<circle cx="-56" cy="${-46 + i * 46}" r="18.5" fill="${c}"/><path d="M-64 ${-46 + i * 46} l6 6 11 -12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`) + `<rect x="-26" y="${-52 + i * 46}" width="${w}" height="13" rx="6.5" fill="#e6dedd"/>`;
    return {
      svg: bg('#ff8470', '#8c1023') + at(136, 112, 1, 9, '<rect x="-90" y="-88" width="180" height="176" rx="26" fill="#ffc9bd"/>', S2) + at(118, 124, 1, -6, g('c', `<rect x="-92" y="-88" width="184" height="180" rx="26" fill="#fff"/>${row(0, '#e5484d', 92)}${row(1, '#f59f00', 70)}${row(2, '#2f7bf6', 82)}`), SH),
      move: [0, 1, 2].map((i) => ['.k' + i, { opacity: i ? [0, 0, 1, 1, 0, 0] : [1, 1, 1, 1, 1, 1], scale: i ? [0.6, 0.6, 1, 1, 0.6, 0.6] : [1, 1, 1, 1, 1, 1] }, { duration: T, times: [0, 0.12 + i * 0.16, 0.18 + i * 0.16, 0.86, 0.92, 1], ease: 'easeOut' }]),
    };
  },
  'kit-planner': () => {
    const cap = (x, y, h, c, icon, k) => g('p' + k, `<rect x="${x - 34}" y="${y}" width="68" height="${h}" rx="34" fill="${c}"/><rect x="${x - 34}" y="${y}" width="68" height="${h}" rx="34" fill="url(#cp)"/><g transform="translate(${x} ${y + h / 2})" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${icon}</g>`, SH);
    const bars = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="14" rx="7" fill="#fff" opacity=".95"/><rect x="${x}" y="${y + 23}" width="${w * 0.62}" height="10" rx="5" fill="#fff" opacity=".5"/>`;
    return {
      svg: bg('#ff9f8a', '#6d1c4c') + '<defs><linearGradient id="cp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="M66 20 V250" stroke="#fff" stroke-width="5" stroke-dasharray="1 13" stroke-linecap="round" opacity=".7"/>' + cap(66, -22, 68, '#ffb224', '', 0) + cap(66, 66, 100, '#3f7fd6', '<rect x="-15" y="-8" width="30" height="22" rx="5"/><path d="M-6 -9 v-4 a4 4 0 0 1 4 -4 h4 a4 4 0 0 1 4 4 v4"/>', 1) + cap(66, 186, 68, '#2fbf8a', '<path d="M-8 -14 v9 a5 5 0 0 0 10 0 v-9 M-3 1 v14 M11 -14 v29"/>', 2) + bars(118, 98, 96) + bars(118, 202, 74) + bars(118, -2, 60),
      move: [['.p1', { scale: [1, 1.05, 1] }, soft()], ['.p2', { scale: [1.04, 1, 1.04] }, soft()]],
    };
  },
  'kit-brief': () => ({
    svg: bg('#6fc0ff', '#103a94', { light: '#ffe9a8', lo: 0.75, lx: 0.42, ly: 0.3, r: 0.6 }) + at(106, 96, 1, 0, g('r', Array.from({ length: 12 }, (_, i) => `<rect x="-5" y="-94" width="10" height="26" rx="5" fill="#ffd23f" transform="rotate(${i * 30})"/>`).join('')) + '<circle r="56" fill="url(#su)"/>') + '<defs><linearGradient id="su" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset="1" stop-color="#ffb81f"/></linearGradient></defs>' +
      g('c2', '<g fill="#cfe4ff" opacity=".85"><circle cx="26" cy="196" r="17"/><circle cx="48" cy="188" r="21"/><circle cx="70" cy="198" r="14"/><rect x="10" y="194" width="74" height="19" rx="9.5"/></g>') + g('c', '<g fill="#fff"><circle cx="112" cy="162" r="27"/><circle cx="150" cy="140" r="40"/><circle cx="194" cy="160" r="29"/><rect x="86" y="156" width="138" height="34" rx="17"/></g>', SH),
    move: [['.r', { rotate: [0, 30] }, even()], ['.c', { x: [0, -10, 0] }, soft()], ['.c2', { x: [0, 14, 0] }, soft()]],
  }),
  grumpy: () => ({
    svg: bg('#4d6675', '#0a1216', { lo: 0.18 }) + `<g stroke="#9fd6ea" stroke-width="3.4" stroke-linecap="round" opacity=".7">${Array.from({ length: 16 }, (_, i) => `<path class="d${i % 4}" d="M${8 + ((i * 37) % 240)} ${-30 + ((i * 53) % 60)} l-4 18"/>`).join('')}</g>` + floor(124, 236, 62, 0.4) +
      g('b', `<path d="M124 42 V24" stroke="#c4ced3" stroke-width="7" stroke-linecap="round"/><circle cx="124" cy="20" r="10" fill="#ff8a1f"/><rect x="74" y="164" width="100" height="78" rx="22" fill="#c4ced3"/><rect x="96" y="182" width="56" height="28" rx="9" fill="#22313a"/><circle cx="110" cy="196" r="5" fill="#ff8a1f"/><circle cx="126" cy="196" r="5" fill="#5fd0ff"/><path d="M74 184 q-26 4 -28 34 M174 184 q26 4 28 34" stroke="#93a1a8" stroke-width="13" stroke-linecap="round" fill="none"/><rect x="40" y="76" width="16" height="40" rx="8" fill="#93a1a8"/><rect x="192" y="76" width="16" height="40" rx="8" fill="#93a1a8"/><rect x="52" y="42" width="144" height="116" rx="30" fill="#eef3f5"/><rect x="66" y="58" width="116" height="84" rx="20" fill="#1b2830"/><path d="M80 78 l28 11 M168 78 l-28 11" stroke="#ff8a1f" stroke-width="8" stroke-linecap="round"/><circle cx="98" cy="102" r="9" fill="#ff8a1f"/><circle cx="150" cy="102" r="9" fill="#ff8a1f"/><path d="M104 130 q20 -13 40 0" stroke="#ff8a1f" stroke-width="6.5" stroke-linecap="round" fill="none"/>`, SH),
    move: [...[0, 1, 2, 3].map((i) => ['.d' + i, { y: [0, 330] }, even({ duration: 1, delay: i * 0.25, repeat: 3 - (i ? 1 : 0) })]), ['.b', { rotate: [-1.6, 1.6, -1.6] }, soft()]],
  }),
  'kit-countdown': () => {
    const P = [[30, 60, '#ffd23f', 12], [214, 92, '#4fc3ff', -20], [22, 150, '#fff', 40], [222, 174, '#ffd23f', 25], [48, 214, '#4fe0a8', -30], [196, 216, '#fff', 10], [70, 22, '#4fe0a8', 60], [150, 14, '#ffd23f', -15]];
    return {
      svg: bg('#ff6fa0', '#7a0634') + P.map(([x, y, c, r], i) => g('p' + (i % 2), `<rect x="${x - 6}" y="${y - 4}" width="13" height="8" rx="2.4" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`)).join('') + at(124, 126, 1, -5, `<rect x="-76" y="-68" width="152" height="152" rx="26" fill="#ffd3e0"/><rect x="-76" y="-74" width="152" height="152" rx="26" fill="#fff"/><path d="M-76 -28 V-48 a26 26 0 0 1 26 -26 H50 a26 26 0 0 1 26 26 V-28z" fill="#e8144f"/><rect x="-44" y="-90" width="13" height="34" rx="6.5" fill="#3a1220"/><rect x="31" y="-90" width="13" height="34" rx="6.5" fill="#3a1220"/>${['3', '2', '1'].map((n, i) => `<text class="n${i}" x="0" y="59" text-anchor="middle" font-family="Inter,system-ui" font-weight="800" font-size="92" letter-spacing="-4" fill="#2a0a16" ${i ? 'opacity="0"' : ''}>${n}</text>`).join('')}`, SH),
      move: [['.p0', { y: [0, 9, 0] }, soft()], ['.p1', { y: [6, -5, 6] }, soft()], ['.n0', { opacity: [1, 1, 0, 0, 1, 1] }, even({ times: [0, 0.33, 0.34, 0.97, 0.98, 1] })], ['.n1', { opacity: [0, 0, 1, 1, 0, 0] }, even({ times: [0, 0.33, 0.34, 0.65, 0.66, 1] })], ['.n2', { opacity: [0, 0, 1, 1, 0, 0] }, even({ times: [0, 0.65, 0.66, 0.97, 0.98, 1] })]],
    };
  },
  'kit-books': () => {
    const B = [[214, 176, '#b3412e', 0], [186, 158, '#2f6f6a', 7], [158, 166, '#1f3a5f', -5], [130, 172, '#e0a526', 5], [102, 150, '#7a4b8f', -4], [74, 158, '#e8dbd8', 3]];
    return {
      svg: bg('#ffbe72', '#4a170c', { light: '#fff1c4', lo: 0.75, lx: 0.5, ly: 0.02, r: 0.7 }) + floor(124, 232, 98, 0.4) + `<g ${S2}>${B.map(([y, w, c, dx], i) => g('b' + i, `<rect x="${124 - w / 2 + dx}" y="${y - 13}" width="${w}" height="26" rx="5" fill="${c}"/><rect x="${124 - w / 2 + dx}" y="${y - 13}" width="${w}" height="7" rx="3.5" fill="#fff" opacity=".16"/><rect x="${124 - w / 2 + dx + 14}" y="${y - 13}" width="5" height="26" fill="#fff" opacity=".35"/><rect x="${124 - w / 2 + dx + w - 22}" y="${y - 13}" width="5" height="26" fill="#fff" opacity=".35"/><rect x="${124 - w / 4 + dx}" y="${y - 2}" width="${w / 2}" height="5" rx="2.5" fill="#fff" opacity=".6"/>`)).join('')}</g>` +
        g('o', '<path d="M124 56 C104 40 76 40 58 48 V6 C78 -2 104 0 124 14 C144 0 170 -2 190 6 V48 C172 40 144 40 124 56z" fill="#fff" transform="translate(0 4)"/><path d="M124 60 V18" stroke="#d9c3ae" stroke-width="3"/><path d="M72 22 q20 -4 38 6 M72 34 q20 -4 38 6 M176 22 q-20 -4 -38 6 M176 34 q-20 -4 -38 6" stroke="#e2cdb8" stroke-width="3" fill="none" stroke-linecap="round"/>', SH),
      move: [bob('.o', 5)],
    };
  },
  'kit-golf': () => ({
    svg: bg('#9fe0f7', '#0a4a2c', { light: '#fff', lo: 0.6 }) + g('c', '<g fill="#fff" opacity=".92"><circle cx="36" cy="60" r="13"/><circle cx="56" cy="52" r="18"/><circle cx="76" cy="62" r="12"/><rect x="24" y="60" width="64" height="14" rx="7"/></g>') + '<path d="M-10 128 Q60 84 134 112 T260 96 V330 H-10z" fill="#8fd19a"/><path d="M-10 172 Q90 122 260 152 V330 H-10z" fill="#4fae6e"/><ellipse cx="150" cy="206" rx="130" ry="48" fill="#2f8f56"/><ellipse cx="150" cy="202" rx="112" ry="38" fill="#3fa968"/><ellipse cx="160" cy="204" rx="19" ry="7" fill="#0d2c1c"/>' + `<path d="M160 204 V48" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>` + g('f', '<path d="M160 50 L160 104 L92 77z" fill="#ff4d3d"/>', S2) +
      g('b', '<ellipse cx="60" cy="222" rx="13" ry="4" fill="#000" opacity=".25"/><circle cx="60" cy="209" r="13" fill="#fff"/><circle cx="56" cy="205" r="1.6" fill="#cdd8d1"/><circle cx="63" cy="203" r="1.6" fill="#cdd8d1"/><circle cx="60" cy="211" r="1.6" fill="#cdd8d1"/><circle cx="66" cy="210" r="1.6" fill="#cdd8d1"/>'),
    move: [['.f', { skewY: [-4, 5, -4] }, soft()], ['.c', { x: [0, 14, 0] }, soft()], ['.b', { x: [0, 62, 0] }, soft()]],
  }),
  'game-hoop': () => ({
    svg: bg('#4560d8', '#0a0f33', { lx: 0.5, ly: 0.2, lo: 0.3 }) + '<path d="M0 236 h248 v100 H0z" fill="#8a4516"/><path d="M0 236 h248 v5 H0z" fill="#ffb35c" opacity=".7"/><path d="M30 241 L-10 330 M92 241 L74 330 M156 241 L174 330 M218 241 L258 330" stroke="#5f2c0a" stroke-width="3"/>' + `<g ${SH}><rect x="42" y="22" width="164" height="112" rx="14" fill="#fff"/><rect x="42" y="22" width="164" height="112" rx="14" fill="none" stroke="#dbe2ff" stroke-width="5"/><rect x="90" y="60" width="68" height="50" rx="5" fill="none" stroke="#ff5a36" stroke-width="6"/></g><path d="M72 150 a52 13 0 0 1 104 0" stroke="#c93a12" stroke-width="9" fill="none"/>` +
      g('b', `<circle cx="124" cy="92" r="33" fill="url(#ba)"/><path d="M91 92 h66 M124 59 v66 M101 69 q16 23 0 46 M147 69 q-16 23 0 46" stroke="#6b2406" stroke-width="3.4" fill="none"/>`, S2) + `<g fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".95"><path d="M74 154 L92 214 M92 160 L106 216 M110 163 L117 218 M138 163 L131 218 M156 160 L142 216 M174 154 L156 214"/><path d="M80 174 Q124 192 168 174 M86 194 Q124 210 162 194 M92 214 Q124 226 156 214"/></g><path d="M72 150 a52 13 0 0 0 104 0" stroke="#ff5a36" stroke-width="9" fill="none" stroke-linecap="round"/><defs><radialGradient id="ba" cx=".34" cy=".28" r=".9"><stop offset="0" stop-color="#ffb35c"/><stop offset="1" stop-color="#e0620f"/></radialGradient></defs>`,
    move: [['.b', { y: [-34, 22, -34] }, soft()], ['.b', { rotate: [0, 40, 0] }, soft()]],
  }),
};
