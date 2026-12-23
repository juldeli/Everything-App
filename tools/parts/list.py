# What each part of a ready-made app is photographed from (23 December 2026). Read by shoot.py.
#
# For each part, one of:
#   pick    the element (or a list of them) as it stands in the page; everything else is unseen. "@2" is the third one.
#   html    pieces of the page put together on a small stage: {{#ring}} is that element, with the page's own styles. "w" is
#           the stage's width. px-card is a card of the page's surface, px-line a word nobody has to read, px-row and px-col.
#   svg     drawn (draw.py), where a photograph says nothing at this size: a photo not taken yet, a sound, a scan.
#   object  one of the 3D objects.
# and with them:
#   do      what to tap first: "tab prog", "tap #open-set", "js ...", "wait 500"
#   hide    cut out ("gone"); blank: unseen but keeping its room; css: styles for the picture only
#   crop    [x, y, width, height] in points from the picture's top left; round: corners for a cropped picture
#   box     the most room it may take on the tile, in points (98 x 66 unless said; the tile is 118 x 83)
#   at      the day and time on the page's clock (Tuesday 15 December 2026, 12:40 unless said)
#   same    the dark one would only repeat the light one
#
# The rule of the look: one thing, big enough to know in half a second. No sentence. Words only where they are the thing
# (a chip, a button) and can be read.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import draw as D  # noqa: E402

SUN = (2026, 12, 20, 19, 30)  # a Sunday evening: a week that is full
FRI = (2026, 12, 18, 18, 0)


def L(w, h=9):  # a line that stands for words
    return f'<div class="px-line" style="width:{w}px;height:{h}px;border-radius:{h}px"></div>'


# ---- drawn ones ----
def frame(w=88, h=62, c='#ffffff', s=3.2, a=15):  # the corners of a camera
    r = 7
    return ''.join(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{s}" stroke-linecap="round" stroke-linejoin="round"/>' for d in (
        f'M2 {a}V{r + 2}Q2 2 {r + 2} 2H{a}', f'M{w - a} 2H{w - r - 2}Q{w - 2} 2 {w - 2} {r + 2}V{a}', f'M{w - 2} {h - a}V{h - r - 2}Q{w - 2} {h - 2} {w - r - 2} {h - 2}H{w - a}', f'M{a} {h - 2}H{r + 2}Q2 {h - 2} 2 {h - r - 2}V{h - a}'))


def photo(code, a='#8fd3ff', b='#4a90e2', size=46, badge=''):
    """A photo somebody took of a thing: the thing on a ground, in a white edge, with a camera."""
    def f(dark):
        more = D.lg('ph', a, b, 0, 1)
        edge = '#4a4a54' if dark else '#ffffff'
        s = f'<g transform="rotate(-4 40 32)"><rect x="2" y="2" width="76" height="62" rx="9" fill="{edge}"/><rect x="7" y="7" width="66" height="52" rx="5" fill="url(#ph)"/>{D.obj(code, 40 - size / 2, 33 - size / 2, size)}</g>'
        s += badge or D.obj('1f4f7', 58, 36, 34)
        return 94, 72, s, more
    return f


def snap(dark):
    return 92, 66, D.obj('1f957', 18, 5, 56) + frame(92, 66, '#ffffff' if dark else '#2a2a32', 4.4, 18)


def barcode(dark):
    b = D.card(4, 2, 84, 62, 10, dark, '#ffffff')
    x = 13
    for w, g in ((3, 2), (1.6, 2.4), (4.4, 2), (1.6, 3), (3, 1.6), (5, 2.4), (1.6, 2), (3, 3), (1.6, 1.8), (4.4, 2.4), (3, 2), (1.6, 0)):
        if x < 79:
            b += f'<rect x="{x}" y="11" width="{w}" height="44" rx=".6" fill="#17171c"/>'
        x += w + g
    b += '<rect x="0" y="30" width="92" height="5" rx="2.5" fill="#ff3b5c"/><rect x="0" y="24" width="92" height="17" rx="8" fill="#ff3b5c" fill-opacity=".20"/>'
    return 92, 66, b


def threeday(dark):  # morning, afternoon, evening
    return 100, 40, D.obj('1f305', 0, 5, 30) + D.obj('2600', 33, 2, 36) + D.obj('1f319', 72, 6, 28)


def noted(dark):
    b = D.card(0, 0, 80, 60, 10, dark)
    for y, w in ((14, 46), (26, 58), (38, 34)):
        b += f'<rect x="11" y="{y}" width="{w}" height="5.4" rx="2.7" fill="{D.ink(dark)}"/>'
    return 92, 66, b + D.obj('270f', 50, 24, 40)


def cardsof(dark):  # notes turned into cards
    b = D.obj('1f4dd', 0, 6, 50)
    b += f'<g transform="translate(46 8)">{"".join(D.cards(dark)[2])}</g>' if 0 else ''
    b += f'<g transform="rotate(10 78 34)">{D.card(62, 8, 36, 50, 7, dark, "url(#bl)")}</g><g transform="rotate(-4 66 36)">{D.card(50, 12, 36, 50, 7, dark)}<rect x="57" y="26" width="22" height="5" rx="2.5" fill="url(#bl)"/><rect x="57" y="36" width="15" height="4.4" rx="2.2" fill="{D.ink(dark)}"/></g>'
    return 104, 68, b + D.obj('2728', 74, -3, 26)


def scanned(code2='1f4f7'):  # a receipt, photographed
    def f(dark):
        return 84, 68, D.obj('1f9fe', 12, 4, 60) + frame(84, 68, '#ffffff' if dark else '#2a2a32', 4.2, 17)
    return f


def cupsugar(dark):
    return 96, 54, D.obj('2615', 0, 0, 52) + D.obj('1f36c', 50, 6, 44)


def measure(dark):  # walk to your ball
    b = f'<path d="M12 50C28 8 52 8 66 34" fill="none" stroke="{"#ffffff" if dark else "#20563c"}" stroke-width="3.6" stroke-linecap="round" stroke-dasharray=".1 7.4"/>'
    b += '<circle cx="11" cy="54" r="7" fill="#fff"/><circle cx="11" cy="54" r="7" fill="none" stroke="#1b1d36" stroke-opacity=".22" stroke-width="1"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="1" fill="#1b1d36" fill-opacity=".28"/>' for x, y in ((8.6, 52), (12.4, 51), (10.6, 55), (14, 55), (12.4, 58)))
    return 100, 64, b + D.obj('26f3', 48, 12, 50)


def pin(dark):  # a PIN lock
    b = D.card(0, 24, 92, 34, 12, dark)
    for i in range(4):
        b += f'<circle cx="{17 + i * 19.3}" cy="45" r="5.6" fill="url(#gr)"/>' if i < 3 else f'<circle cx="{17 + i * 19.3}" cy="45" r="4.8" fill="none" stroke="{D.ink(dark)}" stroke-width="2.4"/>'
    return 92, 62, b + D.obj('1f512', 28, -6, 36)


def temper(dark):
    more = '<linearGradient id="u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4f7b" stop-opacity=".3"/><stop offset="1" stop-color="#ff4f7b" stop-opacity="0"/></linearGradient>'
    line = 'M30 42L41 46L52 40L63 43L74 24L87 20'
    b = D.card(16, 4, 80, 56, 10, dark) + f'<path d="{line}V56H30Z" fill="url(#u)"/><path d="{line}" fill="none" stroke="url(#pi)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    for x, y in ((41, 46), (52, 40), (63, 43), (74, 24), (87, 20)):
        b += f'<circle cx="{x}" cy="{y}" r="3.4" fill="#fff"/><circle cx="{x}" cy="{y}" r="2.1" fill="#ff4f7b"/>'
    return 98, 66, b + D.obj('1f321', -8, 6, 54), more


def told(dark):  # say it, and the steps are made
    b = '<path d="M11 0H75A11 11 0 0 1 86 11V19A11 11 0 0 1 75 30H22L12 38Q10 39 10 36L10 30A11 11 0 0 1 0 19V11A11 11 0 0 1 11 0Z" fill="url(#or)"/>'
    for i, h in enumerate((7, 14, 9, 18, 11, 16, 7, 12, 6)):
        b += f'<rect x="{16 + i * 6.6}" y="{15 - h / 2}" width="3.4" height="{h}" rx="1.7" fill="#fff"/>'
    x = 0
    for w, c in ((14, 'bl'), (26, 'or'), (12, 'gr'), (26, 'or'), (12, 'gr')):
        b += f'<rect x="{x}" y="46" width="{w}" height="15" rx="4.500" fill="url(#{c})"/>'
        x += w + 2.5
    return 100, 62, b


def aiplan(dark):
    b = '<path d="M10 0H50A10 10 0 0 1 60 10V14A10 10 0 0 1 50 24H20L11 31Q9 32 9 29V24A10 10 0 0 1 0 14V10A10 10 0 0 1 10 0Z" fill="url(#pi)"/><rect x="11" y="6.500" width="36" height="4" rx="2" fill="#fff"/><rect x="11" y="13.500" width="24" height="4" rx="2" fill="#fff" fill-opacity=".7"/>'
    for y, w, c in ((34, 0, 'bl'), (45, 0, 'gr'), (56, 0, 'vi')):
        pass
    b += D.card(30, 28, 66, 40, 9, dark)
    for i, (c, w) in enumerate((('bl', 34), ('gr', 24), ('vi', 30))):
        y = 36 + i * 11.5
        b += f'<rect x="37" y="{y - 3.6}" width="8" height="8" rx="4" fill="url(#{c})"/><rect x="50" y="{y - 2}" width="{w}" height="4.800" rx="2.400" fill="{D.ink(dark)}"/>'
    return 100, 70, b + D.obj('2728', 66, 0, 30)


def predict(dark):
    more = '<linearGradient id="u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f8b7d" stop-opacity=".28"/><stop offset="1" stop-color="#0f8b7d" stop-opacity="0"/></linearGradient>'
    b = D.card(0, 0, 92, 62, 11, dark) + '<path d="M9 14C20 15 26 27 40 29V54H9Z" fill="url(#u)"/><path d="M9 14C20 15 26 27 40 29" fill="none" stroke="url(#te)" stroke-width="4.600" stroke-linecap="round"/>'
    b += f'<path d="M46 31.500C56 35 62 42 70 46" fill="none" stroke="{D.TEAL}" stroke-width="4.200" stroke-linecap="round" stroke-dasharray=".1 7.600"/><circle cx="41" cy="29.500" r="5.600" fill="#fff"/><circle cx="41" cy="29.500" r="3.600" fill="{D.TEAL}"/>'
    return 96, 64, b + D.obj('1f6a9', 62, 14, 36), more


def ask(dark):
    r = D.chat(dark)
    b = r[2].replace('url(#bl)', 'url(#pi)')
    return 100, 66, f'<g transform="translate(0 2)">{b}</g>' + D.obj('1f9f4', 60, -4, 34)


def loop(what='', c='gr', size=30):  # comes round again: the arrows, with the thing in the middle
    def f(dark):
        col = {'gr': D.GREEN, 'bl': D.BLUE, 'pi': D.PINK, 'or': D.ORANGE, 'vi': D.VIOLET, 'te': D.TEAL}[c]
        b = f'<g fill="none" stroke="url(#{c})" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 34V28A17 17 0 0 1 25 11H72"/><path d="M84 32V38A17 17 0 0 1 67 55H20"/></g>'
        b += f'<g fill="none" stroke="{col}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"><path d="M64 2L74 11L64 20"/><path d="M28 46L18 55L28 64"/></g>'
        mid = what(dark) if callable(what) else D.obj(what, 46 - size / 2, 33 - size / 2, size) if what else '<circle cx="46" cy="33" r="13" fill="url(#%s)"/><path d="M40 33.500l4.600 4.600 8-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' % c
        return 92, 66, b + mid
    return f


def money2(dark):  # one country's money to another's
    b = D.obj('1f4b6', -2, 0, 46) + D.obj('1f4b7', 56, 14, 46)
    b += f'<g fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke="{D.GREEN}"><path d="M52 8C64 6 74 6 80 12"/><path d="M72 13L81 13L81 4"/><path d="M48 54C38 57 28 56 22 50"/><path d="M30 49L21 49L21 58"/></g>'
    return 100, 62, b


def loyal(dark):  # a shop's card and its barcode
    b = '<g transform="rotate(-5 46 32)"><rect x="0" y="2" width="92" height="60" rx="10" fill="url(#bl)"/><rect x="9" y="10" width="34" height="6" rx="3" fill="#fff"/><rect x="9" y="24" width="74" height="30" rx="5" fill="#fff"/>'
    x = 15
    for w, g in ((3, 2), (1.6, 2.4), (4.4, 2), (1.6, 3), (3, 1.6), (5, 2.4), (1.6, 2), (3, 3), (1.6, 1.8), (4.4, 2.4), (3, 2), (1.6, 0)):
        if x + w < 79:
            b += f'<rect x="{x}" y="29" width="{w}" height="20" rx=".5" fill="#17171c"/>'
        x += w + g
    return 92, 64, b + '</g>'


def packing(dark):  # what is in the bag, ticked off
    b = D.card(36, 2, 60, 58, 9, dark)
    for i, w in enumerate((26, 20, 24)):
        y = 14 + i * 17
        b += f'<circle cx="49" cy="{y}" r="6" fill="{"url(#gr)" if i < 2 else "none"}"' + (f' stroke="{D.ink(dark)}" stroke-width="2.200"' if i == 2 else '') + '/>' + (f'<path d="M46.200 {y + .2}l2 2 3.800-4.200" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' if i < 2 else '')
        b += f'<rect x="62" y="{y - 2.400}" width="{w}" height="4.800" rx="2.400" fill="{D.ink(dark)}"/>'
    return 98, 64, b + D.obj('1f9f3', -8, 6, 56)




def days(dark):  # some days of the week
    b = ''
    for i, on in enumerate((1, 0, 1, 0, 1)):
        x = 10 + i * 20.5
        b += f'<circle cx="{x}" cy="50" r="9" fill="{"url(#pi)" if on else D.ink(dark)}"/>'
        if on:
            b += f'<path d="M{x - 3.6} 50.200l2.700 2.700 4.700-5.300" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>'
    return 102, 60, f'<g transform="translate(26 -2) scale(.56)">{D.repeat(dark)[2]}</g>' + b, D.repeat(dark)[3]


def foods(dark):
    b = D.obj('1f95a', 0, 8, 36) + D.obj('1f345', 34, 4, 40) + D.obj('1f9c0', 72, 8, 38)
    return 110, 54, b


def twophotos(dark):
    edge = '#4a4a54' if dark else '#ffffff'
    more = D.lg('p1', '#ffd98a', '#ff9d5c', 0, 1) + D.lg('p2', '#9fe0ff', '#4ea6ee', 0, 1)
    b = f'<g transform="rotate(-9 30 34)"><rect x="0" y="6" width="58" height="52" rx="8" fill="{edge}"/><rect x="4.500" y="10.500" width="49" height="43" rx="4.500" fill="url(#p1)"/>{D.obj("1f370", 10, 13, 38)}</g>'
    b += f'<g transform="rotate(7 68 34)"><rect x="40" y="6" width="58" height="52" rx="8" fill="{edge}"/><rect x="44.500" y="10.500" width="49" height="43" rx="4.500" fill="url(#p2)"/>{D.obj("26f0", 48, 12, 41)}</g>'
    return 100, 66, b, more


def plates(dark):  # the end of a bar, and what goes on it
    more = D.lg('bar', '#f3f4fa', '#9a9db2', 0, 1)
    b = f'<rect x="0" y="27" width="100" height="8" rx="4" fill="url(#bar)"/><rect x="8" y="21" width="8" height="20" rx="3" fill="#6d7086"/>'
    for x, h, w, c in ((19, 62, 14, 'pi'), (35.5, 62, 14, 'bl'), (52, 48, 12, 'ye'), (66.5, 34, 10, 'gr')):
        b += f'<rect x="{x}" y="{31 - h / 2}" width="{w}" height="{h}" rx="4.500" fill="url(#{c})"/><rect x="{x + 2.2}" y="{35 - h / 2}" width="2.600" height="{h - 8}" rx="1.300" fill="#fff" fill-opacity=".35"/>'
    return 100, 62, b, more


def tape(dark):  # measured now and then
    more = '<linearGradient id="u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b82f6" stop-opacity=".28"/><stop offset="1" stop-color="#3b82f6" stop-opacity="0"/></linearGradient>'
    line = 'M10 14C24 14 28 26 42 26S62 36 78 38'
    b = D.card(0, 0, 88, 56, 10, dark) + f'<path d="{line}V48H10Z" fill="url(#u)"/><path d="{line}" fill="none" stroke="url(#bl)" stroke-width="4.600" stroke-linecap="round"/>'
    return 98, 66, b + D.obj('1f4cf', 52, 18, 50), more


# The colour a tile lies on, where the app's own colour is black, grey or too close to another's.
TINT = {'calories': '#ff8a34', 'running': '#3a4bb0', 'fasting': '#ff6b3d', 'sleep': '#5b63d6'}

C = 'px-card'
# Colours for the picture only: these two apps are dark ones, and their yellow and orange go brown on a white page.
KIND_CSS = {
    'running': ':root:not([data-dark]){--accent:#f7b915!important;--accent-ink:#1a1400!important}',
    'sleep': ':root:not([data-dark]){--accent:#f0a14c!important;--accent-ink:#1d1204!important}',
}

PARTS = {
    'baby': {
        'ins': dict(do=['tap [data-ins]', "js const v=document.querySelector('#in-week svg'); v.setAttribute('viewBox','34 0 160 130')"], html=f'<div class="{C}" style="padding:14px;width:200px">{{{{#in-week svg}}}}</div>', hide=['text', 'circle'], css='#px-stage svg{width:172px!important;height:auto!important;display:block}'),
        'growth': dict(do=['tap [data-ins]', 'tap #in-gr-open', "js const v=document.querySelector('#gr-body .bb-gchart svg'); v.setAttribute('viewBox','28 40 190 172'); v.setAttribute('preserveAspectRatio','none')"], html=f'<div class="{C}" style="padding:12px">{{{{#gr-body .bb-gchart svg}}}}</div>', hide=['text', 'line'], css='#px-stage svg{width:186px!important;height:112px!important;display:block;overflow:hidden;border-radius:6px} #px-stage svg path[fill=none]{stroke-width:4px} #px-stage svg circle{r:5px}'),
        'firsts': dict(svg=photo('1f476', '#ffe3a8', '#ffb95e', 48, D.obj('2b50', 58, 36, 34) if D.OBJ else '')),
        'next': dict(pick='#next', hide=['#next h2', '#next .note', '#next small'], css='#next{width:256px!important;padding:16px 16px 18px!important} #next b{font-size:35px!important;line-height:40px!important} #next .k{font-size:0!important;gap:0!important} #next .k svg{width:26px!important;height:26px!important}', same=1),
        'pump': dict(pick='[data-tile=pump]', do=["js document.querySelector('[data-tile=pump] b').textContent='148 ml'"], hide='[data-tile=pump] small', css='[data-tile=pump]{width:158px!important;height:104px!important} [data-tile=pump] b{font-size:26px!important}', same=1),
        'ribbon': dict(do=["js const s=document.querySelector('#ribbon svg');s.setAttribute('viewBox','0 8 212 38');s.setAttribute('preserveAspectRatio','none')"], html=f'<div class="{C}" style="padding:14px 12px 8px"><div class="bb-ribbon">{{{{#ribbon svg}}}}</div></div>', hide='text', css='#px-stage .bb-ribbon{margin:0;padding:0} #px-stage svg{width:190px!important;height:78px!important;display:block}'),
    },
    'books': {
        'goal': dict(html=f'<div class="{C} bk-goal px-col" style="align-items:center;gap:12px;margin:0;display:flex">{{{{#goal .stack}}}}<div style="width:118px">{{{{#goal .bar}}}}</div></div>', css='#px-stage .bar{margin:0!important;height:9px!important;width:118px}'),
        'shelf': dict(pick='#shelf', hide=['.bk-spine span', '.bk-spine i'], css='#shelf{width:250px!important;margin:0!important}', same=1),
        'quotes': dict(html=f'<div class="bk-qcard" style="background:#e7d7b8;color:#2a2420;width:170px;margin:0;padding:18px 18px 20px"><span class="mk" style="font-size:86px;opacity:.55;right:14px;top:12px">“</span><div class="px-col" style="gap:11px"><i style="display:block;height:9px;width:92px;border-radius:9px;background:#2a2420;opacity:.62"></i><i style="display:block;height:9px;width:128px;border-radius:9px;background:#2a2420;opacity:.62"></i><i style="display:block;height:9px;width:70px;border-radius:9px;background:#2a2420;opacity:.3"></i></div></div>', same=1),
        'stats': dict(do=['tab st'], html=f'<div class="{C}" style="width:176px;padding:14px 14px 10px">{{{{#st-months}}}}</div>', hide=['.ui-bars-x', '.ui-bars-col:nth-child(-n+5)', '.ui-bars-col:nth-child(12)'], css='#px-stage .ui-bars-plot{height:92px!important;--bar-gap:9px!important}'),
        'streak': dict(html=f'<div class="{C} bk-streak" style="display:flex;align-items:center;gap:12px;margin:0;padding:12px 20px 12px 14px"><div class="bk-stk" style="display:contents">{{{{#streak .fl}}}}</div><b style="font:800 46px/1 var(--ui-font);letter-spacing:-.03em">17</b></div>', css='#px-stage .fl{width:56px!important;height:56px!important;border-radius:16px!important} #px-stage .fl svg{width:34px!important;height:34px!important}'),
        'lists': dict(html='<div class="px-col bk-tabs" style="gap:9px;align-items:flex-start;padding:0;overflow:visible">{{.bk-ltab@0}}{{.bk-ltab@1}}</div>', hide='small'),
    },
    'brief': {
        'sport': dict(html=f'<div class="mb-team" style="margin:0;padding:14px 16px"><div class="mb-game" style="margin:0;padding:0;background:none;display:flex;gap:14px;align-items:center"><svg viewBox="0 0 40 40" style="width:46px;height:46px"><path d="M6 6L20 3 34 6V20Q34 32 20 38 6 32 6 20Z" fill="#2f6fd6"/><path d="M20 3V38" stroke="#fff" stroke-width="5"/></svg><div class="mid">2 – 1</div><svg viewBox="0 0 40 40" style="width:46px;height:46px"><path d="M6 6L20 3 34 6V20Q34 32 20 38 6 32 6 20Z" fill="#e0a02c"/><path d="M6 14H34" stroke="#fff" stroke-width="5"/></svg></div></div>', css='#px-stage .mid{font-size:42px!important;line-height:48px!important}'),
        'news': dict(html=f'<div class="{C}" style="width:170px;padding:0;overflow:hidden">{{{{.mb-lead .ph}}}}<div class="px-col" style="padding:12px 14px 15px;gap:8px">{L(136, 10)}{L(92, 10)}</div></div>', css='#px-stage .ph{width:170px!important;height:84px!important;object-fit:cover;display:block;border-radius:0!important}'),
        'pic': dict(pick='#pic-open img', css='#pic-open img{border-radius:18px!important}', round=18, same=1),
        'otd': dict(html=f'<div class="{C} mb-otd px-col" style="width:150px;margin:0;gap:10px;padding:16px 18px 18px">{{{{#otd .mb-otd b}}}}{L(112)}{L(78)}</div>', css='#px-stage b{font-size:44px!important;line-height:46px!important}'),
        'money': dict(html='<div class="mb-money" style="display:block;margin:0;padding:0">{{.mb-rate}}</div>', hide=['.mb-rate small', '.mb-rate .w'], css='#px-stage .mb-rate{width:142px;padding:16px 18px!important} #px-stage b{font-size:34px!important;line-height:40px!important} #px-stage em{font-size:20px!important;line-height:28px!important} #px-stage em svg{width:20px;height:20px}'),
        'word': dict(html=f'<div class="{C} mb-word" style="width:auto;margin:0;padding:14px 18px 16px">{{{{#word h3}}}}{{{{#word .ph}}}}<div style="height:10px"></div>{L(126)}</div>', css='#px-stage h3{font-size:30px!important}'),
    },
    'budget': {
        'acc': dict(do=['tap #acc-open'], html=f'<div class="{C} px-col bg-accl" style="gap:12px;padding:16px;margin:0">' + ''.join(f'<div class="bg-acc px-row" style="padding:0;gap:14px;display:flex;min-height:0;box-shadow:none">{{{{.bg-acc .ic@{i}}}}}{L(w, 10)}<b class="v" style="font:800 21px/1 var(--ui-font)">{v}</b></div>' for i, w, v in ((0, 44, '£1,284'), (2, 44, '£2,150'))) + '</div>', css='#px-stage .ic{width:46px!important;height:46px!important;border-radius:14px!important} #px-stage .ic svg{width:27px!important;height:27px!important}'),
        'bills': dict(do=['tab bl'], html=f'<div class="{C} px-col" style="gap:0;padding:4px 0;overflow:hidden">{{{{.bg-bill@0}}}}{{{{.bg-bill@1}}}}</div>', css='#px-stage .bg-bill{width:200px;box-sizing:border-box;padding:10px 14px!important;display:flex;align-items:center;justify-content:space-between;background:none!important} #px-stage .bg-bill::before,#px-stage .bg-bill::after{display:none!important} #px-stage .bg-bill>span:nth-child(2){display:none} #px-stage .lg{width:46px!important;height:46px!important;font-size:22px!important} #px-stage .r{font-size:19px!important} #px-stage .r *{font-size:17px}'),
        'reports': dict(do=['tab rp'], pick='#r-donut .d', blank='#r-donut .d div', box=(66, 66)),
        'pace': dict(do=['tab tx', "js const v=document.querySelector('#tx-pace svg.pl'); v.setAttribute('viewBox','8 0 218 58')"], html=f'<div class="{C} bg-pace" style="padding:14px 14px 12px;margin:0">{{{{#tx-pace svg.pl}}}}</div>', hide='line', css='#px-stage svg.pl{width:184px!important;height:96px!important;margin:0!important;display:block} #px-stage svg.pl path{stroke-width:6px!important;stroke-linejoin:round} #px-stage svg.pl path:nth-of-type(1){stroke-dasharray:1 11!important;stroke-width:5px!important}'),
        'insight': dict(do=['tab rp'], html=f'<div class="bg-card bg-insc" style="width:190px;margin:0;align-items:center">{{{{#r-ins .ic@1}}}}<div class="px-col" style="gap:9px"><b style="font:800 21px/1 var(--ui-font);color:var(--bad)">+£104</b>{L(82)}</div></div>', css='#px-stage .ic{width:52px!important;height:52px!important;border-radius:15px!important} #px-stage .ic svg{width:30px!important;height:30px!important}'),
        'photo': dict(svg=scanned()),
    },
    'calories': {
        'macros': dict(html='<div class="cl-trio" style="display:flex;gap:9px;margin:0;padding:0">{{#trio .cl-mring@0}}{{#trio .cl-mring@1}}{{#trio .cl-mring@2}}</div>', css='#px-stage .cl-mring{margin:0!important}', box=(104, 60)),
        'snap': dict(svg=snap),
        'barcode': dict(svg=barcode),
        'water': dict(html=f'<div class="{C} cl-water" style="display:block;margin:0;padding:16px 16px 14px"><div class="main">{{{{#water .cl-glasses}}}}</div></div>', css='#px-stage .cl-glasses{display:grid!important;grid-template-columns:repeat(4,1fr);gap:9px 10px!important;margin:0!important} #px-stage .cl-glasses svg{width:30px!important;height:39px!important}'),
        'exercise': dict(object='1f45f', box=(76, 60)),
        'progress': dict(do=['tab prog'], html=f'<div class="{C}" style="width:196px;padding:14px">{{{{#k-bars}}}}</div>', hide=['.ui-bars-x', '.ui-bars-goal', '.ui-bars-col:nth-child(-n+17)', '.ui-bars-col:nth-child(n+26)'], css='#px-stage .ui-bars-plot{height:96px!important;--bar-gap:7px!important}'),
    },
    'chores': {
        'money': dict(do=['tab rew'], html=f'<div class="{C} px-row" style="gap:12px;padding:12px 20px 12px 14px"><div class="ch-jar" style="display:contents">{{{{.ch-jar svg.j}}}}</div><div class="px-col" style="gap:10px"><b style="font:800 36px/1 var(--ui-font)">£18</b>{L(72, 10)}</div></div>', css='#px-stage svg.j{width:84px!important;height:100px!important}'),
        'check': dict(do=['tap .ch-kid@2'], html=f'<div class="{C} ch-ci px-row" style="gap:16px;padding:16px 18px;margin:0;display:flex;width:auto">{{{{.ch-ci .av}}}}{{{{.ch-ci button@0}}}}{{{{.ch-ci button.ok}}}}</div>', css='#px-stage .av{width:62px!important;height:62px!important} #px-stage .ch-ci button{width:56px!important;height:56px!important;border-radius:50%} #px-stage .ch-ci button svg{width:30px!important;height:30px!important}'),
        'week': dict(do=['tab week'], html=f'<div class="{C} ch-chart" style="--c:#f27b13;margin:0;padding:12px;width:216px">{{{{#w-chart .ch-row@1}}}}{{{{#w-chart .ch-row@2}}}}{{{{#w-chart .ch-row@4}}}}</div>', hide=['.ch-row .n', '.ch-cells>:nth-child(n+5)'], css='#px-stage .ch-row{border:0!important;padding:4px 0!important} #px-stage .ch-cells{grid-template-columns:repeat(4,1fr)!important;gap:7px!important}'),
        'rew': dict(do=['tab rew'], html='{{#r-starsw .ch-rt@4}}', hide=['.ch-rt b', '.ch-rt button.pin'], css='#px-stage .ch-rt{width:150px!important}'),
        'prog': dict(do=['tab prog'], html='<div class="px-row" style="gap:8px">{{.ch-badge svg@0}}{{.ch-badge svg@1}}{{.ch-badge svg@3}}</div>', css='#px-stage svg{width:72px!important;height:72px!important;margin:0!important}', box=(106, 60)),
        'photo': dict(svg=photo('1f6cf', '#ffe1b8', '#ffb765', 50, D.obj('2705', 60, 38, 30) if D.OBJ else '')),
    },
    'countdown': {
        'cal': dict(do=['tap #h-cal'], html=f'<div class="{C} cd-grid" style="grid-template-columns:repeat(4,46px);gap:4px 6px;padding:12px">' + ''.join('{{#c-grid button:not(.out)@%d}}' % i for i in (14, 15, 16, 17, 22, 23, 24, 25)) + '</div>', css='#px-stage button{font-size:21px!important;height:50px!important;gap:5px!important} #px-stage .dots{height:9px!important} #px-stage .dots i{width:9px!important;height:9px!important}'),
        'hols': dict(do=['tap #h-set', 'tap [data-hols]'], html=f'<div class="{C} px-col" style="gap:12px;padding:14px 16px">' + ''.join(f'<div class="cd-hol px-row" style="padding:0;gap:14px;box-shadow:none">{{{{.cd-hol .ic@{i}}}}}{L(56, 10)}{{{{.cd-hol button:not([disabled])@{i}}}}}</div>' for i in (0, 1)) + '</div>', css='#px-stage .ic{width:50px!important;height:50px!important;border-radius:15px!important} #px-stage .ic svg{width:29px!important;height:29px!important} #px-stage .cd-hol button{height:42px!important;font-size:19px!important;border-radius:21px!important;padding:0 16px!important}'),
        'tags': dict(html='<div class="px-col cd-tags" style="gap:9px;align-items:flex-start;padding:0;overflow:visible;margin:0">{{#tags [data-tag=bday]}}{{#tags [data-tag=trip]}}</div>'),
        'photo': dict(pick='.cd-next.ph', hide=['.cd-next .k', '.cd-next h2', '.cd-next p', '#next-dig>:nth-child(n+3)'], css='.cd-next.ph{width:196px!important;height:128px!important;padding:44px 16px 14px!important} #next-dig{grid-template-columns:1fr 1fr!important;gap:10px!important} #next-dig b{font-size:32px!important;line-height:36px!important} #next-dig small{font-size:15px!important}', same=1),
        'style': dict(do=['tap #list .cd-row@3', 'tap #o-edit'], html=f'<div class="{C} px-row" style="gap:14px;padding:16px 16px;color:#e5701a;--c:#e5701a">{{{{#e-sty button svg@1}}}}{{{{#e-sty button svg@2}}}}{{{{#e-sty button svg@3}}}}</div>', css='#px-stage svg{width:52px!important;height:52px!important}'),
        'up': dict(html='{{#ups .cd-row@0}}', hide='.m', css='#px-stage .cd-row{width:190px!important;justify-content:space-between}', same=1),
    },
    'fasting': {
        'hist': dict(do=['tap [data-hist]'], html=f'<div class="{C}" style="width:200px;padding:14px">{{{{#h30}}}}</div>', hide=['.ui-bars-x', '.ui-bars-goal', '.ui-bars-col:nth-child(-n+21)'], css='#px-stage .ui-bars-plot{height:94px!important;--bar-gap:7px!important}'),
        'weight': dict(do=['tap [data-hist]'], html=f'<div class="{C}" style="padding:12px">{{{{#wt svg}}}}</div>', hide=['text', '.g'], css='#px-stage svg{width:196px!important;height:106px!important;display:block} #px-stage .ln{stroke-width:7px!important;vector-effect:non-scaling-stroke} #px-stage .pt{display:none}'),
        'week': dict(at=SUN, html=f'<div class="{C}" style="padding:14px 12px 12px">{{{{#week}}}}</div>', hide=['.fs-day b', '.fs-day small', '.fs-day:nth-child(-n+2)'], css='#px-stage #week{margin:0;padding:0;gap:9px;display:flex} #px-stage .bar{width:28px!important;height:100px!important}'),
        'figs': dict(html=f'<div class="{C} px-col" style="gap:8px;padding:14px 18px">{{{{#figs .fs-fig@1}}}}{{{{#figs .fs-fig@2}}}}</div>', css='#px-stage .fs-fig span{font-size:16px!important} #px-stage .fs-fig b{font-size:27px!important}'),
        'water': dict(html=f'<div class="{C}" style="padding:16px"><div class="fs-water" style="padding:0;margin:0;background:none;box-shadow:none;display:flex;gap:16px;align-items:center">{{{{#water .fs-glasses}}}}{{{{#w-p}}}}</div></div>', css='#px-stage .fs-glasses{display:grid!important;grid-template-columns:repeat(4,1fr);gap:8px!important;margin:0!important} #px-stage .fs-glasses svg{width:24px!important;height:31px!important} #px-stage #w-p{width:54px!important;height:54px!important;border-radius:50%;background:#37a0ea;color:#fff;display:grid;place-items:center}'),
    },
    'flashcards': {
        'test': dict(html=f'<div class="{C} px-row" style="gap:16px;padding:14px 18px 14px 14px"><div style="position:relative;width:88px;height:88px"><svg viewBox="0 0 86 86" style="width:88px;height:88px;transform:rotate(-90deg);display:block"><circle cx="43" cy="43" r="36" fill="none" stroke="var(--bad)" stroke-width="11"/><circle cx="43" cy="43" r="36" fill="none" stroke="var(--good)" stroke-width="11" stroke-dasharray="190 227"/></svg><b style="position:absolute;inset:0;display:grid;place-items:center;font:800 24px/1 var(--ui-font);letter-spacing:-.03em">84%</b></div><div class="px-col" style="gap:8px">' + ''.join(f'<svg viewBox="0 0 24 24" style="width:26px;height:26px;display:block"><circle cx="12" cy="12" r="12" fill="var(--{c})"/><path d="{d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' for c, d in (('good', 'M7 12.500l3.500 3.500 7-8'), ('good', 'M7 12.500l3.500 3.500 7-8'), ('bad', 'M8 8l8 8M16 8l-8 8'))) + '</div></div>'),
        'learn': dict(html='<div class="fc-opts" style="width:196px;gap:10px"><button class="fc-opt right"><span class="n">1</span><span>to give</span></button><button class="fc-opt"><span class="n">2</span><span>to speak</span></button></div>', css='#px-stage .fc-opt{font-size:24px!important;min-height:58px!important;padding:12px 14px!important;white-space:nowrap} #px-stage .fc-opt .n{width:34px;height:34px;font-size:18px}'),
        'match': dict(do=['tap .fc-setcard', 'tap [data-mode=match]', 'tap #mt-intro button'], html='<div class="ui-tiles" style="display:grid;grid-template-columns:104px 104px;gap:9px;padding:0;margin:0">{{#mt-grid .ui-tile@0}}{{#mt-grid .ui-tile@1}}{{#mt-grid .ui-tile@2}}{{#mt-grid .ui-tile@3}}</div>', css='#px-stage .ui-tile{height:64px!important;min-height:0!important;font-size:17px!important;padding:4px!important;background:var(--surface)}'),
        'review': dict(html='<div class="fc-rate" style="display:grid;grid-template-columns:104px 104px;gap:9px;padding:0;margin:0">{{#rv-rate>button@0}}{{#rv-rate>button@1}}{{#rv-rate>button@2}}{{#rv-rate>button@3}}</div>', do=['tap #hero-review', 'tap #rv-show'], css='#px-stage button{height:66px!important;border-radius:18px!important} #px-stage button b{font-size:24px!important;line-height:28px!important} #px-stage button *:not(b){font-size:16px!important;line-height:20px!important}'),
        'speak': dict(do=['tap .fc-setcard', 'tap [data-mode=flash]'], html=f'<div class="{C} px-row" style="gap:16px;padding:20px 20px 20px 22px"><b style="font:700 32px/1 var(--ui-font)">Hola</b>{{{{#fl-say}}}}</div>', css='#px-stage #fl-say{width:58px!important;height:58px!important;border-radius:50%;background:var(--accent)!important;color:var(--accent-ink)!important;display:grid;place-items:center} #px-stage #fl-say svg{width:32px!important;height:32px!important}'),
        'notes': dict(svg=cardsof),
    },
    'focus': {
        'pomo': dict(do=['tap #mode [data-v=pomo]'], html=f'<div class="{C} px-col" style="align-items:center;gap:12px;padding:14px 22px 20px">{{{{#time}}}}<div class="fo-pomo" style="margin:0"><i class="on"></i><i class="on"></i><i class="now"></i><i></i></div></div>', css='#px-stage #time{font-size:52px!important;line-height:54px!important;margin:0!important} #px-stage .fo-pomo{gap:16px!important} #px-stage .fo-pomo i{width:18px!important;height:18px!important}'),
        'tags': dict(do=['tap #tagbtn'], html='<div class="px-col ui-chips fo-tchips" style="gap:9px;align-items:flex-start;padding:0;margin:0;overflow:visible">{{#t-list .ui-chip@0}}{{#t-list .ui-chip@1}}</div>'),
        'garden': dict(do=['tap [data-garden]'], pick='#g-garden svg', box=(100, 70)),
        'tasks': dict(do=['tap #tagbtn'], html=f'<div class="fo-tasks" style="width:216px;margin:0;padding:0">{{{{#tk-list .fo-task@0}}}}{{{{#tk-list .fo-task@1}}}}</div>', hide=['.fo-task small', '.fo-task .mo'], css='#px-stage .fo-task b{font-size:20px!important;white-space:nowrap} #px-stage .fo-task{min-height:0!important}'),
        'sounds': dict(do=['tap #snd-btn'], html='<div class="fo-snds" style="display:grid;grid-template-columns:repeat(2,96px);gap:10px;margin:0;padding:0">{{.fo-snd@1}}{{.fo-snd@3}}</div>', hide='.fo-snd b', css='#px-stage .fo-snd{height:96px!important;padding:0!important;display:grid!important;place-items:center!important} #px-stage .fo-snd .ic{width:64px!important;height:64px!important;margin:0!important} #px-stage .fo-snd svg{width:36px!important;height:36px!important}'),
        'deep': dict(html=f'<div class="{C} px-row" style="gap:14px;padding:6px 20px 8px 8px">{{{{#plant}}}}{{{{#deep}}}}</div>', css='#px-stage #plant{position:static!important;width:112px;height:112px;inset:auto} #px-stage #plant svg{width:112px;height:112px} #px-stage #deep{zoom:1.35}'),
    },
    'golf': {
        'detail': dict(do=['tab st'], pick='.gf-tgt svg', box=(100, 66)),
        'stab': dict(html=f'<div class="{C} px-row" style="gap:16px;padding:18px 22px"><span class="gf-big" style="width:66px;height:66px;border-radius:50%;box-shadow:inset 0 0 0 3.5px #d8382f;display:grid;place-items:center">4</span><em class="gf-pts">3 pts</em></div>', css='#px-stage .gf-big{font-size:36px!important} #px-stage .gf-pts{font-size:32px!important;line-height:36px!important}'),
        'party': dict(html=f'<div class="{C}" style="width:206px;padding:6px 16px">' + ''.join(f'<div class="gf-pl" style="box-shadow:none;background:none;padding:9px 0;margin:0;border:0"><div class="gf-pl-top" style="display:flex;align-items:center;gap:12px"><i class="gf-av">{a}</i>{L(w, 10)}<span style="flex:1"></span><span class="gf-big">{n}</span></div></div>' for a, w, n in (('J', 58, 4), ('S', 76, 5))) + '</div>', css='#px-stage .gf-av{width:48px!important;height:48px!important;font-size:22px!important} #px-stage .gf-big{font-size:40px!important;line-height:44px!important}'),
        'hcp': dict(pick='#band', hide=['.gf-band-top', '#b-play', '#b-idx small'], css='#band{width:230px!important;padding:16px 18px 18px!important;border-radius:22px!important;overflow:hidden;min-height:0!important} #b-idx b{font-size:58px!important;line-height:62px!important}', round=22, same=1),
        'stats': dict(do=['tab st'], html=f'<div class="{C}" style="padding:12px 10px">{{{{#st-line svg}}}}</div>', hide=['text', '.g'], css='#px-stage svg{width:196px!important;height:106px!important;display:block} #px-stage .ln{stroke-width:7px!important;vector-effect:non-scaling-stroke} #px-stage .pt{display:none}'),
        'gps': dict(svg=measure),
    },
    'habits': {
        'week': dict(pick='#week', hide=['#week .ui-wday:nth-child(-n+4)', '#week .ui-wday b'], css='#week{width:176px!important;margin:0!important;padding:0!important;display:flex!important;gap:10px!important;justify-content:center}'),
        'sum': dict(pick='#sum', hide='#sum .txt', css='#sum{width:206px!important;height:116px!important;padding:16px!important;margin:0!important} #sum .rg{transform:scale(1.02)}', same=1),
        'parts': dict(svg=threeday, box=(104, 60)),
        'notes': dict(svg=noted),
        'quit': dict(html=f'<div class="{C} px-col" style="--hc:#e5484d;padding:12px 16px 14px;gap:9px"><div class="hb-qn" style="margin:0;display:flex;align-items:baseline;gap:7px">{{{{.hb-qn b}}}}<span style="font:600 18px/1 var(--ui-font)">days free</span></div><div class="hb-medals" style="display:flex;gap:8px">{{{{.hb-medal@0}}}}{{{{.hb-medal@1}}}}{{{{.hb-medal@2}}}}</div></div>', css='#px-stage .hb-qn b{font-size:50px!important;line-height:48px!important} #px-stage .hb-medal svg{width:42px!important;height:42px!important}'),
        'stats': dict(do=['tab stats'], html=f'<div class="{C}" style="width:190px;padding:14px">{{{{#p-bars}}}}</div>', hide=['.ui-bars-x', '.ui-bars-col:nth-child(-n+1)'], css='#px-stage .ui-bars-plot{height:92px!important;--bar-gap:9px!important}'),
    },
    'intervals': {
        'say': dict(svg=told),
        'hist': dict(do=['tab hist'], html=f'<div class="{C}" style="padding:10px;width:214px"><div class="iv-cal" style="display:grid;grid-template-columns:repeat(4,1fr);padding:0;margin:0">' + ''.join('{{#y-cal button[data-d="2026-12-%02d"]}}' % d for d in (9, 10, 11, 12, 14, 15, 16, 17)) + '</div></div>', css='#px-stage button{font-size:20px!important;height:52px!important} #px-stage em i{width:9px!important;height:9px!important}'),
        'clock': dict(do=['tab clock'], pick='#sw-dial svg', box=(68, 68)),
        'wod': dict(html='<div class="iv-wods" style="display:block;padding:0;margin:0">{{.iv-wod@0}}</div>', hide='.iv-wod small', css='#px-stage .iv-wod{width:136px!important;height:92px!important}', same=1),
    },
    'journal': {
        'photo': dict(svg=twophotos),
        'guide': dict(pick='#guide', hide=['#guide small', '#guide b', '#guide .st'], css='#guide{width:236px!important;margin:0!important;padding:0!important;gap:10px!important} #guide .jn-gcard{height:112px!important;min-height:0!important} #guide .art{width:104px!important;height:104px!important;right:-4px!important;bottom:-4px!important}', same=1),
        'cal': dict(do=['tab cal'], html=f'<div class="{C}" style="padding:12px;width:212px"><div class="gr" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">' + ''.join('{{#cal-grid [data-cd="2026-12-%02d"]}}' % d for d in (1, 2, 9, 13, 15, 8, 10, 6)) + '</div></div>', hide='.jn-cd b', css='#px-stage .jn-cd{background:none!important;box-shadow:none!important;height:auto!important;padding:0!important;min-height:0!important} #px-stage .f,#px-stage .f svg{width:42px!important;height:42px!important}'),
        'stats': dict(do=['tab st'], html='<div style="position:relative;width:220px;height:122px"><div class="jn-donut" style="margin:0;width:220px">{{#st-count .jn-donut>svg}}</div><div style="position:absolute;left:72px;top:44px;width:76px;height:76px">{{#ask svg.jn-face@1}}</div></div>', css='#px-stage .jn-donut>svg{width:220px!important;height:120px!important;display:block} #px-stage .jn-face{width:76px!important;height:76px!important}', box=(98, 60)),
        'write': dict(html=f'<div class="jn-card jn-prompt" style="width:206px;margin:0">{{{{#prompt small}}}}<p style="margin:6px 0 0;font-size:24px;line-height:28px">What made you smile today?</p></div>', css='#px-stage small{font-size:0!important} #px-stage small svg{width:26px!important;height:26px!important}'),
        'lock': dict(svg=pin),
    },
    'meals': {
        'have': dict(svg=foods, box=(106, 60)),
        'groceries': dict(do=['tab gr'], html=f'<div class="ml-gl" style="width:186px;margin:0;overflow:hidden">{{{{.ml-gl .ml-gi@1}}}}{{{{.ml-gl .ml-gi@2}}}}{{{{.ml-gl .ml-gi@5}}}}</div>', hide='.ml-gi .f', css='#px-stage .ml-gi{min-height:0!important;width:100%;padding:9px 14px!important} #px-stage .ml-gi .n{font-size:22px!important;line-height:26px!important} #px-stage .ml-gi .q{font-size:20px!important} #px-stage .ml-gi .c{width:28px!important;height:28px!important}'),
        'discover': dict(do=['tab dc'], html='<div class="px-row" style="gap:10px">{{.ml-rail .ph@1}}{{.ml-rail .ph@10}}</div>', css='#px-stage .ph{width:112px!important;height:112px!important;border-radius:20px!important;overflow:hidden;position:relative}', same=1),
        'cook': dict(object='1f373', box=(74, 60)),
    },
    'meditate': {
        'saved': dict(do=['tab explore'], html='<div style="position:relative;width:158px;height:112px"><div class="md-cats" style="display:block;padding:0;margin:0">{{.md-cat@2}}</div><svg viewBox="0 0 24 24" style="position:absolute;right:0;bottom:0;width:62px;height:62px;color:#ff4f7b"><path d="M12 20s-7-4.400-9-9a4.800 4.800 0 0 1 9-3 4.800 4.800 0 0 1 9 3c-2 4.600-9 9-9 9z" fill="#ff4f7b" stroke="#fff" stroke-width="1.500"/></svg></div>', hide='.md-cat b', css='#px-stage .md-cat{width:140px!important;height:100px!important;box-shadow:none!important;outline:0!important} #px-stage .md-cat::after,#px-stage .md-cat::before{display:none!important}', same=1),
        'week': dict(at=SUN, html=f'<div class="{C}" style="width:196px;padding:14px">{{{{#week}}}}</div>', hide=['.ui-bars-x', '.ui-bars-goal'], css='#px-stage #week{margin:0!important;padding:0!important;box-shadow:none!important;background:none!important} #px-stage .ui-bars-plot{height:92px!important;--bar-gap:8px!important}'),
        'explore': dict(do=['tab explore'], html='<div class="md-cats" style="display:grid;grid-template-columns:104px 104px;gap:9px;margin:0;padding:0">{{.md-cat@1}}{{.md-cat@3}}{{.md-cat@5}}{{.md-cat@2}}</div>', hide='.md-cat b', css='#px-stage .md-cat{height:66px!important;box-shadow:none!important;outline:0!important} #px-stage .md-cat::after,#px-stage .md-cat::before{display:none!important}', same=1),
        'prog': dict(do=['tab prog'], html=f'<div class="{C} ui-cal-grid" style="display:grid;grid-template-columns:repeat(4,44px);gap:7px;padding:14px">' + ''.join('{{#p-cal .ui-cal-d@%d}}' % i for i in (3, 4, 5, 6, 12, 13, 14, 15)) + '</div>', css='#px-stage .ui-cal-d{height:44px!important} #px-stage .ui-cal-d span{width:44px!important;height:44px!important;font-size:19px!important}'),
        'courses': dict(html='{{.md-course}}', hide=['.md-course .tx b', '.md-course .tx span', '.md-course button', '.md-course small', '.md-cbar i:nth-child(n+7)'], css='#px-stage .md-course{width:196px!important;margin:0!important} #px-stage .art{height:88px!important} #px-stage .tx{padding:14px!important} #px-stage .md-cbar{margin:0!important} #px-stage .md-cbar i{height:9px!important}'),
    },
    'periods': {
        'fert': dict(do=['tap #open-set', 'tap [data-sw=fert]', "js document.querySelector('#set [data-back]').click()", 'tab cal'], html=f'<div class="pd-cal" style="padding:0"><div class="{C}" style="display:grid;grid-template-columns:repeat(4,46px);gap:4px 6px;padding:12px">' + ''.join('{{#calgrid .ui-cal-d.fert@%d}}' % i for i in range(4)) + '{{#calgrid .ui-cal-d.ovu}}{{#calgrid .ui-cal-d.fert@4}}</div></div>', css='#px-stage .ui-cal-d span{width:44px!important;height:44px!important;font-size:19px!important}'),
        'log': dict(html='<div class="pd-quick" style="display:grid;grid-template-columns:repeat(2,96px);gap:9px;margin:0;padding:0">{{.pd-qb@1}}{{.pd-qb@2}}</div>', css='#px-stage .pd-qb{font-size:0!important;height:96px!important;display:grid!important;place-items:center!important;padding:0!important;gap:0!important} #px-stage .pd-qb .t{width:66px!important;height:66px!important;min-height:66px;flex:none;margin:0!important;display:grid!important;place-items:center!important} #px-stage .pd-qb .t svg{width:44px!important;height:44px!important}'),
        'phase': dict(html=f'<div class="pd-card" style="margin:0;width:200px"><div class="pd-phase" style="align-items:center">{{{{#phase .pic}}}}<div class="px-col" style="gap:9px">{L(76, 11)}{L(84)}{L(56)}</div></div></div>', css='#px-stage .pic{width:66px!important;height:66px!important;border-radius:18px!important} #px-stage .pic svg{width:44px!important;height:44px!important}'),
        'ins': dict(do=['tab ins'], html=f'<div class="{C} pd-hist" style="width:190px;padding:16px;margin:0"><div class="px-col" style="gap:13px">{{{{.pd-bar@0}}}}{{{{.pd-bar@1}}}}{{{{.pd-bar@2}}}}{{{{.pd-bar@4}}}}</div></div>', css='#px-stage .pd-bar{height:15px!important;margin:0!important}'),
        'temp': dict(svg=temper),
    },
    'planner': {
        'steps': dict(do=['tap .pl-row .bd@3', 'tap #tk-subs .k'], html=f'<div class="{C} px-col" style="gap:4px;padding:10px 16px;width:200px">{{{{#tk-subs .pl-sub@0}}}}{{{{#tk-subs .pl-sub@1}}}}</div>', css='#px-stage .pl-sub{font-size:20px!important} #px-stage .pl-sub>button:last-child{display:none}'),
        'repeat': dict(svg=days),
        'routines': dict(do=['tap #v-rt'], html=f'<div class="{C} pl-rt" style="width:auto;margin:0;padding:18px 18px">{{{{#rt-body .pl-rt .ics}}}}</div>', hide='.ics>:nth-child(n+4)', css='#px-stage .ics{margin:0!important;gap:12px!important;flex-wrap:nowrap!important} #px-stage .ics span{width:54px!important;height:54px!important} #px-stage .ics svg{width:30px!important;height:30px!important}'),
        'week': dict(do=['tap #v-wk'], html=f'<div class="{C}" style="padding:12px 10px;width:212px;height:150px;overflow:hidden">{{{{.pl-wv}}}}</div>', hide='.pl-wv>:nth-child(n+5)', css='#px-stage .pl-wv{padding:0!important;grid-template-columns:repeat(4,1fr)!important;gap:8px!important}'),
        'inbox': dict(do=['tab ib'], html='<div class="pl-list" style="width:216px;margin:0">{{#ib-body .pl-it@0}}{{#ib-body .pl-it@1}}</div>', hide=['.pl-it .go', '.pl-it small'], css='#px-stage .pl-it b{font-size:20px!important;white-space:nowrap} #px-stage .pl-it{padding:11px 14px!important} #px-stage .pl-it .c{width:44px!important;height:44px!important} #px-stage .pl-list{background:var(--surface)}'),
        'ai': dict(svg=aiplan),
    },
    'pregnancy': {
        'mov': dict(do=['tab tools', 'tap [data-tool=mov]'] + ['tap #mov-btn'] * 8, pick='#mov-btn', box=(70, 70), css='#mov-btn,#mov-btn *{font-size:0!important} #mov-btn b{font-size:104px!important} #mov-btn{animation:none!important;transform:none!important}'),
        'con': dict(do=['tab tools', 'tap [data-tool=con]', 'tap #con-btn', 'wait 42000'], pick='#con-btn', box=(70, 70), css='#con-btn,#con-btn *{font-size:0!important} #con-btn b{font-size:70px!important} #con-btn{animation:none!important;transform:none!important}'),
        'appt': dict(do=['tab tools', 'tap [data-tool=appt]'], html=f'<div class="{C} px-row" style="gap:16px;padding:16px 20px 16px 16px"><div class="pg-row" style="display:contents">{{{{#appt-next .ic@0}}}}</div><div class="px-col" style="gap:9px"><b style="font:800 25px/1 var(--ui-font);color:var(--accent);white-space:nowrap">In 9 days</b>{L(92, 10)}</div></div>', css='#px-stage .ic{width:66px!important;height:66px!important;border-radius:19px!important;display:grid;place-items:center;background:color-mix(in srgb,var(--dc) 18%,var(--surface));color:var(--dc)} #px-stage .ic svg{width:38px!important;height:38px!important}'),
        'bag': dict(svg=packing),
        'names': dict(do=['tab tools', 'tap [data-tool=names]'], html='<div class="pg-list" style="width:206px;margin:0">{{#nm-list .pg-row@0}}{{#nm-list .pg-row@1}}</div>', hide='.pg-gtag', css='#px-stage .pg-row b{font-size:23px!important;line-height:28px!important} #px-stage .pg-star svg{width:32px!important;height:32px!important}'),
        'bump': dict(svg=photo('1f930', '#ffd9e3', '#ff9db6', 48)),
    },
    'quit': {
        'pledge': dict(pick='.qt-acts', hide='.qt-act>span:last-child', css='.qt-acts{width:196px!important;margin:0!important;padding:0!important;gap:10px!important} .qt-act{height:94px!important;display:grid!important;place-items:center!important;min-height:0!important} .qt-act .ic{width:58px!important;height:58px!important;border-radius:18px!important;margin:0!important} .qt-act .ic svg{width:34px!important;height:34px!important}'),
        'won': dict(do=['tab wins'], html=f'<div class="qt-money" style="width:210px;margin:0;padding:14px 16px 16px">{{{{#w-money .coins}}}}{{{{#w-money .num}}}}</div>', css='#px-stage .coins{position:static!important;width:112px!important;height:auto!important;display:block;margin:0 auto 8px!important} #px-stage .num{font-size:42px!important;line-height:44px!important;text-align:center}'),
        'health': dict(do=['tab wins'], html=f'<div class="{C} px-col" style="gap:14px;padding:16px"><div class="px-row" style="gap:12px">{{{{.qt-tld.done}}}}<div class="px-col">{L(98, 10)}{L(68)}</div></div><div class="px-row" style="gap:12px">{{{{.qt-tld.now}}}}<div class="px-col">{L(98, 10)}{L(68)}</div></div></div>', css='#px-stage .qt-tld{width:44px!important;height:44px!important;margin:0!important} #px-stage .qt-tld svg{width:26px;height:26px} #px-stage .qt-tld.now svg{width:44px;height:44px}'),
        'urges': dict(do=['tab urges'], html=f'<div class="{C}" style="width:190px;padding:14px">{{{{#u-panes .ui-bars}}}}</div>', hide='.ui-bars-x', css='#px-stage .ui-bars-plot{height:92px!important;--bar-gap:10px!important}'),
        'why': dict(html='{{.qt-rs.c1}}', css='#px-stage .qt-rs{width:196px!important;height:auto!important;min-height:120px!important;margin:0!important} #px-stage .qt-rs p{font-size:24px!important;line-height:29px!important}', same=1),
        'steps': dict(html=f'<div class="qt-step" style="margin:0;width:200px;display:flex;align-items:center;gap:14px">{{{{#step .ic}}}}<div class="px-col" style="gap:9px">{L(80, 11)}{L(56)}</div></div>', css='#px-stage .ic{width:62px!important;height:62px!important;border-radius:18px!important;font-size:29px!important}'),
    },
    'revision': {
        'topics': dict(do=['tab exams', 'tap .rv-sc'], html=f'<div class="{C} px-col" style="gap:9px;padding:14px 16px">' + ''.join(f'<div class="px-row" style="gap:14px;justify-content:space-between">{L(w, 10)}{{{{.rv-ragbtns@{i}}}}}</div>' for i, w in ((0, 76), (2, 58), (5, 68))) + '</div>'),
        'papers': dict(do=['tab exams', 'tap .rv-sc'], html=f'<div class="{C}" style="padding:12px">{{{{#j-ppl svg}}}}</div>', hide=['text', '.g'], css='#px-stage svg{width:196px!important;height:106px!important;display:block} #px-stage .ln{stroke-width:7px!important;vector-effect:non-scaling-stroke}'),
        'grades': dict(html=f'<div class="px-row" style="gap:12px"><b class="g" style="background:var(--fill2);color:var(--ink)">6</b><svg viewBox="0 0 24 24" style="width:34px;height:34px"><path d="M4 12H19M13 6l6 6-6 6" fill="none" stroke="var(--accent)" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg><b class="g" style="background:var(--accent);color:var(--accent-ink)">8</b></div>', css='#px-stage .g{width:72px;height:72px;border-radius:20px;display:grid;place-items:center;font:800 44px/1 var(--ui-font)}'),
        'tomorrow': dict(html='<div class="rv-pills" style="display:flex;flex-direction:column;gap:9px;align-items:flex-start;padding:0">{{[data-f=tomorrow] .rv-pill@0}}{{[data-f=tomorrow] .rv-pill@1}}</div>', do=["js document.querySelectorAll('[data-f=tomorrow] .rv-pill span')[1].textContent='English'"]),
        'progress': dict(do=['tab prog'], html=f'<div class="{C}" style="width:200px;padding:14px">{{{{#prog .ui-bars}}}}</div>', hide=['.ui-bars-x', '.ui-bars-col:nth-child(5)', '.ui-bars-col:nth-child(7)'], css='#px-stage .ui-bars-plot{height:98px!important;--bar-gap:10px!important}'),
        'homework': dict(html='<div class="ui-list" style="margin:0;width:236px">{{.rv-hw@1}}{{.rv-hw@2}}</div>', hide='.ui-row-sub', css='#px-stage .ui-row-title{font-size:19px!important;white-space:nowrap}'),
    },
    'running': {
        'path': dict(html=f'<div class="{C} rn-path" style="display:flex;gap:0;padding:18px 16px;margin:0;align-items:center"><div class="rn-pw done" style="padding:0;min-height:0;margin:0">{{{{#path .rn-pw.done .dot@0}}}}</div><i class="ln"></i><div class="rn-pw done" style="padding:0;min-height:0;margin:0">{{{{#path .rn-pw.done .dot@1}}}}</div><i class="ln"></i>{{{{#path .rn-pw:not(.done)}}}}</div>', hide='.tx', css='#px-stage .ln{width:18px;height:4px;background:var(--accent);display:block} #px-stage .rn-pw{padding:0!important;min-height:0!important;margin:0!important} #px-stage .rn-pw::before,#px-stage .rn-pw::after{display:none!important}'),
        'prog': dict(do=['tab prog'], html=f'<div class="{C}" style="width:180px;padding:14px">{{{{#g-bars .ui-bars, #g-bars.ui-bars}}}}</div>', hide=['.ui-bars-x', '.ui-bars-col:nth-child(-n+5)', '.ui-bars-col:nth-child(10)'], css='#px-stage .ui-bars-plot{height:92px!important;--bar-gap:10px!important}'),
        'goal': dict(do=['tab prog'], pick='#g-ring', css='', box=(68, 68)),
        'shoes': dict(do=['tab prog'], html=f'<div class="{C}" style="padding:14px 18px 16px;width:150px"><div class="rn-shoe" style="--c:#2a8fd6;display:block;padding:0;margin:0;border:0;min-height:0">{{{{.rn-shoe .sw}}}}<div style="height:12px"></div>{{{{.rn-shoe .bar}}}}</div></div>', css='#px-stage .sw{width:78px!important;height:78px!important;margin:0 auto!important;display:grid;place-items:center;border-radius:22px} #px-stage .sw svg{width:60px!important;height:60px!important} #px-stage .bar{display:block;width:100%;height:9px!important}'),
    },
    'savings': {
        'plan': dict(do=['tap .sv-g'], html=f'<div class="{C} sv-plan" style="padding:16px 22px 18px;--pc:#2f6fd6"><div class="big" style="display:block;margin:0">{{{{#pl-per}}}}<span style="display:block;margin-top:2px">a week</span></div><div style="height:12px;border-radius:6px;background:var(--fill);width:150px;margin-top:12px"><i style="display:block;height:12px;width:62px;border-radius:6px;background:#2f6fd6"></i></div></div>', css='#px-stage .big b{font-size:44px!important;line-height:46px!important} #px-stage .big span{font-size:22px!important}'),
        'chal': dict(do=['tap .sv-g@5'], html=f'<div class="{C} sv-envs" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:196px;padding:14px">' + ''.join('{{.sv-env.ok@%d}}' % i for i in range(5)) + ''.join('{{.sv-env:not(.ok)@%d}}' % i for i in range(3)) + '</div>', hide='.sv-env b'),
        'miles': dict(do=['tap .sv-g@3'], html=f'<div class="sv-miles" style="display:flex;gap:10px;margin:0">{{{{.sv-miles>div@0}}}}{{{{.sv-miles>div@1}}}}{{{{.sv-miles>div@2}}}}</div>', hide=['.sv-miles b', '.sv-miles small'], css='#px-stage svg{width:62px!important;height:62px!important}', box=(104, 60)),
        'isa': dict(do=['tap .sv-g@2'], html=f'<div class="{C} sv-kept px-row" style="gap:14px;padding:16px 20px 16px 16px;display:flex">{{{{.sv-kept .ic}}}}<b style="font:800 34px/1 var(--ui-font);color:var(--good)">4.5%</b></div>', css='#px-stage .ic{width:62px!important;height:62px!important;border-radius:18px!important} #px-stage .ic svg{width:36px!important;height:36px!important}'),
        'sched': dict(html='<div class="sv-week" style="width:206px;margin:0">{{.sv-wr@0}}{{.sv-wr@1}}</div>', hide='.sv-wr>div', css='#px-stage .sv-wr{justify-content:space-between;display:flex} #px-stage .sv-wr em{font-size:20px!important;padding:8px 14px!important} #px-stage .sv-wr .ic{width:46px!important;height:46px!important}'),
        'total': dict(pick='#h-total', hide=['#h-total small', '#h-total .sub', '#h-total .foot'], css='#h-total{width:226px!important;margin:0!important;padding:58px 18px 20px!important} #h-total b{font-size:39px!important}', same=1),
    },
    'shopping': {
        'recent': dict(do=['tap [data-tool=hist]'], html='<div class="ui-list" style="width:216px;margin:0">{{#hs-body .sp-hrow@0}}{{#hs-body .sp-hrow@2}}</div>', hide='.ui-row-sub', css='#px-stage .ui-row-title{font-size:22px!important} #px-stage .ui-row-icon{width:42px!important;height:42px!important;border-radius:12px} #px-stage .act>:last-child{display:none} #px-stage .act svg{width:30px!important;height:30px!important}'),
        'lists': dict(do=['tap #h-list'], html='<div class="sp-lcards" style="grid-template-columns:106px 106px;gap:10px;display:grid;padding:0;margin:0">{{.sp-lcard@0}}{{.sp-lcard@1}}</div>', hide=['.sp-lcard b', '.sp-lcard small'], css='#px-stage .sp-lcard{min-height:0!important;height:118px!important;align-items:center!important;box-shadow:none!important;padding:16px!important} #px-stage .sp-lcard em{width:62px!important;height:62px!important;border-radius:19px!important} #px-stage .sp-lcard em svg{width:36px!important;height:36px!important} #px-stage .ui-progress{height:8px!important}'),
        'templates': dict(do=['tap #h-tools .ui-chip@2'], pick='#t-body .sp-tpls', crop=[0, 0, 370, 260]),
        'cards': dict(svg=loyal),
        'prices': dict(html='{{.sp-money}}', hide=['.sp-money p', '.sp-money .ui-figure:nth-child(n+2)', '.sp-money .ui-figure span'], css='#px-stage .sp-money{width:176px!important;margin:0!important;padding:16px 18px!important} #px-stage .ui-figures{display:block!important} #px-stage .ui-figure{padding:0!important;border:0!important} #px-stage .sp-budget{margin:12px 0 0!important} #px-stage .ui-progress{height:11px!important} #px-stage .sp-money b{font-size:38px!important;line-height:44px!important}'),
        'photos': dict(svg=photo('1f34e', '#ffd9d2', '#ff9c8c', 46)),
    },
    'skincare': {
        'photos': dict(do=['tab diary', "js [...document.querySelectorAll('#diary button')].find((b)=>/Compare/.test(b.textContent)).click()"], html='<div class="sk-cmp" style="width:204px;margin:0;gap:10px">{{.sk-cmp figure@0}}{{.sk-cmp figure@1}}</div>', hide='figcaption', css='#px-stage img{aspect-ratio:auto!important;height:124px!important}', same=1),
        'shelf': dict(do=['tab shelf'], html=f'<div class="{C} px-row" style="gap:6px;padding:14px 16px 12px;align-items:flex-end">{{{{.sk-plist .bt@0}}}}{{{{.sk-plist .bt@4}}}}{{{{.sk-plist .bt@5}}}}{{{{.sk-plist .bt@6}}}}</div>', css='#px-stage .bt{width:44px!important;height:60px!important}'),
        'diary': dict(html=f'<div class="{C} px-row" style="gap:10px;padding:16px">{{{{.sk-fb svg@0}}}}{{{{.sk-fb svg@1}}}}{{{{.sk-fb svg@3}}}}</div>', css='#px-stage svg{width:54px!important;height:54px!important}'),
        'clash': dict(do=['tab shelf'], html=f'<div class="{C} px-row" style="gap:12px;padding:14px 16px 12px">{{{{.sk-plist .bt@4}}}}{{{{.sk-note>svg}}}}{{{{.sk-plist .bt@1}}}}</div>', css='#px-stage .bt{width:46px!important;height:62px!important} #px-stage .ui-i{width:44px!important;height:44px!important;color:var(--warn)}'),
        'insights': dict(do=['tab ins'], html='<div class="px-row" style="gap:14px">{{.sk-rings .ui-ring@0}}{{.sk-rings .ui-ring@1}}</div>', box=(104, 60)),
        'check': dict(svg=ask),
    },
    'sleep': {
        'debt': dict(html=f'<div class="{C} sl-debt" style="display:block;padding:18px 16px 16px;margin:0"><div style="zoom:2.1">{{{{.sl-debtbar}}}}</div></div>', css='#px-stage .sl-debtbar{margin:0!important;width:88px;gap:2px!important} #px-stage .sl-debtbar i:nth-child(n+11){display:none}'),
        'tr': dict(do=['tab tr'], html=f'<div class="{C}" style="width:200px;padding:14px">{{{{#tr-wd}}}}</div>', hide=['.ui-bars-x', '.ui-bars-goal'], css='#px-stage .ui-bars-plot{height:92px!important;--bar-gap:9px!important}'),
        'wd': dict(do=['tab wd'], pick='#br', blank='#br b, #br div', box=(70, 70)),
        'sounds': dict(do=['tab wd'], html='<div class="sl-snds" style="display:grid;grid-template-columns:repeat(2,96px);gap:10px;margin:0;padding:0">{{.sl-snd@0}}{{.sl-snd@3}}</div>', hide='.sl-snd span', css='#px-stage .sl-snd{height:96px!important;padding:0!important;display:grid;place-items:center} #px-stage .sl-snd svg{width:66px!important;height:66px!important}'),
        'guides': dict(do=['tab wd'], html='<div class="sl-guides" style="margin:0;padding:0"><div class="sl-guide" style="width:176px;justify-content:space-between;display:flex;align-items:center;margin:0">{{.sl-guide .art}}{{.sl-guide .go}}</div></div>', css='#px-stage .art,#px-stage .art svg{width:80px!important;height:80px!important} #px-stage .go{width:62px!important;height:62px!important} #px-stage .go svg{width:30px!important;height:30px!important}'),
    },
    'split': {
        'tot': dict(do=['tap #h-body [data-g]', 'tap #g-view [data-v=tot]'], pick='.bl-donut .ring', blank='.bl-donut .ring div', box=(66, 66)),
        'shares': dict(do=['tap #h-body [data-g]', 'tap #g-view [data-v=tot]'], html=f'<div class="{C} px-col" style="gap:13px;padding:16px;width:200px">' + ''.join(f'<div class="bl-bar" style="grid-template-columns:auto 1fr;gap:12px">{{{{.bl-bar .bl-av@{a}}}}}{{{{.bl-bar i@{b}}}}}</div>' for a, b in ((1, 2), (2, 5), (3, 6))) + '</div>', css='#px-stage .bl-bar i{grid-column:auto!important;height:15px!important;border-radius:8px!important;margin:0!important} #px-stage .bl-bar i em{opacity:1!important;border-radius:8px!important} #px-stage .bl-av{width:36px!important;height:36px!important;font-size:18px!important}'),
        'fx': dict(svg=money2),
        'repeat': dict(svg=loop('1f3e0', 'te', 34)),
        'friends': dict(do=['tab fr'], html='<div class="bl-box" style="width:210px;margin:0;background:var(--surface);border-radius:18px">{{.bl-fr@0}}{{.bl-fr@2}}</div>', hide='.bl-fr small', css='#px-stage .bl-fr{padding:11px 14px!important} #px-stage .bl-fr b{font-size:22px!important;line-height:26px!important} #px-stage .bl-av{width:44px!important;height:44px!important;font-size:20px!important}'),
        'photo': dict(svg=scanned()),
    },
    'subs': {
        'cal': dict(do=['tap #h-view [data-v=cal]'], html=f'<div class="{C} sb-cal-g" style="grid-template-columns:repeat(4,46px);gap:4px 6px;padding:12px">' + ''.join('{{.sb-cal-g button@%d}}' % i for i in (16, 17, 18, 19, 23, 24, 25, 26)) + '</div>', css='#px-stage button{font-size:21px!important;height:50px!important;padding-top:7px!important;gap:6px!important} #px-stage .sb-dots{height:11px!important} #px-stage .sb-dots em{width:11px!important;height:11px!important}'),
        'spend': dict(do=['tap #h-view [data-v=spend]'], pick='.sb-donut svg', box=(66, 66)),
        'review': dict(do=['tap #h-rev'], html='<div class="sb-rev" style="padding:0;display:block"><div class="px-col" style="width:150px;gap:10px">{{.sb-rev .btns .ui-btn@1}}{{.sb-rev .btns .ui-btn@0}}</div></div>', css='#px-stage .ui-btn{height:52px!important;font-size:21px!important}'),
        'use': dict(svg=lambda dark: (98, 56, D.obj('1f44d', 0, 0, 48) + D.obj('1f44e', 50, 8, 48))),
        'year': dict(do=['tap #h-view [data-v=spend]'], html=f'<div class="{C}" style="width:206px;padding:14px">{{{{#sp-bars}}}}</div>', hide='.ui-bars-x', css='#px-stage .ui-bars-plot{height:94px!important;--bar-gap:6px!important}'),
        'trial': dict(html='{{#h-body .sb-card@2}}', hide=['.m b', '.r'], css='#px-stage .sb-card{width:214px!important;margin:0!important} #px-stage .m small{font-size:0!important} #px-stage .m small *{font-size:19px!important}', same=1),
    },
    'todo': {
        'repeat': dict(svg=loop(c='pi')),
        'matrix': dict(do=['tab br', 'tap #br-mxn'], html='{{.td-mx}}', hide=['.td-mx .add', '.td-mx .hd', '.td-mx .bd', '.td-mx .none', '.td-mx .more', '.td-mxr:nth-child(n+3)'], css='#px-stage .td-mx{margin:0!important;width:208px;gap:9px!important} #px-stage .td-q{min-height:0!important;height:68px!important;background:color-mix(in srgb,var(--c) 24%,var(--surface))!important;box-shadow:none!important;display:grid!important;place-items:center!important} #px-stage .bdy{display:flex!important;gap:10px!important;padding:0!important;flex:none!important} #px-stage .td-mxr{display:block!important;padding:0!important} #px-stage .td-ck{width:28px!important;height:28px!important;margin:0!important;--pc:var(--c)!important}'),
        'up': dict(do=['tab up'], pick='#up-week', hide='#up-week>:nth-child(n+5)', css='#up-week{width:216px!important;margin:0!important;grid-template-columns:repeat(4,1fr)!important}'),
        'goal': dict(pick='#td-ring', box=(66, 66)),
        'prio': dict(html=f'<div class="{C} px-col" style="gap:11px;padding:16px 18px">' + ''.join(f'<div class="px-row" style="gap:13px;--pc:var(--p{i})">{{{{.td-ck}}}}{L(w, 10)}</div>' for i, w in ((1, 104), (2, 78), (3, 92))) + '</div>', css='#px-stage .td-ck{padding:0!important;margin:0!important;width:26px;height:26px}'),
        'photos': dict(svg=photo('1f527', '#d9e2f2', '#93a9cf', 44)),
    },
    'water': {
        'streak': dict(html='{{#run-n}}', css='#px-stage #run-n{height:58px!important;padding:0 20px 0 14px!important;font-size:27px!important;border-radius:29px!important;gap:8px} #px-stage #run-n svg{width:32px!important;height:32px!important}'),
        'hist': dict(do=['tab hist'], html=f'<div class="{C}" style="width:200px;padding:14px">{{{{#h7}}}}</div>', hide=['.ui-bars-x', '.ui-bars-goal', '.ui-bars-col:nth-child(n+6)'], css='#px-stage .ui-bars-plot{height:98px!important;--bar-gap:9px!important}'),
        'chal': dict(do=['tab chal'], html=f'<div class="{C} px-col" style="align-items:center;gap:14px;padding:14px 18px 16px;margin:0"><div class="wa-ch" style="display:contents"><div class="top" style="display:contents">{{{{#c-now .art}}}}</div>{{{{#c-now .wa-dots}}}}</div></div>', css='#px-stage .art,#px-stage .art svg{width:74px!important;height:74px!important;margin:0!important} #px-stage .wa-dots{margin:0!important;gap:7px!important;display:flex} #px-stage .wa-dots i{width:15px!important;height:15px!important}'),
        'nut': dict(svg=cupsugar, box=(100, 58)),
        'boost': dict(html='<div class="px-col wa-boostrow" style="gap:9px;align-items:flex-start;margin:0;padding:0">{{.wa-boost@0}}{{.wa-boost@1}}</div>'),
        'usual': dict(html='<div class="wa-usual" style="display:grid;grid-template-columns:172px;gap:9px;margin:0;padding:0">{{.wa-us@2}}{{.wa-us@3}}</div>', hide='.wa-us small', css='#px-stage .wa-us{padding:9px 12px!important;gap:12px!important;display:flex!important;align-items:center} #px-stage .wa-us .m{flex:1} #px-stage .wa-us b{font-size:20px!important} #px-stage .wa-us .ic{width:44px!important;height:44px!important}'),
    },
    'weight': {
        'bmi': dict(html=f'<div class="{C} px-row" style="gap:14px;padding:14px 20px 14px 16px"><svg viewBox="0 0 34 64" style="width:42px;height:80px"><circle cx="17" cy="9" r="8" fill="var(--accent)"/><path d="M6 24Q6 19 11 19H23Q28 19 28 24V40H24V60Q24 63 21 63H13Q10 63 10 60V40H6Z" fill="var(--accent)"/></svg><div class="wt-one" style="margin:0">{{{{.wt-one b}}}}</div></div>', css='#px-stage .wt-one b{font-size:50px!important;line-height:54px!important}'),
        'photos': dict(html='<div class="px-row" style="gap:8px">{{#ph-card svg}}</div>', css='#px-stage svg{width:auto!important;height:150px!important}', box=(98, 68)),
        'body': dict(svg=tape),
        'trends': dict(html='<div class="wt-chg" style="display:grid;grid-template-columns:92px 92px;gap:9px;margin:0;padding:0">{{.wt-chg>div@0}}{{.wt-chg>div@1}}</div>', css='#px-stage .wt-chg>div{padding:16px 4px!important;background:var(--surface)!important} #px-stage .wt-chg b{font-size:29px!important;line-height:33px!important} #px-stage .wt-chg small{font-size:16px!important}'),
        'pred': dict(svg=predict),
        'rp': dict(do=['tab rp', "js const v=document.querySelector('#rp-body .wt-chart svg'); v.setAttribute('viewBox','34 12 300 200')"], html=f'<div class="{C}" style="padding:12px 14px">{{{{#rp-body .wt-chart svg}}}}</div>', hide=['text', 'line'], css='#px-stage svg{width:180px!important;height:112px!important;display:block} #px-stage svg path{stroke-width:11px!important;stroke-linejoin:round;stroke-linecap:round} #px-stage svg circle{r:6px}'),
    },
    'workouts': {
        'explore': dict(do=['tap #explore'], html='<div class="wo-rts" style="padding:0;margin:0">{{#xp-list .wo-rt@0}}</div>', hide=['.wo-rt p', '.wo-rt .meta', '.wo-rt .ui-btn.tinted'], css='#px-stage .wo-rt{width:176px!important;margin:0!important} #px-stage .wo-rt b{font-size:23px!important} #px-stage .wo-xpbtns{display:block!important;margin-top:14px} #px-stage .ui-btn{width:100%!important;height:48px!important;font-size:21px!important}'),
        'rest': dict(do=["js document.getElementById('rest-t').textContent='1:30'; document.getElementById('rest-arc').setAttribute('stroke-dashoffset','32')"], html=f'<div class="{C}" style="padding:14px 20px 14px 14px;color:var(--accent)">{{{{#rest-open}}}}</div>', hide='small', css='#px-stage #rest-open{display:flex!important;align-items:center;gap:14px;color:var(--accent)!important;background:none!important} #px-stage .rg{width:74px!important;height:74px!important} #px-stage b{font:800 40px/1 var(--ui-font)!important;color:var(--ink)!important}'),
        'lift': dict(svg=plates),
        'body': dict(svg=tape),
        'prog': dict(do=['tab prog'], html=f'<div class="{C}" style="width:200px;padding:14px">{{{{#p-bars}}}}</div>', hide=['.ui-bars-x', '.ui-bars-goal', '.ui-bars-col:nth-child(-n+5)', '.ui-bars-col:last-child'], css='#px-stage .ui-bars-plot{height:92px!important;--bar-gap:9px!important}'),
        'build': dict(html=f'<div class="{C} wo-ready px-row" style="gap:18px;padding:12px 22px;margin:0">{{{{#ready .wo-body@0}}}}{{{{#ready .wo-body@1}}}}</div>', css='#px-stage .wo-body{width:62px!important;height:130px!important}'),
    },
}
