import datetime as _dt


def _d(n, base='2026-12-15'):
    return (_dt.date.fromisoformat(base) - _dt.timedelta(days=n)).isoformat()


def _t(s):
    return int(_dt.datetime.fromisoformat(s).replace(tzinfo=_dt.timezone.utc).timestamp() * 1000)  # London in winter


def _h(i, **k):
    return {**dict(id=i, name=i, icon='book', color='#8a63f2', kind='build', type='check', freq='daily', days=[1, 2, 3, 4, 5], n=3, part='any', start=_d(29), made=_t('2026-11-16T09:00'), order=0), **k}


def _s(habits, done=None, **k):
    return {'habits:v2': {**dict(habits=habits, done={**{h['id']: {} for h in habits}, **(done or {})}, slips={}, urges={}, ach={}, notes={}, showDone=True, weekStart=1), **k}}


READ = dict(type='count', goal=20, unit='pages', step=5)


def _habit(a, name):
    a.tap(css='#home [data-tab=over]'); a.tap(css='#o-cards [data-open]'); a.yes(name in a.text(), f'the page of {name} did not open')


def _on_page(a):
    return a.js("document.querySelector('#d-body').innerText.replace(/\\s+/g, ' ')")


def a_higher_goal_leaves_the_days_before_it_done(a):
    "Raising a goal from 20 to 25 pages turned 14 days in a row into none."
    a.open(_s([_h('Read', **READ)], {'Read': {_d(i): 22 for i in range(1, 15)}})); _habit(a, 'Read')
    a.yes('14 days in a row' in _on_page(a), 'it does not begin at 14 in a row')
    a.tap('Edit'); a.tap(css='#e-goal-p'); a.tap(css='#e-save', wait=1200)
    a.yes('14 days in a row' in _on_page(a) and '14 Done' in _on_page(a), f'the days before the new goal are gone: {_on_page(a)[:160]}')
    a.reopen(); a.yes('0 of 25 pages' in a.text(), 'today does not go by the new goal'); a.yes('14 days in a row' in a.text(), 'the run is gone once it is opened again')
    _habit(a, 'Read'); a.tap('Edit'); a.tap(css='#e-goal-m'); a.tap(css='#e-save', wait=1200); a.yes(a.saved['habits:v2']['habits'][0]['hist'] == [], 'a goal put back the same day is still kept as a change')


def a_count_turned_into_a_tick_adds_no_old_days(a):
    "Turning 8 glasses into a tick made days with 3 glasses count as done."
    a.open(_s([_h('Water', type='count', goal=8, unit='glasses', step=1)], {'Water': {_d(1): 8, **{_d(i): 3 for i in range(2, 10)}}})); _habit(a, 'Water')
    a.tap('Edit'); a.tap(css='#e-type [data-v=check]'); a.tap(css='#e-save', wait=1200)
    a.yes('1 Done' in _on_page(a), f'days that fell short are now done: {_on_page(a)[:200]}')


def a_timer_left_running_carries_on(a):
    "Leaving with E. while the timer ran threw the minutes away."
    a.open(_s([_h('Meditate', type='time', goal=10)])); a.tap(css='.hb-act'); a.tap('Start'); a.now += _dt.timedelta(minutes=6); a._go()
    a.yes(a.count('#timer.is-open') == 1, 'the timer is not there')
    left = a.js("document.querySelector('#t-left').textContent"); a.yes(left[:2] in ('3:', '4:'), f'4 minutes should be left, and it says {left}')
    a.tap('Pause'); a.yes(6 <= a.saved['habits:v2']['done']['Meditate'][_d(0)] < 6.3, 'the minutes done were not kept')


def a_timer_that_ended_while_away_is_counted(a):
    "A timer that ended after the app was left counted for nothing."
    a.open(_s([_h('Meditate', type='time', goal=10)])); a.tap(css='.hb-act'); a.tap('Start'); a.now += _dt.timedelta(minutes=40); a._go()
    a.yes('10 of 10 min' in a.text(), f'the ten minutes are not there: {a.text()[:200]!r}')
    a.tap('Undo'); a.yes('0 of 10 min' in a.text(), 'Undo does not take them off')


def eight_hours_free_is_not_a_day(a):
    "Quit at 11 at night, and at half past seven it said 1 day and 8 hours free."
    a.open(_s([_h('Vaping', kind='quit', since=_t('2026-12-14T23:00'), exact=True, cost=6.5)]), at='2026-12-15T07:30'); a.tap(css='#quits [data-q]')
    got = a.js("document.querySelector('#quit').innerText.replace(/\\s+/g, ' ')")
    a.yes('0 days free' in got and 'and 8 hours, 30 minutes' in got, f'eight and a half hours read: {got[:160]}'); a.yes('1 day free today' in got, 'the first day comes at 11 tonight')
    a.hours(24); got = a.js("document.querySelector('#quit').innerText.replace(/\\s+/g, ' ')"); a.yes('1 day free' in got and 'and 8 hours' in got, f'a day later it reads {got[:120]}')


def a_day_picked_from_the_calendar_has_no_hours(a):
    "A start known only by its day was given hours and minutes nobody typed."
    a.open(_s([_h('Vaping', kind='quit', since=_t('2026-12-12T12:00'), exact=False)])); a.tap(css='#quits [data-q]')
    a.yes('3 days free' in a.js("document.querySelector('#quit').innerText.replace(/\\s+/g, ' ')"), 'it is not three days'); a.yes(a.count('#q-clock') == 0, 'it says hours')


def a_new_name_leaves_the_start_alone(a):
    "Changing only a quit's name moved its start to noon and changed the money saved."
    was = _t('2026-12-10T21:20'); a.open(_s([_h('Vaping', kind='quit', since=was, exact=True, cost=6.5)])); a.tap(css='#quits [data-q]'); a.tap('Edit'); a.type('s', css='#e-name'); a.tap(css='#e-save', wait=1000)
    h = a.saved['habits:v2']['habits'][0]; a.yes(h['name'] != 'Vaping', 'the name did not change'); a.yes(h['since'] == was and h['exact'] is True, 'the start moved')


GYM = dict(freq='weekly', n=3, start='2026-10-05', made=_t('2026-10-05T09:00'))


def _gym():
    d, out = _dt.date(2026, 10, 5), {}
    while d <= _dt.date(2026, 12, 14):
        if d.weekday() in (0, 2, 4): out[d.isoformat()] = True
        d += _dt.timedelta(days=1)
    return out


def three_times_every_week_is_a_hundred(a):
    "Somebody who went to the gym three times every week was told 87%."
    a.open(_s([_h('Gym', **GYM)], {'Gym': _gym()})); a.tap(css='#home [data-tab=over]')
    a.yes('100%' in a.text(), f'a perfect ten weeks: {a.text()[:160]!r}'); a.tap(css='#o-cards [data-open]')
    a.yes('100% Last 30 days' in _on_page(a) and '100% All time' in _on_page(a), f'its page says {_on_page(a)[:260]}')


def a_missed_week_is_not_a_hundred(a):
    "The other side of the same sum: one visit missed in the four whole weeks of the last thirty days."
    d = _gym(); del d['2026-12-04']; a.open(_s([_h('Gym', **GYM)], {'Gym': d})); a.tap(css='#home [data-tab=over]'); got = a.js("document.querySelector('#o-cards .hb-pct').textContent"); a.yes(got == '92%', f'11 of 12 visits read {got}')


def a_gym_only_person_has_progress(a):
    "With only a habit of so many times a week, Progress said 'shows here tomorrow' for ever."
    a.open(_s([_h('Gym', **GYM)], {'Gym': _gym()}))
    a.yes(a.count('#week .ui-wday .b') == 3, 'the days they went have no ring on Today')
    a.tap(css='#home [data-tab=stats]'); a.yes('tomorrow' not in a.text() and '1 of 3 done' in a.text(), f'this week is not there: {a.text()[:200]!r}')
    a.tap('Month'); a.yes('4\nWeeks met' in a.text() and '100%' in a.text(), f'the month: {a.text()[:260]!r}'); a.yes(a.count('#p-bars .ui-bars-col > i:not(.nil)') >= 4, 'its chart is empty')


def quitting_alone_has_a_full_first_screen(a):
    "Somebody who only wants to quit was met by two messages that nothing was here."
    a.open(); a.tap(css='#first-quit'); a.type('Sugar', css='#e-name'); a.tap(css='#e-save', wait=1000)
    a.yes('Nothing' not in a.text(), 'Today still says nothing is here'); a.yes(a.js("document.querySelector('.hb-quit').getBoundingClientRect().top") < 260, 'their count is not at the top')
    a.tap(css='#home [data-tab=stats]'); a.yes('Nothing to show' not in a.text() and 'Days free' in a.text() and 'A month free' in a.text(), f'Progress: {a.text()[:200]!r}')


def amounts_can_be_typed(a):
    "A goal of 6,000 took 51 taps, and 6,482 steps could not be put in at all."
    a.open(); a.tap(css='#first-build'); a.type('Walk to work', css='#e-name'); a.tap(css='#e-type [data-v=count]'); a.type('6000', css='#e-goal'); a.tap(css='#e-save', wait=1000)
    a.yes(a.saved['habits:v2']['habits'][0]['goal'] == 6000, 'the goal typed is not the goal')
    a.tap(css='[data-log]'); a.type('6,482', css='#l-v'); a.tap(css='#l-ok', wait=1000); a.yes('6,482 of 6,000' in a.text(), f'the steps typed are not there: {a.text()[:200]!r}')


def words_for_a_goal_are_not_saved(a):
    "Words in the box for a goal must not pass for one."
    a.open(); a.tap(css='#first-build'); a.type('Walk', css='#e-name'); a.tap(css='#e-type [data-v=count]'); a.type('lots', css='#e-goal'); a.tap(css='#e-save', wait=1000)
    a.yes(a.count('#edit.is-open') == 1 and not a.saved['habits:v2']['habits'], 'a goal of "lots" was saved')


def a_perfect_week_takes_a_week(a):
    "One tick on the first day earned the Perfect week award."
    a.open(_s([_h('Floss', start=_d(0))])); a.tap(css='.hb-act', wait=1200); a.yes('perfect' in a.saved['habits:v2']['ach'] and 'week' not in a.saved['habits:v2']['ach'], 'a perfect week after one day')
    a.open(_s([_h('Floss', start=_d(6))], {'Floss': {_d(i): True for i in range(1, 7)}})); a.tap(css='.hb-act', wait=1200); a.yes('week' in a.saved['habits:v2']['ach'], 'seven whole days do not earn it')


def undo_shows_on_the_habits_own_page(a):
    "Undo took the tick off and the habit's page still said Done today."
    a.open(_s([_h('Floss')], {'Floss': {_d(1): True}})); _habit(a, 'Floss'); a.tap('Tick off today'); a.yes('Done today' in _on_page(a), 'it was not ticked'); a.tap('Undo'); a.yes('Tick off today' in _on_page(a), 'the page still says done')


def unskip_gives_the_amount_back(a):
    "Five glasses, Skip, Unskip: none were left."
    a.open(_s([_h('Water', type='count', goal=8, unit='glasses', step=1)], {'Water': {_d(0): 5}}))
    a.tap(css='[data-log]'); a.tap('Skip this day'); a.tap('Unskip this day'); a.tap(css='#l-ok', wait=1000); a.yes('5 of 8 glasses' in a.text(), 'the five glasses are gone')
    a.tap(css='[data-log]'); a.tap('Skip this day'); a.tap(css='#l-ok', wait=1000); a.tap(css='.hb-act', wait=1000); a.yes('5 of 8 glasses' in a.text(), 'taken off on Today, the skip took the glasses with it')


def a_run_from_before_the_app_can_be_filled_in(a):
    "Days before a habit was added could not be tapped, so everybody began at nought."
    a.open(_s([_h('Floss', start=_d(0))])); a.tap(css='#home [data-tab=over]'); a.tap('Last 7 days')
    for i in (1, 2, 3): a.tap(css=f'[data-wk="Floss|{_d(i)}"]')
    a.tap(css='#over [data-tab=home]'); a.yes('3 days in a row' in a.text(), f'three days filled in: {a.text()[:200]!r}')
    a.tap(css='#home [data-tab=over]'); a.tap('20 weeks'); a.yes('100%' in a.text(), 'days nobody filled in are held against them')


def the_ready_made_list_stays_for_the_next_one(a):
    "One tap to add worked once, and then the list was gone."
    a.open(); a.tap(css='[data-pop="3"]', wait=1000); a.yes('One tap to add' in a.text(), 'the list is gone'); a.yes(a.count('#more [data-pop="3"]') == 0, 'the one just added is still offered')
    a.tap(css='#more [data-pop="1"]', wait=1000); a.tap(css='#more [data-pop="5"]', wait=1000); a.yes('One tap to add' not in a.text(), 'it stays after three')


def a_name_in_the_form_is_set_up_as_in_the_list(a):
    "Gym picked by name in the form came as every day, not three times a week."
    a.open(); a.tap(css='#add'); a.tap(css='#e-sugg [data-sg="4"]'); a.tap(css='#e-save', wait=1000); h = a.saved['habits:v2']['habits'][0]; a.yes(h['name'] == 'Gym' and h['freq'] == 'weekly' and h['n'] == 3, f'Gym came as {h["freq"]}')


def the_medals_on_today_say_what_they_are_for(a):
    "Seven medals in a row had no words, so nobody could tell a day from three months."
    a.open(_s([_h('Vaping', kind='quit', since=_t('2026-12-10T21:20'))])); a.yes('1d' in a.js("document.querySelector('.hb-medals').innerText") and '1w' in a.js("document.querySelector('.hb-medals').innerText"), 'the medals have no words')


def the_calendar_starts_on_the_day_they_chose(a):
    "Week starts on Sunday was picked, and the calendar in the habit still began on Monday."
    s = _s([_h('Floss')]); s['habits:v2']['weekStart'] = 0; a.open(s); _habit(a, 'Floss'); a.yes(a.js("document.querySelector('#d-cal .ui-cal-grid i').textContent") == 'S', 'it begins on Monday')


def a_new_word_for_the_unit_keeps_the_total(a):
    "Changing the word glasses to cups took the total from 80 to nothing."
    def put(css, v): a.page.locator(css).fill(v); a.wait(100)
    ten = [_h('Water', type='count', goal=8, unit='glasses', step=1)], {'Water': {_d(i): 8 for i in range(1, 11)}}
    a.open(_s(*ten)); _habit(a, 'Water'); a.yes('80 glasses' in _on_page(a), 'it does not begin at 80')
    a.tap('Edit'); put('#e-unit', 'cups'); a.tap(css='#e-save', wait=1200); a.yes('80 cups' in _on_page(a), f'the total is gone: {_on_page(a)[:200]}')
    a.tap('Edit'); a.tap(css='#e-goal-p'); a.tap(css='#e-save', wait=1200); a.tap('Edit'); put('#e-unit', 'mugs'); a.tap(css='#e-save', wait=1200)
    a.yes('80 mugs' in _on_page(a) and '10 days in a row' in _on_page(a), f'after a new goal and another word: {_on_page(a)[:200]}')
    # the other side: 8 glasses made into 2,000 ml is another measure, and glasses are not added to millilitres
    a.open(_s(*ten)); _habit(a, 'Water'); a.tap('Edit'); put('#e-unit', 'ml'); put('#e-goal', '2000'); a.tap(css='#e-save', wait=1200)
    a.yes('Best run 0 ml' in _on_page(a) and '10 days in a row' in _on_page(a), f'glasses are counted as ml: {_on_page(a)[:200]}')


def every_week_drawn_starts_on_their_day(a):
    "By day of the week began on Monday on an American phone, and when Sunday was picked in Settings."
    first = "[...document.querySelectorAll('%s .ui-bars-x span')].map(e => e.textContent)[0]"
    a.open(_s([_h('Floss')], {'Floss': {_d(1): True}}, weekStart=0)); _habit(a, 'Floss'); a.yes(a.js(first % '#d-wd') == 'Sun', "a habit's chart begins on Monday")
    a.yes(a.js("document.querySelectorAll('#d-wd .ui-bars-col')[1].title") == 'Mon: 1', 'the days and their bars came apart')
    a.tap('Back'); a.tap(css='#over [data-tab=stats]'); a.yes(a.js(first % '#p-wd') == 'Sun', "Progress' chart begins on Monday")
    a.open(_s([_h('Floss')], {'Floss': {_d(1): True}})); _habit(a, 'Floss'); a.yes(a.js(first % '#d-wd') == 'Mon', 'at home it no longer begins on Monday')


def a_gym_that_can_wait_leaves_the_day_done(a):
    "With the gym three times a week, every other habit done still read 1 to go today."
    a.open(_s([_h('Floss'), _h('Gym', freq='weekly', n=3, order=1)])); a.yes('1 to go today' in a.text(), f'Tuesday, 0 of 3: {a.text()[:60]!r}')
    a.tap(css='.hb-it[data-h=Floss] .hb-act'); a.yes('All done today' in a.text(), f'the gym can wait: {a.text()[:60]!r}')
    a.open(_s([_h('Floss'), _h('Gym', freq='weekly', n=3, order=1)]), at='2026-12-18T09:41'); a.yes('2 to go today' in a.text(), f'on Friday, with 0 of 3, it cannot: {a.text()[:60]!r}')
    a.open(_s([_h('Gym', freq='weekly', n=3)])); a.yes('Nothing' not in a.text() and 'All done' not in a.text(), 'the gym alone'); a.tap(css='.hb-act'); a.yes('All done today' in a.text(), 'the gym alone, done')


def yesterday_is_one_tap_away(a):
    "What was forgotten last night had to be found under a small ring at the top."
    a.open(_s([_h('Floss'), _h('Read', order=1)], {'Floss': {_d(1): True}})); a.tap('1 left from yesterday'); a.yes('1 of 2 done' in a.text() and 'Yesterday, ' in a.text(), f'not yesterday: {a.text()[:80]!r}')
    a.tap(css='.hb-it[data-h=Read] .hb-act'); a.yes(a.saved['habits:v2']['done']['Read'] == {_d(1): True}, 'it was not kept on yesterday'); a.tap('Back to today'); a.yes('2 to go today' in a.text() and 'left from yesterday' not in a.text(), 'it is still asked for')
    a.open(_s([_h('Floss', start=_d(0))])); a.yes('left from yesterday' not in a.text(), 'asked on the first day')


def a_note_half_written_is_kept(a):
    "A note being typed was lost when the app was left."
    a.open(_s([_h('Floss')])); a.tap(css='[data-log]'); a.type('Rainy', css='#l-note'); a.reopen(); a.yes(a.saved['habits:v2']['notes'] == {'Floss': {_d(0): 'Rainy'}}, 'the note is gone')
    _habit(a, 'Floss'); a.tap("Change today's note"); a.type(' day', css='#n-text'); a.tap(css='#n-cancel'); a.yes(a.saved['habits:v2']['notes']['Floss'][_d(0)] == 'Rainy', 'Cancel did not put it back')
    a.tap("Change today's note"); a.type(' day', css='#n-text'); a.reopen(); a.yes('Rainy' in a.saved['habits:v2']['notes']['Floss'][_d(0)] and 'day' in a.saved['habits:v2']['notes']['Floss'][_d(0)], 'what was added is gone')


def a_habit_half_written_is_there_again(a):
    "A phone call in the middle of a new habit, and all that was typed was gone."
    a.open(); a.tap(css='#first-build'); a.type('Walk to work', css='#e-name'); a.tap(css='#e-type [data-v=count]'); a.reopen()
    a.yes(a.count('#edit.is-open') == 1 and a.js("document.querySelector('#e-name').value") == 'Walk to work', 'the habit is gone'); a.tap(css='#e-save', wait=1000)
    h = a.saved['habits:v2']['habits']; a.yes(len(h) == 1 and h[0]['type'] == 'count', 'it was not added as it was'); a.reopen(); a.yes(a.count('#edit.is-open') == 0, 'it comes back once added')
    a.tap(css='#add'); a.type('Nap', css='#e-name'); a.tap(css='#e-cancel'); a.reopen(); a.yes(a.count('#edit.is-open') == 0, 'it comes back after Cancel')


def undo_takes_back_the_last_tap(a):
    "Ticking a habit straight after logging another left the first one's Undo up."
    a.open(_s([_h('Walk', type='count', goal=8, unit='laps', step=1), _h('Floss', order=1)])); a.tap(css='.hb-it[data-h=Walk] .hb-act', wait=200); a.tap(css='.hb-it[data-h=Floss] .hb-act', wait=300); a.tap('Undo')
    d = a.saved['habits:v2']['done']; a.yes(d == {'Walk': {_d(0): 1}, 'Floss': {}}, f'Undo left {d}')


def a_tick_keeps_its_place_on_the_page(a):
    "Every tap drew the whole list again, so no square could fill with a move."
    a.open(_s([_h('Walk', type='count', goal=2, unit='laps', step=1), _h('Floss', order=1)])); a.js("window.__a = document.querySelector('.hb-it[data-h=Walk] .hb-act'); window.__b = document.querySelector('.hb-it[data-h=Floss] .hb-act'); 1")
    a.tap(css='.hb-it[data-h=Walk] .hb-act'); a.yes(a.js("__a.isConnected && __b.isConnected"), 'the squares were thrown away'); a.yes('0.500' in a.js("(__a.querySelector('.lv') || __a).outerHTML") or '0.5)' in a.js("(__a.querySelector('.lv') || __a).outerHTML"), 'half way does not show in the square')
    a.tap(css='.hb-it[data-h=Walk] .hb-act'); a.tap(css='.hb-it[data-h=Floss] .hb-act'); a.yes(a.count('.hb-it.done') == 2 and 'All done today' in a.text(), 'they are not done'); a.tap('Undo'); a.yes(a.count('.hb-it.done') == 1, 'Undo does not show')


def a_day_kept_by_the_freeze_shows_it(a):
    "The run went on past a day that looked missed, with nothing to say why."
    a.open(_s([_h('Floss')], {'Floss': {_d(i): True for i in (0, 2, 3, 4)}}), at='2026-12-15T09:41'); a.yes('4 days in a row' in a.text() and a.count('.hb-w .z svg') == 1, 'no snowflake on the day it covered')


def a_start_of_a_count_is_not_a_tick(a):
    "3 of 8 glasses, turned into a tick, made today done."
    a.open(_s([_h('Water', type='count', goal=8, unit='glasses', step=1)], {'Water': {_d(0): 3, _d(1): 8}})); _habit(a, 'Water'); a.tap('Edit'); a.tap(css='#e-type [data-v=check]'); a.tap(css='#e-save', wait=1200)
    a.yes('Tick off today' in _on_page(a), 'today is done'); a.tap('Tick off today'); a.yes('Done today' in _on_page(a), 'it cannot be ticked'); a.tap('Undo'); a.yes(a.saved['habits:v2']['done']['Water'][_d(0)] == 3, 'the glasses are gone after Undo')


def a_slip_can_be_taken_back(a):
    "A slip logged by mistake could not be removed, and the count stayed at nought."
    a.open(_s([_h('Vaping', kind='quit', since=_t('2026-12-01T09:00'), exact=True, cost=5)], slips={'Vaping': [_t('2026-12-14T09:00')]})); a.tap(css='#quits [data-q]'); a.tap(css='[data-slip]')
    a.yes(a.saved['habits:v2']['slips']['Vaping'] == [] and '14 days free' in a.js("document.querySelector('#quit').innerText.replace(/\\s+/g, ' ')"), 'the fourteen days are not back'); a.tap('Undo'); a.yes(len(a.saved['habits:v2']['slips']['Vaping']) == 1, 'Undo does not put it back')


def a_moved_start_leaves_older_slips_out(a):
    "A start moved to after an old slip still counted the old stretch as the best run, and took the slip off the money."
    a.open(_s([_h('Vaping', kind='quit', since=_t('2026-12-12T09:41'), exact=True, cost=5)], slips={'Vaping': [_t('2026-11-20T09:00')]})); a.tap(css='#quits [data-q]'); t = a.js("document.querySelector('#quit').innerText.replace(/\\s+/g, ' ')")
    a.yes('15.00 Saved' in t, f'three days at 5 each: {t[:240]}'); a.yes('2 of 10' in t, 'three days holds more than two medals')

def _who(a, who, data):
    a.open(data); a.page.add_init_script("new MutationObserver((m, o) => { const e = document.documentElement; if (e) { e.setAttribute('data-who', '%s'); o.disconnect(); } }).observe(document, { childList: true })" % who); a.page.reload(); a.wait(900)

def nobody_under_18_is_offered_to_quit_vaping(a):
    "Somebody of 13 was offered Quit vaping, and it stood as the example of a name."
    _who(a, 'grown', None); h = a.js('document.documentElement.outerHTML'); a.yes('Vaping' in h, 'this measures nothing')
    _who(a, 'young', None); a.yes('Vaping' not in a.js('document.body.innerText'), 'it is offered'); a.yes(a.js("[...document.querySelectorAll('button, input')].every(e => !/vaping/i.test(e.innerText + (e.placeholder || '')))"), 'it is behind a button')


def a_habit_is_carried_to_another_place(a):
    "The order was an arrow in Settings, one place a tap (1 January 2027)."
    a.open(_s([_h('Walk', order=0), _h('Read', order=1), _h('Stretch', order=2)])); o = lambda: a.js("[...document.querySelectorAll('#list .hb-it')].map(e => e.dataset.h)")
    a.yes(o() == ['Walk', 'Read', 'Stretch'], str(o())); a.carry('.hb-it[data-h=Walk]', '.hb-it[data-h=Stretch]'); a.yes(o() == ['Read', 'Stretch', 'Walk'], f'carried to the foot: {o()}'); a.yes(not any(a.saved['habits:v2']['done'].values()), 'carrying it ticked it')
    a.tap('Undo'); a.yes(o() == ['Walk', 'Read', 'Stretch'], f'taken back: {o()}')


def a_day_off_keeps_every_run(a):
    "A bad day meant skipping each habit by hand, or losing its run (1 January 2027)."
    a.open(_s([_h('Walk', order=0), _h('Read', order=1), _h('Gym', order=2, freq='weekly', n=3)], {'Walk': {_d(i): True for i in range(1, 6)}, 'Read': {_d(i): True for i in range(0, 6)}})); shown = lambda: a.js("[...document.querySelectorAll('#list .hb-it')].map(e => e.dataset.h)")
    done = a.saved['habits:v2']['done']; a.yes(sorted(shown()) == ['Gym', 'Read', 'Walk'], str(shown())); a.tap(css='#off-go', wait=900)
    a.yes(shown() == ['Read'] and 'Today is off' in a.text(), f'{shown()} {a.text()[:200]}'); a.yes(a.saved['habits:v2']['done'] == done, 'the ticks were changed')
    a.tap('Undo', wait=900); a.yes(len(shown()) == 3, 'Undo does not bring them back'); a.tap(css='#off-go', wait=900); a.tap(css='#off-back', wait=900); a.yes(len(shown()) == 3 and not a.count('#off-back'), 'not all back')


def the_run_goes_on_after_days_off(a):
    "Three days off in a row, more than the one day a run forgives."
    s = _s([_h('Walk')], {'Walk': {_d(i): True for i in (0, 4, 5, 6, 7)}}); a.open(s); a.yes('5 days in a row' not in a.text(), 'this measures nothing')
    s['habits:v2']['offs'] = [{'from': _d(3), 'to': _d(1)}]; a.open(s); a.yes('5 days in a row' in a.text(), a.text()[:300])


def a_week_with_days_off_asks_for_less(a):
    "Three times a week, in a week with six days off, is once."
    h = [_h('Gym', freq='weekly', n=3)]; d = {'Gym': {_d(i): True for i in (0, 8, 15, 16, 17)}}; s = _s(h, d); a.open(s); a.yes('weeks in a row' not in a.text(), 'this measures nothing')
    w = a.js("(() => { const p = new Date('2026-12-15T12:00'); return (p.getDay() + 6) % 7; })()"); s['habits:v2']['offs'] = [{'from': _d(w + 7), 'to': _d(w + 2)}]; s['habits:v2']['done']['Gym'] = {_d(w + 1): True, **{_d(w + i): True for i in (8, 9, 10)}}
    a.open(s); a.yes('2 weeks in a row' in a.text(), a.text()[:300])
