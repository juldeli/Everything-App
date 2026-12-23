#!/usr/bin/env python3
# Set 2: one small coloured picture for each icon word the AI may pick for a choice (the 65 of src/ui/icons.tsx; the same
# words are in supabase/functions/make/index.ts). 23 December 2026.
#
#   python3 tools/parts/draw.py --objects DIR     makes public/choices/i-*.webp again (no browser needed)
#
# A thing is an object from Microsoft's Fluent Emoji 3D (MIT). DIR holds them at 256 px, one file for each code point:
# the "assets" folder of the npm package @lobehub/fluent-emoji-3d 1.1.0 (MIT). Only single files are copied, never the package.
# What is not a thing (a trend, a filter, a layer) is drawn here as a tiny piece of an app, with a light and a dark one.
# No words and no numbers in any of them.
import argparse
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import look  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'choices')

# word: the object's code point
OBJECTS = {
    'target': '1f3af', 'calendar': '1f5d3', 'clock': '23f0', 'timer': '23f1', 'sun': '2600', 'moon': '1f319', 'bolt': '26a1',
    'search': '1f50d', 'book': '1f4d6', 'pencil': '270f', 'question': '2753', 'bulb': '1f4a1', 'mic': '1f3a4',
    'speaker': '1f50a', 'image': '1f5bc', 'camera': '1f4f7', 'flame': '1f525', 'trophy': '1f3c6', 'star': '2b50', 'heart': '2764', 'bell': '1f514',
    'flag': '1f6a9', 'coin': '1fa99', 'tag': '1f3f7', 'home': '1f3e0', 'pin': '1f4cd', 'globe': '1f30d', 'leaf': '1f33f', 'drop': '1f4a7',
    'cup': '2615', 'food': '1f957', 'bed': '1f6cf', 'game': '1f3ae', 'upload': '1f4e4', 'download': '1f4e5', 'lock': '1f512',
    'shield': '1f6e1', 'note': '1f4dd', 'eye': '1f440', 'sparkle': '2728', 'smile': '1f60a', 'ruler': '1f4cf', 'pill': '1f48a',
    'folder': '1f4c1', 'link': '1f517',
}
# Objects that are longer than they are wide, or have a lot of air: how tall they stand, in points (54 for the rest).
TALL = {'keyboard': 44, 'bed': 50, 'eye': 46}

BLUE, VIOLET, GREEN, ORANGE, PINK, TEAL, YELLOW = '#3b82f6', '#7c5cff', '#22b573', '#ff8a34', '#ff4f7b', '#12b0a4', '#ffbf2b'
# The ground each stands on, light: the accent, very pale. Dark: the accent, very deep. One accent for each word.
ACCENT = {
    'chart': BLUE, 'trend': GREEN, 'target': PINK, 'calendar': BLUE, 'clock': PINK, 'timer': VIOLET, 'repeat': TEAL, 'sun': YELLOW, 'moon': VIOLET,
    'bolt': ORANGE, 'list': VIOLET, 'check': GREEN, 'grid': ORANGE, 'layers': VIOLET, 'filter': BLUE, 'search': BLUE, 'book': BLUE, 'cards': PINK,
    'pencil': ORANGE, 'keyboard': VIOLET, 'question': PINK, 'bulb': YELLOW, 'mic': VIOLET, 'speaker': BLUE, 'image': GREEN, 'camera': VIOLET,
    'flame': ORANGE, 'trophy': YELLOW, 'star': YELLOW, 'heart': PINK, 'bell': YELLOW, 'flag': PINK, 'person': ORANGE, 'people': BLUE, 'coin': YELLOW,
    'wallet': ORANGE, 'tag': YELLOW, 'home': ORANGE, 'pin': PINK, 'globe': GREEN, 'leaf': GREEN, 'drop': BLUE, 'cup': ORANGE, 'food': GREEN,
    'dumbbell': BLUE, 'bed': BLUE, 'music': VIOLET, 'game': VIOLET, 'upload': PINK, 'download': PINK, 'lock': YELLOW, 'shield': BLUE,
    'sliders': TEAL, 'note': ORANGE, 'chat': BLUE, 'eye': VIOLET, 'sparkle': ORANGE, 'plus': BLUE, 'smile': YELLOW, 'shuffle': PINK,
    'scale': TEAL, 'ruler': VIOLET, 'pill': PINK, 'folder': YELLOW, 'link': VIOLET,
}


def mix(a: str, b: str, k: float) -> str:
    """k of a, the rest b."""
    x, y = [int(a[i:i + 2], 16) for i in (1, 3, 5)], [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join('%02x' % round(p * k + q * (1 - k)) for p, q in zip(x, y))


def tints(accent: str) -> tuple:
    return mix(accent, '#ffffff', 0.13), mix(accent, '#18181b', 0.20)


# ---- the tiny pieces of an app ----
def lg(i: str, a: str, b: str, x2: float = 0.35, y2: float = 1) -> str:
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'


def hue(i: str, c: str) -> str:
    """The way an object is lit: lighter at the top left, deeper at the foot."""
    return lg(i, mix(c, '#ffffff', 0.72), mix(c, '#1a1030', 0.90))


ALL = ''.join(hue(n, c) for n, c in (('bl', BLUE), ('vi', VIOLET), ('gr', GREEN), ('or', ORANGE), ('pi', PINK), ('te', TEAL), ('ye', YELLOW)))


def page(w: int, h: int, body: str, dark: bool, more: str = '') -> str:
    card = lg('card', '#3d3d45', '#303037') if dark else lg('card', '#ffffff', '#f7f7fb')
    # Room all round (12), so nothing that leans over an edge is cut; place() takes the empty part off again.
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w + 24}" height="{h + 24}" viewBox="-12 -12 {w + 24} {h + 24}"><defs>{ALL}{card}{more}</defs>{body}</svg>'


def card(x, y, w, h, r=10, dark=False, fill='url(#card)'):
    edge = '#ffffff' if dark else '#1b1d36'
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"/><rect x="{x + .4}" y="{y + .4}" width="{w - .8}" height="{h - .8}" rx="{r - .4}" fill="none" stroke="{edge}" stroke-opacity="{.10 if dark else .06}" stroke-width=".8"/>'


def ink(dark):
    return '#5b5b66' if dark else '#dcdce6'


def chart(d):
    b = card(0, 0, 88, 60, 11, d)
    for i, (h, c) in enumerate(((18, 'bl'), (28, 'bl'), (22, 'bl'), (40, 'pi'), (32, 'bl'))):
        b += f'<rect x="{10 + i * 14.4:.1f}" y="{51 - h}" width="10.4" height="{h}" rx="3.6" fill="url(#{c})"/>'
    return 88, 60, b


def trend(d):
    b = card(0, 0, 88, 60, 11, d)
    more = f'<linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{GREEN}" stop-opacity=".34"/><stop offset="1" stop-color="{GREEN}" stop-opacity="0"/></linearGradient>'
    line = 'M9 46C18 45 20 33 29 34S41 41 49 31S62 25 74 13'
    b += f'<path d="{line}L74 53L9 53Z" fill="url(#under)"/><path d="{line}" fill="none" stroke="url(#gr)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    b += f'<circle cx="74" cy="13" r="6.6" fill="#fff"/><circle cx="74" cy="13" r="4.3" fill="{GREEN}"/>'
    return 88, 60, b, more


def grid(d):
    b = ''
    for i, c in enumerate(('or', 'pi', 'bl', 'vi', 'gr', 'ye')):
        x, y = (i % 3) * 29, (i // 3) * 29
        b += f'<rect x="{x}" y="{y}" width="25.5" height="25.5" rx="7" fill="url(#{c})"/>'
    return 84, 55, b


def layers(d):
    b = ''
    for y, c in ((30, 'bl'), (15, 'vi'), (0, 'pi')):
        b += f'<path d="M37 {y + 1.5}Q41 {y - .5} 45 {y + 1.5}L78 {y + 15}Q82 {y + 17} 78 {y + 19}L45 {y + 32.5}Q41 {y + 34.5} 37 {y + 32.5}L4 {y + 19}Q0 {y + 17} 4 {y + 15}Z" fill="url(#{c})"/>'
        b += f'<path d="M37 {y + 1.5}Q41 {y - .5} 45 {y + 1.5}L78 {y + 15}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>'
    return 82, 65, b


def filt(d):
    # A row of chips, one picked, over what is left of a list.
    b = f'<rect x="0" y="0" width="30" height="17" rx="8.5" fill="url(#bl)"/><path d="M10.5 8.6l3 3 6-6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    b += card(34, 0, 25, 17, 8.5, d) + card(63, 0, 25, 17, 8.5, d)
    b += f'<rect x="41" y="6.6" width="11" height="3.8" rx="1.9" fill="{ink(d)}"/><rect x="70" y="6.6" width="11" height="3.8" rx="1.9" fill="{ink(d)}"/>'
    b += card(0, 22, 88, 16, 6, d) + card(0, 42, 88, 16, 6, d)
    for y, w in ((30, 44), (50, 34)):
        b += f'<circle cx="10" cy="{y}" r="4.6" fill="url(#bl)"/><rect x="20" y="{y - 2}" width="{w}" height="4" rx="2" fill="{ink(d)}"/>'
    return 88, 58, b


def rows(d):
    b = card(0, 0, 84, 62, 11, d)
    for i, (c, w) in enumerate((('vi', 46), ('pi', 34), ('ye', 41))):
        y = 14 + i * 17
        b += f'<rect x="9" y="{y - 5.5}" width="11" height="11" rx="3.6" fill="url(#{c})"/><rect x="27" y="{y - 2.6}" width="{w}" height="5.2" rx="2.6" fill="{ink(d)}"/>'
    return 84, 62, b


def check(d):
    b = card(0, 0, 88, 27, 10, d) + card(0, 32, 88, 27, 10, d)
    b += f'<circle cx="15" cy="13.5" r="8.2" fill="url(#gr)"/><path d="M11 13.8l3 3 5.4-6" fill="none" stroke="#fff" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="30" y="11" width="40" height="5" rx="2.5" fill="{ink(d)}"/>'
    b += f'<circle cx="15" cy="45.5" r="8.2" fill="url(#gr)"/><path d="M11 45.8l3 3 5.4-6" fill="none" stroke="#fff" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="30" y="43" width="30" height="5" rx="2.5" fill="{ink(d)}"/>'
    return 88, 59, b


def cards(d):
    b = f'<g transform="rotate(-13 24 34)">{card(6, 6, 38, 52, 8, d, "url(#vi)")}</g>'
    b += f'<g transform="rotate(9 52 34)">{card(33, 5, 40, 54, 8, d)}<path d="M53 22.5l2.9 6.1 6.6.9-4.8 4.7 1.2 6.6-5.9-3.2-5.9 3.2 1.2-6.6-4.8-4.7 6.6-.9z" fill="url(#pi)"/></g>'
    return 82, 66, b


def sliders(d):
    b = card(0, 0, 88, 60, 11, d)
    for y, x, c in ((14, 56, 'te'), (30, 30, 'pi'), (46, 66, 'ye')):
        b += f'<rect x="10" y="{y - 2.4}" width="68" height="4.8" rx="2.4" fill="{ink(d)}"/><rect x="10" y="{y - 2.4}" width="{x - 10}" height="4.8" rx="2.4" fill="url(#{c})"/>'
        b += f'<circle cx="{x}" cy="{y}" r="6.6" fill="#fff"/><circle cx="{x}" cy="{y}" r="6.2" fill="none" stroke="#1b1d36" stroke-opacity=".16" stroke-width=".8"/>'
    return 88, 60, b


def chat(d):
    b = f'<path d="M11 0H53a11 11 0 0 1 11 11V21a11 11 0 0 1-11 11H15L5 39Q2 41 2 37L2 28Q0 25 0 21V11A11 11 0 0 1 11 0Z" fill="{"#4a4a54" if d else "#ffffff"}"/>'
    for x in (18, 32, 46):
        b += f'<circle cx="{x}" cy="16" r="3.6" fill="{"#8f8f9c" if d else "#c3c4d2"}"/>'
    b += '<path d="M39 25H77A11 11 0 0 1 88 36V44Q88 48 86 51V59Q86 63 83 61L74 55H39A11 11 0 0 1 28 44V36A11 11 0 0 1 39 25Z" fill="url(#bl)"/>'
    b += '<rect x="38" y="34" width="38" height="4.6" rx="2.3" fill="#fff"/><rect x="38" y="42.6" width="25" height="4.6" rx="2.3" fill="#fff" fill-opacity=".75"/>'
    return 88, 63, b


def plus(d):
    b = '<circle cx="29" cy="29" r="29" fill="url(#bl)"/><path d="M29 16V42M16 29H42" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
    return 58, 58, b


def arrows(col, body):
    return f'<g fill="none" stroke="url(#{col})" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round">{body}</g>'


def repeat(d):
    more = lg('ra', mix(TEAL, '#ffffff', .75), TEAL) + lg('rb', mix(BLUE, '#ffffff', .75), BLUE)
    b = '<g fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">'
    b += f'<path d="M8 31V27A14 14 0 0 1 22 13H66" stroke="url(#ra)"/><path d="M57 4L67 13L57 22" stroke="{TEAL}"/>'
    b += f'<path d="M72 31V35A14 14 0 0 1 58 49H14" stroke="url(#rb)"/><path d="M23 40L13 49L23 58" stroke="{BLUE}"/></g>'
    return 80, 62, b, more


def shuffle(d):
    more = lg('sa', mix(PINK, '#ffffff', .75), PINK, 1, .3) + lg('sb', mix(VIOLET, '#ffffff', .75), VIOLET, 1, .3)
    b = '<g fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">'
    b += f'<path d="M6 48H18C40 48 38 13 62 13H70" stroke="url(#sa)"/><path d="M62 4L72 13L62 22" stroke="{PINK}"/>'
    b += f'<path d="M6 13H18C23 13 27 15 30 18M46 42C50 46 55 48 62 48H70" stroke="url(#sb)"/><path d="M62 39L72 48L62 57" stroke="{VIOLET}"/></g>'
    return 80, 61, b, more


def dumbbell(d):
    more = lg('bar', '#f3f4fa', '#9a9db2', 0, 1) + lg('pl', '#6ea6ff', '#1d4fc4', .3, 1) + lg('pd', '#4b86f2', '#173f9f', .3, 1)
    b = '<g transform="translate(0 5) rotate(-18 46 30)"><rect x="6" y="26" width="80" height="8" rx="4" fill="url(#bar)"/>'
    for x, y, w, h, f in ((14, 10, 11, 40, 'pd'), (67, 10, 11, 40, 'pd'), (23, 3, 13, 54, 'pl'), (56, 3, 13, 54, 'pl')):
        b += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="url(#{f})"/><rect x="{x + 2}" y="{y + 4}" width="2.4" height="{h - 8}" rx="1.2" fill="#fff" fill-opacity=".35"/>'
    return 92, 72, b + '</g>', more


def wallet(d):
    more = lg('wa', '#c9753e', '#7d3a18') + lg('wb', '#a95a2b', '#6b2f12') + lg('wn', '#7fe3a5', '#22a45f') + lg('wc', '#ffe08a', '#f0a51e')
    b = '<rect x="12" y="2" width="50" height="26" rx="5" transform="rotate(-6 37 15)" fill="url(#wn)"/><circle cx="37" cy="14" r="6.5" fill="#fff" fill-opacity=".45"/>'
    b += '<rect x="0" y="12" width="76" height="48" rx="10" fill="url(#wb)"/><path d="M0 24A8 8 0 0 1 8 17H68A8 8 0 0 1 76 25V50A10 10 0 0 1 66 60H10A10 10 0 0 1 0 50Z" fill="url(#wa)"/>'
    b += '<rect x="5" y="21.6" width="66" height="1.6" rx=".8" fill="#ffd9b0" fill-opacity=".55"/><path d="M80 31H60A8.5 8.5 0 0 0 60 48H80Z" fill="url(#wb)"/><circle cx="61.5" cy="39.5" r="4.6" fill="url(#wc)"/>'
    return 80, 60, b, more


SKIN = (('#ffd9b3', '#e9a06d'), ('#c98a5e', '#8c5230'), ('#f5c396', '#d18a55'))


def head(x, y, k, skin, hair, top, i):
    """Somebody, and nobody: a round face with hair, no eyes, in a coloured jumper."""
    s = f'<g transform="translate({x} {y}) scale({k})">'
    s += f'<path d="M-26 60C-26 40-15 32 0 32S26 40 26 60Z" fill="url(#{top})"/>'
    s += f'<rect x="-7" y="20" width="14" height="17" rx="7" fill="url(#sk{i})"/>'
    s += f'<circle cx="0" cy="13" r="15" fill="url(#sk{i})"/>'
    s += hair + '</g>'
    return s


def skins():
    return ''.join(lg(f'sk{i}', a, b) for i, (a, b) in enumerate(SKIN)) + lg('h0', '#7a4a2c', '#46240f') + lg('h1', '#3b3340', '#17131c') + lg('h2', '#e58a3c', '#a9501a')


SHORT = '<path d="M-15.5 12C-18-6-8-9 1-8.5C12-8 18 0 15.5 13C13 6 10 3 6 1.5C0 5-9 4-12 3.5C-14 6-15 9-15.5 12Z" fill="url(#h{})"/>'
LONG = '<path d="M-16 28C-22 6-14-8.5 0-8.5S22 6 16 28C13 27 12.5 20 14 12C11 8 8 5 5 1C0 6-8 9-14 11C-12.5 20-13 27-16 28Z" fill="url(#h{})"/>'


def person(d):
    return 56, 70, head(28, 9.5, 1, 0, SHORT.format(0), 'or', 0), skins()


def people(d):
    b = head(21, 14, .8, 1, SHORT.format(1), 'gr', 1) + head(75, 14, .8, 2, LONG.format(2), 'pi', 2) + head(48, 10, 1, 0, SHORT.format(0), 'bl', 0)
    return 96, 70, b, skins()


def scale(d):
    more = lg('sc', '#62e0d5', '#0d8f86') + lg('di', '#ffffff', '#e6e9f4')
    b = '<rect x="0" y="2" width="64" height="60" rx="14" fill="#0a7770"/><rect x="0" y="0" width="64" height="58" rx="14" fill="url(#sc)"/>'
    b += '<path d="M13 27A19 19 0 0 1 51 27Q51 31 47 31H17Q13 31 13 27Z" fill="url(#di)"/><g stroke="#9aa0b8" stroke-width="2" stroke-linecap="round"><path d="M18.5 22l2.6 1.2M24 15.5l1.7 2.4M32 13v3M40 15.5l-1.7 2.4M45.500 22l-2.6 1.2"/></g>'
    b += f'<path d="M32 28L38.500 18" stroke="{PINK}" stroke-width="3.2" stroke-linecap="round"/><circle cx="32" cy="28" r="3" fill="{PINK}"/>'
    return 64, 62, b, more


def keyboard(d):
    more = lg('kb', '#8f78ff', '#5033c9') + lg('kc', '#ffffff', '#e4e0fb')
    b = '<rect x="0" y="3" width="92" height="50" rx="10" fill="#38218f"/><rect x="0" y="0" width="92" height="50" rx="10" fill="url(#kb)"/>'
    for r, (n, x0) in enumerate(((7, 7), (6, 13))):
        for i in range(n):
            b += f'<rect x="{x0 + i * 11.4:.1f}" y="{7 + r * 12.5}" width="9.2" height="9.4" rx="2.8" fill="url(#kc)"/>'
    b += '<rect x="7" y="32" width="12" height="9.4" rx="2.8" fill="url(#pi)"/><rect x="22" y="32" width="45" height="9.4" rx="2.8" fill="url(#kc)"/><rect x="70.4" y="32" width="14.4" height="9.4" rx="2.8" fill="url(#ye)"/>'
    return 92, 54, b, more


def music(d):
    b = '<path d="M20 8.5Q20 4.500 24 3.700L52 -1.500Q57 -2.400 57 2.500V44H48V14L29 17.500V52H20Z" fill="url(#vi)" transform="translate(0 3)"/>'
    b += '<ellipse cx="18" cy="55" rx="12" ry="9.500" transform="rotate(-18 18 55)" fill="url(#vi)"/><ellipse cx="46" cy="48" rx="12" ry="9.500" transform="rotate(-18 46 48)" fill="url(#vi)"/>'
    return 60, 66, b


DRAWN = {
    'chart': chart, 'trend': trend, 'grid': grid, 'layers': layers, 'filter': filt, 'list': rows, 'check': check, 'cards': cards, 'sliders': sliders, 'chat': chat,
    'plus': plus, 'repeat': repeat, 'shuffle': shuffle, 'dumbbell': dumbbell, 'wallet': wallet, 'person': person, 'people': people, 'scale': scale,
    'keyboard': keyboard, 'music': music,
}
# These lie on a card or a pale shape, which is dark on a dark phone.
TWO = {'chart', 'trend', 'filter', 'list', 'check', 'cards', 'sliders', 'chat'}
BOX = {'chart': (88, 58), 'trend': (88, 58), 'filter': (88, 58), 'list': (84, 60), 'check': (88, 58), 'sliders': (88, 58), 'people': (90, 58), 'person': (60, 60)}


# ---- a part of an app that no photograph says, drawn the same way (list.py: 'object', or 'svg') ----
OBJ = os.environ.get('FLUENT', '')  # the assets folder again, for shoot.py


def obj(code: str, x: float, y: float, size: float, turn: float = 0) -> str:
    """One of the objects, inside a drawing."""
    import base64
    import io
    f = next((q for s in ('', '-fe0f') if os.path.exists(q := os.path.join(OBJ, code + s + '.webp'))), None)
    if not f:
        raise SystemExit('the object ' + code + ' is not in FLUENT=' + (OBJ or '(not set)'))
    b = io.BytesIO()
    Image.open(f).convert('RGBA').save(b, 'PNG')
    t = f' transform="rotate({turn} {x + size / 2} {y + size / 2})"' if turn else ''
    return f'<image x="{x}" y="{y}" width="{size}" height="{size}"{t} href="data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}"/>'


def part(kind: str, pid: str, p: dict, out: str) -> tuple:
    """(bytes, is there a dark one) of a drawn part."""
    os.makedirs(out, exist_ok=True)
    f, d = os.path.join(out, f'{kind}-{pid}.webp'), os.path.join(out, f'{kind}-{pid}-d.webp')
    if os.path.exists(d):
        os.remove(d)
    if 'object' in p:
        g = next((q for s in ('', '-fe0f') if os.path.exists(q := os.path.join(OBJ, p['object'] + s + '.webp'))), None)
        if not g:
            raise SystemExit('set FLUENT to the assets folder of @lobehub/fluent-emoji-3d')
        return look.save(look.place(Image.open(g), p.get('box', (84, 58))), f), False
    n, ims = 0, []
    for dark in (False, True):
        r = p['svg'](dark)
        ims.append(look.place(look.svg(page(r[0], r[1], r[2], dark, r[3] if len(r) > 3 else ''), r[0] + 24, r[1] + 24), p.get('box', (96, 62))))
    n = look.save(ims[0], f, p.get('q', 76))
    if ims[0].tobytes() == ims[1].tobytes():
        return n, False
    return n + look.save(ims[1], d, p.get('q', 76)), True


def words() -> list:
    import re
    src = open(os.path.join(ROOT, 'src', 'ui', 'icons.tsx'), encoding='utf-8').read()
    return re.findall(r"^  (\w+): 'M", src, re.M)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--objects', required=True, help='the assets folder of @lobehub/fluent-emoji-3d')
    ap.add_argument('--out', default=OUT)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    total = 0
    for w in words():
        if w in DRAWN:
            for dark in ((False, True) if w in TWO else (False,)):
                r = DRAWN[w](dark)
                im = look.svg(page(r[0], r[1], r[2], dark, r[3] if len(r) > 3 else ''), r[0] + 24, r[1] + 24)
                total += look.save(look.place(im, BOX.get(w, (84, 58))), os.path.join(a.out, 'i-' + w + ('-d' if dark else '') + '.webp'))
        else:
            f = next(p for s in ('', '-fe0f') if os.path.exists(p := os.path.join(a.objects, OBJECTS[w] + s + '.webp')))
            h = TALL.get(w, 56)
            total += look.save(look.place(Image.open(f), (84, h)), os.path.join(a.out, 'i-' + w + '.webp'))
    print(len(words()), 'words,', len([f for f in os.listdir(a.out) if f.startswith('i-')]), 'files,', round(total / 1024), 'KB')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
