"""Meditation: what was mended in the night of 30 December 2026."""
K = 'meditate:v1'


def _s(a): return a.saved.get(K) or {}
def _list(a): return _s(a).get('list') or []
def _tab(a, t): a.tap(css=f'[data-tab={t}]')
def _play(a, cat, css): _tab(a, 'explore'); a.tap(css=f'[data-c={cat}]'); a.tap(css=css)
def _date(a, x): return a.js(f'new Date({x["t"]}).getDate()')
def _row(a, day, ref='arrive', secs=600, **k): return {'id': f'x{day}{ref}', 't': a.js(f"new Date('{day}T08:00').getTime()"), 'kind': 'guided', 'ref': ref, 'title': 'Arrive', 'secs': secs, 'mood': None, **k}
def _with(a, rows, at, us=False, **k): a.open(at=at, us=us); L = [_row(a, *r[:-1], **r[-1]) if isinstance(r, tuple) else _row(a, r) for r in rows]; a.open({K: {'list': L, **k}}, at=at, us=us)


def a_finished_session_is_kept_without_done(a):
    "Finish, put the phone down without Done, and the session was gone."
    a.open(); _play(a, 'breathe', '[data-b=box]'); a.wait(185000); a.reopen()
    a.yes(len(_list(a)) == 1 and _list(a)[0]['secs'] == 180, f'the list holds {_list(a)}')


def leaving_half_way_keeps_the_minutes(a):
    "Leaving after 2 of 3 minutes lost them all."
    a.open(); _play(a, 'breathe', '[data-b=box]'); a.wait(122000); a.reopen()
    a.yes(len(_list(a)) == 1 and 110 <= _list(a)[0]['secs'] <= 122, f'the list holds {_list(a)}')
    a.tap('Carry on'); a.wait(3000); a.yes(a.js("document.querySelector('#pl-left').innerText").startswith(('0:5', '1:0')), 'it does not go on from there')
    a.wait(70000); a.yes(len(_list(a)) == 1 and _list(a)[0]['secs'] == 180, f'carried on, the list holds {_list(a)}')


def a_guided_one_goes_on_at_the_line_it_was_at(a):
    "Leaving a guided session meant starting from its first words again."
    a.open(); _play(a, 'guided', '[data-g=body]'); a.wait(300000); a.reopen(); a.tap('Carry on'); a.wait(4000)
    cap = a.js("document.querySelector('#cap').innerText"); a.yes('Lie down' not in cap and 'Find a' not in cap and cap, f'it says {cap!r}')


def the_x_before_a_minute_keeps_it(a):
    "The X at 55 seconds threw the session away without a word."
    a.open(); _play(a, 'breathe', '[data-b=quick]'); a.wait(55000); a.tap(css='#pl-x'); a.yes(len(_list(a)) == 1, 'nothing was kept')


def done_the_next_day_counts_for_the_day_they_sat(a):
    "Done tapped the next morning put the session on the wrong day."
    a.open(at='2026-12-15T22:00'); _play(a, 'sleep', '[data-g=sleep]'); a.wait(604000); a.hours(10); a.tap('Done')
    a.yes(len(_list(a)) == 1 and _date(a, _list(a)[0]) == 15, f'it is on the {_list(a) and _date(a, _list(a)[0])}th')


def sleep_ends_without_a_bell_or_a_question(a):
    "The sleep session ended with a loud bell and asked how you feel."
    a.open(at='2026-12-15T22:00'); _play(a, 'sleep', '[data-g=sleep]'); a.wait(590000)
    a.js("(() => { window.__o = 0; const o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { __o++; return o.call(this) } })()"); a.wait(15000)
    a.yes(a.js('__o') == 0, 'a bell rang'); a.yes('How do you feel' not in a.text(), 'it asks a question')


def other_sessions_still_end_with_a_bell_and_the_faces(a):
    "Its closing bell and faces came with nothing kept yet."
    a.open(); _play(a, 'breathe', '[data-b=quick]'); a.wait(50000)
    a.js("(() => { window.__o = 0; const o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { __o++; return o.call(this) } })()"); a.wait(15000)
    a.yes(a.js('__o') == 4, 'no bell'); a.tap(css='#faces [data-v="4"]'); a.yes('Calmer' in a.text(), 'the face has no word'); a.yes(len(_list(a)) == 1 and _list(a)[0]['mood'] == 4, 'the face was not kept')


def undo_puts_the_course_day_back(a):
    "Undo took the minutes back and left the course a day further on."
    a.open(); _play(a, 'courses', '[data-course=basics10]'); a.tap(css='[data-cday="0"]'); a.wait(305000); a.tap('Done'); a.tap('Undo')
    a.yes(not _list(a) and not (_s(a)['course'].get('basics10') or {}).get('done'), f'the course says {_s(a)["course"]}')


def the_course_says_one_thing(a):
    "The note said Day 2 tomorrow while the card said Day 2 is ready."
    a.open(); _play(a, 'courses', '[data-course=basics10]'); a.tap(css='[data-cday="0"]'); a.wait(305000); a.tap('Done')
    a.yes('Day 1 done. Day 2 is ready' in a.text() and 'tomorrow' not in a.text(), 'it says tomorrow')


def the_sleep_course_counts_nights(a):
    "Nights in the list were days on Today."
    a.open(); a.tap(css='[data-aim=sleep]'); a.yes('night 1 of 7' in a.js("document.querySelector('#course p').innerText").lower(), a.js("document.querySelector('#course p').innerText"))


def the_week_adds_up_to_its_own_chart(a):
    "50 min this week stood over a chart with 20."
    _with(a, [f'2026-12-{d:02d}' for d in range(9, 16)], '2026-12-15T20:00')
    a.yes('20\nmin this week' in a.text(), a.js("document.querySelector('#figs').innerText"))


def the_week_starts_on_sunday_in_america(a):
    "In America the week still began on Monday."
    _with(a, [f'2026-12-{d:02d}' for d in range(9, 16)], '2026-12-15T20:00', us=True)
    a.yes('30\nmin this week' in a.text(), a.js("document.querySelector('#figs').innerText")); a.yes(a.js("document.querySelector('#week .ui-bars-x').innerText").strip().startswith('S'), 'the chart starts on Monday')


def a_day_never_offers_the_same_session_twice(a):
    "On every second day Basics stood on the card, in the morning and at night."
    for aim in ('', 'focus', 'sleep', 'learn', 'stress', 'kind'):
        for d in range(1, 9):
            a.open({K: {'list': [], 'aim': aim}}, at=f'2027-01-{d:02d}T09:00')
            n = a.js("[document.querySelector('.md-course h1').innerText].concat([...document.querySelectorAll('#path b')].map(x => x.innerText))")
            if len(set(n)) < 4: return a.yes(False, f'{aim or "no wish"}, {d} January: {n}')
    # and the three stay as they are when the course moves on
    a.open({K: {'list': [], 'aim': 'learn'}}, at='2027-01-02T09:00'); q = "[...document.querySelectorAll('#path b')].map(x => x.innerText).join()"; was = a.js(q)
    a.tap(css='#course-go'); a.wait(305000); a.tap('Done'); a.yes(a.js(q) == was, f'{was} became {a.js(q)}'); a.yes('Basics' not in was, 'the course session is in the list too')


def a_length_can_be_chosen_and_is_remembered(a):
    "Body scan was always 10 minutes."
    a.open(); _play(a, 'guided', '[data-g=body]'); a.tap(css='#lens [data-len="5"]'); a.wait(2000); a.yes(a.js("document.querySelector('#pl-left').innerText")[:2] in ('4:', '5:'), 'it is not 5 minutes')
    a.wait(300000); a.yes(len(_list(a)) == 1 and _list(a)[0]['secs'] == 300, f'saved {_list(a)}'); a.tap('Done'); a.yes('5 min' in a.js("document.querySelector('[data-g=body]').innerText"), 'it is not remembered')


def an_american_gets_american_help(a):
    "Americans were told to call a GP, Samaritans and Childline."
    a.open(us=True); a.tap(css='[data-settings]'); t = a.text(); a.yes('988' in t and 'doctor' in t and not any(x in t for x in ('GP', '116 123', 'Childline')), t[-260:])
    a.open(); a.tap(css='[data-settings]'); a.yes('116 123' in a.text() and 'Childline' in a.text(), 'the British numbers are gone')


def best_after_lists_only_what_helped(a):
    "A session that made somebody feel worse twice was what they feel best after."
    _with(a, [('2026-12-13', 'stress', {'mood': 1}), ('2026-12-14', 'stress', {'mood': 1}), ('2026-12-11', 'body', {'mood': 5}), ('2026-12-12', 'body', {'mood': 4})], '2026-12-15T09:41')
    _tab(a, 'prog'); t = a.js("document.querySelector('#p-helps-w').innerText"); a.yes('stress' not in t and 'Calmer both times' in t, t)


def older_sessions_can_be_seen(a):
    "Only the newest 40 sessions could be seen or deleted."
    a.open(); t = a.js('Date.now()'); a.open({K: {'list': [{'id': f'a{i}', 't': t - i * 864e5, 'kind': 'guided', 'ref': 'body', 'title': 'Body scan', 'secs': 600, 'mood': None} for i in range(46)]}})
    _tab(a, 'prog'); a.tap('Show older'); a.yes(a.js("document.querySelectorAll('#p-list .ui-swipe').length") == 46, 'the oldest are still not there'); a.yes(not a.count('#p-older'), 'Show older is still there')


def no_bell_is_promised_with_bells_off(a):
    "With bells off the timer still said a bell every 5 min."
    a.open({K: {'list': [], 'bells': False, 'timer': {'mins': 10, 'sound': 'none', 'bell': 5}}}); _play(a, 'timer', '#t-go'); a.yes('a bell every' not in a.text(), 'it promises a bell')


def voice_off_is_not_a_second_x(a):
    "Voice off drew a second X beside the one that closes."
    a.open(); a.js("window.speechSynthesis || (window.speechSynthesis = {})"); _play(a, 'guided', '[data-g=body]'); a.tap(css='#pl-v'); a.yes(a.js("document.querySelector('#pl-v use').getAttribute('href')") == '#ui-speaker' and a.js("getComputedStyle(document.querySelector('#pl-v'), '::after').content") != 'none', 'it is not a crossed-out speaker')


def a_new_goal_leaves_old_days_alone(a):
    "A higher goal took yesterday's full bar away."
    _with(a, ['2026-12-14'], '2026-12-15T09:41', goal=10); a.tap(css='[data-settings]'); a.tap(css='#s-goal [data-v="20"]'); a.tap(css='#set [data-back]')
    a.yes(a.js("document.querySelector('#week em').style.background") == 'var(--accent)', 'Monday no longer counts as met')


def the_player_fades_in_and_out(a):
    "The screen cut from the page to green in one step."
    a.open(); _tab(a, 'explore'); a.yes(a.js("getComputedStyle(document.querySelector('#play')).transitionProperty") == 'opacity', 'it has no move')
    _play(a, 'breathe', '[data-b=box]'); a.tap(css='#pl-x', wait=60); a.yes(a.js("document.querySelector('#play').classList.contains('is-in')"), 'it goes at once'); a.wait(600); a.yes(a.js("document.querySelector('#play').hidden"), 'it never goes')


def one_minute_is_one_minute(a):
    "The timer at 1 said 1 minutes."
    a.open({K: {'list': [], 'timer': {'mins': 1, 'sound': 'none', 'bell': 0}}}); _play(a, 'timer', '#t-go'); a.yes(a.js("document.querySelector('#pl-t').innerText") == '1 minute', a.js("document.querySelector('#pl-t').innerText"))


def carry_on_waits_on_today(a):
    "Carry on stood in a note for 8 seconds, under a tip, and was then gone for good."
    a.open(); _play(a, 'breathe', '[data-b=box]'); a.wait(62000); a.reopen(); a.wait(12000)
    a.yes('Carry on' in a.text(), 'it is gone after 12 seconds'); a.reopen(); a.yes('Carry on' in a.text(), 'it is gone after opening again')
    a.tap('Carry on'); a.wait(3000); a.yes(a.js("document.querySelector('#pl-left').innerText").startswith('1:5'), 'it does not go on from there'); a.wait(118000)
    a.yes(len(_list(a)) == 1 and _list(a)[0]['secs'] == 180, f'carried on, the list holds {_list(a)}'); a.tap(css='#pl-done'); a.wait(600); a.yes('Carry on' not in a.text(), 'it is still offered when finished')


def carry_on_is_gone_the_next_day(a):
    "The line must not stand there for ever."
    a.open(); _play(a, 'breathe', '[data-b=box]'); a.wait(62000); a.reopen(); a.reopen(); a.yes('Carry on' in a.text(), 'it is not offered after opening twice')
    a.days(1); a.yes('Carry on' not in a.text() and len(_list(a)) == 1, 'it is still there a day later')


def a_course_day_carried_on_counts_once(a):
    "Carrying on a course day left late must count one day, and Undo after it none."
    a.open(at='2026-12-15T09:41'); _play(a, 'courses', '[data-course]'); a.tap(css='[data-cday="0"]'); a.wait(250000); a.reopen(); a.wait(12000)
    c = list(_s(a)['course'].values()); a.yes(c and c[0]['done'] == 1, f'the course says {c}')
    a.tap('Carry on'); a.wait(75000); a.tap(css='#pl-done'); a.tap('Undo'); a.wait(500)
    a.yes(not _list(a) and not any(v['done'] for v in _s(a)['course'].values()), f'after Undo: {_list(a)} {_s(a)["course"]}')


def under_a_minute_is_called_that(a):
    "24 seconds said 1 minute saved, beside 0 minutes in all."
    a.open(); _play(a, 'breathe', '[data-b=box]'); a.wait(26000); a.reopen(); a.yes('under a minute saved' in a.text(), 'the note says something else')
    _tab(a, 'prog'); a.yes('Under 1 min' in a.text(), 'the list says something else')


# ---- fourth round, 30 December 2026

def _from(a, place, money, units):
    """The next open() is on a phone from there: the page's own words on who it is talking to are changed as they are set."""
    b = a.b
    class There:
        def new_context(self, **k):
            c = b.new_context(**{**k, 'locale': place}); c.add_init_script("(() => { let h; Object.defineProperty(window, 'host', { configurable: true, get: () => h, set: v => { v.money = '%s'; v.units = '%s'; h = v } }) })()" % (money, units)); return c
    a.b = There()


def help_lines_abroad_are_not_british(a):
    "A phone from Australia, Japan or Ireland was told to call Samaritans and Childline in Britain."
    b = a.b
    for place, money, units in (('en-AU', '$', 'metric'), ('ja-JP', '£', 'metric'), ('en-IE', '€', 'metric')):
        a.b = b; _from(a, place, money, units); a.open(); a.tap(css='[data-settings]'); t = a.js("document.querySelector('#s-help').innerText")
        a.yes('your local emergency number' in t and 'your doctor' in t and not any(x in t for x in ('GP', '116 123', '0800')), f'{place}: {t}')
    a.b = b; _from(a, 'en-GB', '£', 'metric'); a.open(); a.tap(css='[data-settings]'); a.yes('116 123' in a.text(), 'a British phone set to kilos lost its help line'); a.b = b


def white_words_on_the_photograph_can_be_read(a):
    "The greeting and the date were white on pale fog, 2 to 3 to 1."
    import io
    from PIL import Image
    lum = lambda c: sum(k * ((v / 255 / 12.92) if v / 255 <= .03928 else ((v / 255 + .055) / 1.055) ** 2.4) for k, v in zip((.2126, .7152, .0722), c))
    a.open(); t = a.js("new Date('2026-12-01T08:00').getTime()"); old = [{'id': 'o', 't': t, 'kind': 'breathe', 'ref': 'calm', 'title': 'Calm breathing', 'secs': 120, 'mood': 4}]
    seen = set()
    for aim, day, h in (('', 15, 760), ('stress', 15, 760), ('sleep', 15, 760), ('stress', 15, 570), *(('-', d, 760) for d in range(9, 17))):
        a.open({K: {'list': old if aim == '-' else [], 'aim': aim.strip('-')}}, at=f'2026-12-{day:02d}T09:41', w=375 if h < 700 else 402, h=h); a.wait(500)
        boxes = a.js("['#hello', '#home-date', '#course p', '#course h1'].map(q => { const r = document.createRange(); r.selectNodeContents(document.querySelector(q)); const b = r.getBoundingClientRect(); return [q, b.x, b.y, b.right, b.bottom] })"); seen.add(a.js("document.querySelector('#course').getAttribute('data-ph')"))
        a.js("(() => { const s = document.createElement('style'); s.textContent = '.md-hero .md-top *, .md-course p, .md-course h1 { color: transparent !important }'; document.head.append(s) })()"); a.wait(100)
        im = Image.open(io.BytesIO(a.page.screenshot())).convert('RGB')
        for q, *box in boxes:
            bits = im.crop([round(v) for v in box]).resize((60, 12), Image.BOX).tobytes()
            px = sorted(lum(bits[i:i + 3]) for i in range(0, len(bits), 3)); worst = 1.05 / (px[int(len(px) * .95)] + .05); need = 3 if q.endswith('h1') else 4.5
            a.yes(worst >= need, f'{q} on {aim or "no wish"}, day {day}, {h} high: {worst:.1f} to 1')
    a.yes(len(seen) >= 4, f'only these photographs were looked at: {seen}')


def it_says_the_silent_switch_must_be_off(a):
    "A first session with the phone on silent played nothing, and nothing said why."
    a.open(); a.tap(css='[data-settings]'); a.yes('silent switch off' in a.text(), 'Settings does not say it'); a.tap(css='#set [data-back]')
    _tab(a, 'explore'); a.tap(css='[data-c=timer]'); a.yes('silent switch off' in a.text(), 'the timer does not say it')
    a.tap(css='[data-c=guided]'); a.tap(css='[data-g=arrive]'); a.yes('silent switch off' in a.js("document.querySelector('#cap').innerText"), 'the first session does not say it')
    a.wait(190000); a.tap(css='#pl-done'); a.tap(css='[data-g=arrive]'); a.yes('silent' not in a.js("document.querySelector('#cap').innerText"), 'it says so every time')


def ended_early_is_not_finished(a):
    "End after 30 seconds of 3 minutes said Session finished, and Done stood beside it on Today."
    a.open(); _play(a, 'guided', '[data-g=arrive]'); a.wait(30000); a.tap(css='#pl-end'); t = a.text(); a.yes('Session ended' in t and 'Session finished' not in t, 'it says finished')
    a.yes(a.js("document.querySelector('.md-sum b').innerText") in ('30', '31', '32') and 'seconds' in t, 'the seconds are wrong'); a.tap(css='#pl-done'); _tab(a, 'home'); a.yes(not a.count('#path .tick'), 'Today calls it done')
    _play(a, 'guided', '[data-g=arrive]'); a.wait(185000); a.yes('Session finished' in a.text(), 'a whole one is not finished'); a.tap(css='#pl-done'); _tab(a, 'home'); a.yes(a.count('#path .tick') == 1, 'a whole one is not done on Today')


def the_end_shows_today_joining_the_week(a):
    "The end was a line of small words on an empty screen."
    _with(a, ['2026-12-14'], '2026-12-15T09:41'); _play(a, 'breathe', '[data-b=quick]'); a.wait(66000)
    a.yes(a.js("[...document.querySelectorAll('.md-wk i')].map(x => x.className).join()") == 'on,on now,,,,,', a.js("[...document.querySelectorAll('.md-wk i')].map(x => x.className).join()")); a.yes(a.js("document.querySelector('.md-sum').innerText").split() == ['1', 'minute'], 'the minute is not in the circle')


def settings_during_a_session_can_be_seen(a):
    "The gear, then Settings, opened them underneath the session: nothing seemed to happen."
    a.open(); _play(a, 'guided', '[data-g=body]'); a.wait(20000); a.js("document.querySelector('[data-settings]').click()"); a.wait(900)
    a.yes(a.js("getComputedStyle(document.querySelector('#play')).visibility") == 'hidden', 'the session lies over Settings'); was = a.js("document.querySelector('#pl-left').textContent"); a.wait(20000)
    a.tap(css='#set [data-back]'); a.wait(900); a.yes(a.js("getComputedStyle(document.querySelector('#play')).visibility") == 'visible' and a.js("document.querySelector('#pl-left').textContent") == was, 'it did not wait'); a.tap('Resume'); a.wait(3000); a.yes(a.js("document.querySelector('#pl-left').textContent") != was, 'it does not go on')


def one_in_the_morning_is_still_night(a):
    "Somebody awake at one read Good morning."
    a.open(at='2026-12-15T01:10'); a.yes('Good evening' in a.text() and 'For this evening' in a.text(), a.text()[:80])


def the_photographs_are_not_made_anew(a):
    "Every tap in Explore, and every session kept, emptied the photographs for a frame."
    a.open(); a.js("window.__h = document.querySelector('.md-course img')"); _tab(a, 'explore'); a.js("window.__c = document.querySelector('#cats img')"); a.tap(css='[data-c=breathe]')
    a.yes(a.js("__c.isConnected") and a.js("document.querySelector('#cats .on').getAttribute('data-c')") == 'breathe', 'Explore draws its six again'); _tab(a, 'home'); a.yes(a.js("__h.isConnected"), 'Today draws its own again')


def the_timer_shows_its_start(a):
    "Start lay under the tab bar when Timer was picked."
    a.open(w=375, h=570); _tab(a, 'explore'); a.tap(css='[data-c=timer]', wait=1200); a.page.wait_for_timeout(600)
    a.yes(a.js("document.querySelector('#t-go').getBoundingClientRect().bottom <= document.querySelector('#explore .ui-tabbar').getBoundingClientRect().top"), 'it still does')


def what_helps_most_can_be_played(a):
    "What you feel best after could only be read."
    _with(a, [('2026-12-11', 'body', {'mood': 5}), ('2026-12-12', 'body', {'mood': 4})], '2026-12-15T09:41'); _tab(a, 'prog'); a.tap(css='#p-helps [data-again]'); a.yes(a.js("document.querySelector('#pl-t').innerText") == 'Body scan', 'nothing plays')


def under_a_minute_is_never_nought(a):
    "24 seconds made 0 min this week, and 1 minute in all was 1 minutes."
    a.open(); _play(a, 'breathe', '[data-b=box]'); a.wait(24000); a.tap(css='#pl-end'); a.tap(css='#pl-done'); _tab(a, 'home'); a.yes('Under 1 of 10 min today' in a.text() and '\n0\n' not in a.text(), 'Today says nought')
    _with(a, [('2026-12-15', 'quick', {'secs': 60})], '2026-12-15T09:41'); _tab(a, 'prog'); a.yes('minute in all' in a.text(), 'it says 1 minutes')


def words_on_the_photograph_stay_white(a):
    "Picking Stress turned every word on the photograph grey, and they stayed so."
    a.open(); a.tap(css='[data-aim=stress]'); a.wait(3000); c = a.js("['#hello', '#home-date', '#course p', '#course h1'].map(q => getComputedStyle(document.querySelector(q)).color)")
    a.yes(set(c) == {'rgb(255, 255, 255)'}, f'they are {c}')
