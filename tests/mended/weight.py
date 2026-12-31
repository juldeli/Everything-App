"""What was mended in Weight in the overnight teardown (30 December 2026). Read tests/mended.py for what `a` can do."""


def _log(a, *rows, **set_):
    return {'weight:v1': {'log': [{'d': d, 'kg': kg, 'note': ''} for d, kg in rows], 'set': {'unit': 'kg', 'hunit': 'cm', 'adult': True, 'h': 178, **set_}}}


def _weigh(a, kg, box='#lg-w'):
    a.tap(css='.ui-screen:not([hidden]) .ui-tabadd'); a.js(f"(() => {{ const i = document.querySelector('{box}'); i.value = '{kg}'; i.dispatchEvent(new Event('input')); }})()"); a.tap(css='#lg-go', wait=1500)


def _line(a): return a.js("document.querySelector('.wt-dn').innerText")
def _up(a, sheet): return a.js(f"!document.querySelector('{sheet}').hidden")


def putting_the_first_weight_right_moves_the_start(a):
    "A first weight of 90 put right to 80 left the goal 67% done, with a medal: the goal kept a copy of it."
    a.open(_log(a, ('2026-12-15', 90))); a.tap(css='#go-goal'); a.type('75', css='#gl-g'); a.tap(css='#gl-save')
    _weigh(a, 80)
    if _up(a, '#sh-ask'): a.tap(css='#ak-ok', wait=1500)
    a.yes('5.0 kg to go' in a.text() and '% there' not in a.text() and not _up(a, '#sh-cel'), 'a mended first weight still counts as weight lost')


def a_goal_saved_before_follows_the_first_weight_too(a):
    "The copy of the first weight inside a goal saved by an older version stayed wrong as well."
    a.open(_log(a, ('2026-12-15', 90), goal=75, start={'d': '2026-12-15', 'kg': 90}, mile=2)); _weigh(a, 80)
    a.yes('5.0 kg to go' in a.text() and '% there' not in a.text(), 'the older goal still starts from the wrong weight')


def a_start_typed_by_hand_is_kept(a):
    "All time said 0.2 when the line above said 9.8: one used the start that was typed, the other the first weigh-in."
    a.open(_log(a, ('2026-12-12', 80.4), ('2026-12-13', 80.4), ('2026-12-14', 80.4), goal=75, start={'d': '2026-09-01', 'kg': 90}))
    a.yes('9.6 kg down' in _line(a), 'the typed start is lost')
    a.yes(a.js("document.querySelector('.wt-chg div:last-child b').innerText") == '−9.6', 'All time is not counted from the same start')


def the_line_says_it_is_the_trend(a):
    "The scale said 74.8, under the goal of 75, and the app 2.3 down and 45% there, with no word that this was the trend."
    a.open(_log(a, *[(f'2026-12-{d:02d}', kg) for d, kg in ((3, 80), (4, 79.4), (5, 79), (6, 78.6), (12, 76), (14, 75), (15, 74.8))], goal=75))
    a.yes(_line(a).startswith('Trend 7'), 'the line does not name the trend'); a.yes('to go on your trend' in a.text(), 'the goal does not name the trend')
    a.yes('Your last weigh-in reached it' in a.text(), 'nothing says that the scale is there already')


def a_number_far_from_the_last_is_asked_about(a):
    "80 typed for 180 was saved without a question."
    a.open({'weight:v1': {'log': [{'d': '2026-12-14', 'kg': 81.647, 'note': ''}], 'set': {'unit': 'lb', 'hunit': 'ft'}}}, us=True); _weigh(a, 80)
    a.yes(len(a.saved['weight:v1']['log']) == 1, 'it was saved unasked'); a.yes('80.0 lb?' in a.text() and 'Yesterday it was 180.0 lb' in a.text(), 'no question')
    a.tap('No, change it'); a.yes(_up(a, '#sh-log'), 'the sheet to change it in is gone')
    a.tap(css='#lg-go'); a.tap('Yes, save it', wait=1200); a.yes(len(a.saved['weight:v1']['log']) == 2, 'yes does not save it')


def a_milestone_won_by_a_slip_is_given_back(a):
    "Two milestones won by a slip stayed marked as won, so the real ones passed without a word."
    a.open({'weight:v1': {**_log(a, ('2026-12-14', 90), ('2026-12-15', 45), goal=75, mile=2)['weight:v1'], 'seenMile': 2}}); _weigh(a, 89.8)
    a.yes(a.saved['weight:v1'].get('seenMile') == 0, 'the milestones are still marked as won')
    # and one that was really won stays won when the trend goes up again (true before too: it guards the mend)
    a.open({'weight:v1': {**_log(a, ('2026-11-01', 80), ('2026-12-10', 77), ('2026-12-14', 79.5), goal=70, mile=2)['weight:v1'], 'seenMile': 1}}); _weigh(a, 79.6)
    a.yes(a.saved['weight:v1'].get('seenMile') == 1, 'a milestone that was won is forgotten')


def the_second_day_says_what_changed(a):
    "On the second day it still said Your first weigh-in."
    a.open(_log(a, ('2026-12-14', 80), ('2026-12-15', 79.4))); a.yes('0.6 kg less than yesterday' in _line(a), f'it says: {_line(a)}')


def no_prediction_is_for_a_day_that_has_gone(a):
    "After a month away a milestone of five days ago was called today, and the goal was still nine days off."
    a.open(_log(a, ('2026-11-10', 80), ('2026-11-14', 79), ('2026-11-16', 78), goal=75, rate='pace')); t = a.text()
    a.yes('Weigh in to see new dates' in t, 'nothing asks for a new weigh-in'); t = a.js("document.querySelector('#pr-k').closest('.wt-card').innerText"); a.yes('Milestone 1' not in t and 'Your goal' not in t, 'dates are still shown')
    a.yes(a.js("document.querySelector('.wt-chg b').innerText") == '–', 'a change in 7 days, with no weigh-in in them')


def predictions_count_from_today(a):
    "Dates were counted from the last weigh-in, so a goal two weeks off after ten days away was four days off."
    a.open(_log(a, ('2026-12-05', 76), goal=75, rate='pace', pace=0.5)); a.yes('29 December' in a.text(), 'the goal is not two weeks from today')


def a_weekly_rate_uses_the_days_it_covers(a):
    "Weighing in once a week at 1 kg less each time said 1.2 kg a week: five weeks of change over four weeks."
    a.open(_log(a, *[(d, 80 - i) for i, d in enumerate(('2026-10-27', '2026-11-03', '2026-11-10', '2026-11-17', '2026-11-24', '2026-12-01', '2026-12-08', '2026-12-15'))])); a.tap(css='#su [data-tab=rp]')
    f = a.js("[...document.querySelectorAll('#rp-body .wt-figs')][0].innerText.split('\\n').filter(Boolean)"); n = lambda k: abs(float(f[f.index(k) + 1].replace('−', '-').split()[0]))
    a.yes(abs(n('Each week, on average') - n('Change') / 5) < 0.06, f'{f}')


def stones_never_say_14_pounds(a):
    "12 st 13.7 lb was written 12st 14."
    kg = (12 * 14 + 13.7) / 2.2046226218
    a.open(_log(a, ('2026-12-14', kg), ('2026-12-15', kg), unit='st')); a.yes('13st 0' in a.text() and '12st 14' not in a.text(), 'stones are rounded after they are split')


def the_chart_in_reports_is_in_stones(a):
    "In stones the side of the Reports chart said 176, 178, 180, and its key named a goal line that was not there."
    a.open(_log(a, ('2026-12-01', 82), ('2026-12-08', 81), ('2026-12-15', 80), unit='st', goal=60)); a.tap(css='#su [data-tab=rp]')
    side = a.js("[...document.querySelectorAll('#rp-chart text[text-anchor=end]')].map(t => t.textContent).filter(t => !/[A-Z]/.test(t))"); a.yes(len(side) > 1 and all(' st ' in t for t in side), f'the side says {side}')
    a.yes(a.count('.wt-key i.dash') == 0 and 'below this chart' in a.text(), 'the key names a line that is not drawn')
    a.open(_log(a, ('2026-12-01', 82), ('2026-12-08', 81), ('2026-12-15', 80), goal=79)); a.tap(css='#su [data-tab=rp]'); a.yes(a.count('.wt-key i.dash') == 1, 'a goal line without its key')


def adding_a_height_says_height_saved(a):
    "Adding a height opened the whole goal sheet, and saving it said Goal removed."
    a.open({'weight:v1': {'log': [{'d': '2026-12-15', 'kg': 80, 'note': ''}], 'set': {'unit': 'kg', 'hunit': 'cm'}}}); a.tap(css='#bmi-h')
    a.yes(a.count('#gl-g') == 0, 'it asks for a goal'); a.tap('18 or over'); a.type('178', css='#gl-cm'); a.tap(css='#gl-save', wait=400)
    a.yes('Height saved' in a.text() and 'Goal removed' not in a.text(), 'it does not say what was done'); a.yes(a.saved['weight:v1']['set']['h'] == 178, 'the height is not kept')


def a_new_height_leaves_the_goal_alone(a):
    "The sheet for a height must keep the goal, its start and its pace, and still never leave a goal under a BMI of 18.5."
    a.open(_log(a, ('2026-12-01', 82), ('2026-12-15', 80), goal=65, pace=0.75, start={'d': '2026-09-01', 'kg': 90})); a.tap(css='#su [data-tab=set]'); a.tap(css='#s-h'); a.yes(a.count('#gl-g') == 0, 'it opens the whole goal')
    a.type('180', css='#gl-cm'); a.tap(css='#gl-save'); s = a.saved['weight:v1']['set']; a.yes((s['h'], s['goal'], s['pace'], s['start']['kg']) == (180, 65, 0.75, 90), f'{s}')
    a.tap(css='#s-h'); a.type('210', css='#gl-cm'); a.tap(css='#gl-save'); a.yes(a.saved['weight:v1']['set']['h'] == 180, 'a goal is now under a BMI of 18.5')


def an_event_asks_for_a_day_after_today(a):
    "An event on a day that has gone said Goal date must be after today."
    a.open(_log(a, ('2026-12-15', 80))); a.tap(css='#ev-add'); a.type('Trip', css='#ev-n'); a.js("document.querySelector('#ev-d').value = '2020-01-01'"); a.tap(css='#ev-save', wait=300); a.yes('Pick a day after today' in a.text(), 'it speaks of a goal')


def the_page_scrolls_from_the_ruler(a):
    "A swipe up that began on the ruler did nothing."
    a.open(_log(a, ('2026-12-15', 80))); a.yes('pan-y' in a.js("getComputedStyle(document.querySelector('#wt-ru')).touchAction"), 'the ruler keeps the swipe')


def an_american_phone_reads_american_health_words(a):
    "An American phone was told what the NHS says, to ask a GP, and its BMI in kilos and metres."
    a.open({'weight:v1': {'log': [{'d': '2026-12-15', 'kg': 81.647, 'note': ''}], 'set': {'unit': 'lb', 'hunit': 'ft', 'adult': True, 'h': 177.8}}}, us=True); t = a.text()
    a.yes('180.0 ÷ 70 ÷ 70 × 703' in t and 'your doctor' in t, 'the sum is not in pounds and inches'); a.tap(css='#go-goal'); t += a.text()
    a.yes('1 to 2 lb a week' in t, 'the pace is not in pounds'); a.yes('NHS' not in t and 'GP' not in t and 'metres' not in t, 'British words are left')


def under_18_is_not_offered_a_goal(a):
    "After Under 18 the first screen still said Set a goal, and marked weight lost as good."
    a.open(_log(a, ('2026-12-01', 60), ('2026-12-08', 58), ('2026-12-15', 57), adult=False)); a.yes('Set a goal' not in a.text(), 'a goal is still offered'); a.yes(a.count('.wt-chg .good') == 0, 'losing weight is marked as good')
    a.tap(css='#su [data-tab=rp]'); a.yes('Longest run down' not in a.text(), 'days of losing weight are counted')


def what_is_not_used_yet_is_one_row(a):
    "Photos and waist, not used yet, filled a screen between the goal and its dates."
    a.open(_log(a, ('2026-12-15', 80), goal=75)); y = a.js("['#pr-k', '#ph-card', '#bd-card'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.top, r.height]; })")
    a.yes(y[0][0] < y[1][0] and y[0][0] < y[2][0], 'they come before the dates'); a.yes(y[1][1] < 90 and y[2][1] < 90, f'they are {y[1][1]} and {y[2][1]} high')


def a_note_stays_with_its_day(a):
    "Going back a day in the weigh-in sheet carried the note of the day that was left."
    a.open({'weight:v1': {'log': [{'d': '2026-12-15', 'kg': 80, 'note': 'ate late'}], 'set': {'unit': 'kg'}}}); a.tap(css='#su .ui-tabadd'); a.tap(css='#lg-prev'); a.yes(a.js("document.querySelector('#lg-note').value") == '', 'the note went along')


def a_week_starts_on_their_first_day(a):
    "Each week in Reports began on Monday on an American phone."
    d = _log(a, ('2026-12-13', 80), ('2026-12-15', 79)); a.open(d, us=True); a.tap(css='#su [data-tab=rp]'); a.yes('Week of 13 Dec' in a.text() and 'Week of 7 Dec' not in a.text(), 'the week does not start on Sunday')
    a.open(d); a.tap(css='#su [data-tab=rp]'); a.yes('Week of 7 Dec' in a.text() and 'Week of 14 Dec' in a.text(), 'the week does not start on Monday')


def american_dates_are_read_month_first(a):
    "Weights brought in on an American phone read 12/10/2026 as 12 October, and dropped 12/13/2026."
    a.open(us=True); a.js("host.importRows = () => Promise.resolve({ rows: [{ date: '12/10/2026', weight: '180' }, { date: '12/13/2026', weight: '179' }] })"); a.tap(css='#su [data-tab=set]'); a.tap(css='#s-imp', wait=900)
    got = sorted(e['d'] for e in a.saved['weight:v1']['log']); a.yes(got == ['2026-12-10', '2026-12-13'], f'the days are {got}')


def _drop(a, row): a.tap(css='#su [data-tab=lb]'); a.tap(row); a.tap(css='#lg-del', wait=900); a.tap(css='#lb [data-tab=su]')
_PAST = (('2026-10-16', 80), ('2026-12-13', 74.8), ('2026-12-14', 74.4), ('2026-12-15', 74.2))


def deleting_the_first_weight_keeps_a_goal_that_was_reached(a):
    "With the goal reached, deleting the first weigh-in made it 0% there, as if the person wanted to gain."
    a.open(_log(a, *_PAST, goal=75, mile=2)); a.yes('Goal reached' in a.text(), 'not reached to begin with')
    _drop(a, '80.0 kg'); a.yes('Goal reached' in a.text() and '0% there' not in a.text(), 'the goal has turned round')
    a.reopen(); a.yes('Goal reached' in a.text(), 'it has turned round when opened again')
    _weigh(a, 74.1); a.yes('Goal reached' in a.text(), 'it turns round at the next weigh-in')


def undo_of_that_delete_leaves_no_start_behind(a):
    "Guards the mend: Undo puts everything back as it was."
    a.open(_log(a, *_PAST, goal=75, mile=2)); a.tap(css='#su [data-tab=lb]'); a.tap('80.0 kg'); a.tap(css='#lg-del', wait=500); a.tap('Undo')
    s = a.saved['weight:v1']; a.yes(not s['set'].get('start') and len(s['log']) == 4, str(s['set']))


def a_slip_that_is_deleted_is_not_the_start(a):
    "Guards the mend: a first weight that was a slip, or one before the goal is reached, goes for good."
    a.open(_log(a, ('2026-12-13', 60), ('2026-12-14', 80), ('2026-12-15', 79.8), goal=75, mile=2)); _drop(a, '60.0 kg')
    a.yes(not a.saved['weight:v1']['set'].get('start') and 'Goal reached' not in a.text(), 'the slip is still the start')
    a.open(_log(a, ('2026-12-13', 82), ('2026-12-14', 80), ('2026-12-15', 79.8), goal=75, mile=2)); _drop(a, '82.0 kg')
    a.yes(not a.saved['weight:v1']['set'].get('start') and '0.2 kg less than yesterday' in _line(a), _line(a))


def a_goal_reached_has_all_its_milestones(a):
    "Goal reached stood over 2 of 3 milestones done."
    a.open(_log(a, *_PAST, goal=75, mile=2)); a.yes('3 of 3 milestones done' in a.text(), 'a milestone is missing')


def a_height_too_tall_for_the_goal_says_so(a):
    "Saving only a height spoke of the lowest goal, with no goal on the sheet."
    a.open(_log(a, ('2026-12-15', 80), goal=65)); a.tap(css='#su [data-tab=set]'); a.tap(css='#s-h'); a.type('210', css='#gl-cm'); a.tap(css='#gl-save', wait=400)
    a.yes('Your goal of 65.0 kg is too low for this height' in a.text(), 'it does not say what is in the way'); a.yes(a.saved['weight:v1']['set']['h'] == 178, 'the height was kept')


def cm_and_ft_stand_in_the_middle_of_their_switch(a):
    "The words cm and ft stood at the top of a switch stretched to the height of its box."
    a.open(_log(a, ('2026-12-15', 80), goal=75)); a.tap(css='#su [data-tab=set]'); a.tap(css='#s-h')
    gap = a.js("(() => { const s = document.querySelector('#gl-hu').getBoundingClientRect(), b = document.querySelector('#gl-hu button').getBoundingClientRect(); return Math.abs((s.top + s.bottom) - (b.top + b.bottom)) / 2; })()"); a.yes(gap < 1.5, f'{gap} points off the middle')


def the_sum_for_bmi_in_pounds_comes_out(a):
    "The height was cut to one decimal, so the sum shown could give another BMI than the one above it."
    a.open({'weight:v1': {'log': [{'d': '2026-12-15', 'kg': 71.8, 'note': ''}], 'set': {'unit': 'lb', 'hunit': 'cm', 'adult': True, 'h': 168}}}, us=True)
    a.yes('25.4' in a.text() and '158.3 ÷ 66.14 ÷ 66.14 × 703' in a.text(), 'the sum does not give the number shown')


# ---------- a week lived with it (30 December 2026, round four) ----------
_THREE = (('2026-12-13', 80), ('2026-12-14', 79.8), ('2026-12-15', 79.6))


def a_flight_west_never_says_minus_one_days(a):
    "Weighed in after midnight, then flown west: Latest -1 days ago, Last time was -1 days ago, and Save today put a second number under it."
    a.open(_log(a, *_THREE[:2], ('2026-12-16', 79.6))); t = a.text(); a.yes('-1 days' not in t and '−1 days' not in t, 'minus one days ago')
    a.yes(a.js("document.querySelector('#wt-save').innerText") == 'Saved', 'the last weigh-in is not taken for the latest'); a.tap(css='#su .ui-tabadd'); a.yes('Edit weight' in a.text(), 'the plus starts a second one')
    a.open(_log(a, *_THREE[:2], ('2026-12-16', 79.6), wday=3)); a.yes('-1 days' not in a.text() and 'Next weigh-in' in a.text(), 'the weekly card is wrong')
    a.open(_log(a, *_THREE[:2], ('2026-12-25', 79.6))); a.yes('-10 days' not in a.text() and a.js("document.querySelector('#wt-save').innerText") == 'Save today', 'a day far ahead, from a clock that was wrong')


def a_weight_half_typed_is_kept(a):
    "A weight and a note half typed were gone after going home or a call."
    a.open(_log(a, *_THREE[:2])); a.tap(css='#su .ui-tabadd'); a.type('79.3', css='#lg-w'); a.type('ate late', css='#lg-note'); a.reopen()
    a.yes(_up(a, '#sh-log') and a.js("[document.querySelector('#lg-w').value, document.querySelector('#lg-note').value].join()") == '79.3,ate late', 'what was typed is gone')
    a.tap(css='#lg-go', wait=1200); a.yes(a.saved['weight:v1']['log'][-1]['kg'] == 79.3, 'it does not save'); a.reopen(); a.yes(not _up(a, '#sh-log'), 'it comes back after Save')
    a.tap(css='#su .ui-tabadd'); a.type('60', css='#lg-w'); a.tap('Cancel'); a.reopen(); a.yes(not _up(a, '#sh-log'), 'it comes back after Cancel')
    a.tap(css='#su .ui-tabadd'); a.type('60', css='#lg-w'); a.days(1); a.yes(not _up(a, '#sh-log'), 'it comes back a day later')


def a_weight_half_typed_in_stones_is_kept(a):
    "The same in two boxes, on a day gone by."
    a.open(_log(a, *_THREE, unit='st')); a.tap(css='#su .ui-tabadd'); a.tap(css='#lg-prev'); a.type('12', css='#lg-st'); a.type('5.5', css='#lg-lb'); a.reopen()
    a.yes(_up(a, '#sh-log') and a.js("[document.querySelector('#lg-st').value, document.querySelector('#lg-lb').value].join()") == '12,5.5' and 'Monday 14 December' in a.text(), 'the stones are gone')


def the_number_box_is_ready_to_type_in(a):
    "Type your weight opened a sheet and then waited for another tap; with no weight yet, plus and minus did nothing."
    a.open(); a.tap('Log your first weight'); a.yes(a.js("document.activeElement.id") in ('lg-st', 'lg-w'), 'the first weigh-in waits for a tap')
    a.js('document.activeElement.blur()'); a.tap(css='#lg-plus'); a.yes(a.js("document.activeElement.id") in ('lg-st', 'lg-w'), 'plus does nothing')
    a.open(_log(a, *_THREE)); a.tap(css='#wt-now'); a.yes(a.js("document.activeElement.id") == 'lg-w', 'a tap on the number does not let it be typed')


def the_first_days_count_what_is_done(a):
    "The first day said 91.4 four times over, 0% there and 0 of 4 milestones done; the first week was four dashes."
    a.open(_log(a, ('2026-12-15', 80), goal=75)); t = a.text(); a.yes('1 of 3 days done' in t and a.count('.wt-ln .wt-miles i.on') == 1, 'the first day is not counted')
    a.yes('0% there' not in t and '0 of' not in t and a.count('.wt-stat div') == 0, 'it starts at nought'); a.yes('Milestone 1 of 3: 78.0 kg, 2.0 kg to go' in t, 'the first milestone is not named')
    a.open(_log(a, *_THREE, goal=75)); a.yes(a.count('.wt-chg') == 0 and a.count('#rc-chart svg') == 1, 'a card of dashes in the first week')
    a.open(_log(a, ('2026-12-08', 80), *_THREE[1:])); a.yes(a.count('.wt-chg') == 1, 'the changes do not come after a week')


def the_next_milestone_is_named(a):
    "It said 1 of 3 milestones done, and never what the next one was."
    a.open(_log(a, ('2026-11-01', 80), ('2026-12-10', 77), ('2026-12-15', 77), goal=75, mile=2)); a.yes('Milestone 2 of 3: 76.0 kg' in a.text(), a.js("document.querySelector('#su-body .wt-bar').parentNode.innerText"))
    a.open(_log(a, ('2026-11-01', 70), ('2026-12-15', 70), goal=73, mile=2, unit='kg')); a.yes('Milestone 1 of 2: 72.0 kg, 2.0 kg to go' in a.text(), 'putting on weight')


def weighing_in_is_asked_for_once(a):
    "Under Save today a card said Time to weigh in, with a second button for the same thing."
    a.open(_log(a, *_THREE[:2])); a.yes('Time to weigh in' not in a.text() and 'Save today' in a.text(), 'it asks twice')
    a.open(_log(a, *_THREE[:2], wday=2)); a.yes('weigh-in day' in a.text(), 'the weekly day is gone')


def the_ruler_stays_put_from_day_to_day(a):
    "Before the day's weigh-in the line above the ruler took two lines, after it one: the ruler jumped."
    top = "document.querySelector('#wt-ru').getBoundingClientRect().top"
    a.open(_log(a, *_THREE)); y = a.js(top); a.open(_log(a, *(('2026-12-%02d' % (int(d[-2:]) - 1), k) for d, k in _THREE))); a.yes(abs(a.js(top) - y) < 1, f'{y} and {a.js(top)}')
    a.open(_log(a, ('2026-12-13', 80), ('2026-12-14', 79.6))); a.yes(abs(a.js(top) - y) < 1 and '0.4 kg less than before' in _line(a), 'it jumps on the third day')
    a.tap(css='#su .ui-tabadd'); a.yes('The same as the day before' in a.text(), 'the sheet says 0.0 kg since the day before')


def another_pace_leaves_the_rest_of_the_page_alone(a):
    "Last 30 days wrote the whole page anew: the photos went blank for a frame, and a number set on the ruler was lost."
    d = _log(a, *_THREE, goal=75); d['weight:v1']['photos'] = [{'id': 'p1', 'd': '2026-12-13', 'pose': 'front', 'img': 'data:image/gif;base64,R0lGODlhAQABAAAAACw='}]
    a.open(d); a.js("window.__i = document.querySelector('#ph-card img')"); a.tap(css='#pr-k [data-v=recent]'); a.yes(a.js('__i.isConnected'), 'the photo was written anew')
    a.yes('Keep logging' in a.text() and a.saved['weight:v1']['set']['rate'] == 'recent', 'the pace did not change'); _weigh(a, 79.5); a.yes(a.js('__i.isConnected'), 'a weigh-in writes the photo anew')


def an_event_opens_after_another_pace(a):
    "Guards the mend: the rows under the switch are new ones and must still open."
    d = _log(a, ('2026-12-01', 81), ('2026-12-08', 80.5), *_THREE, goal=75); d['weight:v1']['events'] = [{'id': 'e1', 'name': 'Trip', 'd': '2027-01-20'}]
    a.open(d); a.tap(css='#pr-k [data-v=overall]'); a.tap(css='[data-ev=e1]'); a.yes(_up(a, '#sh-event') and 'Edit event' in a.text(), 'the event does not open')


def delete_everything_takes_the_height_too(a):
    "Delete everything kept the height."
    a.open(_log(a, *_THREE, goal=75)); a.tap(css='#su [data-tab=set]'); a.tap(css='#s-wipe'); a.tap(css='#ak-ok', wait=900); a.yes(not a.saved['weight:v1']['set'].get('h'), 'the height is still there')
    a.tap('Undo'); a.yes(a.saved['weight:v1']['set']['h'] == 178 and len(a.saved['weight:v1']['log']) == 3, 'Undo does not bring it all back')


def the_new_day_comes_by_itself(a):
    "Left open past midnight it stayed on yesterday, and Saved today stood there on a day with no weigh-in."
    a.open(_log(a, *_THREE), at='2026-12-15T23:58'); a.hours(0.1); a.wait(21000); a.yes('Wednesday 16 December' in a.text() and 'Save today' in a.text(), 'it is still yesterday')
