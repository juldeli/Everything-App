"""Focus: what was mended in the night of 30 December 2026."""
import datetime

K = 'focus:v1'


def _mins(a, n): a.hours(n / 60)
def _s(a): return a.saved.get(K) or {}
def _ses(a): return _s(a).get('sessions') or []
def _round(a): a.open(); a.tap('Rounds'); a.tap('Start 25 minutes'); _mins(a, 25.1)
def _go(a): return a.js("document.querySelector('#go').innerText")
def _kept(**k):
    base = {'sessions': [], 'tags': [{'id': 'study', 'name': 'Study', 'color': '#c0693f'}, {'id': 'work', 'name': 'Work', 'color': '#3f67b5'}, {'id': 'other', 'name': 'Other', 'color': '#7a6a5a'}],
            'tag': 'study', 'plant': 'sprout', 'mode': 'timer', 'len': 25, 'deep': True, 'pf': 25, 'pb': 5, 'pl': 15, 'pn': 4, 'sound': True, 'auto': False, 'goal': 120, 'run': None}
    base.update(k); return {K: base}
def _at(when, mins=25, **k): return dict({'id': when, 't': datetime.datetime.fromisoformat(when + '+00:00').timestamp() * 1000, 'mins': mins, 'plan': mins, 'tag': 'study', 'plant': 'sprout', 'ok': True}, **k)


def a_break_can_be_started_after_done(a):
    "Done on the end sheet left the break frozen at 5:00, with only Skip break."
    _round(a); a.yes('Start break' in a.js("document.querySelector('#d-acts').innerText"), 'the sheet says the break is running')
    a.tap(css='#d-close'); a.yes(_go(a) == 'Start break', f'the button says {_go(a)}'); a.reopen(); a.yes(_go(a) == 'Start break', 'not after opening it again')
    a.tap(css='#go'); _mins(a, 1); a.yes(a.js("document.querySelector('#time').innerText").startswith('3:5'), 'the break does not run')


def rounds_can_end_for_now(a):
    "The only way out of a break was a new round, given up."
    _round(a); a.tap(css='#d-close'); a.tap('Finish for now'); a.yes(_s(a).get('run') is None and len(_ses(a)) == 1 and _ses(a)[0]['ok'], 'the rounds did not end cleanly')
    a.yes(a.js("getComputedStyle(document.querySelector('#modes')).visibility") == 'visible', 'Timer and Stopwatch are still hidden')


def the_shelves_open_in_a_break(a):
    "A break shut the shelves, with 'Finish this session'."
    _round(a); a.tap(css='#d-close'); a.tap(css='[data-garden]'); a.yes(a.js("!document.querySelector('#gdn').hidden"), 'the shelves stay shut')


def a_new_round_waits_to_be_started(a):
    "Once a break ran out the next focus round began by itself."
    _round(a); a.js("document.querySelector('#d-break').click()"); a.wait(600)
    if 'Skip' in _go(a): _mins(a, 5.2)
    r = _s(a).get('run') or {}; a.yes(r.get('phase') != 'focus', 'a round began that nobody started'); a.yes(_go(a) == 'Start round 2', f'the button says {_go(a)}')
    a.tap(css='#go'); a.yes((_s(a)['run'] or {}).get('phase') == 'focus' and _s(a)['run']['round'] == 1, 'round 2 does not start')


def yesterdays_rounds_are_over(a):
    "The next morning it was counting Round 2 of 4."
    _round(a); a.js("document.querySelector('#d-break').click()"); a.wait(600); a.days(1)
    a.yes(_s(a).get('run') is None, 'the rounds go on the next day'); a.yes(_go(a) == 'Start 25 minutes', f'the button says {_go(a)}')


def a_stopwatch_left_all_night_asks(a):
    "A forgotten stopwatch put 24 hours into the totals."
    a.open(); a.tap('Stopwatch'); a.tap('Start'); a.days(1); a.tap('Finish')
    a.yes(not _ses(a), f'saved {[s["mins"] for s in _ses(a)]} minutes without asking'); a.type('50', css='#n-min'); a.tap(css='#n-save')
    a.yes([s['mins'] for s in _ses(a)] == [50], f'saved {[s["mins"] for s in _ses(a)]}')


def a_forgotten_stopwatch_can_be_left_out(a):
    "There was no way to throw the night away but to delete it afterwards."
    a.open(); a.tap('Stopwatch'); a.tap('Start'); a.days(1); a.tap('Finish'); a.tap('Leave it out'); a.yes(not _ses(a) and _s(a)['run'] is None, 'it was kept')
    a.tap('Undo'); a.yes(bool(_s(a)['run']), 'Undo does not bring it back')


def a_sessions_minutes_can_be_typed(a):
    "24 hours could only be put right 5 minutes at a tap."
    a.open(_kept(sessions=[_at('2026-12-15T08:00', 1440)])); a.tap(css='[data-garden]'); a.js("document.querySelector('[data-es]').click()"); a.wait(700)
    a.tap(css='#e-min'); a.type('55', css='#n-min'); a.tap(css='#n-save'); a.tap(css='#e-save'); a.yes(_ses(a)[0]['mins'] == 55, f'it is {_ses(a)[0]["mins"]} minutes')


def a_slip_on_start_saves_nothing(a):
    "Give up two seconds after Start left a fallen pot for good."
    a.open(); a.tap('Start 25 minutes'); a.wait(1000); a.tap(css='#go'); a.yes(not _ses(a) and _s(a)['run'] is None, 'a pot was kept'); a.yes(_go(a) == 'Start 25 minutes', 'it is not back at the start')


def a_cancelled_second_round_goes_back_to_waiting(a):
    "Cancel in round 2 must not lose the round."
    _round(a); a.tap('Skip the break'); a.wait(1000); a.tap(css='#go'); a.yes(len(_ses(a)) == 1 and _go(a) == 'Start round 2', f'{len(_ses(a))} pots, and the button says {_go(a)}')


def give_up_can_be_taken_back(a):
    "One tap on Give up at 20 of 25 minutes lost it all."
    a.open(); a.tap('Start 25 minutes'); _mins(a, 20); a.tap('Give up'); _mins(a, 1); a.tap('Carry on')
    a.yes(not _ses(a), 'the fallen pot is still there'); a.yes(a.js("document.querySelector('#time').innerText")[:2] in ('5:', '4:'), 'it is not where it was: ' + a.js("document.querySelector('#time').innerText"))
    _mins(a, 5.1); a.yes([(s['mins'], s['ok']) for s in _ses(a)] == [(25, True)], f'it ends as {_ses(a)}')


def a_paused_session_is_not_made_by_waiting(a):
    "Paused, closed and opened the next day, it was a whole pot."
    a.open(_kept(deep=False)); a.tap('Start 25 minutes'); _mins(a, 3); a.tap(css='#pz'); a.days(1); a.yes(not _ses(a), 'it was counted as finished'); a.yes(bool(_s(a)['run']), 'it is gone')


def under_a_minute_is_not_saved(a):
    "It said under a minute isn't saved, and saved a fallen pot."
    a.open(); a.tap('Stopwatch'); a.tap('Start'); a.wait(1000); a.tap('Finish'); a.yes(not _ses(a), 'it was saved'); a.yes('Under a minute isn' in a.text(), 'it does not say so')


def a_changed_tag_changes_the_words(a):
    "The line went on saying 25m of study next to Not work?"
    a.open(); a.tap('Start 25 minutes'); _mins(a, 25.1); a.tap(css='#d-tag'); a.tap('Work'); a.tap(css='#t-done'); t = a.js("document.querySelector('#d-text').innerText")
    a.yes('of work' in t, f'it says {t!r}')


def a_new_tag_goes_on_the_session(a):
    "A tag made from the end sheet went on the next session, not this one."
    a.open(); a.tap('Start 25 minutes'); _mins(a, 25.1); a.tap(css='#d-tag'); a.tap('New tag'); a.type('Piano', css='#g2-name'); a.tap(css='#g2-save')
    p = [t['id'] for t in _s(a)['tags'] if t['name'] == 'Piano']; a.yes(p and _ses(a)[0]['tag'] == p[0], 'the session has the old tag'); a.yes(_s(a)['tag'] == 'study', 'the next one changed too')
    a.yes('of piano' in a.js("document.querySelector('#d-text').innerText").lower(), 'the words are the old ones')


def a_night_session_is_in_the_day_chart(a):
    "The day chart began at 6, so 25 minutes at one in the morning were in the total and not in it."
    a.open(_kept(sessions=[_at('2026-12-15T01:00')])); a.tap(css='[data-garden]'); a.tap('Day'); a.yes(a.js("[...document.querySelectorAll('#g-bars .ui-bars-col > i')].some(e=>!e.classList.contains('nil'))"), 'the chart is empty')
    a.yes('night' in a.js("document.querySelector('#g-hours-s').textContent"), 'one in the morning counts as the morning')


def a_session_past_midnight_says_which_day(a):
    "25m of study. Nothing yet today."
    a.open(at='2026-12-15T23:40'); a.tap('Start 25 minutes'); _mins(a, 25.1); t = a.js("document.querySelector('#d-text').innerText"); a.yes('25m yesterday' in t and 'Nothing' not in t, f'it says {t!r}')


def the_stopwatch_has_no_falling_switch(a):
    "The switch stood under the stopwatch, where leaving never matters, and Again named a length."
    a.open(); a.tap('Stopwatch'); a.yes(a.count('#deep-wrap') == 0, 'the switch is there'); a.tap('Start'); _mins(a, 3); a.tap('Finish'); a.yes('Start again' in a.text() and 'Again: 25m' not in a.text(), 'it says Again: 25m')


def the_pot_is_not_drawn_again_as_it_grows(a):
    "The picture was thrown away at each step, and blinked."
    a.open(); a.tap('Start 25 minutes'); a.js("window.__p = document.querySelector('#plant image')"); c = "document.querySelector('#plant').innerHTML"; was = a.js(c); _mins(a, 10)
    a.yes(a.js("window.__p.isConnected"), 'it is a new picture'); a.yes(a.js(c) != was, 'it does not grow')


def a_long_task_stays_in_its_button(a):
    "Three lines of a name ran over the top and bottom of the button, and the dot was a sliver."
    a.open(_kept(tasks=[{'id': 'k', 'title': 'Finish the very long history coursework about the wars', 'tag': 'study', 'est': 0, 'done': False, 'at': 1}], task='k'), w=375, h=667)
    a.yes(a.js("(()=>{const b=document.querySelector('#tagbtn').getBoundingClientRect(),t=document.querySelector('#tag-name').getBoundingClientRect();return t.top>=b.top&&t.bottom<=b.bottom})()"), 'the name is outside')
    a.yes(a.js("document.querySelector('#tag-dot').getBoundingClientRect().width") > 9, 'the dot is squashed')


def the_middle_of_the_dial_scrolls(a):
    "The whole ring stopped the page from scrolling on a small phone."
    a.open(w=375, h=587); a.yes(a.js("(()=>{const r=document.querySelector('#dial').getBoundingClientRect();return getComputedStyle(document.elementFromPoint(r.left+r.width/2,r.top+r.height*.72)).touchAction})()") != 'none', 'a push there does nothing')
    a.yes(a.js("(()=>{const r=document.querySelector('#dial').getBoundingClientRect();return !!document.elementFromPoint(r.right-6,r.top+r.height/2+3).closest('.ring')})()"), 'the marks can no longer be turned')


def past_days_keep_their_own_goal(a):
    "A higher goal today took a good day away from last week."
    a.open(_kept(sessions=[_at('2026-12-14T08:00', 120)])); a.js("document.querySelector('[data-st=\"goal:30\"]').click()"); a.tap(css='[data-garden]')
    a.yes(a.js("document.querySelector('#g-bars-s').textContent").startswith('1 day'), 'the day is judged by the new goal'); a.yes(_s(a)['goal'] == 150, 'the new goal was not kept')


def an_american_hour_and_week(a):
    "Every session read 14:30 on an American phone, and its week began on Monday."
    a.open(_kept(sessions=[_at('2026-12-13T14:30')]), us=True); a.tap(css='[data-garden]'); t = a.text(); a.yes('2:30 pm' in t, 'the hour is a 24 hour one'); a.yes('13 Dec' in a.js("document.querySelector('#g-range').textContent"), 'the week does not start on Sunday')
    a.yes('14:30' not in t, 'a 24 hour time is left')


def two_quick_taps_start_a_round(a):
    "Two quick taps on Start round 2 started it and cancelled it again; on Start break they skipped the break."
    _round(a); a.tap(css='#d-close'); a.js("(() => { const g = document.querySelector('#go'); g.click(); g.click() })()"); a.wait(500)
    a.yes((_s(a).get('run') or {}).get('phase') == 'break', 'the second tap skipped the break'); _mins(a, 5.2)
    a.js("(() => { const g = document.querySelector('#go'); g.click(); g.click() })()"); a.wait(500)
    a.yes((_s(a).get('run') or {}).get('phase') == 'focus', 'the second tap cancelled the round')
    a.wait(1000); a.tap(css='#go'); a.yes((_s(a).get('run') or {}).get('phase') != 'focus', 'Cancel no longer works')


def _away(a, secs):
    a.js("(() => { Object.defineProperty(document, 'hidden', { get: () => window.__h, configurable: true }); window.__h = true; document.dispatchEvent(new Event('visibilitychange')) })()")
    a.hours(secs / 3600); a.js("(() => { window.__h = false; document.dispatchEvent(new Event('visibilitychange')) })()"); a.wait(700)


def a_locked_phone_can_carry_on(a):
    "A phone call, or locking the phone for 30 seconds, lost the whole session with no way back."
    a.open(); a.tap('Start 25 minutes'); _mins(a, 10); _away(a, 30); a.yes('fell over' in a.text(), 'it no longer falls over'); a.tap('I was still focusing')
    a.yes(not _ses(a) and a.js("document.querySelector('#time').innerText")[:3] == '14:', 'it is not where it was'); _mins(a, 15); a.yes([(s['mins'], s['ok']) for s in _ses(a)] == [(25, True)], f'it ends as {_ses(a)}')


def the_big_button_stays_where_it_is(a):
    "Start jumped up by 56 points as it turned into Cancel."
    y = "Math.round(document.querySelector('#go').getBoundingClientRect().top)"; a.open(); was = a.js(y); a.tap('Start 25 minutes'); a.yes(a.js(y) == was, f'it moved from {was} to {a.js(y)}')
    a.js("document.querySelector('#lens [data-len=\"45\"]').click()"); a.yes(_s(a).get('len') == 25 and '25:00' not in a.js("document.querySelector('#go').innerText"), 'the lengths can still be tapped')


def yesterdays_pots_stand_there_in_the_morning(a):
    "Every morning said Nothing yet today."
    a.open(_kept(sessions=[_at('2026-12-14T08:00', 45), _at('2026-12-14T10:00', 30, ok=False)])); d = a.js("document.querySelector('.fo-day').innerText"); a.yes('45m yesterday' in d, f'it says {d!r}')
    a.yes(a.js("document.querySelectorAll('#day-p > svg').length") == 1, 'the pot is not there'); a.days(2); d = a.js("document.querySelector('.fo-day').innerText"); a.yes('45m on Monday' in d, f'two days on it says {d!r}')


def a_reached_goal_is_said(a):
    "Reaching the day's goal read 2h 5m today of 2h."
    a.open(_kept(goal=30, sessions=[_at('2026-12-15T08:00')])); a.tap('Start 25 minutes'); _mins(a, 25.1); a.yes('goal reached' in a.js("document.querySelector('#d-text').innerText"), 'the end sheet does not say so')


def a_half_typed_task_is_kept(a):
    "Going home while typing a task lost it, and Done threw it away."
    a.open(); a.tap(css='#tagbtn'); a.type('Tidy the shed', css='#tk-new'); a.reopen(); a.tap(css='#tagbtn'); a.yes(a.js("document.querySelector('#tk-new').value") == 'Tidy the shed', 'it is gone')
    a.tap(css='#t-done'); a.yes([t['title'] for t in _s(a)['tasks']] == ['Tidy the shed'], 'Done did not add it'); a.tap(css='#tagbtn'); a.yes(a.js("document.querySelector('#tk-new').value") == '', 'it is still in the box')


def a_half_typed_session_is_kept(a):
    "Going home while adding a forgotten session lost what was typed."
    a.open(); a.tap(css='[data-garden]'); a.tap(css='#g-add'); a.tap(css='#e-more'); a.type('Swept it', css='#e-note'); a.reopen(); a.tap(css='[data-garden]'); a.tap(css='#g-add')
    a.yes(a.js("document.querySelector('#e-note').value") == 'Swept it' and '30m' in a.js("document.querySelector('#e-min').innerText"), 'it is gone'); a.tap(css='#e-cancel'); a.tap(css='#g-add'); a.yes(a.js("document.querySelector('#e-note').value") == '', 'Cancel keeps it')


def a_typed_in_session_can_change_its_day(a):
    "A session added to the wrong day could only be deleted and typed again."
    a.open(_kept(sessions=[_at('2026-12-15T08:00', added=True)])); a.tap(css='[data-garden]'); a.js("document.querySelector('[data-es]').click()"); a.wait(700); a.yes(a.count('#e-day') == 1, 'the day cannot be changed')
    a.js("(() => { document.querySelector('#e-day').value = '2026-12-14' })()"); a.tap(css='#e-save'); a.yes(len(_ses(a)) == 1 and datetime.datetime.fromtimestamp(_ses(a)[0]['t'] / 1000, datetime.timezone.utc).day == 14, 'it did not move')


def a_tag_keeps_its_capitals(a):
    "GCSE was written gcse, and Other read 25m of other."
    a.open(_kept(tags=[{'id': 'study', 'name': 'GCSE French', 'color': '#c0693f'}, {'id': 'other', 'name': 'Other', 'color': '#7a6a5a'}])); a.tap('Start 25 minutes'); _mins(a, 25.1); a.yes('of GCSE French' in a.js("document.querySelector('#d-text').innerText"), 'the capitals are gone')


def the_dial_words_stay_inside_the_marks(a):
    "Session 5 of 6 for this task ran into the marks."
    a.open('demo'); a.yes(a.js("(() => { const d = document.querySelector('#dial').getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(document.querySelector('#sub')); const cx = d.left + d.width / 2, cy = d.top + d.height / 2, R = d.width * .425; return [...g.getClientRects()].every(b => Math.max(Math.hypot(b.left - cx, b.bottom - cy), Math.hypot(b.right - cx, b.bottom - cy)) < R) })()"), 'they touch')


def the_dial_is_whole_beside_customise(a):
    "With Customise open the pot stood over the tabs and the time over the marks."
    a.open(w=375, h=280); a.yes(a.js("document.querySelector('#plant').getBoundingClientRect().top > document.querySelector('#modes').getBoundingClientRect().bottom"), 'the pot is over the tabs')


def undo_of_a_deleted_tag_chooses_it_again(a):
    "The tag in use came back with Undo, and another one stayed chosen (the button test, 2 January 2027)."
    a.open(_kept(tag='mine', tags=[{'id': 'study', 'name': 'Study', 'color': '#c0693f'}, {'id': 'mine', 'name': 'French', 'color': '#3f67b5'}, {'id': 'other', 'name': 'Other', 'color': '#7a6a5a'}]))
    a.js("document.querySelector('[data-settings]').click()"); a.wait(700); a.js("document.querySelector('#st-tags [data-et=mine]').click()"); a.wait(700); a.tap(css='#g2-del'); now = lambda: next(v for v in a.saved.values() if isinstance(v, dict) and 'tags' in v)
    a.yes(now()['tag'] == 'study', 'it is not deleted'); a.tap('Undo'); a.yes(now()['tag'] == 'mine', 'another tag is chosen')
