"""Split, 30 December 2026. Whose money it is must always add up to the penny."""
import re
def _g(id='flat', names=('Sam', 'Priya'), items=(), pays=(), **more): return {'id': id, 'name': id.capitalize(), 'ic': 'home', 'col': 0, 'cur': 'GBP', 'simp': True, 'made': '2026-12-01', 'people': [{'id': id + '0', 'name': 'You', 'me': True}] + [{'id': f'{id}{i + 1}', 'name': n} for i, n in enumerate(names)], 'items': list(items), 'pays': list(pays), 'reps': [], **more}
def _x(id, t, amt, by, day='2026-12-10', who=None, g='flat', n=3, **more): return {'id': id, 'kind': 'cost', 't': t, 'amt': amt, 'by': by, 'cat': 'other', 'date': day, 'at': 1796900000000, 'split': {'mode': 'eq', 'who': who or [f'{g}{i}' for i in range(n)]}, **more}
def _data(*groups, code='GBP'): return {'split:v1': {'groups': list(groups), 'code': code, 'me': 'You', 'simp': True, 'v': 2}}
def _tab(a, id): a.tap(css=f'.ui-screen:not([hidden]) [data-tab={id}]')
def _words(a, css): return a.js(f"(document.querySelector('{css}') || {{innerText: ''}}).innerText.replace(/\\s+/g, ' ').trim()")
def _group(a, id): a.tap(css=f'#h-body [data-g={id}]')
def _fill(a, css, v): a.page.locator(css).first.fill(v); a.wait(200)
def _cost(a, what, amt, add='#g-add', rep=None, save=True):
    a.tap(css=add); _fill(a, '#x-what', what); _fill(a, '#x-amt', amt)
    if rep: a.tap(css=f'#x-rep [data-r={rep}]')
    if save: a.tap(css='#x-save')
def _kept(a): return a.saved['split:v1']['groups']
PIZZA = [_x('p', 'Pizza', 12.5, 'flat1'), _x('t', 'Taxi', 30, 'flat0')]
SOLO = dict(g='al', n=2)

def a_name_rubbed_out_takes_nobody_out_of_their_costs(a):
    "Clearing Sam's name in Edit group wiped him out of every cost: 15.83 owed became 8.75, and the pizza was paid by 'Someone'."
    a.open(_data(_g(items=PIZZA))); _group(a, 'flat'); a.tap(css='#g-head [data-gedit]'); _fill(a, '#n-people input', ''); a.tap(css='#n-save')
    a.yes(a.count('#sh-grp') and 'need a name' in a.text(), 'it does not ask for the name'); a.yes(len(_kept(a)[0]['people']) == 3 if a.saved else True, 'Sam is gone')
    _fill(a, '#n-people input', 'Samuel'); a.tap(css='#n-save'); a.yes('£15.83' in _words(a, '#g-head') and 'Samuel owes you £1.67' in _words(a, '#g-head'), _words(a, '#g-head'))

def an_empty_row_for_a_new_person_is_still_dropped(a):
    "(Goes with the one above: the rows nobody filled in must not stop a save.) A clean new group also showed two black heads."
    a.open(); a.tap(css='#h-first'); _fill(a, '#n-name', 'Lisbon trip'); _fill(a, '#n-people input', 'Sam'); a.tap(css='#n-save'); a.wait(500)
    a.yes(len(_kept(a)[0]['people']) == 2, 'the empty row was kept'); a.yes(_kept(a)[0]['ic'] == 'luggage', 'the picture does not go with the name: ' + _kept(a)[0]['ic']); a.yes(a.count('.ui-toast.is-open') == 0, 'a message lies over Add a cost')

def somebody_wiped_out_before_is_back_and_the_money_adds_up(a):
    "A payer who had been wiped out left 'Someone' owed money by nobody in the list, and the balances no longer came to nought."
    g = _g(items=PIZZA); g['people'] = [p for p in g['people'] if p['id'] != 'flat1']; a.open(_data(g)); _group(a, 'flat'); a.tap(css='#g-view [data-v=bal]')
    a.yes('Someone owes £1.67' in _words(a, '#g-body') and '3 people' in _words(a, '#g-head'), _words(a, '#g-body'))

def undo_takes_a_repeating_cost_back_whole(a):
    "Undo took out one rent of four and left the rest, and the rule went on adding it every month."
    a.open(_data(_g(items=PIZZA))); _group(a, 'flat'); _cost(a, 'Rent', '900', rep='month', save=False)
    a.js("(() => { const d = document.querySelector('#x-date'); d.hidden = false; d.value = '2026-09-30'; d.onchange.call(d); })()"); a.tap(css='#x-save')
    a.yes(len(_kept(a)[0]['items']) == 5, 'the months due were not added'); a.tap('Undo'); a.yes('£15.83' in _words(a, '#g-head') and 'Rent' not in _words(a, '#g-body'), _words(a, '#g-head') + _words(a, '#g-body'))
    a.days(40); a.yes('£15.83' in _words(a, '#h-body') and len(_kept(a)[0]['items']) == 2, 'the rent came back: ' + _words(a, '#h-body')[:80])

def deleting_a_cost_that_repeats_asks_about_the_next_ones(a):
    "Rent was 'deleted' and came back a month later without a word."
    g = lambda: _data(_g(items=PIZZA + [_x('r', 'Rent', 900, 'flat0', rep='r1')], reps=[{'id': 'r1', 'every': 'month', 'day': 10, 'next': '2027-01-10', 'on': True, 'x': _x('r', 'Rent', 900, 'flat0')}]))
    a.open(g()); _group(a, 'flat'); a.tap(css='#g-list [data-x="flat|r"]'); a.tap(css='#d-del'); a.wait(400); a.tap('This one, and stop repeating'); a.yes('Rent' not in _words(a, '#g-body'), 'the rent is still there')
    a.tap('Undo'); a.yes('every month' in _words(a, '#g-body') and '£900.00' in _words(a, '#g-list'), 'undo did not put both back')
    a.tap(css='#g-list [data-x="flat|r"]'); a.tap(css='#d-del'); a.wait(400); a.tap('This one, and stop repeating'); a.days(40); a.yes('£15.83' in _words(a, '#h-body'), 'it came back: ' + _words(a, '#h-body')[:80])
    a.open(g()); _group(a, 'flat'); a.tap(css='#g-list [data-x="flat|r"]'); a.tap(css='#d-del'); a.wait(400); a.tap('Just this one'); a.days(40); a.yes(len(_kept(a)[0]['items']) == 3, 'just this one also stopped the next')

def _rome(): return _data(_g(names=('Sam',), items=[_x('t', 'Taxi', 30, 'flat0', n=2)]), _g('rome', ('Sam',), [_x('h', 'Hotel', 200, 'rome0', g='rome', n=2)], cur='EUR'))
def pounds_and_euros_are_never_added_together(a):
    "Sam owed 15 pounds and 100 euros, and the app said he owed 115 pounds, in three places."
    a.open(_rome()); h = _words(a, '#h-body'); a.yes('115' not in h and '£15.00' in h and '€100.00' in _words(a, '.bl-ps'), h)
    _tab(a, 'fr'); h = _words(a, '#f-body'); a.yes('115' not in h and 'owes you €100.00' in h, h)
    a.tap(css='#f-body [data-f=sam]'); h = _words(a, '#p-head .bl-you'); a.yes('owes you £15.00' in h and 'also owes you €100.00' in h, h)

def a_new_currency_leaves_old_debts_alone(a):
    "Picking yen for new groups turned a debt of 10 pounds into 10 yen, under 'All square'."
    a.open(_data(_g(names=('Sam',), items=[_x('t', 'Taxi', 20, 'flat0', n=2)]), code='JPY')); h = _words(a, '#h-body'); a.yes('¥' not in h and 'You’re owed £10.00' in h, h)

def a_cost_with_one_friend_shows_on_the_first_screen(a):
    "With only one-to-one costs the first screen still said 'Make a group', as if nothing had been added."
    a.open(_data(_g('al', ('Alex',), [_x('l', 'Lunch', 20, 'al0', **SOLO)], solo=True))); h = _words(a, '#h-body'); a.yes('You’re owed £10.00' in h and 'Alex' in h and 'Make a group' in h, h)

def the_small_line_adds_up_to_the_bars(a):
    "The line under the big figure counted by group and the bars by friend: 99.01 and 60.64 over bars that came to 68.71 and 30.34."
    a.open('demo'); v = lambda css: round(sum(float(t.replace(',', '')) for t in a.js(f"[...document.querySelectorAll('{css}')].map(e => e.textContent.replace(/[^0-9.]/g, ''))")), 2)
    n = [float(t.replace(',', '')) for t in re.findall(r'£([\d,.]+\d)', _words(a, '.bl-hero p'))]; a.yes(n == [v('.bl-p.in i'), v('.bl-p.out i')], f'{n} over bars of {v(".bl-p.in i")} and {v(".bl-p.out i")}')

def a_payment_being_put_right_is_not_counted_twice(a):
    "Changing a payment of 10 to 15 on a debt of 30 said 5 would still be owed, not 15."
    a.open(_data(_g(names=('Priya',), items=[_x('t', 'Taxi', 60, 'flat0', n=2)], pays=[{'id': 'y', 'from': 'flat1', 'to': 'flat0', 'amt': 10, 'date': '2026-12-11', 'at': 1796990000000, 'how': 'cash'}])))
    _group(a, 'flat'); a.tap(css='#g-list [data-py]'); _fill(a, '#y-amt', '15'); a.yes('£15.00 will still be owed' in _words(a, '#y-say'), _words(a, '#y-say')); a.tap(css='#y-save'); a.yes('owes you £15.00' in _words(a, '#g-head'), _words(a, '#g-head'))

def the_add_button_never_lies_over_paid(a):
    "The round + lay over the Paid buttons in Balances, and beside the empty group's own button."
    a.open(_data(_g(items=PIZZA), _g('new'))); _group(a, 'flat'); a.yes(a.count('#g-add') == 1, 'no + on Spending'); a.tap(css='#g-view [data-v=bal]'); a.yes(a.count('#g-add') == 0, 'the + is over Balances'); a.tap(css='#g-view [data-v=exp]'); a.yes(a.count('#g-add') == 1, 'the + did not come back')

def cancel_leaves_no_friend_behind_and_a_wrong_name_can_be_put_right(a):
    "A mistyped friend stayed for ever, even after Cancel, and could not be renamed."
    a.open(); _tab(a, 'fr'); a.tap(css='#f-first'); _fill(a, '#w-name', 'Alexx'); a.tap(css='#w-go'); a.wait(400); a.tap(css='#x-cancel'); a.yes(a.count('#f-first') == 1 and not _solo(a), 'Alexx is still there')
    a.tap(css='#f-first'); _fill(a, '#w-name', 'Alexx'); a.tap(css='#w-go'); a.wait(400); _fill(a, '#x-what', 'Lunch'); _fill(a, '#x-amt', '20'); a.tap(css='#x-save'); a.tap(css='#f-body [data-f=alexx]'); a.tap(css='#p-head [data-pedit]'); _fill(a, '#rn-name', 'Alex'); a.tap(css='#rn-save')
    a.yes('Alex owes you £10.00' in _words(a, '#p-head'), _words(a, '#p-head')); a.reopen(); a.yes('Alexx' not in a.text() and 'Alex' in a.text(), 'the old name came back')
def _solo(a): return [g for g in a.saved.get('split:v1', {}).get('groups', []) if g.get('solo')]

def two_friends_never_end_up_under_one_name(a):
    "Friends could not be renamed at all; now that they can, a name that is taken would add two people's money together."
    a.open(_data(_g(items=PIZZA))); _tab(a, 'fr'); a.tap(css='#f-body [data-f=sam]'); a.tap(css='#p-head [data-pedit]'); _fill(a, '#rn-name', 'priya'); a.tap(css='#rn-save'); a.yes(a.count('#sh-ren') == 1 and 'already have' in a.text(), 'two people share a name')

def the_spare_penny_goes_round(a):
    "Three times 10.00 between three: Priya owed 10.02 and Sam 9.99, always the same person a penny worse off."
    a.open(_data(_g())); _group(a, 'flat'); a.tap(css='#g-first'); _fill(a, '#x-what', 'Pizza'); _fill(a, '#x-amt', '10'); a.yes('£3.34 or £3.33 each' in _words(a, '#x-check'), _words(a, '#x-check')); a.tap(css='#x-save')
    _cost(a, 'Pizza', '10'); _cost(a, 'Pizza', '10'); h = _words(a, '#g-head'); a.yes('Sam owes you £10.00' in h and 'Priya owes you £10.00' in h, h)

def debts_as_they_are_add_up_to_the_penny(a):
    "With several people paying, each debt was rounded by itself, so the payments did not come to what was owed."
    g = _g(names=('Sam', 'Priya', 'Ollie'), simp=False, items=[_x('b', 'Meal', 10, 'flat0', who=['flat1', 'flat3'], byx={'flat0': 1, 'flat1': 1, 'flat2': 1})]); a.open(_data(g)); _group(a, 'flat'); a.tap(css='#g-view [data-v=bal]')
    v = a.js("[...document.querySelectorAll('#g-body .bl-up .m')].filter(e => e.textContent.includes('Ollie')).map(e => +e.querySelector('b').textContent.replace(/[^0-9.]/g, ''))"); a.yes(round(sum(v), 2) == 5, f'Ollie owes 5.00 and is asked for {v}')

def euros_are_euros_and_a_flight_is_a_plane(a):
    "It said 'in Euros' and 'in Pound sterlings', and a flight had a red car."
    d = _rome(); d['split:v1']['groups'][1]['items'].append(_x('f', 'Flights', 80, 'rome0', g='rome', n=2, cat='travel')); a.open(d); _group(a, 'rome'); a.yes('in euros' in _words(a, '#g-head'), _words(a, '#g-head')); a.yes(a.count('#g-list img[src*=plane]') == 1, 'no plane by the flight')

def the_total_fits_in_its_ring(a):
    "A total of 921.09 ran over the ring in Totals."
    a.open(_data(_g(items=[_x('t', 'Roof', 12921.09, 'flat0')]))); _group(a, 'flat'); a.tap(css='#g-view [data-v=tot]'); w = a.js("(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.bl-donut .ring b')); return r.getBoundingClientRect().width; })()"); a.yes(w <= 76, f'{w:.0f} points wide in a hole of 78')
    a.yes('1 of 1 cost' in a.text() and '1 of 1 costs' not in a.text(), '1 of 1 costs')

def no_colour_is_asked_for_that_changes_nothing(a):
    "Eight colours for a group, and choosing one changed nothing."
    a.open(_data(_g())); _group(a, 'flat'); a.tap(css='#g-head [data-gedit]'); a.yes('Colour' not in _words(a, '#sh-grp'), 'the colours are still there')

def a_new_rhythm_starts_from_the_last_one(a):
    "Rent changed from every month to every week still waited for next month."
    a.open(_data(_g(items=[_x('r', 'Rent', 90, 'flat0', rep='r1')], reps=[{'id': 'r1', 'every': 'month', 'day': 10, 'next': '2027-01-10', 'on': True, 'x': _x('r', 'Rent', 90, 'flat0')}]))); _group(a, 'flat'); a.tap(css='#g-list [data-x]'); a.tap(css='#d-edit'); a.wait(400); a.tap(css='#x-rep [data-r=week]'); a.tap(css='#x-save'); a.yes('next 17 Dec' in _words(a, '#g-body'), _words(a, '#g-body'))

def _val(a, css): return a.js(f"document.querySelector('{css}').value")
def _has(a, css): return a.js(f"!!document.activeElement && document.activeElement.matches('{css}')")
def _enter(a): a.page.keyboard.press('Enter'); a.wait(300)

def a_cost_half_typed_is_there_after_a_phone_call(a):
    "Taxi, 18.40, paid by Sam: gone when the phone rang and they came back."
    a.open(_data(_g(items=PIZZA))); _group(a, 'flat'); _cost(a, 'Taxi home', '18.40', save=False); a.tap(css='#x-by [data-p=flat1]'); a.reopen()
    a.yes(a.count('#sh-exp') == 1, 'the cost is gone')
    if a.count('#sh-exp'): a.yes(_val(a, '#x-what') == 'Taxi home' and _val(a, '#x-amt') == '18.40' and a.count('#x-by [data-p=flat1].on') == 1, 'not as it was left'); a.tap(css='#x-save'); x = _kept(a)[0]['items'][-1]; a.yes(x['t'] == 'Taxi home' and x['amt'] == 18.4 and x['by'] == 'flat1', str(x))
    a.reopen(); a.yes(a.count('#sh-exp') == 0 and len(_kept(a)[0]['items']) == 3, 'it came back after it was saved')
    _group(a, 'flat'); _cost(a, 'Bus', '3', save=False); a.tap(css='#x-cancel'); a.reopen(); a.yes(a.count('#sh-exp') == 0, 'it came back after Cancel')
    _group(a, 'flat'); _cost(a, 'Bus', '3', save=False); a.days(1); a.yes(a.count('#sh-exp') == 0, 'yesterday is still in the way')

def a_change_half_typed_changes_that_cost(a):
    "(Goes with the one above.) A change cut short by a call must change its own cost, not add a second."
    a.open(_data(_g(items=PIZZA))); _group(a, 'flat'); a.tap(css='#g-list [data-x="flat|t"]'); a.tap(css='#d-edit'); a.wait(400); _fill(a, '#x-amt', '36'); a.reopen(); a.yes(a.count('#sh-exp') == 1, 'the change is gone')
    if a.count('#sh-exp'): a.tap(css='#x-save'); i = _kept(a)[0]['items']; a.yes(len(i) == 2 and i[1]['amt'] == 36, str(i))

def a_new_group_half_typed_is_there_after_a_phone_call(a):
    "Three names typed for a trip were gone after a call."
    a.open(); a.tap(css='#h-first'); _fill(a, '#n-name', 'Lisbon trip'); _fill(a, '#n-people input', 'Maya'); a.reopen(); a.yes(a.count('#sh-grp') == 1, 'the group is gone')
    if a.count('#sh-grp'): a.yes(_val(a, '#n-people input') == 'Maya', 'Maya is gone'); a.tap(css='#n-save'); a.wait(500); g = _kept(a); a.yes(len(g) == 1 and g[0]['name'] == 'Lisbon trip' and g[0]['ic'] == 'luggage', str(g)); a.reopen(); a.yes(a.count('#sh-grp') == 0, 'it came back after it was made')

def with_one_group_the_plus_goes_straight_to_the_cost(a):
    "With one group, the + still asked where the cost goes, every time; and a cost never said which group it was for."
    a.open(_data(_g(items=PIZZA))); a.tap(css='#home [data-add]'); a.wait(400); a.yes(a.count('#sh-pick') == 0 and a.count('#sh-exp') == 1, 'it asks first'); a.yes('Flat' in _words(a, '#x-where'), 'it does not say where')
    _fill(a, '#x-what', 'Lunch'); _fill(a, '#x-amt', '14'); a.tap(css='#x-where'); a.wait(400); a.tap(css='#k-body [data-f=Priya]'); a.wait(700); a.yes('Just you and Priya' in _words(a, '#x-where') and _val(a, '#x-what') == 'Lunch' and _val(a, '#x-amt') == '14', 'the words were lost on the way')
    a.tap(css='#x-save'); a.yes([g['name'] for g in _kept(a)] == ['Flat', 'Priya'] and len(_kept(a)[1]['items']) == 1, str([g['name'] for g in _kept(a)]))

def the_group_used_last_comes_first(a):
    "With several groups the oldest one always stood first."
    a.open(_data(_g('old', items=[_x('o', 'Bus', 3, 'old0', g='old')]), _g('trip', items=[_x('n', 'Bus', 3, 'trip0', g='trip', at=1797000000000)]) )); a.tap(css='#home [data-add]'); a.wait(400); a.yes('Trip' in _words(a, '#k-body .bl-grp'), _words(a, '#k-body .bl-grp'))

def return_goes_to_the_next_box(a):
    "What, then how much: two boxes and three taps, because Return only put the keyboard away. The same for each name in a group."
    a.open(_data(_g())); _group(a, 'flat'); a.tap(css='#g-first'); a.wait(500); a.yes(_has(a, '#x-what'), 'the first box has no cursor'); a.page.keyboard.type('Pizza'); _enter(a); a.yes(_has(a, '#x-amt'), 'Return does not go to the amount'); a.page.keyboard.type('12.50'); a.tap(css='#x-save'); a.yes(_kept(a)[0]['items'][0]['amt'] == 12.5, 'not saved')
    a.open(); a.tap('A night out'); a.wait(500)
    for n in ('Sam', 'Priya', 'Ollie'): a.page.keyboard.type(n); _enter(a)
    _enter(a); a.tap(css='#n-save'); a.wait(500); a.yes([p['name'] for p in _kept(a)[0]['people']] == ['You', 'Sam', 'Priya', 'Ollie'], str(_kept(a)[0]['people']))

def a_group_holds_no_two_of_one_name(a):
    "Two Sams in one group were counted as one friend, with their money added together."
    a.open(); a.tap('A night out'); a.wait(500); _fill(a, '#n-people [data-pn="1"]', 'Sam'); _fill(a, '#n-people [data-pn="2"]', 'sam '); a.tap(css='#n-save'); a.yes(a.count('#sh-grp') == 1 and 'two called' in a.text(), 'two Sams were let in')

def owed_as_much_as_you_owe_is_not_all_square(a):
    "Owed 10 by Sam and owing Alex 10, it said All square over a line that said otherwise."
    a.open(_data(_g(names=('Sam',), items=[_x('t', 'Taxi', 20, 'flat0', n=2)]), _g('al', ('Alex',), [_x('l', 'Lunch', 20, 'al1', **SOLO)], solo=True))); h = _words(a, '.bl-hero'); a.yes('All square' not in h and 'Even' in h and '£10.00 owed to you' in h, h)

def a_tucked_away_group_comes_back_with_a_new_debt(a):
    "Rent repeated in a settled group that was tucked away: the debt was real and the group stayed hidden."
    a.open(_data(_g(items=[], arch=True, reps=[{'id': 'r1', 'every': 'month', 'day': 20, 'next': '2026-12-20', 'on': True, 'x': _x('r', 'Rent', 900, 'flat0')}]), _g('done', arch=True))); a.yes(a.count('#h-arch') == 1 and '2 settled' in _words(a, '#h-arch'), 'not tucked away to start with')
    a.days(7); a.yes('1 settled' in _words(a, '#h-arch') and a.count('#h-body [data-g=flat]') == 1, _words(a, '#h-body'))

def pictures_stay_when_a_page_is_written_anew(a):
    "Every tap wrote the page anew and its pictures were read again: gone for a blink."
    a.open(_data(_g(items=PIZZA))); _group(a, 'flat'); a.js("(window.__p = document.querySelector('#g-head img'), 1)"); a.tap(css='#g-view [data-v=bal]'); a.yes(a.js("window.__p.isConnected"), 'the picture was thrown away')
    a.tap(css='#g-view [data-v=exp]'); a.tap(css='#g-add'); a.js("(window.__p = document.querySelector('#x-cat img'), 1)"); _fill(a, '#x-what', 'Taxi'); a.yes(a.js("window.__p.isConnected"), 'ten pictures are read again with every letter')

def both_bars_start_on_the_middle_line(a):
    "In Balances the green bar began 10 points beside the line the red one ended on."
    a.open(_data(_g(items=PIZZA))); _group(a, 'flat'); a.tap(css='#g-view [data-v=bal]'); v = a.js("[document.querySelector('.bl-bal .l i').getBoundingClientRect().right, document.querySelector('.bl-bal .r i').getBoundingClientRect().left]"); a.yes(abs(v[0] - v[1]) < 1.5, str(v))


def the_line_between_two_is_pulled(a):
    "Sixty to forty between two people was typed twice, and had to add up (1 January 2027)."
    a.open(_data(_g(names=('Sam',), items=[_x('p', 'Pizza', 12, 'flat0', n=2)]))); _group(a, 'flat'); _cost(a, 'Rent', '100', save=False); a.tap(css='#x-mode [data-m=pc]'); v = lambda: [int(float(x)) for x in a.js("[...document.querySelectorAll('#x-split [data-s]')].map(e => e.value)")]
    a.yes(v() == [50, 50], str(v())); a.drag('#x-split .bar', dx=70); a.yes(v()[0] > 55 and sum(v()) == 100 and v()[0] % 5 == 0, f'pulled it is {v()}'); a.tap(css='#x-save'); got = [x for x in _kept(a)[0]['items'] if x['t'] == 'Rent'][0]['split']; a.yes(got['mode'] == 'pc', str(got))


def undo_puts_a_settled_group_away_again(a):
    "A payment written down, or deleted, in a group that was put away brought it back, and Undo left it there."
    a.open(_data(_g(names=('Priya',), items=[_x('t', 'Taxi', 60, 'flat0', n=2)], pays=[{'id': 'y', 'from': 'flat1', 'to': 'flat0', 'amt': 30, 'date': '2026-12-11', 'at': 1796990000000, 'how': 'cash'}], arch=True), _g('new')))
    a.tap(css='#h-arch'); a.wait(500); _group(a, 'flat'); a.tap(css='#g-list [data-py]'); _fill(a, '#y-amt', '10'); a.tap(css='#y-save'); a.wait(300)
    a.yes(not _kept(a)[0].get('arch'), 'money is owed in it and it is still put away'); a.tap('Undo'); a.wait(300); a.yes(_kept(a)[0].get('arch') is True and _kept(a)[0]['pays'][0]['amt'] == 30, 'Undo leaves it out')
    a.tap(css='#g-list [data-py]'); a.tap(css='#y-del'); a.wait(300); a.yes(not _kept(a)[0].get('arch') and not _kept(a)[0]['pays'], 'the payment is not deleted, or it is still put away'); a.tap('Undo'); a.wait(300); a.yes(_kept(a)[0].get('arch') is True and len(_kept(a)[0]['pays']) == 1, 'Undo of a deleted payment leaves it out')
