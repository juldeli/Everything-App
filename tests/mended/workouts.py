import datetime
K = 'workouts:v1'
def _ms(t): return int(datetime.datetime.fromisoformat(t).timestamp() * 1000)
def _w(id, at, ex, mins=60, **k): return {'id': id, 'name': 'Session', 'start': _ms(at), 'end': _ms(at) + mins * 60000, 'note': '', 'rid': None, 'ex': [{'e': e, 'note': '', 'rest': 0, 'sets': [{'t': 'n', 'kg': kg, 'reps': r} for kg, r in sets]} for e, sets in ex], **k}
def _with(log=(), routines=(), **k): return {K: {'log': list(log), 'routines': list(routines), 'custom': {}, 'body': [], **k}}
def _grey(a, x): return a.js("[...document.querySelectorAll('#lv-ex [data-x=\"%d\"] .wo-sr')].map(r => [...r.querySelectorAll('.wo-num')].map(i => i.value || i.placeholder || '').join('x'))" % x)
def _add(a, *ids):
    a.tap(css='#quick', wait=1200)
    for i in ids: a.tap(css=f'#add-list [data-ex="{i}"]')
    a.tap(css='#add-go', wait=1500)
def _put(a, cell, f, v): a.page.locator(f'#lv-ex [data-s="{cell}"][data-f="{f}"]').fill(str(v)); a.wait(100)
def _day(a, k): a.page.locator('#mm-date').fill(k); a.page.locator('#mm-date').dispatch_event('change'); a.wait(200)

def a_second_measurement_the_same_day_adds_to_the_first(a):
    "Waist in the morning and chest in the evening: saving the chest wiped the waist."
    a.open(_with())
    a.js("document.querySelector('#meas-row').click()"); a.wait(700)
    a.tap(css='#ms-add'); a.type('84', css='[data-mm="waist"]'); a.tap(css='#mm-save')
    a.tap(css='#ms-add'); a.type('103', css='[data-mm="chest"]'); a.tap(css='#mm-save')
    m = a.saved[K]['meas']; a.yes(len(m) == 1 and m[0].get('waist') == 84 and m[0].get('chest') == 103, f'saved {m}')

def a_day_keeps_its_own_measurements_when_the_day_is_changed(a):
    "A second save for an earlier day wiped what that day had."
    a.open(_with(meas=[{'d': '2026-12-10', 'waist': 90}]))
    a.js("document.querySelector('#meas-row').click()"); a.wait(700)
    a.tap(css='#ms-add'); a.type('100', css='[data-mm="chest"]'); _day(a, '2026-12-10'); a.tap(css='#mm-save')
    m = a.saved[K]['meas']; a.yes(m == [{'d': '2026-12-10', 'waist': 90, 'chest': 100}], f'saved {m}')

def a_routine_shows_the_weight_and_reps_set_in_it(a):
    "Five sets of 90 x 5 typed into a routine started as 80x8, 82.5x8 and then 90x5."
    r = {'id': 'r1', 'name': 'Five', 'ex': [{'e': 'squat', 'rest': 0, 'at': _ms('2026-12-14T09:00'), 'sets': [{'t': 'n', 'kg': 90, 'reps': 5}] * 5}]}
    a.open(_with([_w('w1', '2026-12-12T10:00', [('squat', [(80, 8), (82.5, 8)])])], [r]))
    a.tap(css='#my-rts [data-rstart]', wait=1200); g = _grey(a, 0); a.yes(g == ['90x5'] * 5, f'it shows {g}')

def a_routine_goes_on_from_the_last_time_it_was_done(a):
    "A plan of 8 reps showed the 5 of another workout; its weight must still follow what was lifted since."
    r = {'id': 'r1', 'name': 'Push', 'ex': [{'e': 'bench_bb', 'rest': 0, 'sets': [{'t': 'n', 'kg': 60, 'reps': 8}] * 2}]}
    a.open(_with([_w('w1', '2026-12-10T10:00', [('bench_bb', [(70, 8), (70, 8)])], rid='r1'), _w('w2', '2026-12-12T10:00', [('bench_bb', [(80, 5), (80, 5)])])], [r]))
    a.tap(css='#my-rts [data-rstart]', wait=1200); g = _grey(a, 0); a.yes(g == ['70x8'] * 2, f'it shows {g}')

def a_workout_left_running_ends_at_its_last_set(a):
    "Left open overnight it was saved as 24 hours, and nothing could put it right."
    a.open(_with()); _add(a, 'bench_bb'); _put(a, '0:0', 'kg', 60); _put(a, '0:0', 'reps', 8)
    a.hours(.5); a.tap(css='#lv-ex .wo-chk[data-done="0:0"]'); a.days(1)
    a.yes('Is this workout over?' in a.text(), 'it does not ask about a workout left open since yesterday')
    if a.count('#cf-ok'): a.tap(css='#cf-ok', wait=1200)
    else: a.tap(css='#lv-finish'); a.tap(css='#cf-ok', wait=1200)
    a.tap(css='#sv-go', wait=1500); w = a.saved[K]['log'][0]; m = (w['end'] - w['start']) / 60000; a.yes(29 <= m <= 33, f'saved as {m} minutes')

def carrying_on_the_next_day_does_not_count_the_night(a):
    "A workout carried on the next day counted the hours in between."
    a.open(_with()); _add(a, 'bench_bb'); _put(a, '0:0', 'kg', 60); _put(a, '0:0', 'reps', 8); a.tap(css='#lv-ex .wo-chk[data-done="0:0"]'); a.days(1)
    a.tap('No, carry on', wait=1000); s = a.saved[K]['active']['start']; a.yes(s > _ms('2026-12-16T09:00'), 'the clock still counts from yesterday')

def the_day_and_length_of_a_past_workout_can_be_put_right(a):
    "Edit workout had no day, time or length to change."
    a.open(_with([_w('w1', '2026-12-12T10:00', [('squat', [(80, 8)])], mins=1440)]))
    a.tap(css='.ui-tab[data-tab="hist"]'); a.tap(css='#hist-list [data-w]'); a.tap(css='#wd-more'); a.tap('Edit workout', wait=1000); a.tap(css='#lv-finish', wait=900)
    a.page.locator('#sv-len').fill('55', timeout=2000); a.page.locator('#sv-d').fill('2026-12-11'); a.tap(css='#sv-go', wait=1500)
    w = a.saved[K]['log'][0]; a.yes(w['start'] == _ms('2026-12-11T10:00') and w['end'] - w['start'] == 55 * 60000, f'saved {w["start"]} to {w["end"]}')

def the_next_set_starts_from_the_one_just_done(a):
    "After set 1 of a new exercise, set 2 was blank and everything was typed again."
    a.open(_with()); _add(a, 'bench_bb'); _put(a, '0:0', 'kg', 60); _put(a, '0:0', 'reps', 8); a.tap(css='#lv-ex .wo-chk[data-done="0:0"]')
    g = _grey(a, 0); a.yes(g == ['60x8'] * 3, f'the sets are {g}')
    a.tap(css='#lv-now [data-done]'); s = a.saved[K]['active']['ex'][0]['sets'][1]; a.yes(s['done'] and s['kg'] == 60 and s['reps'] == 8, 'one tap does not finish set 2')

def the_first_exercise_added_is_in_view(a):
    "The page slid to the very end: the name and the large numbers of the first exercise were off the top."
    a.open(_with(), h=600); _add(a, 'bench_bb', 'squat')
    a.yes(a.js("document.querySelector('#lv-scroll').scrollTop") < 5, 'the page is scrolled past the first exercise')

def the_large_number_opens_the_keyboard(a):
    "A tap on the largest number on the screen did nothing."
    a.open(_with()); _add(a, 'bench_bb'); a.tap(css='.wo-big b')
    a.yes(a.js("document.activeElement.matches('[data-s=\"0:0\"][data-f=\"kg\"]')"), 'the cursor is not in the weight of set 1')

def a_beginner_is_offered_the_usual_exercises(a):
    "Build a workout gave a beginner burpees for the chest, and said the weights were where they left off."
    a.open(_with()); a.tap(css='#build-go', wait=1000); t = a.js("document.querySelector('#bd-body').innerText")
    a.yes('Bench Press (Barbell)' in t and 'Burpee' not in t, 'the chest exercise is not a press'); a.yes('left off' not in t, 'it says "where you left off" to somebody with no log')

def changes_to_a_past_workout_are_never_dropped_in_silence(a):
    "The arrow, and going home, threw away a half-made change without a word."
    a.open(_with([_w('w1', '2026-12-12T10:00', [('squat', [(80, 8)])])]))
    a.tap(css='.ui-tab[data-tab="hist"]'); a.tap(css='#hist-list [data-w]'); a.tap(css='#wd-more'); a.tap('Edit workout', wait=1000); _put(a, '0:0', 'kg', 65)
    a.tap(css='#lv-min'); a.yes('Leave without saving?' in a.text(), 'it does not ask')
    a.reopen(); a.yes(a.count('#live.is-open') == 1 and _grey(a, 0) == ['65x8'], 'the change is not there after going home and back')

def a_half_made_routine_is_kept(a):
    "New routine: Cancel, or going home, threw the whole routine away without a word."
    a.open(_with()); a.js("document.querySelector('#new-rt').click()"); a.wait(700); a.type('Leg day', css='#rt-name'); a.tap(css='#rt-cancel')
    a.yes('Leave without saving?' in a.text(), 'it does not ask'); a.reopen(); a.yes(a.js("document.querySelector('#rt-name').value") == 'Leg day', 'it is gone after going home')
    a.tap(css='#rt-cancel'); a.tap('Leave without saving', wait=1000); a.reopen(); a.yes(a.count('#rt') == 0, 'a routine thrown away came back')

def the_rest_bar_is_out_of_sight_when_shut_and_while_typing(a):
    "Its top edge showed along the bottom of every workout, and it lay over the sets being typed."
    a.open(_with()); _add(a, 'bench_bb'); seen = "getComputedStyle(document.querySelector('#lv-rest')).visibility"
    a.yes(a.js(seen) == 'hidden', 'it is still there when shut')
    _put(a, '0:0', 'kg', 60); _put(a, '0:0', 'reps', 8); a.tap(css='#lv-ex .wo-chk[data-done="0:0"]'); a.yes(a.js(seen) == 'visible', 'it does not open')
    a.js("document.documentElement.classList.add('kb')"); a.page.wait_for_timeout(300); a.yes(a.js(seen) == 'hidden', 'it covers the sets above the keyboard')

def another_exercise_does_not_keep_the_old_weight(a):
    "62.5 kg typed for the bench stayed as the weight of a lateral raise."
    a.open(_with()); _add(a, 'bench_bb'); _put(a, '0:0', 'kg', 62.5); a.tap(css='#lv-ex [data-xmore="0"]'); a.tap('Replace exercise', wait=1000)
    a.tap(css='#add-list [data-ex="lateral"]', wait=1000); g = _grey(a, 0); a.yes(a.saved[K]['active']['ex'][0]['e'] == 'lateral' and '62.5' not in str(g), f'it shows {g}')

def the_average_starts_with_their_first_week(a):
    "Two workouts a week for three weeks said Average 0.5: it counted nine weeks before the first."
    a.open(_with([_w(f'w{i}', d + 'T10:00', [('squat', [(80, 8)])]) for i, d in enumerate(('2026-11-30', '2026-12-02', '2026-12-07', '2026-12-09', '2026-12-14', '2026-12-15'))], []), at='2026-12-15T12:00')
    a.tap(css='.ui-tab[data-tab="prog"]'); t = a.js("document.querySelector('#p-avg').textContent"); a.yes(t == 'Average 2', f'it says {t}')

def pull_ups_are_found_however_they_are_spelt(a):
    "'pullup' found nothing, and a pull-up could not carry added weight."
    a.open(_with()); a.tap(css='#quick', wait=1200)
    for q in ('pullup', 'pull ups', 'weighted pull'):
        a.page.locator('#add-q').fill(q); a.wait(300); a.yes('Weighted Pull-up' in a.js("document.querySelector('#add-list').innerText"), f'"{q}" does not find the weighted pull-up')

def the_one_rep_max_stops_where_its_sum_does(a):
    "The reps went on to 20 while the answer stood still after 12."
    a.open(_with()); a.js("document.querySelector('#p-1rm').click()"); a.wait(600); a.type('60', css='#rm-kg')
    a.js("(() => { for (let i = 0; i < 20; i++) document.querySelector('#rm-up').click(); })()"); a.yes(a.js("document.querySelector('#rm-r').textContent") == '12', 'the reps go past 12')

def an_older_workout_left_running_asks_how_long_it_was(a):
    "A workout begun before ticks had a time, and left overnight, was saved as 24 hours without a question."
    A = {'id': 'w', 'name': '', 'start': _ms('2026-12-14T09:00'), 'rid': None, 'note': '', 'rest': None, 'ex': [{'e': 'bench_bb', 'rest': 0, 'note': '', 'sets': [{'t': 'n', 'kg': 60, 'reps': 8, 'done': True}]}]}
    a.open(_with(active=A)); a.wait(900); a.yes('Is this workout over?' in a.text() and 'You started it yesterday' in a.text(), 'nobody asks')
    a.tap('Yes, save it', wait=1200); a.tap(css='#sv-go', wait=900); a.yes(not a.saved[K]['log'], 'it is saved without a length')
    a.page.locator('#sv-len').fill('50'); a.tap(css='#sv-go', wait=1500); w = a.saved[K]['log']; a.yes(w and w[0]['end'] - w[0]['start'] == 50 * 60000 and w[0]['start'] == A['start'], f'saved {w}')
    a.open(_with(active=A)); a.wait(900); a.tap('No, carry on', wait=900); a.yes(a.saved[K]['active']['start'] > _ms('2026-12-15T09:00'), 'carrying on counts the night')


# 30 December 2026, third round: a week with it
def _home(n=2, k=12): return _w(f'h{n}{k}', '2026-12-10T10:00', [('pushup', [(None, k)] * n)], mins=20, rid='r1')
def _rt(id, name, *ex): return {'id': id, 'name': name, 'ex': [{'e': e, 'rest': 90, 'sets': [{'t': 'n', 'reps': 12}] * 2} for e in ex]}
def the_next_routine_is_one_tap_from_the_first_screen(a):
    "The routines were below the first screen, and What to train next never named one: it was a scroll and a search every time."
    R = [_rt('r1', 'Push', 'pushup'), _rt('r2', 'Pull', 'pullup'), _rt('r3', 'Legs', 'air_squat')]
    a.open(_with([_w('w1', '2026-12-14T10:00', [('pullup', [(None, 5)])], rid='r2')], R)); t = a.js("document.querySelector('#ready').innerText")
    a.yes('Legs' in t and 'You did Pull yesterday.' in t, f'it says {t}'); a.tap(css='#ready-go', wait=1200); a.yes(a.saved[K]['active']['rid'] == 'r3', 'it starts another one')
    a.open(_with([_w('w1', '2026-12-14T10:00', [('air_squat', [(None, 5)])], rid='r3')], R)); a.yes('Push' in a.js("document.querySelector('#ready h3').innerText"), 'after the last comes the first')
    a.open(_with([_w('w1', '2026-10-01T10:00', [('pushup', [(None, 5)])], rid='r1')], R[:1])); a.yes('You last did it on 1 Oct 2026.' in a.text(), 'an old day is not said well')
    a.open(_with([_w('w1', '2026-12-14T10:00', [('pushup', [(None, 5)])], rid='gone')], R)); a.yes('Push' in a.js("document.querySelector('#ready h3').innerText"), 'a routine since deleted breaks it')

def the_end_of_a_workout_offers_to_finish(a):
    "After the very last set a rest began for nothing, and the large button said Add exercises."
    a.open(_with(routines=[_rt('r1', 'Push', 'pushup')])); a.tap(css='#my-rts [data-rstart]', wait=1200); a.tap(css='#lv-now [data-done]')
    a.yes(a.saved[K]['active']['rest'] and not a.count('#lv-end'), 'no rest after the first set, or it is over too soon')
    a.tap(css='#lv-now [data-done]'); a.yes(not a.saved[K]['active']['rest'], 'a rest starts after the last set'); a.yes(a.count('#lv-end') == 1, 'nothing offers to finish')
    a.tap(css='#lv-ex .wo-chk[data-done="0:1"]'); a.yes(a.count('#lv-end') == 0, 'it still offers to finish with a set open')
    a.tap(css='#lv-now [data-done]'); a.tap(css='#lv-end'); a.tap(css='#sv-go', wait=1500); a.yes(len(a.saved[K]['log']) == 1, 'it is not saved')

def a_workout_without_weights_counts_reps(a):
    "Press-ups at home were 0 kg lifted, on five screens, and never set beside last time."
    a.open(_with([_home()], [_rt('r1', 'Home', 'pushup')])); a.tap(css='#my-rts [data-rstart]', wait=1200)
    for _ in (1, 2): a.tap(css='#lv-now [data-step="reps:1"]'); a.tap(css='#lv-now [data-done]')
    a.yes('0 kg' not in a.js("document.querySelector('#lv-stats').innerText") and '26' in a.js("document.querySelector('#lv-stats').innerText"), 'the workout still says 0 kg')
    a.tap(css='#lv-finish'); a.yes('26' in a.js("document.querySelector('#sv-figs').innerText"), 'nor when it is saved'); a.tap(css='#sv-go', wait=1500)
    t = a.js("document.querySelector('#done-body').innerText"); a.yes('0kg' not in t.replace(' ', '') and '2 more reps than last time' in t, f'at the end it says {t[:200]}'); a.tap(css='#done-ok'); a.yes('2 sets' in a.js("document.querySelector('#week').innerText"), 'the week says 0 kg lifted')
    a.open(_with([_w('w1', '2026-12-14T10:00', [('squat', [(80, 8)]), ('pushup', [(None, 10)])])])); a.yes('640 kg lifted' in a.text(), 'a workout with weights lost its weight')
    a.open(_with([{**_w('w1', '2026-12-14T10:00', []), 'ex': [{'e': 'run', 'note': '', 'rest': 0, 'sets': [{'t': 'n', 'km': 5, 'sec': 1500}]}]}])); a.tap(css='.ui-tab[data-tab="hist"]'); a.tap(css='#hist-list [data-w]'); t = a.js("document.querySelector('#wd-body .wo-figs').innerText"); a.yes('Distance' in t and '3.11' in t, f'a run says {t}')

def an_american_week_starts_on_sunday(a):
    "Weeks ran Monday to Sunday on an American phone, so Sunday's workout was in the week before."
    log = [_w('w1', '2026-12-13T10:00', [('squat', [(80, 8)])])]
    a.open(_with(log), us=True); t = a.js("document.querySelector('.wo-days').innerText.replace(/\\s/g, '')"); a.yes(t == 'SMTWTFS', f'the days are {t}'); a.yes('1' in a.js("document.querySelector('#week strong').innerText") and a.js("document.querySelectorAll('.wo-day')[0].classList.contains('on')"), "Sunday's workout is not in this week")
    a.open(_with(log)); a.yes(a.js("document.querySelector('.wo-days').innerText.replace(/\\s/g, '')") == 'MTWTFSS' and 'goal' in a.js("document.querySelector('#week').innerText"), 'a British week has changed')

def a_night_is_not_counted_when_the_question_is_swiped_away(a):
    "Swipe 'Is this workout over?' away the next day, tick another set and finish: the night was in the minutes."
    a.open(_with()); _add(a, 'bench_bb'); _put(a, '0:0', 'kg', 60); _put(a, '0:0', 'reps', 8); a.hours(.25); a.tap(css='#lv-ex .wo-chk[data-done="0:0"]'); a.days(1); a.wait(600)
    a.js("UI.close('sh-confirm')"); a.wait(700); a.tap(css='#lv-ex .wo-chk[data-done="0:1"]'); a.tap(css='#lv-finish'); a.tap(css='#cf-ok', wait=1200)
    m = float(a.js("document.querySelector('#sv-len').value")); a.yes(14 <= m <= 18, f'it says {m} minutes')

def a_rest_that_ended_days_ago_says_nothing(a):
    "Two days later it opened with 'Rest is over. Start your next set'."
    a.open(_with()); _add(a, 'bench_bb'); _put(a, '0:0', 'kg', 60); _put(a, '0:0', 'reps', 8); a.tap(css='#lv-ex .wo-chk[data-done="0:0"]'); a.days(2); a.yes('Rest is over' not in a.text(), 'it still says so')
    a.open(_with()); _add(a, 'bench_bb'); _put(a, '0:0', 'kg', 60); _put(a, '0:0', 'reps', 8); a.tap(css='#lv-ex .wo-chk[data-done="0:0"]'); a.page.clock.run_for(121000); a.yes('Rest is over' in a.text(), 'a rest just over is not said')

def what_is_half_typed_is_there_after_a_call(a):
    "A note about the workout, and a time not yet left, were gone after going home and back."
    a.open(_with()); _add(a, 'plank'); a.type('130', css='#lv-ex [data-s="0:0"][data-f="sec"]'); a.reopen(); a.yes(_grey(a, 0)[0] == '1:30', f'the time is {_grey(a, 0)}')
    a.tap(css='#lv-ex .wo-chk[data-done="0:0"]'); a.tap(css='#lv-finish'); a.tap(css='#cf-ok', wait=1200); a.type('Knee was sore', css='#sv-note'); a.reopen(); a.tap(css='#lv-finish'); a.tap(css='#cf-ok', wait=1200)
    a.yes(a.js("document.querySelector('#sv-note').value") == 'Knee was sore', 'the note is gone'); a.tap(css='#sv-go', wait=1500); a.yes(a.saved[K]['log'][0]['note'] == 'Knee was sore' and a.saved[K]['log'][0]['ex'][0]['sets'][0]['sec'] == 90, 'it is not saved with them')

def finish_is_on_the_screen_with_a_long_name(a):
    "A routine with a long name pushed Finish off the side of the phone."
    a.open(_with(routines=[_rt('r1', 'Wednesday back and biceps with Christoph', 'pullup')]), w=375, h=667); a.tap(css='#my-rts [data-rstart]', wait=1200)
    r = a.js("document.querySelector('#lv-finish').getBoundingClientRect().right"); a.yes(r <= 375, f'Finish ends at {r:.0f} of 375')

def _who(a, who, data):
    a.open(data); a.page.add_init_script("new MutationObserver((m, o) => { const e = document.documentElement; if (e) { e.setAttribute('data-who', '%s'); o.disconnect(); } }).observe(document, { childList: true })" % who); a.page.reload(); a.wait(900)

def _prog(a): a.js("[...document.querySelectorAll('.ui-screen:not([hidden]) [data-tab=prog]')].pop().click()"); a.wait(700)

def nobody_under_18_is_asked_for_their_weight(a):
    "Somebody of 13 was asked to log their body weight and measure their waist."
    seen = "['#log-weight', '#p-weight', '#meas-row'].map(q => { const e = document.querySelector(q); let n = e; while (n && n.id !== 'prog' && !n.classList.contains('ui-screen')) { if (n.hidden) return false; n = n.parentNode; } return true; })"
    _who(a, 'grown', None); _prog(a); a.yes(a.js(seen) == [True, True, True], f'grown: {a.js(seen)}'); _who(a, 'young', None); _prog(a); a.yes(a.js(seen) == [False, False, False], f'young: {a.js(seen)}')


def an_exercise_is_carried_and_a_weight_is_pulled(a):
    "Move up, in a menu, was one place at a time, and from 20 to 60 kilos sixteen taps (1 January 2027)."
    a.open(_with(routines=[_rt('r1', 'Push', 'pushup', 'bench', 'squat')])); a.tap(css='#my-rts [data-rstart]', wait=1200); o = lambda: [x['e'] for x in a.js("__kept['%s'].active.ex" % K)]
    a.yes(o() == ['pushup', 'bench', 'squat'], str(o())); a.carry('#lv-ex [data-x="2"] .wo-xname', '#lv-ex [data-x="1"] .wo-xh'); a.yes(o() == ['pushup', 'squat', 'bench'], f'carried up one it is {o()}'); a.tap('Undo'); a.yes(o() == ['pushup', 'bench', 'squat'], f'after Undo it is {o()}')
    n = lambda: a.js("parseFloat(document.querySelector('#lv-now [data-type]').firstChild.nodeValue)"); was = n(); a.drag('#lv-now [data-type]', dx=40); a.yes(n() == was + 3, f'pulled three steps, {was} became {n()}'); a.tap(css='#lv-now [data-done]')
    a.yes(a.js("__kept['%s'].active.ex[0].sets[0].reps" % K) == was + 3, 'what was pulled is not what is kept')
