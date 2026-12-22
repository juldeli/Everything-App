"""A few seconds of every ready-made app in use, for the cards on the first screen's version a (tools/loops/record.py peek).
Each: how long, what is pressed and when (milliseconds from the moment its parts come in), and the frame kept as its still.
Only what shows in the top half of the phone, because that is all a card has room for. A finger is drawn only where the
thing pressed is in sight."""


def tap(t, sel, n=0, dy=0):
    return [(t - 230, 'aim', sel, n, t, dy), (t, 'tap', sel, n)]


def quiet(t, sel, n=0):
    """Pressed out of sight: no finger."""
    return [(t, 'tap', sel, n)]


def scroll(t, screen, to, ms=800):
    return [(t, 'slide', f'#{screen} .ui-scroll', 'y', to, ms)]


def typed(t, sel, text, each=120):
    return [(t + i * each, 'type', sel, text[: i + 1]) for i in range(len(text))]


FOCUS_CSS = '#time { animation: none !important } #ringb { transition: none !important }'  # time runs fast: see record.py
SUNFLOWER = [('tap', '#home [data-garden]', 0), ('tap', '#g-plants [data-pl="sunflower"]', 0), ('tap', '#gdn [data-back]', 0), ('tap', '#lens [data-len="25"]', 0)]

PEEKS = {
    'calories': {'use': tap(1300, '#hero-btn') + tap(2700, '#hero-btn'), 'still': 1000},
    'quit': {'use': scroll(2000, 'home', 300, 900), 'still': 1200},
    'habits': {'use': scroll(800, 'home', 250, 700) + tap(1900, '#list .hb-act[aria-label^="Tick off"]', 0) + tap(2600, '#list .hb-act[aria-label^="Tick off"]', 0), 'still': 700},
    'periods': {'use': scroll(1500, 'home', 330, 1100), 'still': 900},
    'sleep': {'use': scroll(1500, 'sl', 360, 1100), 'still': 1000},
    'water': {'use': tap(1000, '#cups [data-cup]', 1) + tap(2100, '#cups [data-cup]', 2), 'still': 2900},
    'fasting': {'use': scroll(1900, 'home', 300, 1000), 'still': 1000},
    'meditate': {'use': tap(1300, '#course-go'), 'still': 900},
    'focus': {'css': FOCUS_CSS, 'prep': SUNFLOWER, 'use': quiet(700, '#go') + [(1000, 'fast', 24 * 60 * 1000, 2200)], 'length': 3900, 'still': 3500},
    'journal': {'use': tap(1300, '#ask [data-quick]', 1), 'still': 900},
    'flashcards': {'use': quiet(1100, '#sets [data-set]') + tap(2000, '#peek .fc-pk', 0, dy=56) + [(2750, 'slide', '#peek', 'x', 'next', 380)], 'length': 3900, 'still': 900},
    'workouts': {'use': quiet(900, '#my-rts [data-rstart]') + tap(1750, '[data-done="0:0"]') + tap(2350, '[data-done="0:1"]') + tap(2950, '[data-done="0:2"]'), 'length': 3800, 'still': 700},
    'budget': {'use': quiet(700, '#pl [data-add]') + typed(1150, '#ad-amt', '8.50', 110) + tap(1900, '#ad-rec [data-p="0"]') + tap(2500, '#ad-go'), 'length': 4000, 'still': 600},
    'weight': {'use': scroll(1500, 'su', 400, 1100), 'still': 1000},
    'baby': {'use': scroll(1000, 'home', 180, 600) + tap(2100, '[data-tile="feed"]'), 'still': 800},
    'pregnancy': {'use': scroll(1600, 'home', 380, 1100), 'still': 1000},
    'running': {'use': tap(1300, '#nx-go'), 'length': 4000, 'still': 900},
    'books': {'use': scroll(1300, 'lib', 420, 1200), 'still': 900},
    'todo': {'use': tap(1200, '#td [data-ck]', 0) + tap(2300, '#td [data-ck]', 0), 'still': 800},
    'planner': {'use': scroll(1100, 'tl', 210, 800) + tap(2400, '#tl-body .pl-row:not(.done) [data-done]', 0), 'still': 800},
    'meals': {'use': scroll(1000, 'pl', 200, 800) + tap(2300, '#pl-body .ml-meal:not(.done) .tick', 0), 'still': 2100},
    'revision': {'use': scroll(1400, 'home', 150, 800), 'still': 900},
    'subs': {'use': scroll(700, 'home', 150, 500) + tap(1700, '#h-view [data-v="cal"]') + tap(2700, '#h-view [data-v="spend"]'), 'length': 3900, 'still': 600},
    'savings': {'use': scroll(1100, 'home', 330, 900) + tap(2500, '#home [data-g]', 1), 'length': 3900, 'still': 800},
    'shopping': {'use': scroll(800, 'home', 330, 800) + tap(2000, '.sp-tile', 0) + tap(2700, '.sp-tile', 1), 'length': 3800, 'still': 1800},
    'intervals': {'use': tap(1000, '#q-play') + [(1900, 'fast', 8600, 300)], 'length': 4000, 'still': 700},
    'chores': {'use': scroll(800, 'home', 230, 700) + tap(1900, '.ch-job:not(.done)', 0) + tap(2700, '.ch-job:not(.done)', 0), 'length': 3800, 'still': 700},
    'split': {'use': scroll(1500, 'home', 250, 900), 'still': 900},
    'countdown': {'use': scroll(1700, 'home', 230, 900), 'still': 900},
    'brief': {'use': scroll(1600, 'home', 330, 1100), 'still': 900},
    'golf': {'use': scroll(1600, 'home', 330, 1100), 'still': 900},
    'skincare': {'use': tap(1300, '#t-body [data-play]', 0), 'still': 900},
}
for _p in PEEKS.values():
    _p.setdefault('length', 3600)
