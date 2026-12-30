"""Budget: what was mended on 30 December 2026."""
import re

NOW = '2026-12-30T09:41'


def _cat(i, name, **k): return dict({'id': i, 'name': name, 'ic': 'list'}, **k)


def _state(**k):
    s = {'groups': [{'id': 'g1', 'name': 'Bills', 'cats': [_cat('rent', 'Rent')]}, {'id': 'g2', 'name': 'Everyday', 'cats': [_cat('food', 'Groceries'), _cat('bus', 'Transport')]}, {'id': 'g3', 'name': 'Saving', 'cats': [_cat('hol', 'Holiday')]}],
         'assign': {}, 'tx': [], 'bills': [], 'set': {'cur': '£'}, 'fold': {}, 'accs': [], 'nw': {}}
    s.update(k); return {'budget:v1': s}


def _in(v, d='2026-12-01'): return {'id': 'in' + d, 'at': 1, 'd': d, 'amt': v, 'cat': 'income', 'payee': 'Salary', 'note': ''}


def _out(v, cat, d='2026-12-10'): return {'id': 'o' + str(cat) + d, 'at': 2, 'd': d, 'amt': -v, 'cat': cat, 'payee': 'Shop', 'note': ''}


def _bill(**k): return dict({'id': 'b1', 'name': 'Rent', 'amt': 700, 'next': '2026-12-31', 'dom': 31, 'every': 'month', 'cat': 'rent'}, **k)


def _s(a): return a.saved['budget:v1']


def _tab(a, t): return a.tap(css=f'.ui-screen:not([hidden]) [data-tab={t}]')


def _head(a): return a.js("document.querySelector('#wl-lab').textContent + ' ' + document.querySelector('#wl-n').textContent")


def _card(a): return a.js("document.querySelector('#rta').innerText")


def _undo(a): a.tap(css='.ui-toast button'); a.wait(300)


ACCS = [{'id': 'a1', 'name': 'Main', 'kind': 'current', 'bal': 1000}, {'id': 'a2', 'name': 'Card', 'kind': 'credit', 'bal': -50}]


def a_paid_bill_leaves_the_account(a):
    "Paid added the spending but the account kept the money."
    a.open(_state(accs=ACCS, bills=[_bill()], set={'cur': '£', 'acc': 'a1'}), at=NOW); _tab(a, 'bl'); a.tap('Paid')
    a.yes(_s(a)['accs'][0]['bal'] == 300, f"the account has {_s(a)['accs'][0]['bal']}"); a.yes('from Main' in a.text(), 'which account is not said')
    _undo(a); a.yes(_s(a)['accs'][0]['bal'] == 1000 and not _s(a)['tx'], 'Undo did not put the money back')


def a_bill_can_go_out_of_its_own_account(a):
    "A bill could not say which account it goes out of."
    a.open(_state(accs=ACCS, bills=[_bill()], set={'cur': '£', 'acc': 'a1'}), at=NOW); _tab(a, 'bl'); a.tap(css='#bills .bg-bill b'); a.tap(css='#bi-acc [data-a=a2]'); a.tap(css='#bi-save'); a.tap(css='#bills [data-pay]')
    a.yes([x['bal'] for x in _s(a)['accs']] == [1000, -750], 'it did not go out of the account picked')


def a_new_number_takes_the_place_of_the_old(a):
    "Typing in a filled box added to the old number: 290.00 became 290.00350."
    a.open(_state(tx=[_in(1000)], assign={'2026-12': {'food': 290}}), at=NOW); a.tap('Everyday'); a.tap('Groceries'); a.type('350', css='#ct-as'); a.enter()
    a.yes(_s(a)['assign']['2026-12']['food'] == 350, f"planned {_s(a)['assign']['2026-12']['food']}")


def what_you_have_now_is_after_what_you_logged(a):
    "£720 logged before the start was taken off the £1,000 somebody said they have."
    a.open(_state(tx=[_out(20, 'food'), _out(700, 'rent')]), at=NOW); a.type('1000', css='#start-in'); a.tap('Start my budget')
    a.yes('£1,000.00' in _head(a), 'the number is ' + _head(a)); a.yes('Over' not in a.text(), 'it says over')
    left = sum(t['amt'] for t in _s(a)['tx']); a.yes(round(left, 2) == 1000, f'in all there is {left}')


def spending_with_no_category_is_covered_too(a):
    "The same for payments from a statement that have no category yet, last month's among them."
    a.open(_state(tx=[_out(30, None, '2026-11-20'), _out(20, 'food', '2026-11-21')]), at=NOW); a.type('500', css='#start-in'); a.tap('Start my budget')
    a.yes('£500.00' in _head(a), 'the number is ' + _head(a)); a.tap(css='#m-prev'); a.yes('More given out' not in a.text(), 'November is short')


def the_first_number_is_the_one_you_typed(a):
    "£1,500 typed in, and the big number said £0.00."
    a.open(at=NOW); a.type('1500', css='#start-in'); a.tap('Start my budget'); a.yes('Left to plan £1,500.00' == _head(a), 'it says ' + _head(a))
    a.tap(css='#first-cat'); a.type('600', css='#ct-as'); a.enter(); a.tap('Done'); a.yes('£600.00' in _head(a) and '£900.00' in _card(a), 'after planning: ' + _head(a) + _card(a))


def next_months_bill_paid_early_is_next_months(a):
    "January's rent paid on 30 December came out of December, whose rent was already paid."
    a.open(_state(tx=[_in(2000), _out(700, 'rent', '2026-12-01')], assign={'2026-12': {'rent': 700, 'food': 200}}, bills=[_bill(next='2027-01-01', dom=1)]), at=NOW); _tab(a, 'bl'); a.tap(css='#bills [data-pay]'); a.yes('counted in January' in a.text(), 'it does not say so'); _tab(a, 'pl')
    a.yes('£200.00' in _head(a) and 'Over' not in _head(a), 'December: ' + _head(a)); a.tap(css='#m-next'); a.yes('£700.00 spent' in a.text(), 'January does not have it')
    a.yes(_s(a)['bills'][0]['next'] == '2027-02-01', 'the next date is wrong')
    a.open(_state(bills=[_bill()]), at=NOW); _tab(a, 'bl'); a.tap(css='#bills [data-pay]'); a.yes(_s(a)['tx'][0]['d'] == '2026-12-30', "this month's bill paid early keeps the day it was paid")


def only_money_that_is_there_can_be_moved(a):
    "£500 could be moved out of a category that had £200."
    a.open(_state(tx=[_in(1000)], assign={'2026-12': {'food': 200}}), at=NOW); a.tap('Everyday'); a.tap('Groceries'); a.tap(css='#ct-mv'); a.type('500', css='#mv-amt'); a.tap(css='#mv-cats [data-o=bus]'); a.tap(css='#mv-go')
    a.yes(_s(a)['assign']['2026-12']['food'] == 200, 'it was moved') if 'budget:v1' in a.saved else None; a.yes('has £200.00 to give' in a.text(), 'it does not say why')
    a.page.keyboard.type('150'); a.tap(css='#mv-go'); a.yes(_s(a)['assign']['2026-12'] == {'food': 50, 'bus': 150}, str(_s(a)['assign'])); _undo(a); a.yes(_s(a)['assign']['2026-12'] == {'food': 200}, 'Undo did not put it back')


def money_given_to_january_is_gone_from_december(a):
    "The same pounds were offered again in December."
    a.open(_state(tx=[_in(500)], assign={'2026-12': {'food': 400}, '2027-01': {'bus': 60}}), at=NOW); a.yes('£40.00' in _card(a), 'December: ' + _card(a)); a.tap(css='#m-next'); a.yes('£40.00' in _card(a), 'January: ' + _card(a))
    a.open(_state(tx=[_in(500), _in(1000, '2027-01-01')], assign={'2026-12': {'food': 400}, '2027-01': {'bus': 900}}), at=NOW); a.yes('£100.00' in _card(a), "January planned out of January's own pay was taken from December")


def sharing_out_covers_what_is_overspent_first(a):
    "Share it out left the overspent category red, and called a bill a target."
    a.open(_state(tx=[_in(300), _out(20, 'food')], bills=[_bill()], assign={'2026-12': {'bus': 5}}), at=NOW); a.tap('Share it out')
    A = _s(a)['assign']['2026-12']; a.yes(A.get('food') == 20 and A.get('rent') == 275, str(A)); a.yes('£295.00 shared out, £0.00 left' in a.text(), 'the words'); _undo(a); a.yes(_s(a)['assign']['2026-12'] == {'bus': 5}, 'Undo')


def sharing_out_offers_every_category(a):
    "The list stopped at twelve, so gifts and savings were missing."
    a.open(at=NOW); a.type('1500', css='#start-in'); a.tap('Start my budget'); a.js("document.querySelector('#auto') && 1")
    a.tap('Everyday'); a.tap('Groceries'); a.type('10', css='#ct-as'); a.enter(); a.tap('Done'); a.tap('Share it out'); a.yes(a.js("document.querySelectorAll('#mn-list [data-mi]').length") == 15, 'not all fifteen')


def a_closed_card_says_what_is_over(a):
    "Overspending hid in closed cards."
    a.open(_state(tx=[_in(1000), _out(20, 'food'), _out(5, 'bus')], assign={'2026-12': {'rent': 100}}), at=NOW)
    a.yes('2 over' in a.text(), 'the closed card does not say so'); a.tap('Everyday'); a.yes('2 over' not in a.text(), 'said twice once it is open')


def the_card_you_spent_from_is_open(a):
    "Spending on Everyday left Bills open, and what was added out of sight."
    a.open(_state(tx=[_in(1000)], assign={'2026-12': {'food': 100}}), at=NOW); a.tap(css='#wallet [data-add]'); a.type('9', css='#ad-amt'); a.tap(css='#ad-cats [data-c=food]'); a.tap(css='#ad-go')
    a.yes(a.js("document.querySelector('[data-g=g2]').getAttribute('aria-expanded')") == 'true', 'the card is shut')


def the_plan_moves_on_at_new_year(a):
    "Left open over New Year the plan stayed in December."
    a.open(_state(tx=[_in(1000)], assign={'2026-12': {'food': 100}}), at=NOW); a.hours(72); a.yes(a.js("document.querySelector('#m-label').textContent") == 'January', a.js("document.querySelector('#m-label').textContent"))


def no_amount_says_so(a):
    "Add spending with no amount did nothing that could be seen."
    a.open(_state(tx=[_in(1000)]), at=NOW); a.tap(css='#wallet [data-add]'); a.tap(css='#ad-go'); a.yes('Put in how much it was' in a.text(), 'nothing is said')


def a_group_can_be_deleted_and_moved(a):
    "A group made by mistake stayed for good."
    a.open(_state(tx=[_in(1000), _out(9, 'food')], assign={'2026-12': {'food': 100}}), at=NOW); a.js("document.querySelector('#open-set').click()"); a.wait(600)
    a.tap(css='#s-ren'); a.tap('Everyday'); a.tap('Move up'); a.yes([g['id'] for g in _s(a)['groups']] == ['g2', 'g1', 'g3'], 'it did not move')
    a.tap(css='#s-ren'); a.tap(css='#mn-list [data-mi="0"]'); a.tap(css='#mn-list .danger'); a.tap(css='#ak-ok'); s = _s(a)
    a.yes([g['id'] for g in s['groups']] == ['g1', 'g3'] and not s['assign'] and s['tx'][1]['cat'] is None, 'it is not gone'); _undo(a); s = _s(a)
    a.yes(len(s['groups']) == 3 and s['assign']['2026-12']['food'] == 100 and s['tx'][1]['cat'] == 'food', 'Undo did not bring it all back')


def an_american_phone_reads_american_words(a):
    "Council tax, Current account and a week from Monday on an American phone."
    a.open(us=True, at=NOW); t = a.js("document.body.textContent"); _tab(a, 'bl'); t += a.text()
    a.js("document.querySelector('#acc-open').click()"); a.wait(500); a.tap(css='#acc-add'); t += a.text(); a.yes('Checking account' in t, 'no checking account')
    a.yes(not re.search('Council tax|Current account|current account', t.split('<style')[0].split("'use strict'")[0] + a.text()), 'British words')
    a.open('demo', us=True, at=NOW); t = a.text(); a.yes('Council' not in t and 'Utilities' in t, 'the example month'); a.yes('$211.61' in t, 'the example does not add up'); _tab(a, 'tx'); a.tap('Calendar'); a.yes(a.js("document.querySelector('.bg-cal .wd').textContent") == 'S' and a.js("document.querySelectorAll('.bg-cal span.x').length") == 2, 'the week does not start on Sunday, or Tuesday 1 December is not under Tuesday')


def the_warning_is_a_white_card(a):
    "Dark red words on a red card."
    a.open(_state(tx=[_in(100)], assign={'2026-12': {'food': 200}}), at=NOW); a.yes(a.js("getComputedStyle(document.querySelector('.bg-rta')).backgroundColor") == 'rgb(255, 255, 255)', 'the card is red')


def a_savings_bar_fills_as_you_save(a):
    "£500 of £900 saved, and the bar was empty."
    s = _state(tx=[_in(1000)], assign={'2026-12': {'hol': 500}}); s['budget:v1']['groups'][2]['cats'][0]['target'] = {'kind': 'by', 'amt': 1000, 'by': '2027-06'}
    a.open(s, at=NOW); a.tap('Saving'); a.yes(a.js("document.querySelector('[data-cat=hol] .bar i').style.width") == '50%', 'the bar is ' + str(a.js("document.querySelector('[data-cat=hol] .bar i').style.width")))


CASH = [{'id': 'c1', 'name': 'Cash', 'kind': 'cash', 'bal': 38}, {'id': 'a1', 'name': 'Main', 'kind': 'current', 'bal': 1000}]


def _bals(a): return [x['bal'] for x in _s(a)['accs']]


def a_bill_leaves_an_account_never_used_before(a):
    "With one account, never picked for any spending, a paid bill left its money there."
    a.open(_state(accs=ACCS[:1]), at=NOW); _tab(a, 'bl'); a.tap(css='#bills [data-qb=Rent]'); a.type('700', css='#bi-a'); a.tap(css='#bi-save'); a.tap(css='#bills [data-pay]')
    a.yes(_bals(a) == [300], f'the account has {_bals(a)}')
    a.open(_state(accs=ACCS[:1], bills=[_bill(acc=None)]), at=NOW); _tab(a, 'bl'); a.tap(css='#bills [data-pay]'); a.yes(_bals(a) == [300], 'a bill saved with no account said still leaves it there')


def rent_does_not_come_out_of_the_coffee_money(a):
    "After a coffee paid in cash the rent came out of Cash."
    a.open(_state(accs=CASH, bills=[_bill()], set={'cur': '£', 'acc': 'c1'}), at=NOW); _tab(a, 'bl'); a.tap(css='#bills [data-pay]'); a.yes(_bals(a) == [38, 300], f'the accounts have {_bals(a)}')


def a_bill_can_go_out_of_no_account(a):
    "New with the mend above: no account, picked on purpose, stays so, and saving a bill untouched picks nothing for it."
    a.open(_state(accs=CASH, bills=[_bill()]), at=NOW); _tab(a, 'bl'); a.tap(css='#bills .bg-bill b'); a.tap(css='#bi-save'); a.yes('acc' not in _s(a)['bills'][0], 'an account was picked for them')
    a.tap(css='#bills .bg-bill b'); a.tap(css='#bi-acc [data-a=a1]'); a.tap(css='#bi-save'); a.tap(css='#bills [data-pay]'); a.yes(_bals(a) == [38, 1000], 'it went out of an account all the same')


def a_quick_second_tap_pays_nothing_else(a):
    "Paid tapped twice fast also paid the next bill."
    a.open(_state(bills=[_bill(), _bill(id='b2', name='Water', next='2027-01-02', dom=2)]), at=NOW); _tab(a, 'bl'); a.js("(() => { for (let i = 0; i < 2; i++) document.querySelector('#bills [data-pay]').click(); })()"); a.wait(700)
    a.yes([t['payee'] for t in _s(a)['tx']] == ['Rent'], str([t['payee'] for t in _s(a)['tx']])); a.tap(css='#bills [data-pay]'); a.yes(len(_s(a)['tx']) == 2, 'the next one cannot be paid after it')


def a_deleted_payment_makes_its_bill_due_again(a):
    "The payment of a bill was deleted and the bill still counted as paid."
    a.open(_state(accs=ACCS[:1], bills=[_bill()]), at=NOW); _tab(a, 'bl'); a.tap(css='#bills [data-pay]'); a.yes(_s(a)['bills'][0]['next'] == '2027-01-31', 'the date'); a.wait(4500)
    _tab(a, 'tx'); a.tap('Rent'); a.tap(css='#ad-del'); a.wait(400); a.yes(_s(a)['bills'][0]['next'] == '2026-12-31' and _bals(a) == [1000], f"next {_s(a)['bills'][0]['next']}, {_bals(a)}")
    _undo(a); a.yes(_s(a)['bills'][0]['next'] == '2027-01-31' and _bals(a) == [300], 'Undo did not pay it again')


def an_older_payment_deleted_leaves_the_bill(a):
    "New with the mend above: only the last payment moves the date back."
    a.open(_state(bills=[_bill(next='2027-01-31')], tx=[dict(_out(700, 'rent', '2026-10-31'), payee='Rent', bill='b1')]), at=NOW); _tab(a, 'tx'); a.tap('Rent'); a.tap(css='#ad-del'); a.wait(400); a.yes(not _s(a)['tx'] and _s(a)['bills'][0]['next'] == '2027-01-31', 'the date moved')
