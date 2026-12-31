"""Subscriptions, mended 30 December 2026. See tests/mended.py."""
AT = 1797202800000  # 13 December 2026
def _s(**k): return {'id': k.get('name', 'x')[:4], 'at': AT, 'hist': [], 'unit': 'm', 'n': 1, 'trial': False, 'tend': None, 'card': '', 'note': '', 'start': None, 'cat': 'other', 'col': 6, 'price': 10, 'day': int(k['next'][8:]), **k}
def _open(a, *subs, at='2026-12-15T09:41', per='m', **k): a.open({'subs:v1': {'subs': list(subs), 'cur': '$' if k.get('us') else '£', 'per': per, 'sort': 'date'}}, at=at, **k); return a
def _page(a, name): a.tap(css='[data-v="up"]') if a.count('#h-view') else None; a.js("[...document.querySelectorAll('.sb-card')].find(e => e.innerText.includes(%r)).click()" % name); a.wait(700)
def _put(a, css, v): a.js("(() => { const e = document.querySelector(%r); e.value = %r; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); })()" % (css, v)); a.wait(100)
def _edit(a, css, v): a.tap(css='#s-edit'); _put(a, css, v); a.tap(css='#a-save')
def _of(a, i=0): return a.saved['subs:v1']['subs'][i]
def _flat(a): return ' '.join(a.text().split())
def _pick(a, d):
    if a.count('#a-when'): a.tap('Pick a day')
    _put(a, '#a-next', d)

def every_three_months_stays_so_after_an_edit(a):
    "Editing a bill paid every 3 months turned it into a monthly one."
    _open(a, _s(name='Water', price=90, n=3, next='2027-01-10')); _page(a, 'Water'); _edit(a, '#a-note', 'Shared')
    a.yes(_of(a)['n'] == 3 and _of(a)['note'] == 'Shared', f"it is now every {_of(a)['n']} months"); a.yes('Every 3 months' in a.text(), 'its page does not say every 3 months')

def saving_untouched_changes_nothing(a):
    "Editing a bill of the 31st in February moved it to the 28th."
    was = _s(name='Rent', price=700, start='2026-12-31', next='2026-12-31'); _open(a, was, at='2027-02-02T09:00'); _page(a, 'Rent'); a.tap(css='#s-edit'); a.tap(css='#a-save')
    a.yes(_of(a)['day'] == 31 and _of(a)['next'] == '2026-12-31', f"day {_of(a)['day']}, next {_of(a)['next']}"); a.yes('31 March' in a.text(), 'March is no longer on the 31st')

def a_wrong_price_put_right_is_no_rise(a):
    "A mistyped price put right a minute later was counted as a price rise."
    a.open(); a.tap(css='#e-add'); a.type('Film club', '#a-name'); a.type('10.99', '#a-price'); _pick(a, '2026-12-28'); a.tap(css='#a-save'); _page(a, 'Film club'); _edit(a, '#a-price', '12.99')
    a.yes(_of(a)['price'] == 12.99 and not _of(a)['hist'], 'a price change was written down'); a.yes('Price changes' not in a.text(), 'its page tells of a price change')

def a_price_change_can_be_taken_away(a):
    "A price change that never happened could not be removed."
    _open(a, _s(name='Film club', price=12, start='2026-01-20', next='2026-12-20', hist=[{'at': '2026-06-01', 'from': 10, 'to': 12}])); _page(a, 'Film club'); a.tap(css='[data-hx]')
    a.yes(not _of(a)['hist'], 'it is still there'); a.yes('£132.00' in a.text(), 'eleven payments of £12 are not £132'); a.tap('Undo'); a.yes(len(_of(a)['hist']) == 1 and '£122.00' in a.text(), 'Undo did not bring it back')

def a_real_price_rise_is_still_kept(a):
    "What the app now remembers of old prices: the months before keep what was paid then, in the calendar too (it showed today's price)."
    _open(a, _s(name='Film club', price=10, start='2026-10-20', next='2026-10-20')); _page(a, 'Film club'); _edit(a, '#a-price', '12')
    a.yes(_of(a)['hist'] == [{'at': '2026-12-15', 'from': 10, 'to': 12}], str(_of(a)['hist'])); a.yes('£20.00' in a.text(), 'two payments of £10 are not £20'); a.tap(css='#sub [data-back]'); a.tap(css='[data-v="cal"]'); a.tap(css='[data-m="-1"]')
    a.yes('£10.00 in all' in a.text(), 'November is counted at the new price')

def the_next_payment_is_asked_for(a):
    "Name, price, Add: today was made up as the payment date."
    a.open(); a.tap(css='#e-add'); a.type('Film club', '#a-name'); a.type('10.99', '#a-price'); a.tap(css='#a-save')
    a.yes(not a.saved.get('subs:v1', {}).get('subs'), 'it was added with a date nobody gave'); a.yes('When is the next payment' in a.text(), 'it does not ask'); a.tap('Tomorrow', wait=200); a.tap(css='#a-save'); a.yes(_of(a)['next'] == '2026-12-16', 'Tomorrow is not the 16th')

def return_goes_from_the_name_to_the_price(a):
    "Twelve kinds stood between the name and the price, and return only closed the keyboard."
    a.open(h=560); a.tap(css='#e-add'); a.type('Film club', '#a-name'); a.enter(); a.yes(a.js('document.activeElement.id') == 'a-price', 'the cursor is not in the price'); a.yes(a.js("document.querySelector('#a-price').getBoundingClientRect().bottom") < 340, 'the price is below the keyboard')

def months_it_was_cancelled_are_not_paid(a):
    "Start paying again counted the cancelled months as paid."
    _open(a, _s(name='Film club', price=10.99, start='2026-12-10', next='2026-12-10', off='2027-02-02'), at='2027-04-13T09:00'); a.tap(css='#h-off') if a.count('#h-off') else (a.tap(css='[data-v="up"]'), a.tap(css='#h-off')); a.tap(css='#l-body [data-open]'); a.tap(css='#s-again')
    if a.count('#sh-add'): a.tap('Today', wait=200); a.tap(css='#a-save')
    a.days(1); _page(a, 'Film club'); s = _flat(a)
    a.yes('£32.97' in s and '3 payments' in s, 'December, January and 13 April are three payments, £32.97'); a.yes('13 May' in s, 'the one after is not on 13 May'); a.yes(not _of(a)['off'], 'it is still cancelled')

def started_again_can_be_undone(a):
    "New with the mend above: Undo puts it back as it was, and one cancelled by mistake starts again with its own date."
    _open(a, _s(name='Film club', start='2026-10-20', next='2026-10-20')); _page(a, 'Film club'); a.tap(css='#s-cancel'); a.tap(css='#s-again')
    a.yes(a.js("document.querySelector('#a-next').value") == '2026-12-20' and a.count('#sh-add') == 1, 'its date is asked for again'); a.tap(css='#a-save'); a.yes(not _of(a)['off'] and not _of(a).get('eras'), 'it was cut in two'); a.tap('Undo'); a.yes(_of(a)['off'] == '2026-12-15', 'Undo did not cancel it again')

def nothing_is_paid_before_it_was_added(a):
    "The calendar said that payments were made before the thing was there."
    _open(a, _s(name='Veg box', price=20, unit='w', next='2026-12-19')); a.yes('£40.00 in all' in a.text(), 'December is not the 19th and the 26th'); a.tap(css='[data-m="-1"]'); a.yes('£0.00 in all' in a.text() and 'paid' not in a.text(), 'November has payments')

def cancelling_leaves_past_months_alone(a):
    "Cancelling something took its payments out of the months before."
    _open(a, _s(name='Film club', price=10.99, start='2026-10-10', next='2026-10-10', off='2026-12-12')); a.tap(css='[data-v="cal"]'); a.yes('£10.99 in all' in a.text(), 'December lost the payment of the 10th'); a.tap(css='[data-m="1"]'); a.yes('£0.00 in all' in a.text(), 'January still counts it')

def paid_so_far_comes_after_the_first_payment(a):
    "Paid so far never came for a thing added before its first payment."
    a.open(at='2026-12-30T09:00'); a.tap(css='#e-add'); a.type('Rent', '#a-name'); a.type('700', '#a-price'); _pick(a, '2026-12-31'); a.tap(css='#a-save'); a.days(32); _page(a, 'Rent'); a.yes('1 payment' in a.text(), 'the payment of 31 December is not counted')

def a_new_day_or_kind_of_payment_leaves_the_past(a):
    "Going from monthly to yearly worked out all the old payments again as yearly ones."
    _open(a, _s(name='Film club', price=10, start='2026-03-20', next='2026-03-20')); _page(a, 'Film club'); a.tap(css='#s-edit'); a.tap(css='#a-often [data-v="y"]', wait=200); _put(a, '#a-price', '100'); a.tap(css='#a-save')
    a.yes('£90.00' in a.text() and '9 payments' in a.text(), 'nine payments of £10 were made'); a.days(6); _page(a, 'Film club'); a.yes('£190.00' in a.text(), 'the first yearly one is not added to them')

def the_calendar_rounds_as_everywhere_else(a):
    "The calendar showed £12 for £12.99."
    _open(a, _s(name='Film club', price=12.99, next='2026-12-20')); a.yes(a.js("document.querySelector('.due b').textContent") == '£13', 'the day does not say £13')

def a_message_never_covers_the_tabs(a):
    "After cancelling, the message lay over the three tabs."
    _open(a, _s(name='Film club', next='2026-12-20'), _s(name='Rent', next='2026-12-21')); _page(a, 'Film club'); a.tap(css='#s-cancel', wait=300); a.tap(css='#sub [data-back]', wait=500); a.page.wait_for_timeout(700)  # timing: why the message slides up by itself, and the page's own clock does not move a slide
    a.yes(a.js("document.querySelector('.ui-toast').getBoundingClientRect().bottom <= document.querySelector('.ui-tabbar').getBoundingClientRect().top"), 'it lies on the tabs')

def an_american_reads_no_british_steps(a):
    "An American was told to text PAC to 65075, and of the Direct Debit Guarantee; the week began on Monday."
    _open(a, _s(name='Phone', next='2026-12-20', via='deal'), us=True); a.yes(a.js("document.querySelector('.sb-cal-g i').textContent") == 'S', 'the week starts on Monday'); a.yes(a.js("[...document.querySelector('.sb-cal-g').children].slice(7).findIndex(e => e.innerText.trim()[0] === '1')") == 2, '1 December 2026 is not under Tuesday')
    _page(a, 'Phone'); a.tap(css='#s-how'); a.yes('65075' not in a.text() and 'broadband' not in a.text(), 'PAC and broadband'); a.tap(css='#hw-chg'); a.yes('Direct Debit' not in a.text(), 'Direct Debit'); a.tap(css='#hw-via [data-v="dd"]'); a.yes('Direct Debit' not in a.text(), 'the Guarantee')

def the_total_fits_in_its_ring(a):
    "The month's total ran over the ring round it."
    for p in (12.99, 206.13, 12345.6):
        _open(a, _s(name='Rent', price=p, next='2026-12-20')); a.tap(css='[data-v="spend"]')
        w, hole = a.js("(() => { const m = document.querySelector('.sb-donut .mid b'), r = document.createRange(); r.selectNodeContents(m); const c = [...document.querySelectorAll('.sb-donut circle')].pop(), z = document.querySelector('.sb-donut svg').getBoundingClientRect().width / 150; return [r.getBoundingClientRect().width, (c.getAttribute('r') * 2 - c.getAttribute('stroke-width')) * z]; })()")
        a.yes(w < hole - 10, f'{p}: {w:.0f} wide in a hole of {hole:.0f}')

def the_year_ahead_is_twelve_whole_months(a):
    "The year ahead began with the last days of this month, so it was short."
    _open(a, _s(name='Film club', price=10, start='2026-01-05', next='2026-12-05'), at='2026-12-30T09:00'); a.tap(css='[data-v="spend"]'); a.yes('£120' in a.js("document.querySelector('#sp-year .sb-sh span').textContent"), 'twelve payments of £10 are not £120')

def a_trial_is_paid_on_the_day_they_say(a):
    "While a trial ran, its first payment was shown on the day it ends, whatever day was given."
    _open(a, _s(name='Lessons', price=8, trial=True, tend='2026-12-18', next='2026-12-22')); _page(a, 'Lessons'); a.yes('Tuesday 22 December' in a.text() and 'Friday 18 December' not in a.text(), 'the first payment is not on the 22nd')

def another_tab_starts_at_its_top(a):
    "Spending opened half way down after a long list: the total and its ring were out of sight."
    a.open('demo'); a.tap(css='[data-v="up"]'); a.js("document.querySelector('#home .ui-scroll').scrollTop = 500"); a.tap(css='[data-v="spend"]'); a.yes(a.js("document.querySelector('#home .ui-scroll').scrollTop") == 0, 'it is scrolled')

def weekly_made_monthly_keeps_the_day_of_its_next_payment(a):
    "Next on the 15th, and then on the 1st of each month: the day of its very first payment."
    for unit, then in (('m', '15 February'), ('y', '15 January 2028')):
        _open(a, _s(name='Veg box', price=20, unit='w', next='2027-01-01', since='2027-01-01'), at='2027-01-09T09:00'); _page(a, 'Veg box'); a.tap(css='#s-edit'); a.tap(css=f'#a-often [data-v="{unit}"]', wait=200); a.tap(css='#a-save')
        a.yes(_of(a)['next'] == '2027-01-15' and _of(a)['day'] == 15, f"day {_of(a)['day']}"); a.yes('£40.00' in a.text(), 'the two paid are lost')
        if unit == 'm': a.yes(then in a.text() and '1 February' not in a.text(), 'February is not on the 15th')

def cancelled_by_mistake_on_payment_day_keeps_its_date(a):
    "Cancelled on the day it is paid and started again at once: the date was asked for."
    _open(a, _s(name='Film club', next='2026-12-15')); _page(a, 'Film club'); a.tap(css='#s-cancel'); a.tap(css='#s-again'); a.yes(a.js("document.querySelector('#a-next').value") == '2026-12-15', 'its date is asked for'); a.tap(css='#a-save'); a.yes(not _of(a)['off'] and _of(a)['next'] == '2026-12-15', 'it did not start again')


def left_open_over_a_months_end_it_shows_what_is_due(a):
    "Left open over New Year it stayed in December: nothing to pay, though something was due that morning."
    _open(a, _s(name='Tunes', price=9.99, next='2027-01-01'), at='2026-12-31T23:30'); a.hours(9.5)
    a.yes('January 2027' in a.text() and '£9.99 in all' in a.text(), 'the calendar is still in December'); a.yes('Today' in a.text(), 'it does not say it is due today')
    _open(a, _s(name='Tunes', price=9.99, next='2027-01-01'), at='2026-12-31T23:30'); a.tap(css='[data-m="1"]'); a.tap(css='[data-m="1"]'); a.hours(9.5); a.yes('February 2027' in a.text(), 'a month they had turned to was turned away')

def half_typed_is_there_after_a_phone_call(a):
    "Going home in the middle of typing lost the name and the price."
    a.open(); a.tap(css='#e-add'); a.type('Film club', '#a-name'); a.type('10.99', '#a-price'); a.tap('Tomorrow', wait=200); a.reopen(); a.wait(900)
    a.yes(a.count('#sh-add') == 1 and a.js("document.querySelector('#a-name').value + document.querySelector('#a-price').value") == 'Film club10.99', 'it is gone'); a.tap(css='#a-save'); a.yes(_of(a)['next'] == '2026-12-16' and _of(a)['price'] == 10.99, 'it was not added as typed'); a.reopen(); a.yes(not a.count('#sh-add') and len(a.saved['subs:v1']['subs']) == 1, 'it came back once more')

def a_half_done_edit_is_there_too(a):
    "The same with a change; and Cancel means it."
    _open(a, _s(name='Film club', price=10, next='2026-12-20')); _page(a, 'Film club'); a.tap(css='#s-edit'); _put(a, '#a-price', '12'); a.reopen(); a.wait(900); a.yes(a.count('#sh-add') == 1 and a.js("document.querySelector('#a-price').value") == '12', 'the new price is gone')
    a.tap(css='#a-cancel'); a.reopen(); a.wait(900); a.yes(not a.count('#sh-add') and _of(a)['price'] == 10, 'a cancelled change came back')

def the_soonest_is_shown_when_nothing_is_due_this_month(a):
    "With only a yearly one the first screen said Nothing to pay, and the thing just added was nowhere."
    _open(a, _s(name='Car cover', price=300, unit='y', next='2027-06-04')); a.yes('Car cover' in a.text() and 'Nothing to pay' not in a.text(), 'it is not on the first screen')

def twelve_days_is_not_a_week(a):
    "Anything 7 to 13 days off was due in a week."
    _open(a, _s(name='Phone', next='2026-12-27'), _s(name='Rent', next='2026-12-22')); a.yes('in 12 days' in a.text() and a.text().count('in a week') == 1, 'twelve days off is in a week')

def a_double_tap_answers_for_one(a):
    "In Keep or cancel a quick second tap also skipped the next one."
    _open(a, _s(name='Film club', price=30, next='2026-12-20'), _s(name='Rent', price=20, next='2026-12-21'), _s(name='Phone', next='2026-12-22')); a.tap(css='[data-v="up"]'); a.tap(css='#h-rev'); a.js("(() => { const b = document.querySelector('#r-keep'); b.click(); b.click(); })()"); a.wait(700); a.yes('2 of 3' in a.text(), 'it went on by two')

def cancel_it_can_be_undone(a):
    "Cancel it had no Undo in Keep or cancel."
    _open(a, _s(name='Film club', price=30, next='2026-12-20'), _s(name='Rent', price=20, next='2026-12-21'), _s(name='Phone', next='2026-12-22')); a.tap(css='[data-v="up"]'); a.tap(css='#h-rev'); a.tap(css='#r-cut'); a.yes(_of(a)['off'] == '2026-12-15', 'not cancelled'); a.tap('Undo'); a.yes(not _of(a)['off'] and '1 of 3' in a.text(), 'it is not asked again')
    for _ in range(3): a.tap(css='#r-keep')
    a.yes('You kept 3 and cancelled 0' in a.text(), 'the count at the end is wrong')

def price_rises_leave_out_what_is_cancelled(a):
    "A cancelled one still cost more each year from price rises."
    h = lambda: [{'at': '2026-06-01', 'from': 10, 'to': 12}]
    _open(a, _s(name='Film club', price=12, next='2026-12-20', hist=h()), _s(name='Rent', price=12, next='2026-10-20', off='2026-11-01', hist=h())); a.tap(css='[data-v="spend"]'); a.yes('+£24' in a.text() and '+£48' not in a.text(), 'the cancelled one is counted')

def with_no_kind_picked_each_has_a_colour(a):
    "Added by name, price and day alone, everything was grey and of the kind Other."
    a.open()
    for i, (name, kind) in enumerate((('Broadband', 'home'), ('Chess club', 'other'), ('Ada and Bo', 'other'), ('Phone insurance', 'cover'))):
        a.tap(css='#h-add' if i else '#e-add'); a.type(name, '#a-name'); a.type('10', '#a-price'); a.tap('Tomorrow', wait=200); a.tap(css='#a-save'); a.yes(_of(a, i)['cat'] == kind, f"{name} is {_of(a, i)['cat']}")
    c = [_of(a, i)['col'] for i in range(4)]; a.yes(9 not in c and c[1] != c[2], f'colours {c}')
