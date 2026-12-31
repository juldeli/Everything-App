"""Period Tracker: what was mended in the overnight teardown (30 December 2026)."""
import json, re
KEY = 'periods:v1'
SET = {'cycle': 28, 'len': 5, 'luteal': 14, 'temp': 'c', 'fert': False, 'bbt': False}
def _save(periods, logs=None, **over): return {KEY: {'periods': [{'s': s, 'e': e} for s, e in periods], 'logs': logs or {}, 'setup': True, 'set': {**SET, **over}}}
THREE = [('2026-10-20', '2026-10-24'), ('2026-11-17', '2026-11-21'), ('2026-12-15', '2026-12-19')]
def _hero(a): return a.js("document.querySelector('#hero').innerText").replace('\n', ' ')
def _kept(a): return a.saved[KEY]['periods']
def _tab(a, to): a.tap(css=f'.ui-screen:not([hidden]) [data-tab={to}]')
def _flow(a, v): a.tap(css='[data-q=flow]'); a.tap(css=f'#log [data-g=flow][data-v={v}]'); a.tap(css='#log [data-close]', wait=1200)

def a_flow_tapped_by_mistake_takes_its_period_off_again(a):
    "Heavy tapped by mistake and taken off left a period that began today, and moved the next one."
    a.open(_save([('2026-10-20', '2026-10-24'), ('2026-11-17', '2026-11-21')]), at='2026-12-05T09:41'); was = _kept(a); first = _hero(a)
    _flow(a, 'heavy'); a.yes('Day 1' in _hero(a), 'a flow should start a period'); _flow(a, 'heavy')
    a.yes(_hero(a) == first, f'still a period after the flow is taken off: {_hero(a)[:80]}'); a.yes(len(_kept(a)) == len(was), f'the period is still kept: {_kept(a)}')

def a_flow_changed_to_spotting_is_no_period_day(a):
    "Heavy changed to Spotting left the day a period day."
    a.open(_save([('2026-11-17', '2026-11-21')]), at='2026-12-05T09:41'); _flow(a, 'heavy'); _flow(a, 'spot')
    a.yes(len(_kept(a)) == 1 and a.saved[KEY]['logs']['2026-12-05'].get('flow') == 'spot', f'kept: {a.saved[KEY]}')

def a_flow_taken_off_a_day_of_a_running_period_keeps_the_day(a):
    "Guards the mend above: the days a running period filled in by itself stay when a flow on one is taken off."
    a.open(_save([('2026-11-17', '2026-11-21'), ('2026-12-13', None)]), at='2026-12-15T09:41'); _flow(a, 'light'); _flow(a, 'light')
    a.yes('Period Day 3 ' in _hero(a), _hero(a)[:80])
    a.reopen(); _tab(a, 'ins'); a.tap(css='#open-report')  # and its summary has no end that has not come
    a.yes('13 Dec 2026, still going (day 3)' in a.js("document.querySelector('#report-text').value"), 'the summary gives an end that has not come yet')

def a_period_can_go_on_after_its_usual_days(a):
    "On day 6 of a period the button said Period started, then that it worked, and nothing was marked."
    a.open(_save([('2026-11-17', '2026-11-21'), ('2026-12-10', None)]), at='2026-12-15T09:41')
    a.yes('Still on my period' in _hero(a), f'the button on day 6: {_hero(a)[-60:]}'); a.tap(css='.pd-go')
    a.yes('Day 6' in _hero(a), f'day 6 is not marked: {_hero(a)[:80]}'); a.yes(_kept(a)[-1] == {'s': '2026-12-10', 'e': '2026-12-15'}, f'kept: {_kept(a)}')
    a.tap('Undo'); a.yes(_kept(a)[-1]['e'] == '2026-12-14', f'undo: {_kept(a)}')

def one_day_without_bleeding_is_still_one_period(a):
    "A day taken off in the middle made two periods: the next one moved and a cycle of 3 days was listed."
    a.open(_save(THREE), at='2026-12-22T09:41'); before = _hero(a)
    _tab(a, 'cal'); a.tap('Edit period'); a.tap(css='#calgrid [data-d="2026-12-17"]'); a.tap('Done'); _tab(a, 'home')
    a.yes(_hero(a) == before, f'the next period moved: {_hero(a)[:90]}')
    _tab(a, 'ins'); t = a.js("document.querySelector('#ins-hist').innerText"); a.yes('2 cycles' in a.text() and '3 days' not in t, f'cycles: {t!r}')
    _tab(a, 'cal'); a.yes(a.count('#calgrid [data-d="2026-12-17"].per') == 0, 'the day off is still marked'); a.reopen(); a.yes(_hero(a) == before, 'moved after opening again')

def a_first_day_marked_late_starts_a_period_that_goes_on(a):
    "Marked on Wednesday as having begun on Monday, the period was already over."
    a.open(_save([('2026-11-13', '2026-11-17')]), at='2026-12-16T09:41')
    _tab(a, 'cal'); a.tap(css='#calgrid [data-d="2026-12-14"]'); a.tap(css='#day-per'); _tab(a, 'home')
    a.yes('Period Day 3 ' in _hero(a), f'Today says {_hero(a)[:80]}'); a.days(1); a.yes('Period Day 4 ' in _hero(a), f'the day after: {_hero(a)[:80]}')

def a_flow_starts_the_same_period_as_the_big_button(a):
    "A period begun with a flow was over the next day."
    a.open(_save([('2026-11-17', '2026-11-21')]), at='2026-12-15T09:41'); _flow(a, 'light'); a.days(1); a.yes('Period Day 2 ' in _hero(a), _hero(a)[:80])

def a_changed_unit_changes_the_temperature(a):
    "Changing to Celsius turned 98.4°F into 98.4°C."
    a.open(_save(THREE, {'2026-12-22': {'temp': 98.45}}, temp='f', bbt=True), us=True, at='2026-12-22T09:41')
    a.yes('98.45°F' in a.text(), 'no reading'); a.tap(css='#open-set'); a.tap('°C'); a.tap(css='#set [data-back]'); a.yes('36.92°C' in a.text(), f'after °C: {re.findall(".*°.*", a.text())}')
    a.tap(css='#open-set'); a.tap('°F'); a.tap(css='#set [data-back]'); a.yes('98.45°F' in a.text(), f'and back: {re.findall(".*°.*", a.text())}')

def a_temperature_kept_under_the_wrong_sign_is_put_right(a):
    "Whoever had changed the unit already keeps 98.4°C."
    a.open(_save(THREE, {'2026-12-22': {'temp': 98.4}}, temp='c', bbt=True), at='2026-12-22T09:41'); a.yes('36.89°C' in a.text(), f'{re.findall(".*°.*", a.text())}')

def the_summary_never_gives_a_day_to_come(a):
    "The summary for the doctor gave the guessed end as if it had happened."
    a.open(_save([('2026-11-17', '2026-11-21'), ('2026-12-14', None)]), at='2026-12-15T09:41'); _tab(a, 'ins'); a.tap(css='#open-report'); t = a.js("document.querySelector('#report-text').value")
    a.yes('14 Dec 2026, still going (day 2)' in t and '18 Dec' not in t, t)

def a_length_from_settings_is_not_called_an_average(a):
    "With one period logged, the summary for the doctor said Average cycle: 28 days."
    a.open(_save([('2026-12-14', None)]), at='2026-12-15T09:41'); _tab(a, 'ins'); a.tap(css='#open-report'); t = a.js("document.querySelector('#report-text').value"); a.yes('Average' not in t and 'Usual cycle' in t, t)

def an_american_reads_nothing_british(a):
    "An American was told to see a GP and to call NHS 111, and read Diarrhoea and paracetamol."
    a.open(_save(THREE, {'2026-12-22': {'sym': ['cramps']}}, track={'gut': True}), us=True, at='2026-12-22T09:41'); all_ = a.text()
    _tab(a, 'ins'); all_ += a.text(); a.tap(css='#home [data-tab=home], #ins [data-tab=home]'); a.tap(css='#open-set'); all_ += a.text(); a.tap(css='#s-src'); all_ += a.text(); a.tap(css='#sh-src [data-close]', wait=1200); a.tap(css='#set [data-back]'); a.tap(css='[data-q=sym]'); all_ += a.text()
    bad = re.findall(r'\bGPs?\b|\b111\b|paracetamol|Oestrogen|Diarrhoea|tea towel|tummy', all_); a.yes(not bad, f'they read {bad}'); a.yes('see a doctor' in all_ and 'acetaminophen' in all_, 'the American words are not there')

def a_bar_under_the_finger_is_the_one_that_lights(a):
    "A tap on the 4th bar lit the 5th."
    a.open(_save(THREE), at='2026-12-22T09:41')
    n = a.count('#cy > span'); got = []
    for i in (0, 3, n - 1): a.tap(css='#cy > span', nth=i, wait=100); got.append(a.js("[...document.querySelectorAll('#cy > span')].findIndex(e => e.classList.contains('on'))"))
    a.yes(got == [0, 3, n - 1], f'taps on 0, 3, {n - 1} lit {got}')

def the_days_of_a_period_to_come_are_on_the_bars(a):
    "The bars called the rest of a running period After your period."
    a.open(_save([('2026-11-17', '2026-11-21'), ('2026-12-14', None)]), at='2026-12-15T09:41'); say = "document.querySelector('#cy-p').textContent"
    a.tap(css='#cy > span', nth=4, wait=100); a.js("document.querySelector('#cy').dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowLeft'}))"); a.yes(a.js(say) == 'Period expected', f'day 4 or 5: {a.js(say)}')

def the_key_is_drawn_like_the_calendar(a):
    "The key showed a dark dot for Period and a light dot for Expected, the calendar a light day and a dashed ring."
    a.open(_save([('2026-11-17', '2026-11-21'), ('2026-12-14', None)]), at='2026-12-15T09:41'); _tab(a, 'cal')
    k = a.js("[...document.querySelectorAll('#cal-legend i')].map(e => { const c = getComputedStyle(e); return [c.backgroundColor, c.borderTopStyle] })"); d = a.js("[getComputedStyle(document.querySelector('#calgrid .per'), '::before').backgroundColor, getComputedStyle(document.querySelector('#calgrid .pred span')).borderTopStyle]")
    a.yes(k[0][0] == d[0] and k[1][1] == d[1], f'key {k}, calendar {d}')

def undo_gives_back_the_spotting(a):
    "Undo on Period started deleted the spotting logged before it."
    a.open(_save([('2026-11-17', '2026-11-21')], {'2026-12-15': {'flow': 'spot', 'mood': ['calm']}}), at='2026-12-15T09:41'); a.tap(css='.pd-go'); a.tap('Undo')
    a.yes(a.saved[KEY]['logs'].get('2026-12-15') == {'flow': 'spot', 'mood': ['calm']} and len(_kept(a)) == 1, f'kept: {a.saved[KEY]}')

def after_a_very_long_break_no_bars_and_a_way_to_mark_it(a):
    "107 days on, the bars stood at Day 60 of 60, 13 Nov."
    a.open(_save([('2026-08-31', '2026-09-04')]), at='2026-12-15T09:41'); a.yes('of 60' not in _hero(a) and 'Day 107' in _hero(a), _hero(a)); a.tap('Mark an earlier day'); a.yes(a.count('#calbox.editing') == 1, 'the calendar is not open to mark a day')
    _tab(a, 'ins'); a.yes('Day 107 of about' not in a.text(), 'Insights: Day 107 of about 28')

def a_note_is_kept_when_a_tap_comes_straight_after(a):
    "Words typed in the note vanished when something was tapped within half a second."
    a.open(_save(THREE), at='2026-12-22T09:41'); a.tap(css='[data-q=mood]'); a.type('Slept badly', css='#lg-note'); a.tap(css='#log [data-v=happy]', wait=100)
    a.yes(a.js("document.querySelector('#lg-note').value") == 'Slept badly', f"the box says {a.js('document.querySelector(chr).value'.replace('chr', repr('#lg-note')))!r}")

def the_day_sheet_opens_on_what_was_tapped(a):
    "The sheet slid on by itself and stopped with the heading gone and its icons cut in half."
    a.open(_save(THREE), at='2026-12-22T09:41'); top = "(id => document.querySelector(id).getBoundingClientRect().top - document.querySelector('#log-body').getBoundingClientRect().top)"
    a.tap(css='[data-q=sym]', wait=1500); y = a.js(top + "('#lg-sym')"); a.yes(-1 <= y <= 20, f'Symptoms stands at {y}'); a.tap(css='#log [data-close]', wait=1200)
    a.tap(css='[data-q=flow]', wait=1500); y = a.js(top + "('#lg-flow')"); a.yes(-1 <= y <= 20, f'Period stands at {y}')

def days_tapped_one_by_one_are_a_period_that_goes_on(a):
    "Guards the calendar: tapping each day up to today leaves the period running, a day off in it stays off, and taking all of them off leaves nothing."
    a.open(_save([('2026-11-17', '2026-11-21')]), at='2026-12-15T09:41'); _tab(a, 'cal'); a.tap('Edit period')
    for d in (13, 15): a.tap(css=f'#calgrid [data-d="2026-12-{d}"]')
    a.yes(a.count('#calgrid .per:not([disabled])') == 2, f'marked: {_kept(a)}'); a.tap('Done'); _tab(a, 'home'); a.yes('Period Day 3 ' in _hero(a), _hero(a)[:80])
    a.days(1); a.yes('Period Day 4 ' in _hero(a), f'the day after: {_hero(a)[:80]}'); _tab(a, 'cal'); a.tap('Edit period')
    for d in (13, 15, 16): a.tap(css=f'#calgrid [data-d="2026-12-{d}"]')
    a.yes(len(_kept(a)) == 1 and _kept(a)[0] == {'s': '2026-11-17', 'e': '2026-11-21'}, f'left over: {_kept(a)}')

def a_first_day_taken_off_again_leaves_nothing(a):
    "Yesterday marked by mistake and taken straight off left a period that began today."
    for flow in (False, True):
        for d in (14, 12):
            a.open(_save([('2026-11-17', '2026-11-21')]), at='2026-12-15T09:41'); first = _hero(a); _tab(a, 'cal'); a.tap(css=f'#calgrid [data-d="2026-12-{d}"]')
            if flow: a.tap(css='#day-log'); a.tap(css='#log [data-g=flow][data-v=light]'); a.tap(css='#log [data-g=flow][data-v=light]'); a.tap(css='#log [data-close]', wait=1200)
            else: a.tap(css='#day-per'); a.yes(len(_kept(a)) == 2, 'nothing was marked'); a.tap(css='#day-per')
            _tab(a, 'home'); a.yes(len(_kept(a)) == 1 and _hero(a) == first, f'{d} December, flow {flow}: {_kept(a)[1:]} {_hero(a)[:60]}')

def a_first_day_taken_off_keeps_the_days_with_bleeding(a):
    "Guards the mend above: a later day with bleeding logged stays, and in Edit period only the day tapped goes."
    a.open(_save([('2026-11-17', '2026-11-21'), ('2026-12-13', None)], {'2026-12-13': {'flow': 'med'}, '2026-12-14': {'flow': 'heavy'}}), at='2026-12-15T09:41'); _tab(a, 'cal'); a.tap(css='#calgrid [data-d="2026-12-13"]'); a.tap(css='#day-per')
    a.yes(_kept(a)[-1] == {'s': '2026-12-14', 'e': None}, f'with bleeding on the 14th: {_kept(a)}')
    a.open(_save([('2026-11-17', '2026-11-21'), ('2026-12-13', None)]), at='2026-12-15T09:41'); _tab(a, 'cal'); a.tap('Edit period'); a.tap(css='#calgrid [data-d="2026-12-13"]'); a.yes(_kept(a)[-1] == {'s': '2026-12-14', 'e': None}, f'in Edit period: {_kept(a)}')

def two_quick_taps_start_a_period_and_do_not_end_it(a):
    "The second of two quick taps on Period started landed on My period ended."
    a.open(_save([('2026-11-17', '2026-11-21')]), at='2026-12-15T09:41'); a.tap(css='.pd-go', wait=120); a.tap(css='.pd-go'); a.yes(_kept(a)[-1] == {'s': '2026-12-15', 'e': None}, f'kept: {_kept(a)}')
    a.tap(css='.pd-go'); a.yes(_kept(a)[-1]['e'] == '2026-12-15', 'a later tap no longer ends it')

def a_period_that_ended_is_not_asked_about_each_day(a):
    "After My period ended the button said Still on my period every day until day 10."
    a.open(_save([('2026-11-17', '2026-11-21'), ('2026-12-10', '2026-12-12')]), at='2026-12-15T09:41'); a.yes('Bleeding again' in _hero(a) and 'Still on' not in _hero(a), _hero(a)[-60:])
    a.tap(css='.pd-go'); a.yes(_kept(a)[-1] == {'s': '2026-12-15', 'e': '2026-12-15'} and 'Day 6' in _hero(a), f'not marked: {_kept(a)}')

def how_heavy_is_one_tap_on_today(a):
    "On each day of a period how heavy it was took three taps, and Period started wrote Medium though nobody said so."
    a.open(_save([('2026-11-17', '2026-11-21')]), at='2026-12-15T09:41'); a.tap(css='.pd-go'); a.yes('flow' not in a.saved[KEY]['logs'].get('2026-12-15', {}), f"kept: {a.saved[KEY]['logs']}")
    a.tap(css='#quick [data-v=heavy]'); a.yes(a.saved[KEY]['logs']['2026-12-15'].get('flow') == 'heavy' and '1 thing logged' in a.text(), 'Heavy is not kept')
    a.tap(css='#quick [data-v=heavy]'); a.yes('flow' not in a.saved[KEY]['logs'].get('2026-12-15', {}) and 'Period Day 1' in _hero(a), f'the period went with it: {_hero(a)[:60]}')
    a.days(1); a.yes('Period Day 2' in _hero(a) and a.count('#quick [data-v].on') == 0, _hero(a)[:60]); a.tap(css='#quick [data-v=light]'); a.reopen(); a.yes(a.count('#quick [data-v=light].on') == 1, 'gone after opening again')

def a_guessed_end_is_not_told_as_logged(a):
    "A period nobody ended was in the summary with an end and a length, and taking off its first day left the rest."
    a.open(_save([('2026-11-17', '2026-11-23'), ('2026-12-10', None)]), at='2026-12-22T09:41'); _tab(a, 'ins'); a.tap(css='#open-report'); t = a.js("document.querySelector('#report-text').value")
    a.yes('10 Dec 2026, end not logged' in t and 'Average period: 7 days' in t, t); a.reopen(); _tab(a, 'cal'); a.tap(css='#calgrid [data-d="2026-12-10"]'); a.tap(css='#day-per'); a.yes(len(_kept(a)) == 1, f'left over: {_kept(a)}')

def an_american_reads_the_month_first(a):
    "An American phone read Tuesday 15 December."
    a.open(_save(THREE), us=True, at='2026-12-22T09:41'); a.yes('Tuesday, December 22' in a.text() and 'January 12' in _hero(a), a.text()[:120])

def three_missed_periods_name_the_doctor(a):
    "At 109 days late Today said nothing about a doctor, and still explained the days before a period."
    a.open(_save([('2026-08-31', '2026-09-04')]), at='2026-12-15T09:41'); a.yes('see a GP' in _hero(a) and 'Before your period' not in a.text(), a.text()[:300])
    a.open(_save([('2026-11-13', '2026-11-17')]), at='2026-12-15T09:41'); a.yes('GP' not in _hero(a), 'too early')

def cycles_that_vary_give_a_range(a):
    "With cycles of 24 to 36 days Today still named one single day."
    P = [('2026-08-20', '2026-08-24'), ('2026-09-13', '2026-09-17'), ('2026-10-19', '2026-10-23'), ('2026-11-14', '2026-11-18'), ('2026-12-12', '2026-12-16')]
    a.open(_save(P), at='2026-12-20T09:41'); a.yes('Usually between 5 Jan and 17 Jan' in _hero(a), _hero(a)[:90]); a.days(18); a.yes('Could be any day up to 17 Jan' in _hero(a), _hero(a)[:90])

def one_cycle_is_not_called_settings(a):
    "A length from one logged cycle was marked From your settings."
    a.open(_save([('2026-11-13', '2026-11-17'), ('2026-12-12', '2026-12-16')]), at='2026-12-20T09:41'); a.yes('From 1 cycle' in a.text() and 'From your settings' not in a.text(), 'Today'); _tab(a, 'ins'); a.yes('From 1 cycle' in a.text(), 'Insights')

def what_they_often_log_stands_by_the_part_of_the_cycle(a):
    "Today told everybody the same, whatever they had logged."
    L = {d: {'sym': ['bloat']} for d in ('2026-11-13', '2026-11-14', '2026-12-11', '2026-12-12')}; L['2026-12-10'] = {'sym': ['head']}
    a.open(_save(THREE, L), at='2027-01-09T09:41'); a.yes('You often log: bloating' in a.text() and 'headache' not in a.text(), a.text()[-400:])

def flying_west_over_midnight_shows_no_day_nought(a):
    "Begun on the 16th far east and opened on the 15th at home, Today counted Day 0."
    a.open(_save([('2026-11-17', '2026-11-21'), ('2026-12-16', None)]), at='2026-12-15T09:41'); a.yes('Day 0' not in a.text() and 'Period in 1 day' in _hero(a), _hero(a)[:90]); a.days(1); a.yes('Period Day 1' in _hero(a), _hero(a)[:60])

def a_title_stands_still_from_tab_to_tab(a):
    "The title was another size and stood 9 points lower on Calendar and Insights."
    a.open(_save(THREE), at='2026-12-22T09:41'); q = "(id => { const e = document.querySelector(id + ' h1'), r = e.getBoundingClientRect(); return [Math.round(r.top), getComputedStyle(e).fontSize] })"; at = []
    for t in ('home', 'cal', 'ins'):
        if t != 'home': _tab(a, t)
        at.append(a.js(q + f"('#{t}')"))
    a.yes(at[0] == at[1] == at[2], f'{at}')
