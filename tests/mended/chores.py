"""Chores: what was mended in the overnight teardown (30 December 2026). See tests/mended.py. 15 December 2026 is a Tuesday."""
KEY = 'chores:v1'
ALL = [0, 1, 2, 3, 4, 5, 6]


def _at(day, hour=9):
    import datetime
    return int(datetime.datetime.fromisoformat(f'{day}T{hour:02d}:00:00+00:00').timestamp() * 1000)


def _family(**more):
    s = {'v': 2, 'kids': [{'id': 'maya', 'name': 'Maya', 'face': 'fox', 'col': 0}, {'id': 'leo', 'name': 'Leo', 'face': 'bear', 'col': 1}],
         'jobs': [{'id': 'bed', 't': 'Make your bed', 'ic': 'bed', 'when': 'am', 'who': 'all', 'stars': 1, 'm': 0, 'days': ALL, 'made': '2026-11-01'}],
         'done': {}, 'rews': [], 'spent': [], 'bonus': [], 'led': [], 'jars': [], 'allow': {}, 'won': {}, 'money': True, 'check': True}
    s.update(more)
    return {KEY: s}


def _done(*days, job='bed', kid='maya', **more):
    return {d: {f'{job}_{kid}': {'at': _at(d, 8), 's': 1, 'm': 0, **more}} for d in days}


def _kid(a, n): a.tap(css='#t-kids [data-k="%s"]' % n)
def _tab(a, n): a.tap(css='.ui-screen:not([hidden]) [data-tab=%s]' % n)
def _settings(a): a.js("document.querySelector('#home [data-settings]').click()"); a.wait(700)
def _back(a): a.js("document.querySelector('#set [data-back]').click()"); a.wait(700)
def _weeks_back(a, n=1):
    _tab(a, 'week')
    for _ in range(n): a.tap(css='#w-prev')
    return a.js("document.querySelector('#w-sub').textContent")
def _money(a, kid='maya'): return round(sum(l['amt'] for l in a.saved[KEY]['led'] if l['kid'] == kid), 2)


PAID = {'maya': {'amt': 3, 'day': 6, 'prop': False, 'from': '2026-11-20'}}


def a_job_can_be_carried_to_somebody_else_for_today(a):
    "When one of them was away or had swapped, the plan itself had to be changed and changed back the next day (1 January 2027)."
    dish = {'id': 'dish', 't': 'Do the dishes', 'ic': 'home', 'when': 'pm', 'who': 'maya', 'stars': 2, 'm': 0, 'days': ALL, 'made': '2026-11-01'}
    turn = {**dish, 'id': 'bins', 't': 'Put the bins out', 'who': 'turns', 'turn': {'kids': ['maya', 'leo'], 'every': 'day', 'from': '2026-12-01'}}
    f = _family(); f[KEY]['jobs'] += [dish, turn]; a.open(f)
    who = lambda j: a.js("[...document.querySelectorAll('#t-body .ch-two [data-to]')].filter(d => d.querySelector('[data-j=%s]')).map(d => d.dataset.to).join()" % j)
    first = who('bins'); other = 'leo' if first == 'maya' else 'maya'
    a.carry('[data-to=maya] [data-j=dish]', '[data-to=leo]'); a.yes(who('dish') == 'leo', f"carried to Leo it is {who('dish')}'s"); a.yes(not a.saved[KEY]['done'], 'carrying it ticked it')
    a.tap('Undo'); a.yes(who('dish') == 'maya', f"taken back it is {who('dish')}'s")
    a.carry('[data-to=maya] [data-j=dish]', '#t-kids [data-k=leo]'); a.yes(who('dish') == 'leo', 'it cannot be put on his name at the top')
    a.tap(css='[data-to=leo] [data-j=dish]'); a.yes('dish_leo' in str(a.saved[KEY]['done']), 'ticked, it did not count for Leo')
    a.carry(f'[data-to={first}] [data-j=bins]', f'[data-to={other}]'); a.yes(who('bins') == other, 'a turn cannot be swapped'); a.yes(who('bed') == 'maya,leo', 'a job for everyone moved')
    a.days(1); a.yes(who('dish') == 'maya', "the next day it is still Leo's"); a.yes(who('bins') == other, 'swapping a day moved the turns on')
    a.js("document.querySelector('#home [data-settings]').click()"); a.wait(700); a.js("document.querySelector('#st-chores [data-j=dish]').click()"); a.wait(600)
    a.js("document.querySelector('#j-swap').click()"); a.wait(700); a.yes('Who does it today?' in a.js("document.querySelector('#sh-who').innerText"), 'the sheet does not say what it asks'); a.tap(css='#gv-list [data-gv=leo]'); a.wait(500); a.yes(who('dish') == 'leo', 'the same by taps does nothing')


def another_pocket_money_day_only_counts_from_today(a):
    "Changing the day pocket money is paid paid every week gone by a second time."
    a.open(_family(allow=PAID)); was = _money(a); a.yes(was == 12, f'four Saturdays should have paid 12, not {was}')
    _settings(a); a.js("document.querySelector('#st-allow [data-a=maya]').click()"); a.wait(600); a.tap(css='#a-day [data-d="1"]'); a.tap(css='#a-save')
    a.reopen(); a.yes(_money(a) == was, f'the past weeks were paid again: {_money(a)}')
    a.days(6); a.yes(_money(a) == was + 3, f'the next Monday was not paid once: {_money(a)}')


def a_deleted_pocket_money_payment_stays_deleted(a):
    "A week of pocket money that was deleted came back at the next opening."
    a.open(_family(allow=PAID)); was = _money(a); _tab(a, 'rew'); a.js("document.querySelector('#r-all').click()"); a.wait(700)
    a.js("document.querySelector('#l-body [data-l] .ui-swipe-act').click()"); a.wait(700); a.yes(_money(a) == was - 3, 'it was not deleted')
    a.reopen(); a.yes(_money(a) == was - 3, 'the deleted payment is back')
    a.days(5); a.yes(_money(a) == was, 'the next week was not paid')


def pocket_money_put_back_by_undo_is_paid_once(a):
    "Undo of a deleted payment must leave the week paid, once."
    a.open(_family(allow=PAID)); was = _money(a); _tab(a, 'rew'); a.js("document.querySelector('#r-all').click()"); a.wait(700)
    a.js("document.querySelector('#l-body [data-l] .ui-swipe-act').click()"); a.wait(400); a.tap('Undo'); a.reopen()
    a.yes(_money(a) == was, f'{was} became {_money(a)}'); a.yes(a.saved[KEY]['allow']['maya'].get('skip') == [], 'the week is still marked as deleted')


def pocket_money_still_comes_after_a_year(a):
    "Pocket money stopped for good 400 days after it was set up."
    a.open(_family(allow={'maya': {'amt': 3, 'day': 6, 'prop': False, 'from': '2025-10-01'}}))
    a.yes(any(l.get('wk') == '2026-12-12' for l in a.saved[KEY]['led']), 'last Saturday was not paid')


def weeks_with_pocket_money_switched_off_are_not_paid_later(a):
    "Switching pocket money back on paid every week it had been off."
    d = _family(allow=PAID, money=False); a.open(d); _settings(a); a.tap(css='#st-money'); a.reopen()
    a.yes(sum(l['amt'] for l in a.saved[KEY]['led']) == 0, 'the weeks it was off were paid')


JAR = dict(jars=[{'id': 'kite', 'kid': 'maya', 't': 'Kite', 'target': 5.5}], led=[{'id': 'g', 'kid': 'maya', 'at': _at('2026-12-10'), 'amt': 20, 'k': 'add', 't': 'From Gran'}, {'id': 'k', 'kid': 'maya', 'at': _at('2026-12-11'), 'amt': -10, 'k': 'jar', 'jar': 'kite', 't': 'Saved in Kite'}])


def what_is_over_in_a_jar_goes_back_to_spend(a):
    "Bought it kept all the money in the jar, also what was over the price."
    a.open(_family(**JAR)); _tab(a, 'rew'); a.js("document.querySelector('[data-jadd]').click()"); a.wait(700)
    a.yes('£14.50' in a.text(), 'the £4.50 that was over has gone'); a.js("document.querySelector('#r-all').click()"); a.wait(700)
    sums = a.js("document.querySelector('#l-body .ch-wsum').innerText").replace('\n', ' '); a.yes(sums == '£20.00 came in £5.50 spent or paid £0.00 in jars', sums)
    # the row of what was bought deleted: the jar is back, with its money
    a.js("[...document.querySelectorAll('#l-body [data-l]')].find(x => x.innerText.includes('Bought Kite')).querySelector('.ui-swipe-act').click()"); a.wait(700)
    a.yes('£5.50\nin jars' in a.js("document.querySelector('#l-body .ch-wsum').innerText"), 'the jar did not come back')


def a_jar_offers_just_what_is_still_needed(a):
    "A jar that needed £5.50 offered £10 and all of the money."
    d = _family(jars=JAR['jars'], led=JAR['led'][:1]); a.open(d); _tab(a, 'rew'); a.js("document.querySelector('[data-jadd]').click()"); a.wait(700)
    got = a.js("[...document.querySelectorAll('#b-move button')].map(b => +b.dataset.in)"); a.yes(got == [1, 2, 5, 5.5], f'offered {got}')


def money_taken_back_out_of_a_jar_is_not_new_money(a):
    "Money taken out of a jar counted as money that came in."
    d = _family(jars=JAR['jars'], led=JAR['led'] + [{'id': 'o', 'kid': 'maya', 'at': _at('2026-12-12'), 'amt': 10, 'k': 'jar', 'jar': 'kite', 't': 'Taken from Kite'}])
    a.open(d); _tab(a, 'rew'); a.js("document.querySelector('#r-all').click()"); a.wait(700)
    a.yes('£20.00\ncame in' in a.js("document.querySelector('#l-body').innerText"), 'more came in than was given')


def _off(a, q): _settings(a); a.tap(css='#st-off'); a.tap(css='#o-quick [data-q="%s"]' % q); a.tap(css='#o-save'); _back(a)


def a_new_day_off_leaves_the_last_holiday_alone(a):
    "Setting a second day off turned the holiday before it into missed jobs."
    a.open(_family(), at='2026-12-07T09:41'); _off(a, 6); a.days(8); _off(a, 0)
    a.yes(_weeks_back(a) == 'Nothing due yet', 'last week, all of it a holiday, has jobs due: ' + a.js("document.querySelector('#w-sub').textContent"))


def back_to_normal_keeps_the_days_off_that_have_been(a):
    "Back to normal in the middle of a holiday made its first days count as missed."
    a.open(_family(), at='2026-12-07T09:41'); _off(a, 13); a.days(3); a.tap('Back to normal'); _tab(a, 'week')
    a.yes(a.js("document.querySelector('#w-sub').textContent") == '0 of 1 done so far', 'more than today is due: ' + a.js("document.querySelector('#w-sub').textContent"))


def days_off_saved_before_are_kept_and_one_can_be_removed(a):
    "Days off were one slot; an old one must still open, and a wrong one must be easy to take out."
    a.open(_family(off={'from': '2026-12-07', 'to': '2026-12-13'})); a.yes(_weeks_back(a) == 'Nothing due yet', 'the old holiday was lost')
    _tab(a, 'home'); _off(a, 0); _settings(a); a.tap(css='#st-off'); a.yes(a.count('#o-list .ui-row') == 2, 'both stretches should be listed')
    a.js("document.querySelector('#o-list .ui-row:last-child button').click()"); a.wait(700); a.yes(len(a.saved[KEY]['offs']) == 1 and a.saved[KEY]['offs'][0]['from'] == '2026-12-15', str(a.saved[KEY]['offs']))


def jobs_that_wait_for_a_check_never_drop_off(a):
    "A job ticked four days ago and not checked was gone from the list, with its star."
    a.open(_family(done=_done('2026-12-11', '2026-11-30', st='wait'))); a.yes('To check · 2' in a.text(), 'the old jobs are not on the list')
    a.yes(a.js("(document.querySelector('#t-kids [data-k=maya] em') || {}).textContent") == '2', 'the red number does not count them')
    a.tap('Looks good, all'); _kid(a, 'maya'); a.yes('2 · 0 of 1' in a.text() or '2 · 1 to do' in a.text(), 'the two stars did not arrive')


def small_sums_are_in_dollars_in_america(a):
    "An American phone read 20p beside $1.00."
    a.open(_family(), us=True); a.tap(css='#home [data-addjob]'); got = a.js("document.querySelector('#j-money').innerText")
    a.yes('$0.20' in got and '20p' not in got, got)


def small_sums_stay_in_pence_at_home(a):
    "20p must stay 20p in Britain, and a price set must show on the idea before it is added."
    a.open(_family()); _settings(a); a.js("document.querySelector('#st-ideas').click()"); a.wait(700); a.yes('20p' in a.js("document.querySelector('#i-list').innerText"), 'no 20p')


def ideas_go_on_in_one_tap_and_the_list_stays(a):
    "Every idea closed the list and opened a long form. A second child got no way in at all."
    a.open(_family(jobs=[{'id': 'bed', 't': 'Make your bed', 'ic': 'bed', 'when': 'am', 'who': 'maya', 'stars': 1, 'm': 0, 'days': ALL, 'made': '2026-11-01'}])); _kid(a, 'leo')
    a.tap('Ideas by age'); a.tap(css='#i-list [data-ii="0"]'); a.tap(css='#i-list [data-ii="1"]'); a.yes(a.count('#sh-ideas.is-open') == 1, 'the ideas closed')
    got = [(j['t'], j['who'], j['ic']) for j in a.saved[KEY]['jobs'][1:]]; a.yes(got == [('Make your bed', 'leo', 'bed'), ('Tidy your room', 'leo', 'home')], str(got))
    a.tap('Undo'); a.yes(len(a.saved[KEY]['jobs']) == 2, 'undo did not take the last one off')


def a_chore_added_for_one_child_is_not_given_to_the_next(a):
    "A child added later had no way in: just Nothing to do today, with no button."
    a.open(_family(kids=[{'id': 'maya', 'name': 'Maya', 'face': 'fox', 'col': 0}], jobs=[])); a.tap('Ideas by age'); a.tap(css='#i-list [data-ii="0"]'); a.tap(css='[data-close=sh-ideas]')
    a.tap(css='#t-kids [data-k="+"]'); a.type('Leo', css='#k-name'); a.tap(css='#k-save'); a.yes('Add Leo’s first chore' in a.text(), a.text()[:200])


def _new(a, name, rep): a.tap(css='#home [data-addjob]'); a.type(name, css='#j-name'); a.tap(css='#j-rep [data-r=%s]' % rep)
def _today(a): _tab(a, 'home') if a.js("UI.top()") != 'home' else None; _kid(a, 'maya'); return a.js("document.querySelector('#t-body').innerText")


def a_chore_can_be_for_just_once(a):
    "There was no chore for one day only."
    a.open(_family()); _new(a, 'Clear the garage', 'once'); a.js("(e => { e.value = '2026-12-19'; e.dispatchEvent(new Event('change')) })(document.querySelector('#j-once'))"); a.tap(css='#j-save')
    a.yes('garage' not in _today(a), 'it is on today'); a.days(4); a.yes('garage' in _today(a), 'it is not there on its day'); a.days(7); a.yes('garage' not in _today(a), 'it is back a week later')


def a_chore_can_be_every_other_week(a):
    "Bins that go out every other week could not be set."
    a.open(_family()); _new(a, 'Bins', 'two'); a.tap('Next week'); a.tap(css='#j-save'); seen = []
    for _ in range(5): seen.append('Bins' in _today(a)); a.days(7)
    a.yes(seen == [False, True, False, True, False], str(seen))


def weeks_gone_by_keep_the_plan_they_had(a):
    "Changing the days of a chore changed what last week had asked for, and hid its stars."
    a.open(_family(done=_done('2026-12-07', '2026-12-08', '2026-12-09'))); was = _weeks_back(a); a.yes(was == '3 of 7 done', was); _tab(a, 'home')
    _settings(a); a.js("document.querySelector('#st-chores [data-j=bed]').click()"); a.wait(700)
    for d in (1, 2, 3): a.tap(css='#j-days [data-d="%d"]' % d, wait=200)
    a.tap(css='#j-save'); _back(a); now = _weeks_back(a, 0); a.yes(now == was, f'last week went from {was} to {now}')
    a.tap(css='#w-next'); a.yes(a.js("document.querySelector('#w-sub').textContent") == '0 of 1 done so far', 'Monday was due and today no longer is')


def a_change_of_who_does_it_leaves_last_week_alone(a):
    "Giving a chore to one child took it out of the other child's past."
    a.open(_family(done=_done('2026-12-07', '2026-12-08'))); _settings(a); a.js("document.querySelector('#st-chores [data-j=bed]').click()"); a.wait(700)
    a.tap(css='#j-who [data-w=leo]'); a.tap(css='#j-save'); _back(a); a.yes(_weeks_back(a) == '2 of 7 done', a.js("document.querySelector('#w-sub').textContent"))


def the_save_up_star_is_in_the_corner(a):
    "The star to save up for a reward lay over the reward's picture."
    a.open(_family(rews=[{'id': 'r', 't': 'Pick the film', 'ic': 'film', 'cost': 10, 'who': 'all'}])); _tab(a, 'rew')
    gap = a.js("(() => { const p = document.querySelector('.ch-rt .pin').getBoundingClientRect(), c = document.querySelector('.ch-rt').getBoundingClientRect(); return c.right - p.right })()"); a.yes(0 < gap < 20, f'{gap} from the right side')


def the_childs_board_can_be_read(a):
    "The child's own board had white words on cream."
    a.open(_family(rews=[{'id': 'r', 't': 'Pick the film', 'ic': 'film', 'cost': 10, 'who': 'all'}], kids=[{'id': 'maya', 'name': 'Maya', 'face': 'fox', 'col': 0, 'goal': 'r'}], done=_done('2026-12-14')))
    a.tap(css='#t-board'); low = a.js("""[...document.querySelectorAll('#km-top b, #km-top button, #km-top .ch-kmbar span')].filter(e => { const n = getComputedStyle(e).color.match(/[\\d.]+/g).map(Number); return n[0] + n[1] + n[2] > 330 }).map(e => e.textContent)""")
    a.yes(low == [], f'pale words: {low}'); a.yes(a.count('#km-top .ch-goal img') == 1, 'the reward has no picture')


def a_typed_chore_finds_its_picture(a):
    "Every chore typed by hand got a house."
    a.open(_family())
    for words, ic in (('Walk the dog', 'dog'), ('Feed the cat', 'paw'), ('Wash the dishes', 'dishes'), ('Something else', 'home')):
        a.tap(css='#home [data-addjob]'); a.type(words, css='#j-name'); a.tap(css='#j-save'); got = a.saved[KEY]['jobs'][-1]['ic']; a.yes(got == ic, f'{words}: {got}')


def everyone_is_still_chosen_after_another_tab(a):
    "A look at Progress changed Today from Everyone to the first child."
    a.open(_family())
    for t in ('week', 'rew', 'prog'): _tab(a, t); _tab(a, 'home'); a.yes(a.js("document.querySelector('#t-kids .on').dataset.k") == 'all', f'after {t} it is one child')


def every_two_weeks_the_turn_moves_on(a):
    "A job every 2 weeks with turns each week was always the same child's."
    for first in ('2026-12-14', '2026-12-21'):
        a.open(_family(jobs=[{'id': 'bins', 't': 'Bins', 'ic': 'bin', 'when': 'am', 'who': 'turns', 'stars': 1, 'm': 0, 'days': ALL, 'made': '2026-12-15', 'two': first, 'turn': {'kids': ['maya', 'leo'], 'every': 'week', 'from': '2026-12-15'}}])); seen = []
        for _ in range(8):
            got = ''
            for k in ('maya', 'leo'): _kid(a, k); got += k[0] if 'Bins' in a.js("document.querySelector('#t-body').innerText") else ''
            seen.append(got); a.days(7)
        a.yes([s for s in seen if s] == ['m', 'l', 'm', 'l'] and seen[0 if first < '2026-12-15' else 1] == 'm', f'starting {first}: {seen}')


def turns_each_week_still_move_every_week(a):
    "Turns of a job that comes every week must go on as they did."
    a.open(_family(jobs=[{'id': 'cat', 't': 'Feed the cat', 'ic': 'paw', 'when': 'am', 'who': 'turns', 'stars': 1, 'm': 0, 'days': ALL, 'made': '2026-12-15', 'turn': {'kids': ['maya', 'leo'], 'every': 'week', 'from': '2026-12-15'}}])); seen = []
    for _ in range(4): _kid(a, 'maya'); seen.append('Feed the cat' in a.js("document.querySelector('#t-body').innerText")); a.days(7)
    a.yes(seen == [True, False, True, False], str(seen))


def _strike(a, words): a.js("[...document.querySelectorAll('#l-body [data-l]')].find(x => x.innerText.includes('%s')).querySelector('.ui-swipe-act').click()" % words); a.wait(700)


def deleting_a_jar_payment_makes_no_money(a):
    "Deleting what was saved in a jar already bought gave the money back a second time."
    a.open(_family(**JAR)); _tab(a, 'rew'); a.js("document.querySelector('[data-jadd]').click()"); a.wait(700); a.js("document.querySelector('#r-all').click()"); a.wait(700)
    for w in ('Saved in Kite', 'Left over from Kite'): _strike(a, w); a.yes(_money(a) == 14.5, f'{w}: {_money(a)} to spend, not 14.50'); a.yes('Bought Kite” first' in a.text(), 'it does not say what to do')
    _strike(a, 'Bought Kite'); _strike(a, 'Saved in Kite'); a.yes(_money(a) == 14.5, f'the jar went below nothing: {_money(a)}')
    _strike(a, 'Left over from Kite'); _strike(a, 'Saved in Kite'); a.yes(_money(a) == 20, f'all taken back should leave the 20 from Gran, not {_money(a)}')


def a_payment_into_an_open_jar_can_be_deleted(a):
    "A wrong payment into a jar must still come out by a swipe, with Undo."
    a.open(_family(**JAR)); _tab(a, 'rew'); a.js("document.querySelector('#r-all').click()"); a.wait(700); _strike(a, 'Saved in Kite'); a.yes(_money(a) == 20, str(_money(a)))
    a.tap('Undo'); a.yes(_money(a) == 10, f'undo: {_money(a)}')


def each_pet_has_its_own_picture(a):
    "Feed the fish got a picture of a cat."
    a.open(_family())
    for words, pic in (('Feed the fish', 'fish'), ('Clean out the rabbit', 'rabbit'), ('Feed the hamster', 'paw'), ('Feed the cat', 'cat')):
        a.tap(css='#home [data-addjob]'); a.type(words, css='#j-name'); got = a.js("document.querySelector('#j-icons .on img').src.split('/').pop()"); a.yes(got == pic + '.webp', f'{words}: {got}'); a.tap(css='#j-cancel')


# ---------- third round: a week lived with it ----------
def _sub(a): return a.js("document.querySelector('#t-body').innerText")


def a_week_begins_on_sunday_in_america(a):
    "An American phone's week chart began on Monday, beside a Today whose week began on Sunday."
    a.open(_family(done=_done('2026-12-13')), us=True); _tab(a, 'week')
    a.yes(a.js("document.querySelector('#w-chart .h').textContent") == 'Sun', 'the chart does not begin on Sunday')
    a.yes(a.js("document.querySelector('#w-sub').textContent") == '1 of 3 done so far', a.js("document.querySelector('#w-sub').textContent"))


def saved_turns_and_two_weeks_stay_put_in_america(a):
    "With weeks from Sunday, bins and turns that were set before must fall on the same days as they did."
    turn = {'kids': ['maya', 'leo'], 'every': 'week', 'from': '2026-12-08'}
    a.open(_family(jobs=[{'id': 'bins', 't': 'Bins', 'ic': 'bin', 'when': 'am', 'who': 'maya', 'stars': 1, 'm': 0, 'days': ALL, 'made': '2026-12-01', 'two': '2026-12-14'},
                         {'id': 'cat', 't': 'Feed the cat', 'ic': 'paw', 'when': 'am', 'who': 'turns', 'stars': 1, 'm': 0, 'days': ALL, 'made': '2026-12-08', 'turn': turn}]), us=True, at='2026-12-19T09:41')
    seen = []
    for _ in range(4): _kid(a, 'maya'); seen.append(('Bins' in _sub(a), 'Feed the cat' in _sub(a))); a.days(1)
    a.yes(seen == [(True, False), (True, False), (False, True), (False, True)], f'Saturday to Tuesday: {seen}')
    a.yes(a.js("document.querySelector('#t-wk .ui-wday b').textContent") == 'S', 'the week on Today does not begin on Sunday')


def new_turns_in_america_move_on_sunday(a):
    "Turns each week, set on an American phone, moved on a Monday."
    a.open(_family(), us=True, at='2026-12-18T09:41'); a.tap(css='#home [data-addjob]'); a.type('Set the table', css='#j-name'); a.tap(css='#j-who [data-w=turns]'); a.tap(css='#j-every [data-e=week]'); a.tap(css='#j-save'); seen = []
    for _ in range(4): _kid(a, 'maya'); seen.append('Set the table' in _sub(a)); a.days(1)
    a.yes(seen == [True, True, False, False], f'Friday to Monday: {seen}')


def a_deleted_chore_stays_in_the_weeks_gone_by(a):
    "Deleting a chore took it out of last week, and its ticks that waited for a check vanished."
    d = _family(done={**_done('2026-12-07', '2026-12-08'), **_done('2026-12-14', st='wait')}); a.open(d); was = _weeks_back(a); _tab(a, 'home')
    _settings(a); a.js("document.querySelector('#st-chores [data-j=bed]').click()"); a.wait(700); a.tap(css='#j-del'); _back(a); a.reopen()
    now = _weeks_back(a); a.yes(now == was == '2 of 7 done', f'last week went from {was} to {now}'); _tab(a, 'home'); a.yes('To check · 1' in a.text(), 'the job that waits is gone')
    _kid(a, 'maya'); a.yes('Make your bed' not in _sub(a), 'it is still due today'); _settings(a); a.yes(a.count('#st-chores [data-j]') == 0, 'it is still on the list')


def a_deleted_chore_comes_back_whole_by_undo(a):
    "Undo of a deleted chore puts it back once, and one never done goes for good."
    a.open(_family(done=_done('2026-12-07'))); _settings(a); a.js("document.querySelector('#st-chores [data-j=bed]').click()"); a.wait(700); a.tap(css='#j-del'); a.yes(len(a.saved[KEY].get('old', [])) == 1, 'it was not kept for the past'); a.tap('Undo')
    s = a.saved[KEY]; a.yes(len(s['jobs']) == 1 and not s['old'] and 'end' not in s['jobs'][0], str((s['jobs'], s.get('old'))))
    a.open(_family()); _settings(a); a.js("document.querySelector('#st-chores [data-j=bed]').click()"); a.wait(700); a.tap(css='#j-del'); a.yes(a.saved[KEY].get('old') == [] and a.saved[KEY]['jobs'] == [], 'a chore never done was kept')


def turns_go_on_after_three_years(a):
    "Taking turns each time stood still on one child 800 days after it began."
    a.open(_family(jobs=[{'id': 'cat', 't': 'Feed the cat', 'ic': 'paw', 'when': 'am', 'who': 'turns', 'stars': 1, 'm': 0, 'days': ALL, 'made': '2023-12-15', 'turn': {'kids': ['maya', 'leo'], 'every': 'day', 'from': '2023-12-15'}}])); seen = []
    for _ in range(4): _kid(a, 'maya'); seen.append('Feed the cat' in _sub(a)); a.days(1)
    a.yes(seen in ([True, False, True, False], [False, True, False, True]), str(seen))


def _garage(**more): return _family(jobs=[{'id': 'gar', 't': 'Clear the garage', 'ic': 'home', 'when': 'any', 'who': 'maya', 'stars': 3, 'm': 0, 'days': [6], 'made': '2026-12-08', 'once': '2026-12-12', **more}])


def a_missed_just_once_job_waits_on_today(a):
    "A job for Saturday only that was not done on Saturday was never seen again."
    a.open(_garage()); _kid(a, 'maya'); a.yes('From Saturday' in _sub(a), _sub(a)[:200]); a.tap('Clear the garage')
    a.yes(list(a.saved[KEY]['done'].get('2026-12-12', {})) == ['gar_maya'], 'it does not count for its own day'); a.yes('Clear the garage' in _sub(a), 'it went the moment it was ticked')
    a.days(1); a.yes('Clear the garage' not in _sub(a), 'it is still there the day after'); a.open(_garage(once='2026-11-28', made='2026-11-20')); _kid(a, 'maya'); a.yes('garage' not in _sub(a), 'it nags for ever')


def a_missed_job_up_for_grabs_waits_too(a):
    "The same for a just once job that anybody may take, on the child's own board as well."
    a.open(_garage(who='any')); _kid(a, 'leo'); a.yes('From Saturday' in _sub(a), 'not on Today'); a.tap(css='#t-board'); a.tap(css='#km-list [data-kg=gar]')
    a.yes(a.saved[KEY]['done'].get('2026-12-12', {}).get('gar_leo', {}).get('st') == 'wait', 'the tick on the board is not kept')


def a_second_child_gets_the_same_chores_in_one_tap(a):
    "Every chore of the first child had to be added again, one by one, for the next."
    j = {'ic': 'bed', 'when': 'am', 'who': 'maya', 'stars': 1, 'm': .2, 'days': [1, 2], 'made': '2026-11-01', 'was': [{'to': '2026-12-01', 'who': 'leo', 'days': ALL}]}
    a.open(_family(jobs=[{'id': 'a', 't': 'Make your bed', **j}, {'id': 'b', 't': 'Tidy your room', **j}])); _kid(a, 'leo'); a.tap('Same chores as Maya'); nw = a.saved[KEY]['jobs'][2:]
    a.yes([(x['t'], x['who'], x['made'], x['days'], 'was' in x) for x in nw] == [('Make your bed', 'leo', '2026-12-15', [1, 2], False), ('Tidy your room', 'leo', '2026-12-15', [1, 2], False)], str(nw))
    a.yes(len({x['id'] for x in a.saved[KEY]['jobs']}) == 4, 'two chores have one id'); a.tap('Undo'); a.yes(len(a.saved[KEY]['jobs']) == 2, 'undo left some')


def a_reward_that_is_reached_is_swapped_on_today(a):
    "Today said Enough stars, with nothing to tap."
    a.open(_family(rews=[{'id': 'r', 't': 'Pick the film', 'ic': 'film', 'cost': 2, 'who': 'all'}], kids=[{'id': 'maya', 'name': 'Maya', 'face': 'fox', 'col': 0, 'goal': 'r'}], done=_done('2026-12-13', '2026-12-14')))
    a.yes('Enough stars' in _sub(a), 'it does not say so'); a.tap(css='#t-body [data-swap]'); s = a.saved[KEY]; a.yes([x['stars'] for x in s['spent']] == [2] and s['kids'][0]['goal'] is None, str(s['spent']))
    a.tap('Undo'); s = a.saved[KEY]; a.yes(s['spent'] == [] and s['kids'][0]['goal'] == 'r', 'undo did not put the goal back')


def a_long_name_stays_on_one_line(a):
    "A long name was cut in the row of children, and pushed the picture out of its board button."
    a.open(_family(kids=[{'id': 'maya', 'name': 'Zara-Oluwaseun Marie', 'face': 'fox', 'col': 0}, {'id': 'leo', 'name': 'Leo', 'face': 'bear', 'col': 1}])); _kid(a, 'maya')
    h = a.js("document.querySelector('#t-kids [data-k=maya] b').offsetHeight"); a.yes(h < 30, f'the name is {h} points high'); a.yes(a.js("document.querySelector('#t-board').scrollWidth <= document.querySelector('#t-board').clientWidth"), 'the board button spills')


def the_child_picked_is_in_view(a):
    "With four children the one just added stood outside the row."
    a.open(_family(kids=[{'id': f'k{i}', 'name': n, 'face': 'fox', 'col': i} for i, n in enumerate(('Florence', 'Benjamin', 'Charlotte', 'Theodore'))]), w=375, h=667)
    a.js("document.querySelector('#t-kids [data-k=k3]').click()"); a.wait(500); r = a.js("(b => [b.left, b.right])(document.querySelector('#t-kids .on').getBoundingClientRect())"); a.yes(r[0] >= 0 and r[1] <= 375, str(r))


def midnight_moves_today_and_the_board_on(a):
    "A board left open past midnight went on ticking yesterday."
    a.open(_family(), at='2026-12-15T23:30'); _kid(a, 'maya'); a.tap(css='#t-board'); a.hours(1); a.wait(21000); a.tap(css='#km-list [data-kj]'); a.yes(list(a.saved[KEY]['done']) == ['2026-12-16'], str(list(a.saved[KEY]['done'])))


def this_weekend_on_a_sunday_is_today(a):
    "This weekend, tapped on a Sunday, set next Saturday and Sunday."
    a.open(_family(), at='2026-12-20T09:41'); _off(a, -1); o = a.saved[KEY]['offs'][-1]; a.yes((o['from'], o['to']) == ('2026-12-20', '2026-12-20'), str(o))


def pictures_stay_through_a_tick(a):
    "Every picture on Today was drawn anew at each tick, so all of them blinked."
    a.open(_family()); a.js("document.querySelectorAll('#t-body img, #t-body svg.ch-av, #t-kids svg.ch-av').forEach(x => { x.__was = 1 })"); a.tap('Make your bed')
    got = a.js("[...document.querySelectorAll('#t-body .ch-job img, #t-body svg.ch-av, #t-kids svg.ch-av')].map(x => !!x.__was)"); a.yes(len(got) > 4 and all(got), f'{got.count(False)} of {len(got)} pictures were made anew')


def the_last_job_on_the_board_shows_all_done(a):
    "All done stood above the screen when the last job was at the bottom of the board, and a job left from before was not counted."
    j = lambda i, w: {'id': f'j{i}', 't': f'Chore {i}', 'ic': 'bed', 'when': w, 'who': 'maya', 'stars': 1, 'm': 0, 'days': ALL, 'made': '2026-12-14'}
    a.open(_family(jobs=[j(1, 'am'), j(2, 'pm'), j(3, 'eve'), {**j(4, 'any'), 'once': '2026-12-14'}])); _kid(a, 'maya'); a.tap(css='#t-board')
    for i in (1, 2, 3, 4): a.tap(css=f'#km-list [data-kj=j{i}]')
    top = a.js("document.querySelector('#km-list .ch-kmdone').getBoundingClientRect().top - document.querySelector('#km-list').getBoundingClientRect().top"); a.yes(top >= 0, f'{top} points above the top')
    a.yes('4 jobs are waiting' in a.js("document.querySelector('#km-list').innerText"), 'not all four are counted')
    a.js("document.querySelector('#km-x').click()"); a.wait(900); a.yes('for Monday' in a.js("document.querySelector('#t-checkw').innerText"), 'it says it was ticked on Monday')


def grown_ups_get_their_own_words(a):
    "A star chart for a partner or a flatmate opened on \"Add a child\", and spoke of school and pocket money (1 January 2027)."
    a.open({}); a.js("document.querySelector('#t-body [data-gr=\"1\"]').click()"); a.wait(300)
    home = a.js("document.querySelector('#home').innerText"); a.yes('Add a person' in home and 'child' not in home.lower().replace('children', ''), home[:300])
    a.tap(css='#t-first'); a.js("document.querySelector('#k-name').value = 'Sam'"); a.tap(css='#k-save'); a.wait(400)
    import re
    seen = []
    def look(where, sel):
        t = a.js("document.querySelector('%s').innerText" % sel) or ''
        bad = re.search(r'(?i)\b(child|school|pocket|grown-up|by age|toys?|bedtime)\b', t); seen.append(len(t))
        a.yes(not bad, f'{where} still says "{bad and bad[0]}"')
    look('Today', '#home'); a.tap(css='#t-ideas'); a.wait(500); look('the ideas', '#sh-ideas'); a.js("document.querySelector('#i-list [data-ii]').click()"); a.js("document.querySelector('[data-close=sh-ideas]').click()"); a.wait(500)
    look('Today with a job', '#home')
    for t in ('week', 'rew', 'prog'): _tab(a, t); look(t, '#' + t)
    a.yes(a.saved[KEY].get('grown') is True and min(seen) > 20, 'it is not kept, or a screen was empty')
    a.reopen(); a.js("document.querySelector('#home [data-settings]').click()"); a.wait(600)
    t = a.js("document.querySelector('#set').innerText"); a.yes('People' in t and 'Add a person' in t and 'Pocket' not in t, t[:300]); a.yes(a.saved[KEY].get('money') is False, 'grown-ups start with money on')


def a_chart_from_before_is_still_for_children(a):
    "A chart saved before there was a choice keeps its words."
    a.open(_family()); _settings(a); t = a.js("document.querySelector('#set').innerText"); a.yes('Add a child' in t and 'Pocket money' in t, t[:300])


def check_jobs_first_turned_off_can_be_undone(a):
    "Every waiting job counted at once, and turning it on again did not bring them back (the button test, 2 January 2027)."
    a.open(_family(done=_done('2026-12-15', st='wait')), at='2026-12-15T09:41'); _settings(a); a.js("document.querySelector('#st-check').click()"); a.wait(500)
    st = lambda: a.saved[KEY]['done']['2026-12-15']['bed_maya'].get('st')
    a.yes(st() is None, 'it still waits'); a.yes('1 waiting job counts now' in a.text(), 'it does not say so'); a.tap('Undo'); a.yes(st() == 'wait' and a.saved[KEY]['check'], 'Undo did not put it back')
