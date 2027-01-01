"""Savings: what was mended on 30 December 2026."""


def _goal(i, name, target, pays=(), **k):
    g = {'id': i, 'name': name, 'pic': 'star', 'col': '#2f6fd6', 'target': target, 'date': None, 'freq': 'week', 'how': None, 'start': '2026-12-15',
         'pays': [dict({'id': f'{i}p{n}', 'note': ''}, **p) for n, p in enumerate(pays)]}
    g.update(k); return g


def _save(*goals, **s): return {'savings:v1': {'set': dict({'cur': '£', 'fin': True, 'lay': 'list', 'sort': 'date'}, **s), 'goals': list(goals)}}


def _goals(a): return {g['name']: g for g in a.saved['savings:v1']['goals']}


def _sum(a, name): return round(sum(p['v'] for p in _goals(a)[name]['pays']), 2)


def _open(a, i): return a.tap(css=f'.sv-g[data-g="{i}"]')


def _undo(a): return a.tap(css='.ui-toast button')


def _delete(a, i): return a.js(f"document.querySelector('[data-pay=\"{i}\"] .ui-swipe-act').click()"), a.wait(500)


def _new(a, name, target, first=None, date=None):
    a.tap(css='#h-add'); a.type(name, css='#gf-name'); a.type(target, css='#gf-target')
    if date: a.tap('By a date'); a.js(f"(() => {{ const d = document.querySelector('#gf-date'); d.value = '{date}'; d.dispatchEvent(new Event('change')); }})()"); a.wait(200)
    if first: a.type(first, css='#gf-first')
    a.tap(css='#gf-save')


def a_move_deleted_from_one_goal_goes_from_both(a):
    "Deleting one half of a move left the other half: £300 became £350."
    a.open(_save(_goal('a', 'Aa', 500, [{'d': '2026-12-10', 'v': 200}]), _goal('b', 'Bb', 500, [{'d': '2026-12-10', 'v': 100}])))
    _open(a, 'a'); a.tap('Take out'); a.type('50', css='#mf-v'); a.tap('To another goal'); a.tap(css='#mf-save')
    a.yes((_sum(a, 'Aa'), _sum(a, 'Bb')) == (150, 150), 'the move itself went wrong')
    _delete(a, _goals(a)['Aa']['pays'][-1]['id'])
    a.yes((_sum(a, 'Aa'), _sum(a, 'Bb')) == (200, 100), f"after the delete: {_sum(a, 'Aa')} and {_sum(a, 'Bb')}")
    _undo(a); a.wait(300); a.yes((_sum(a, 'Aa'), _sum(a, 'Bb')) == (150, 150), 'Undo did not bring both halves back')


def a_move_from_before_the_mend_is_known_too(a):
    "Moves saved before 30 December 2026 have no shared mark, so their halves are found by day and amount."
    a.open(_save(_goal('a', 'Aa', 500, [{'d': '2026-12-10', 'v': 200}, {'d': '2026-12-11', 'v': -50, 'k': 'move', 'note': 'To Bb'}]), _goal('b', 'Bb', 500, [{'d': '2026-12-10', 'v': 100}, {'d': '2026-12-11', 'v': 50, 'k': 'move', 'note': 'From Aa'}])))
    _open(a, 'b'); _delete(a, 'bp1'); a.yes((_sum(a, 'Aa'), _sum(a, 'Bb')) == (200, 100), 'only one half went')


def weeks_paid_in_full_stay_done_after_a_missed_one(a):
    "Two missed weeks turned three paid ones into 0 of 5 done: old weeks were held against the new, bigger amount."
    a.open(_save(_goal('a', 'Trip', 1000, [{'d': d, 'v': 100} for d in ('2026-12-15', '2026-12-22', '2026-12-29')], how='date', date='2027-02-23')), at='2027-01-19T09:41')
    _open(a, 'a'); t = a.text(); a.yes('3 of 5 done so far' in t, 'not 3 of 5'); a.yes('£140' in t, 'the weeks to come do not ask £140')


def a_new_plan_does_not_judge_the_weeks_before_it(a):
    "Raising the target turned paid weeks to not done."
    a.open(_save(_goal('a', 'Trip', 1000, [{'d': '2026-12-15', 'v': 100}, {'d': '2026-12-22', 'v': 100}], how='date', date='2027-02-23')), at='2026-12-29T09:41')
    _open(a, 'a'); a.tap('Edit'); a.js("(() => { const e = document.querySelector('#gf-target'); e.value = '3000'; e.dispatchEvent(new Event('input')); })()"); a.tap(css='#gf-save')
    t = a.text(); a.yes('2 of 2 done so far' in t, 'the two paid weeks are not done'); a.yes('£350' in t, 'the new plan does not ask £350 a week')


def this_week_asks_the_same_before_and_after_a_part_payment(a):
    "The amount for the week was worked out again after each payment, so half paid it asked for another sum."
    a.open(); _new(a, 'Trip', 1000, date='2027-02-23'); a.tap(css='#gl [data-back]'); a.tap(css='#fr-other'); a.type('50', css='#mf-v'); a.tap(css='#mf-save')
    a.yes('£50 in so far' in a.text() and 'Put in £50\n' in a.text() + '\n', 'half paid, it does not ask for the other £50')


def one_tap_after_typing_picks_monthly(a):
    "The first tap after typing the amount of a regular payment was lost, so Monthly stayed Weekly."
    a.open(_save(_goal('a', 'Rent pot', 5000))); _open(a, 'a'); a.tap(css='#gl-reg'); a.type('100', css='#rg-v')
    b = a.page.locator('#rg-every [data-v="month"]').bounding_box(); a.page.mouse.click(b['x'] + 30, b['y'] + 15); a.wait(300)
    a.yes(a.js("document.querySelector('#rg-every .on').textContent") == 'Monthly', 'one tap did not pick Monthly')


def the_first_payment_makes_no_guess_about_the_end(a):
    "£50 on the first day said At this pace: Oct 2030."
    a.open(); _new(a, 'A car', 1200); a.tap(css='#gl [data-back]'); a.tap(css='[data-am="50"]'); a.tap(css='#fr-go')
    a.yes('At this pace' not in a.text(), 'a guess after one payment'); a.yes('£1,150 to go' in a.text(), 'it does not say what is left')


def the_pace_is_counted_over_the_days_there_were(a):
    "The pace was always divided by 60 days, however new the goal."
    a.open(_save(_goal('a', 'A car', 1000, [{'d': '2026-12-15', 'v': 100}, {'d': '2026-12-29', 'v': 100}])), at='2027-01-04T09:41')
    a.yes('At this pace: Mar 2027' in a.text(), 'four weeks to £200 of £1,000 is March, not later')


def money_already_there_is_not_this_month(a):
    "£500 already put aside counted as saved this week and this month, and ticked the week."
    a.open(); _new(a, 'Trip', 1000, first='500', date='2027-02-23'); a.tap(css='#gl [data-back]'); t = a.text()
    a.yes('Nothing in yet this month' in t, 'it counts as this month'); a.yes('£50.00 to put in' in t, 'this week does not ask for £50'); a.yes('£500' in t, 'it is not in the goal')
    a.open(_save(_goal('a', 'Trip', 1000, [{'d': '2026-12-15', 'v': 500, 'note': 'Already put aside'}]))); a.yes('Nothing in yet this month' in a.text(), 'one saved before the mend still counts')


def the_big_button_offers_what_the_week_needs(a):
    "The button always said £10, whatever the plan."
    a.open('demo'); a.yes(a.js("document.querySelector('#fr-go').textContent") == 'Put in £39.65', 'it does not offer £39.65')
    a.tap(css='#fr-go'); a.yes('Summer in Portugal\nby' not in a.text(), 'the week still asks after it was paid')
    a.open(_save(_goal('a', 'Hat', 60, [{'d': '2026-12-10', 'v': 48}]))); a.yes(a.count('[data-am="50"]') == 0 and a.count('[data-am="12"]') == 1, '£50 is offered where £12 is left')


def another_amount_can_be_typed_from_the_front(a):
    "There was no way to put in another amount from the first screen."
    a.open(_save(_goal('a', 'Hat', 600))); a.tap('Other'); a.yes(a.count('#mf-v') == 1, 'no box for the amount')


def a_tapped_payment_opens_to_be_changed(a):
    "A wrong payment could only be deleted and typed again."
    a.open(_save(_goal('a', 'Hat', 600, [{'d': '2026-12-10', 'v': 48}]))); _open(a, 'a'); a.tap(css='[data-pay="ap0"] .sv-hr'); a.type('84', css='#mf-v'); a.tap(css='#mf-save')
    a.yes(_sum(a, 'Hat') == 84, f"it holds {_sum(a, 'Hat')}"); _undo(a); a.wait(300); a.yes(_sum(a, 'Hat') == 48, 'Undo did not put it back')


def a_changed_move_changes_on_both_sides(a):
    "Both halves of a move are one thing."
    a.open(_save(_goal('a', 'Aa', 500, [{'d': '2026-12-10', 'v': 200}, {'d': '2026-12-11', 'v': -50, 'k': 'move', 'note': 'To Bb', 'mv': 'm'}]), _goal('b', 'Bb', 500, [{'d': '2026-12-11', 'v': 50, 'k': 'move', 'note': 'From Aa', 'mv': 'm'}])))
    _open(a, 'a'); a.tap(css='[data-pay="ap1"] .sv-hr'); a.type('80', css='#mf-v'); a.tap(css='#mf-save'); a.yes((_sum(a, 'Aa'), _sum(a, 'Bb')) == (120, 80), 'the two goals do not agree')


def money_added_can_be_undone(a):
    "Add money, Take out and envelopes gave no Undo."
    a.open(_save(_goal('a', 'Hat', 600))); _open(a, 'a'); a.tap('Add money'); a.type('40', css='#mf-v'); a.tap(css='#mf-save'); a.yes(_sum(a, 'Hat') == 40, 'not added'); _undo(a); a.wait(300); a.yes(_sum(a, 'Hat') == 0, 'Undo did not take it out')


def a_goal_finished_by_mistake_can_be_undone(a):
    "The payment that finished a goal had no Undo, and the regular payment stayed stopped."
    a.open(_save(_goal('a', 'Trainers', 60, [{'d': '2026-12-10', 'v': 55}], reg={'v': 5, 'every': 'week', 'next': '2026-12-18', 'on': True})))
    _open(a, 'a'); a.tap('Add money'); a.type('50', css='#mf-v'); a.tap(css='#mf-save'); a.yes('Goal reached' in a.text(), 'no party'); a.tap(css='#yy-undo')
    g = _goals(a)['Trainers']; a.yes(_sum(a, 'Trainers') == 55 and g['reg']['on'] and not g.get('fin'), 'not as it was')


def deleting_the_payment_that_finished_it_starts_the_regular_one_again(a):
    "The regular payment stayed paused after the wrong payment was deleted."
    a.open(_save(_goal('a', 'Trainers', 60, [{'d': '2026-12-10', 'v': 55}], reg={'v': 5, 'every': 'week', 'next': '2026-12-18', 'on': True})))
    _open(a, 'a'); a.tap('Add money'); a.type('50', css='#mf-v'); a.tap(css='#mf-save'); a.tap('Done'); _delete(a, _goals(a)['Trainers']['pays'][-1]['id'])
    a.yes(_goals(a)['Trainers']['reg']['on'], 'still paused'); a.yes('Next on Fri' in a.text(), 'the page does not say when')


def the_cursor_stays_in_the_box_being_used(a):
    "0.7 seconds after the target was changed the form was drawn again and the cursor jumped back into it."
    a.open(); a.tap(css='#h-add'); a.type('Trip', css='#gf-name'); a.tap('So much each time'); a.type('900', css='#gf-target'); a.page.locator('#gf-each').click(); a.wait(900); a.page.keyboard.type('30'); a.wait(900)
    a.yes(a.js("document.activeElement.id + document.querySelector('#gf-target').value + '/' + document.querySelector('#gf-each').value") == 'gf-each900/30', 'what was typed went into the target'); a.yes('You’ll get there by' in a.text(), 'the line below does not follow')


def envelopes_are_big_enough_and_their_numbers_clear(a):
    "100 envelopes 27 points wide, each number across the lines of the drawing."
    a.open(_save(_goal('a', '100 envelopes', 5050, [{'d': '2026-12-10', 'v': 7, 'n': 7}], kind='env', envN=100, step=1))); _open(a, 'a')
    a.yes(a.js("(() => { const e = document.querySelector('.sv-env').getBoundingClientRect(); return e.width >= 40 && e.height >= 44; })()"), 'too small to tap')
    a.yes(a.js("(() => { const b = document.querySelector('.sv-env b').getBoundingClientRect(), p = document.querySelector('.sv-env path').getBoundingClientRect(); return b.top + 2 >= p.bottom; })()"), 'the number is on the lines')


def an_american_phone_reads_no_pounds_or_pence(a):
    "pounds, 1p, standing order and British ISAs on an American phone."
    a.open(us=True); t = a.text(); a.tap('100 envelopes'); t += a.text(); a.tap(css='[data-ck="p365"]'); t += a.text(); a.tap(css='#sh-chal [data-close]')
    _new(a, 'A house', 1000); t += a.text(); a.tap('Edit'); t += a.text()
    for w in ('pound', 'pence', '1p', '£', 'ISA', 'Current account', 'standing order', 'ortnight', 'olour'): a.yes(w not in t, f'it says {w}')


def the_31st_comes_back_after_february(a):
    "A payment on the 31st became the 28th for good after February."
    a.open(_save(_goal('a', 'Rent pot', 5000)), at='2027-01-31T09:41'); _open(a, 'a'); a.tap(css='#gl-reg'); a.type('100', css='#rg-v'); a.page.keyboard.press('Tab'); a.wait(200); a.tap('Monthly'); a.tap('Today'); a.tap(css='#rg-save')
    a.yes(_goals(a)['Rent pot']['reg']['next'] == '2027-02-28', 'February is not the 28th'); a.days(30); a.yes(_goals(a)['Rent pot']['reg']['next'] == '2027-03-31', f"then {_goals(a)['Rent pot']['reg']['next']}")


def the_page_keeps_its_height_from_goal_to_goal(a):
    "Sliding to a challenge made everything below jump up 75 points."
    a.open('demo'); y = "document.querySelector('.sv-dots').getBoundingClientRect().top"; was = a.js(y)
    a.js("(() => { const f = document.querySelector('#fr'); f.scrollLeft = f.clientWidth; f.onscroll(); })()"); a.wait(600); a.yes('52-week' in a.js("document.querySelector('#h-title').textContent"), 'it did not slide'); a.yes(abs(a.js(y) - was) < 1, f'it moved {a.js(y) - was}')


def the_picture_picked_is_the_picture_shown(a):
    "The picker drew a thin plane and the goal showed a beach umbrella."
    a.open(); a.tap(css='#h-add'); a.yes(a.js("document.querySelector('[data-pic=plane] img')?.src.endsWith('beach.webp')"), 'the picker does not show the beach')


def a_goal_never_goes_below_nothing(a):
    "Deleting a move, or making an old payment smaller, took a goal to minus £40, shown as empty, and the total said £40 too much."
    aa = _goal('a', 'Aa', 500, [{'d': '2026-12-10', 'v': 200}, {'d': '2026-12-11', 'v': -50, 'k': 'move', 'note': 'To Bb', 'mv': 'm'}])
    bb = _goal('b', 'Bb', 500, [{'d': '2026-12-10', 'v': 100}, {'d': '2026-12-11', 'v': 50, 'k': 'move', 'note': 'From Aa', 'mv': 'm'}, {'d': '2026-12-12', 'v': -140}])
    a.open(_save(aa, bb)); _open(a, 'a'); _delete(a, 'ap1'); a.wait(400)
    a.yes((_sum(a, 'Aa'), _sum(a, 'Bb')) == (150, 10), f"the move went: {_sum(a, 'Aa')} and {_sum(a, 'Bb')}"); a.yes('only £10.00 left in Bb' in a.text(), 'it does not say why')
    a.tap(css='[data-pay="ap1"] .sv-hr'); a.type('20', css='#mf-v'); a.tap(css='#mf-save'); a.yes(_sum(a, 'Bb') == 10, 'a smaller move took it below nothing')
    a.open(_save(bb)); _open(a, 'b'); a.tap(css='[data-pay="bp0"] .sv-hr'); a.type('1', css='#mf-v'); a.tap(css='#mf-save'); a.yes(_sum(a, 'Bb') == 10, f"a smaller payment left {_sum(a, 'Bb')}")
    a.page.locator('#mf-v').fill('135'); a.tap(css='#mf-save'); a.yes(_sum(a, 'Bb') == 45, 'one that fits is not taken'); _delete(a, 'bp2'); a.yes(_sum(a, 'Bb') == 185, 'money taken out by mistake can no longer be deleted')


def a_new_rhythm_makes_no_missed_weeks(a):
    "A month paid in full turned into missed weeks when the plan was changed to weekly."
    g = lambda *p: _save(_goal('a', 'Trip', 1000, p, how='date', freq='month', date='2027-05-15'))
    def weekly(*p):
        a.open(g(*p), at='2027-01-04T09:41'); _open(a, 'a'); a.js("[...document.querySelectorAll('#gl-body button')].find(b => b.textContent === 'Weekly').click()"); a.wait(300); a.tap(css='#pl-use'); return a.text()
    t = weekly({'d': '2026-12-15', 'v': 200}); a.yes('1 of 1 done so far' in t and 'Nothing put in' not in t, 'the paid month is cut into missed weeks'); a.yes('4 Jan · now' in t, 'the new plan does not start today')
    t = weekly(); a.yes('0 of 0 done so far' in t, 'weeks before the plan began count as missed')
    a.days(8); _open(a, 'a'); a.yes('0 of 1 done so far' in a.text(), 'a week really missed is not counted')


def the_page_behind_a_reached_goal_says_the_payment_is_paused(a):
    "The sheet said the regular payment had stopped, the page under it said it adds itself on Friday."
    a.open(_save(_goal('a', 'Trainers', 60, [{'d': '2026-12-10', 'v': 55}], reg={'v': 5, 'every': 'week', 'next': '2026-12-18', 'on': True})))
    _open(a, 'a'); a.tap('Add money'); a.type('50', css='#mf-v'); a.tap(css='#mf-save'); a.tap('Done'); t = a.text(); a.yes('Paused' in t and 'Adds itself. Next' not in t, 'it still says it adds itself')


def a_double_tap_puts_the_money_in_once(a):
    "Two quick taps on the big button put the money in twice, and Undo took back one."
    a.open(_save(_goal('a', 'Hat', 600))); a.js("document.querySelector('#fr-go').click()"); a.js("document.querySelector('#fr-go').click()"); a.wait(700)
    one = _sum(a, 'Hat'); a.yes(len(_goals(a)['Hat']['pays']) == 1, f'{one} went in'); a.tap(css='#fr-go'); a.yes(len(_goals(a)['Hat']['pays']) == 2, 'a second payment later is not taken')


def _plan(a): return a.js("(() => { const t = document.querySelector('#pl-say').textContent, r = document.querySelector('#pl-r'); return [t, document.querySelector('#pl-n').textContent, document.querySelector('#pl-end').textContent, r.value + '/' + r.max, r.style.getPropertyValue('--p')].join(' | '); })()")


def a_long_plan_says_the_day_it_really_ends(a):
    "£50 a week towards £20,000 said 156 weeks and December 2029 on the goal's page, and August 2034 on the front."
    a.open(_save(_goal('a', 'Car', 20000, how='each', each=50))); a.yes('by Aug 2034' in a.text(), 'the front page'); _open(a, 'a'); t = _plan(a)
    a.yes('15 August 2034' in t and '400 weeks' in t and '15 Aug 2034' in t, t); a.yes('156/156 | 100' in t, f'the slider: {t}')
    a.open(_save(_goal('a', 'Home', 60000, how='each', each=500, freq='month', kept='save', rate=4))); _open(a, 'a'); t = _plan(a); a.yes('15 December 2036' in t and '120 months' in t, t)
    a.yes(int(a.js("document.querySelector('#pl-int strong').textContent.replace(/\\D/g, '')")) > 70000, 'the interest is only counted for five years')


def a_far_date_has_its_own_number_of_weeks(a):
    "£60,000 by June 2036 said 156 weeks beside the right day."
    a.open(_save(_goal('a', 'Home', 60000, how='date', date='2036-06-01'))); _open(a, 'a'); t = _plan(a); a.yes('1 June 2036' in t and '494 weeks' in t and '1 Jun 2036' in t, t)
    a.tap(css='#pl-fr [data-v="month"]'); t = _plan(a); a.yes('1 June 2036' in t and '114 months' in t, f'monthly moved the day: {t}')
    a.tap(css='#pl-use'); a.yes(_goals(a)['Home']['date'] == '2036-06-01', 'the day that was picked is lost')


def a_hopeless_plan_says_so_and_never_invalid_date(a):
    "£2 a week towards a million said Invalid Date."
    a.open(_save(_goal('a', 'Yacht', 1000000, [{'d': '2026-11-15', 'v': 1}, {'d': '2026-12-10', 'v': 1}], how='each', each=2), _goal('b', 'Moon', 1000000, [{'d': '2026-11-15', 'v': 1}, {'d': '2026-12-10', 'v': 1}])))
    t = a.text(); _open(a, 'a'); t += a.text(); a.yes('more than 100 years' in t, 'it does not say so'); a.tap(css='#gl-edit'); t += a.js("document.querySelector('#gf-help').textContent")
    a.yes('Invalid' not in t and 'NaN' not in t and 'null' not in t, 'Invalid Date'); a.yes(t.count('more than 100 years') == 2, 'the form does not say so')


def a_date_gone_by_gets_a_new_plan(a):
    "After the date had passed, the plan asked for everything each week: Put £500 aside a week and you'll have £500 by June."
    a.open(_save(_goal('a', 'Trip', 520, how='date', date='2026-12-01', start='2026-10-01'))); _open(a, 'a'); t = _plan(a)
    a.yes('Your date has passed. Put £20.00 aside a week' in t, t); a.tap(css='#pl-use'); a.yes(_goals(a)['Trip']['date'] == '2027-06-15', 'the new plan is not taken')


def the_amount_comes_straight_after_the_name(a):
    "The amount, the one thing a goal needs, lay below 18 pictures, the photo and the colours."
    a.open(); a.tap('A car'); a.yes(a.js("document.querySelector('#gf-target').getBoundingClientRect().bottom < document.querySelector('.sv-things').getBoundingClientRect().top"), 'the pictures come first')
    a.yes(a.js("document.querySelector('#gf-target').getBoundingClientRect().bottom - document.querySelector('#sh-goal').getBoundingClientRect().top") < 340, 'the keyboard would cover it')


def a_picture_stays_when_the_page_is_written_anew(a):
    "Every picture was thrown away and read again after each tap, so the page blinked."
    a.open(_save(_goal('a', 'Hat', 600))); a.js("window.__i = document.querySelector('#fr img')"); a.tap(css='#fr-go'); a.yes(a.js("window.__i === document.querySelector('#fr img')"), 'the front picture is a new one')
    a.tap(css='#h-add'); a.js("window.__i = document.querySelector('#gf-body [data-pic=ring] img')"); a.tap(css='#gf-body [data-pic=ring]'); a.yes(a.js("window.__i === document.querySelector('#gf-body [data-pic=ring] img')"), 'the pictures to pick from are new ones')


def what_was_half_typed_is_there_after_a_call(a):
    "A new goal or a payment half typed was gone after the phone rang."
    a.open(_save(_goal('a', 'Hat', 600))); a.tap(css='#h-add'); a.type('Trip', css='#gf-name'); a.type('900', css='#gf-target'); a.reopen()
    a.yes(a.js("(document.querySelector('#gf-name')||{}).value + '/' + (document.querySelector('#gf-target')||{}).value") == 'Trip/900', 'the new goal is gone'); a.tap(css='#gf-save'); a.reopen()
    a.yes(a.count('.ui-sheet.is-open') == 0 and len(_goals(a)) == 2, 'it comes back after Save')
    _open(a, 'a'); a.tap('Add money'); a.type('37', css='#mf-v'); a.reopen(); a.yes(a.js("(document.querySelector('#mf-v')||{}).value") == '37', 'the payment is gone')
    a.tap(css='[data-close="sh-money"]'); a.reopen(); a.yes(a.count('.ui-sheet.is-open') == 0, 'it comes back after Cancel')
    _open(a, 'a'); a.tap('Add money'); a.type('37', css='#mf-v'); a.days(1); a.yes(a.count('.ui-sheet.is-open') == 0, 'yesterday’s half payment is still open')


def the_main_tap_says_what_it_did(a):
    "After Put in it only said the amount again."
    a.open(_save(_goal('a', 'Hat', 600))); a.tap(css='[data-am="50"]'); a.tap(css='#fr-go'); a.yes('£50 added. £550 to go' in a.text(), 'it does not say what is left')
    a.open(_save(_goal('a', 'Trip', 1000, how='each', each=40))); a.tap(css='#fr-go'); a.yes('This week is done' in a.text(), 'it does not say the week is done')
    a.open(_save(_goal('a', 'Hat', 100, [{'d': '2026-12-10', 'v': 45}]))); a.tap(css='[data-am="10"]'); a.tap(css='#fr-go'); a.yes('You’re halfway' in a.text(), 'halfway is not said')


def a_challenge_week_goes_in_with_one_tap(a):
    "Put in £1 opened a sheet with £1 in it, to be added again."
    a.open(_save(_goal('a', '52-week challenge', 1378, kind='w52', step=1, dir='up', date='2027-12-14'))); a.tap(css='#fr-go'); p = _goals(a)['52-week challenge']['pays']
    a.yes(len(p) == 1 and p[0]['v'] == 1 and p[0].get('n') == 0, f'{p}'); a.yes('See the chart' in a.text(), 'the week is not done'); _undo(a); a.wait(300); a.yes(not _goals(a)['52-week challenge']['pays'], 'Undo did not take it out')


def a_paused_payment_started_again_says_so(a):
    "Start it again answered Skip removed."
    a.open(_save(_goal('a', 'Hat', 600, reg={'v': 5, 'every': 'week', 'next': '2026-12-18', 'on': False}))); _open(a, 'a'); a.tap(css='#gl-resume'); a.yes('Regular payment on again' in a.text() and 'Skip removed' not in a.text(), 'it speaks of a skip')


def dollars_outside_america_are_not_american(a):
    "Dollars alone made an Australian phone say Biweekly, color and checking account."
    a.open(_save(_goal('a', 'Hat', 600), cur='$')); a.tap(css='#h-add'); a.tap('By a date'); t = a.text(); a.yes('Fortnightly' in t and 'Its colour' in t and 'Biweekly' not in t and 'Checking' not in t, 'American words')


def money_is_carried_from_one_goal_to_another(a):
    "Moving money was four taps deep behind Take out (1 January 2027). One goal is held and carried onto the other, and the amount is asked."
    a.open(_save(_goal('a', 'Aa', 500, [{'d': '2026-12-10', 'v': 200}]), _goal('b', 'Bb', 500, [{'d': '2026-12-10', 'v': 100}]), _goal('c', 'Cc', 500)))
    at = lambda: a.js("document.querySelector('.sv-g[data-g=\"b\"]').scrollIntoView({ block: 'center' })"); at()
    a.carry('.sv-g[data-g="a"]', '.sv-g[data-g="b"]')
    a.yes('From Aa to Bb' in a.text() and a.count('#mf-move') == 0, 'it does not say from where to where'); a.type('50', css='#mf-v'); a.tap(css='#mf-save')
    a.yes((_sum(a, 'Aa'), _sum(a, 'Bb')) == (150, 150), f"carried: {_sum(a, 'Aa')} and {_sum(a, 'Bb')}"); _undo(a); a.wait(400); a.yes((_sum(a, 'Aa'), _sum(a, 'Bb')) == (200, 100), 'Undo did not bring both back')
    at(); a.carry('.sv-g[data-g="c"]', '.sv-g[data-g="a"]'); a.yes('nothing in Cc yet' in a.text() and a.js("document.querySelector('#sh-money').hidden"), 'an empty goal asks how much to move')
