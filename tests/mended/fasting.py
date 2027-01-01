"""Fasting, 30 December 2026."""
import datetime
from zoneinfo import ZoneInfo
def _t(s): return int(datetime.datetime.fromisoformat(s).replace(tzinfo=ZoneInfo('Europe/London')).timestamp() * 1000)
def _f(s, e, goal=16, **more): return {'id': s, 's': _t(s), 'e': _t(e), 'goal': goal, 'feel': '', **more}
def _data(fasts=(), run=None, **more): return {'fasting:v1': {'plan': 16, 'run': {'s': _t(run), 'goal': 16} if run else None, 'fasts': list(fasts), 'weekly': 5, 'sound': False, 'water': {}, 'weights': [], 'unit': 'st', **more}}
def _s(a): return a.saved['fasting:v1']
def _w(a, css): return a.js(f"document.querySelector('{css}').innerText.replace(/\\s+/g, ' ').trim()")
def _put(a, css, v): a.js(f"(() => {{ const e = document.querySelector('{css}'); e.value = '{v}'; e.dispatchEvent(new Event('input', {{ bubbles: true }})); }})()")
def _hist(a): a.tap(css='[data-hist]')
def _set(a): a.js("document.querySelector('[data-settings]').click()"); a.wait(700)
def _usa(a): a.page.add_init_script('if (window.host) window.host.us = true'); a.page.reload(); a.wait(900)  # a phone in the United States itself, not Canada
MON = _f('2026-12-13T20:00', '2026-12-14T12:00')  # ended on Monday 14 December; today is Tuesday the 15th

def a_forgotten_fast_gets_no_trophy_and_asks_when_they_ate(a):
    "A fast left running for four days opened with a trophy and '96h. You hit your 16:8 goal.', and at one day over it saved in one tap."
    a.open(_data(run='2026-12-13T20:00')); a.yes('Past your goal' not in a.text(), 'the dial still praises it'); a.tap(css='#go')
    a.yes(a.count('#en-art svg') == 0 and 'You hit' not in _w(a, '#sh-end'), 'a trophy for forgetting')
    a.tap(css='#en-save'); a.yes(not _s(a)['fasts'] if 'fasting:v1' in a.saved else True, 'it saved without a time')
    a.tap(css='#en-at button'); a.tap(css='#en-save'); f = _s(a)['fasts']; a.yes(len(f) == 1 and f[0]['e'] - f[0]['s'] == 16 * 3600e3, f'at my goal saved {f}')

def the_same_hours_cannot_be_saved_twice(a):
    "Adding a past fast over one that was there counted the night twice, in the fasts, the hours and the average."
    a.open(_data([MON])); _hist(a); a.tap(css='#h-add'); _put(a, '#en-st', '2026-12-13T21:00'); _put(a, '#en-en', '2026-12-14T11:00'); a.tap(css='#en-save')
    a.yes(len(_s(a)['fasts']) == 1, 'two fasts in one night'); a.yes('already have a fast' in a.text(), 'it does not say why')

def adding_a_fast_opens_on_a_day_that_has_none(a):
    "The + opened on a day that had a fast already, so Save with nothing changed made a second one."
    a.open(_data([MON])); _hist(a); a.tap(css='#h-add'); a.yes(_w(a, '#en-t') == 'Add a fast' and a.js("document.querySelector('#en-en').value") == '2026-12-13T12:00', a.js("document.querySelector('#en-en').value"))

def a_start_cannot_be_moved_into_the_fast_before(a):
    "A running fast could be moved to begin inside the last one."
    a.open(_data([_f('2026-12-14T16:00', '2026-12-15T08:00')], run='2026-12-15T09:00')); a.tap(css='#st-btn'); _put(a, '#tm-in', '2026-12-15T07:00'); a.tap(css='#tm-save'); a.yes(_s(a)['run']['s'] == _t('2026-12-15T09:00'), 'the start went inside the last fast')

def an_old_double_can_still_have_its_words_changed(a):
    "Changing only the note of a fast took its seconds away (17h 05m became 17h 04m); one saved twice before must open and save too."
    x = _f('2026-12-13T20:00:40', '2026-12-14T13:05:20'); y = dict(MON); a.open(_data([x, y])); _hist(a); a.tap(css='#h-list [data-f]'); _put(a, '#en-note', 'Fine'); a.tap(css='#en-save')
    f = [f for f in _s(a)['fasts'] if f['id'] == x['id']][0]; a.yes(f['note'] == 'Fine' and f['s'] == x['s'] and f['e'] == x['e'], f'{f}')

def the_next_fast_is_when_the_window_closes(a):
    "Just after a fast it said 'Last ate' with the time the fast ended, and 'Next fast: Now' beside a window with hours to go."
    a.open(_data([_f('2026-12-14T16:00', '2026-12-15T08:00')])); a.yes(_w(a, '#en-btn') == 'Next fast Today, 16:00', _w(a, '#en-btn')); a.yes('08:00' not in _w(a, '#st-btn'), 'the end of the fast is still called Last ate')
    a.hours(8); a.yes(_w(a, '#en-btn') == 'Next fast Now', 'closed: ' + _w(a, '#en-btn'))

def the_phone_says_when_the_eating_window_closes(a):
    "The menu said it tells you when time is up, and the eating countdown ended in silence."
    a.open(_data([_f('2026-12-14T16:00', '2026-12-15T08:00')])); a.wait(2500); b = a.saved.get('bell') or {}; a.yes(b.get('at') == _t('2026-12-15T16:00') and 'eating window' in b.get('say', ''), f'{b}')

def days_before_the_first_fast_are_not_painted_as_eating(a):
    "An app that had never held a fast showed 14 full days of eating, hours still to come among them."
    a.open(); _hist(a); a.yes(a.count('#h-when svg') == 1 and '--eat) 22%' not in a.js("document.querySelector('#h-when svg').innerHTML"), 'days of eating nobody logged')
    a.open(_data([_f('2026-12-14T16:00', '2026-12-15T08:00')])); _hist(a); n = a.js("document.querySelector('#h-when svg').innerHTML.split('--eat) 22%').length - 1"); a.yes(n == 2, f'{n} days of eating, not 2')

def a_fast_can_start_from_when_they_last_ate(a):
    "Last ate did nothing before a fast, so everybody began at nought and put it right afterwards."
    a.open(); a.tap(css='#st-btn'); a.tap('2 hours ago'); a.tap(css='#tm-save'); r = _s(a)['run']; a.yes(r and r['s'] == _t('2026-12-15T07:41'), f'{r}'); a.yes('1:59' in _w(a, '#dial') or '2:00' in _w(a, '#dial'), _w(a, '#dial'))
    a.tap('Undo'); a.yes(_s(a)['run'] is None and 'Ready' in _w(a, '#dial'), 'undo did not take the start back')

def a_new_plan_shows_in_settings_at_once(a):
    "The message said 'Plan: 18:6' and the row under it still 16:8."
    a.open(); _set(a); a.tap(css='#s-plan'); a.tap(css='[data-h="18"]'); a.tap(css='#pl-save'); a.yes(_w(a, '#s-plan-v') == '18:6', _w(a, '#s-plan-v'))

def an_american_phone_reads_american_help_and_measures(a):
    "An American phone was told to see a GP and to ring numbers that only work in the UK, with litres and a 24-hour clock."
    a.open(_data([_f('2026-12-13T20:00', '2026-12-14T12:30')], run='2026-12-14T20:30', water={'2026-12-15': 3}), us=True); _usa(a); a.yes('8:30 pm' in a.text() and '24 fl oz' in a.text() and '20:30' not in a.text(), 'the clock or the water is British'); a.yes('GP' not in a.text(), 'GP on the first screen')
    a.tap(css='#tips [data-tip="4"]'); s = _w(a, '#tp-body').replace('\u2011', '-'); a.yes('1-888-375-7767' in s and '988' in s and '0808' not in s and 'GP' not in s, s); a.tap('Done')
    _set(a); s = a.text(); a.yes('0808' not in s and 'GP' not in s and '988' in s, 'Settings has the British help'); a.tap(css='#s-src'); a.yes('Beat' not in _w(a, '#sh-src'), 'Beat in the sources')
    a.open(us=True); _hist(a); a.yes('12 am' in _w(a, '#h-when'), 'the chart has a 24-hour clock')

def the_week_starts_on_their_day(a):
    "The week began on Monday on an American phone too, so a Sunday counted for the week before."
    a.open(_data([_f('2026-12-12T20:00', '2026-12-13T12:00')]), us=True); a.yes(_w(a, '#wk-s').startswith('1 of'), _w(a, '#wk-s')); a.yes(_w(a, '#week .fs-day small') == 'S', 'the row begins on ' + _w(a, '#week .fs-day small'))

def a_note_shows_in_the_list(a):
    "The app asked for a note after every fast and showed it nowhere."
    a.open(_data([{**MON, 'note': 'Had a coffee'}])); _hist(a); a.yes('Had a coffee' in _w(a, '#h-list'), 'no note'); a.yes(_w(a, '#h-figs').startswith('1 fast '), _w(a, '#h-figs')[:20])

def the_dial_moves_and_is_not_drawn_again(a):
    "Starting a fast redrew the whole dial in one frame: green to pink with no movement."
    a.open(); a.js("window.__d = document.querySelector('#dial svg'), 1"); a.tap(css='#go'); a.yes(a.js("window.__d === document.querySelector('#dial svg') && window.__d.isConnected"), 'another dial was put in its place')

def the_words_over_the_dial_keep_one_line(a):
    "The words over the dial went from two lines to one, and the page under them jumped up."
    a.open(); y = a.js("document.querySelector('#dial').getBoundingClientRect().top"); a.tap(css='#go'); z = a.js("document.querySelector('#dial').getBoundingClientRect().top"); a.yes(abs(y - z) < 1, f'the dial went from {y} to {z}')

def today_has_the_full_colour_once_the_goal_is_reached(a):
    "The top said 'Goal reached' and today's bar had the pale colour of a fast that fell short."
    a.open(_data(run='2026-12-14T16:00')); a.yes(a.count('#week i.met') == 1, 'today is pale')

def weight_in_stones_has_a_chart_in_stones(a):
    "The weight said 12 st 10 lb and its chart 178 lb; half a pound typed in was lost."
    a.open(_data(weights=[{'id': 'a', 't': _t('2026-11-15T12:00'), 'kg': 82.4}, {'id': 'b', 't': _t('2026-12-14T12:00'), 'kg': 80.8}])); _hist(a); a.yes('st' in a.js("document.querySelector('#wt-line').textContent"), 'pounds on the chart')
    a.tap('Log weight'); _put(a, '#wt-a', '12'); _put(a, '#wt-b', '3.5'); a.tap(css='#wt-save'); a.yes('12 st 3.5 lb' in _w(a, '#wt'), _w(a, '#wt')[:60])

def a_fast_put_in_says_added_and_can_be_undone(a):
    "Adding a past fast said 'Fast updated', with no way back."
    a.open(); _hist(a); a.tap(css='#h-add'); a.tap(css='#en-save'); a.yes('Fast added: 16h' in a.text(), 'it does not say added'); a.tap('Undo'); a.yes(_s(a)['fasts'] == [] and 'Nothing yet' in _w(a, '#h-list'), 'undo left it there')

def a_changed_fast_can_be_undone(a):
    "A wrong change to a fast could not be taken back."
    a.open(_data([MON])); _hist(a); a.tap(css='#h-list [data-f]'); _put(a, '#en-en', '2026-12-14T09:00'); a.tap(css='#en-save'); a.yes('13h' in _w(a, '#h-list'), 'not changed'); a.tap('Undo'); a.yes('16h' in _w(a, '#h-list') and _s(a)['fasts'][0]['e'] == MON['e'], 'undo did not put it back')

def an_own_plan_reads_right_and_takes_no_half_hour(a):
    "Typing 16.5 saved 16:8 without a word, and an own plan read 'Start 15 hours fast'."
    a.open(); a.tap(css='#plan-btn'); a.type('16.5', '#pl-own'); a.tap(css='#pl-save'); a.yes('Whole hours only' in a.text(), 'half an hour was dropped in silence')
    a.js("document.querySelector('#pl-own').value = ''"); a.type('15', '#pl-own'); a.tap(css='#pl-save'); a.yes(_w(a, '#go') == 'Start 15-hour fast', _w(a, '#go'))

def half_an_hour_reads_30m(a):
    "A short fast read '0h 30m'."
    a.open(_data([_f('2026-12-15T08:00', '2026-12-15T08:30')])); a.yes('Last fast 30m' in a.text() and '0h' not in a.text(), a.text()[:80])

def a_start_by_mistake_can_be_ended(a):
    "A fast ended in its first minute could not be saved and could only be kept going: 'Ended must be after started'."
    a.open(); a.tap(css='#go'); a.wait(5000); a.tap(css='#go'); a.yes(_s(a)['run'] is None and not a.count('#sh-end'), 'it cannot be ended')

def a_new_weekly_goal_leaves_old_weeks_alone(a):
    "Raising the weekly goal turned weeks that had met it into weeks that had not."
    a.open(_data([_f(f'2026-12-{d:02d}T20:00', f'2026-12-{d + 1:02d}T12:00') for d in (7, 8, 9)], weekly=3)); a.yes(_w(a, '#figs').startswith('1 week'), _w(a, '#figs')); _set(a); a.tap(css='#s-wk-p'); a.reopen(); a.yes(_w(a, '#figs').startswith('1 week'), 'after the change: ' + _w(a, '#figs')); a.yes(_s(a)['weekly'] == 4, 'the goal did not change')

def a_double_tap_on_start_leaves_the_fast_running(a):
    "The second tap of a double tap on Start dropped the fast at once: 'Under a minute, so not saved'."
    a.open(); a.tap(css='#go', wait=150); a.tap(css='#go'); a.yes(_s(a)['run'] and not a.count('#sh-end'), 'no fast is running after a double tap')
    a.wait(5000); a.tap(css='#go', wait=150); a.tap(css='#go'); a.yes(_s(a)['run'] is None, 'a double tap to end it started another')

def a_forgotten_fast_is_not_told_well_done(a):
    "Opened after two days it said 'You reached 16:8' beside 'Did you forget to end it?', and drew the whole screen again every second."
    a.open(_data(run='2026-12-13T09:00')); a.wait(2000); a.yes('You reached' not in a.text(), 'it still praises it'); a.js("window.__p = document.querySelector('#w-p'), 1"); a.wait(3000); a.yes(a.js("window.__p === document.querySelector('#w-p')"), 'the screen is drawn again every second')

def a_fast_reaching_its_goal_is_still_told(a):
    "Guards the one above: the message at the goal itself must stay."
    a.open(_data(run='2026-12-14T17:42')); a.hours(.02); a.wait(1500); a.yes('You reached 16:8' in a.text(), 'nothing said at the goal')

def ending_over_the_last_fast_says_what_to_pick(a):
    "A start put inside the last fast by the page from before was refused with no word on what to do."
    a.open(_data([_f('2026-12-14T06:00', '2026-12-14T22:20')], run='2026-12-14T20:20')); a.tap(css='#go'); a.tap(css='#en-save'); a.yes('Your last fast ended Yesterday, 22:20. Pick that time or later' in a.text(), 'it does not say what to pick')
    _put(a, '#en-st', '2026-12-14T22:20'); a.tap(css='#en-save'); a.yes(len(_s(a)['fasts']) == 2 and _s(a)['run'] is None, 'that time is refused too')

def a_canadian_phone_reads_no_number_that_only_works_in_the_usa(a):
    "ANAD's line works in the United States alone, and a phone in Canada was shown it."
    a.open(us=True); a.tap(css='#tips [data-tip="4"]'); s = _w(a, '#tp-body'); a.yes('ANAD' not in s and '888' not in s and '988' in s and '911' in s and '0808' not in s, s); a.tap('Done'); _set(a); s = a.text(); a.yes('ANAD' not in s and '988' in s and '911' in s and 'GP' not in s, 'Settings: ' + s[-400:])

LONG = _f('2026-12-11T01:00', '2026-12-14T00:00')  # 71 hours, ended on Monday

def a_fast_over_a_day_earns_nothing(a):
    "71 hours gave two gold medals, '71h longest', '71h average', '1 of 5 this week' and '1 of 1 reached the goal'."
    a.open(_data([LONG])); s = a.text(); a.yes('1 of' not in _w(a, '#wk-s') and a.count('#week i') == 0, 'it counts in the week'); a.yes(a.count('#figs') == 0, 'it is in the averages: ' + _w(a, '#figs'))
    _hist(a); s = a.text(); a.yes('Done' not in _w(a, '#h-bd') and '24-hour' not in s, 'a medal: ' + _w(a, '#h-bd')[:80]); a.yes('reached the goal' not in s and 'longest' not in s.lower().split('milestones')[0], 'a goal or a longest'); a.yes(_w(a, '#h-bd-s') == '0 of 11', _w(a, '#h-bd-s'))
    a.yes('71h' in _w(a, '#h-list') and 'not counted' in _w(a, '#h-list'), 'the fast they saved cannot be read any more: ' + _w(a, '#h-list'))

def a_fast_over_a_day_leaves_the_others_as_they_were(a):
    "The average and the total beside a long one were pulled up by it."
    a.open(_data([LONG, _f('2026-12-14T16:00', '2026-12-15T08:00')])); _hist(a); s = _w(a, '#h-figs'); a.yes(s.startswith('1 fast 16h fasted in all 16h average 16h longest 1 of 5 this week'), s)

def a_day_exactly_still_counts(a):
    "Guards the ones above: 24 hours is not over 24 hours."
    a.open(_data([_f('2026-12-13T08:00', '2026-12-14T08:00')])); _hist(a); a.yes('24h longest' in _w(a, '#h-figs') and 'not counted' not in _w(a, '#h-list'), _w(a, '#h-figs'))

def saving_over_a_day_says_what_it_can_do_and_to_ask_a_doctor(a):
    "Adding 71 hours said only 'That is over a day. Check the times.' and then 'Fast added: 71h'."
    for us, who in ((False, 'your GP'), (True, 'your doctor')):
        a.open(us=us); _hist(a); a.tap(css='#h-add'); a.yes('headaches' not in a.text(), 'the warning is there for 16 hours'); _put(a, '#en-st', '2026-12-11T01:00'); _put(a, '#en-en', '2026-12-14T00:00'); s = _w(a, '#sh-end')
        a.yes('That is over 24 hours. Check the times.' in s and 'Fasting can cause headaches, fainting, weakness and dehydration. Talk to ' + who + ' before you fast this long.' in s, s[:300])
        a.tap(css='#en-save'); a.yes("Saved. It doesn't count towards your goals." in a.text(), 'it does not say so'); a.yes(len(_s(a)['fasts']) == 1, 'not saved'); a.tap('Undo'); a.yes(_s(a)['fasts'] == [], 'undo left it')

def running_over_a_day_says_stop_and_doctor(a):
    "A fast running for over a day asked when they ate, and had no word for somebody who had not."
    a.open(_data(run='2026-12-14T08:00')); a.yes(_w(a, '#home-sub') == "Over a day. When did you eat? If you haven't, stop fasting now. If you feel unwell, talk to your GP.", _w(a, '#home-sub')); a.yes(a.count('#week i') == 0, 'a bar in the week')

def after_a_long_fast_the_next_is_not_asked_for(a):
    "Straight after 71 hours it counted down to the next fast."
    a.open(_data([_f('2026-12-12T09:00', '2026-12-15T08:00')])); s = _w(a, '#home'); a.yes('Closes at' not in s and "When you're ready" in s and 'talk to your GP' in _w(a, '#home-sub'), s[:200]); a.wait(2500); a.yes(not a.saved.get('bell'), f"{a.saved.get('bell')}")

def a_source_is_named_for_what_a_long_fast_can_cause(a):
    "The new health line had no page behind it."
    a.open(); _set(a); a.tap(css='#s-src'); a.yes('NCCIH' in _w(a, '#sh-src'), 'no source')

def what_is_half_typed_is_there_after_a_phone_call(a):
    "Leaving with E. while writing the note of a fast lost the note, the face and the time."
    a.open(_data(run='2026-12-14T17:00')); a.tap(css='#go'); a.tap(css='#en-feel [data-f="good"]'); a.type('Slept bad', '#en-note'); a.reopen()
    a.yes(a.count('#sh-end') == 1 and a.js("document.querySelector('#en-note').value") == 'Slept bad' and a.count('#en-feel .on') == 1, 'it is gone')
    a.tap(css='#en-save'); f = _s(a)['fasts']; a.yes(len(f) == 1 and f[0]['note'] == 'Slept bad' and f[0]['feel'] == 'good', f'{f}'); a.reopen(); a.yes(a.count('#sh-end') == 0, 'the sheet came back after it was saved')

def keep_going_does_not_bring_the_sheet_back(a):
    "Guards the one above."
    a.open(_data(run='2026-12-14T17:00')); a.tap(css='#go'); a.type('No', '#en-note'); a.tap('Keep going'); a.reopen(); a.yes(a.count('#sh-end') == 0, 'it opened by itself'); a.tap(css='#go'); a.yes(a.js("document.querySelector('#en-note').value") == '', 'an old note is back')

def adding_a_past_fast_shows_no_trophy_yet(a):
    "The + opened with a trophy over a fast nobody had put in."
    a.open(); _hist(a); a.tap(css='#h-add'); a.yes(a.count('#en-art svg') == 0, 'a trophy')

def the_buttons_stay_while_the_dial_moves_on(a):
    "Every half minute the whole screen was written anew, and a finger on the water button lost its tap."
    a.open(_data(run='2026-12-15T06:00')); a.js("window.__p = document.querySelector('#w-p'), 1"); a.wait(61000); a.yes(a.js("window.__p === document.querySelector('#w-p')"), 'the water button is another one')

def past_midnight_the_water_starts_again(a):
    "Left open over midnight with no fast running, a glass went to the day before."
    a.open(at='2026-12-15T23:58'); a.tap(css='#w-p'); a.hours(.1); a.wait(1500); a.tap(css='#w-p'); a.yes(_s(a)['water'] == {'2026-12-15': 1, '2026-12-16': 1}, f"{_s(a)['water']}")


def a_late_start_is_pulled_round_the_ring(a):
    "Started two hours before they pressed the button: it took a sheet and two wheels to say so (1 January 2027)."
    a.open(_data()); a.tap(css='#go'); a.felt(); a.drag('#dial .knob circle', dx=10, dy=-70, up=False); got = a.felt(); a.yes(got and set(got) == {4}, f'pulling is felt as {got}')
    a.page.mouse.up(); a.wait(900); ago = (a.js('Date.now()') - a.saved['fasting:v1']['run']['s']) / 36e5; a.yes(1 < ago < 7, f'pulled, the fast began {ago:.2f} hours ago')
    a.tap('Undo', wait=900); ago = (a.js('Date.now()') - a.saved['fasting:v1']['run']['s']) / 36e5; a.yes(ago < .02, f'taken back, it began {ago:.2f} hours ago')


def the_ring_is_not_pulled_into_the_fast_before(a):
    "Two fasts at once cannot be."
    a.open(_data([_f('2026-12-14T20:00', '2026-12-15T08:00')]), at='2026-12-15T09:41'); a.tap(css='#go'); a.drag('#dial .knob circle', dx=200, dy=-60)
    a.yes(a.saved['fasting:v1']['run']['s'] >= a.saved['fasting:v1']['fasts'][0]['e'], 'it starts inside the fast before it')
