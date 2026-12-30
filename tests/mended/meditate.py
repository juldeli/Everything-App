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
