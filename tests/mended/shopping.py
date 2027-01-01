"""The shopping list, mended on 30 December 2026."""
import json


def _add(a, *things):
    for t in things: a.type(t, css='#h-in'); a.enter()


def _rows(a): return a.js("[...document.querySelectorAll('#h-body .sp-row')].map(x => (x.classList.contains('done') ? '[x] ' : '') + [...x.querySelectorAll('b, small, .v')].map(y => y.textContent).join(' | '))")


def _aisle(a, name): return a.js("(n => { const e = [...document.querySelectorAll('#h-tobuy .sp-row b')].find(x => x.textContent === n); let g = e && e.closest('.sp-rows'); while (g && !g.classList.contains('sp-cat-h')) g = g.previousElementSibling; return g ? g.textContent : 'not on the list' })(%s)" % json.dumps(name))


def _bought(name, v, q, u, cat, pe=False, d=1765000000000):
    k = name.lower()
    k = {'chopped tomatoes': 'chopped tomato'}.get(k, k)
    return {k: {'name': name, 'cat': cat, 'd': [d], 'p': [{'d': d, 'v': v, 'pe': pe, 'shop': ''} | ({'q': q, 'u': u} if u is not None else {})]}}


def _one(x, basket=False):
    x = {'id': 'x1', 'q': None, 'u': '', 'sz': '', 'amt': '', 'note': '', 'p': None, 'pe': False, 'at': 1765787000000} | x
    return {'shopping:v1': {'lists': [{'id': 'l1', 'name': 'Shopping', 'col': 0, 'pic': 'cart'}], 'cur': 'l1', 'items': {'l1': [] if basket else [x]}, 'basket': {'l1': [x] if basket else []}, 'v': 2, 'cur$': '£'}}


def _open_item(a, name): a.js("(n => { const r = [...document.querySelectorAll('#h-body .sp-row, #h-body .sp-tile')].find(x => x.querySelector('b').textContent === n); r.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); window.dispatchEvent(new Event('pointerup')) })(%s)" % json.dumps(name)); a.wait(900)


def a_remembered_price_goes_with_the_amount(a):
    "Chicken bought as 1kg for 4.50 said 4.50 again for 500g, and one tin cost as much as six."
    a.open(); _add(a, '1kg chicken', '6 tins chopped tomatoes')
    for n, p in (('Chicken', '4.50'), ('Chopped tomatoes', '3')):
        _open_item(a, n); a.js("(() => { const b = document.querySelector('#i-pe [data-v=\"0\"]'); if (b) b.click() })()"); a.type(p, css='#i-p'); a.tap('Save'); a.tap(css='#h-body [data-buy]')
        a.wait(400)
    a.tap('Finish'); a.tap(css='#fn-go'); _add(a, '500g chicken', '1 tin chopped tomatoes')
    a.yes(_rows(a) == ['Chicken | 500g | £2.25', 'Chopped tomatoes | 1 tin | £0.50'], f'the list says {_rows(a)}')


def a_price_for_another_kind_of_amount_is_not_guessed(a):
    "The price of 1kg was given to 2 packs."
    d = _one({'name': 'Milk', 'cat': 'dairy'}); d['shopping:v1']['hist'] = _bought('Chicken', 4.5, 1, 'kg', 'meat')
    a.open(d); _add(a, '2 packs chicken')
    a.yes('Chicken | 2 packs' in _rows(a), f'the list says {_rows(a)}'); _open_item(a, 'Chicken')
    a.yes('Last time £4.50 for 1kg' in a.text(), 'the sheet does not say what the last price was for')


def more_of_the_same_costs_more(a):
    "Two tins more of something with a price for all of it left the price as it was."
    a.open(_one({'name': 'Chopped tomatoes', 'cat': 'cupboard', 'q': 6, 'u': 'tin', 'amt': '6 tins', 'p': 3})); _add(a, '2 tins chopped tomatoes')
    a.yes(_rows(a) == ['Chopped tomatoes | 8 tins | £4.00'], f'the list says {_rows(a)}')


def a_price_typed_in_the_basket_is_remembered(a):
    "A price put on something already in the basket was forgotten by the next shop."
    a.open(); _add(a, 'Bread'); a.tap(css='#h-body [data-buy]'); _open_item(a, 'Bread'); a.type('1.40', css='#i-p'); a.tap('Save'); a.tap('Finish'); a.tap(css='#fn-go'); a.days(7); _add(a, 'Bread')
    a.yes(_rows(a) == ['Bread | £1.40'], f'a week later the list says {_rows(a)}')


def a_name_put_right_in_the_basket_leaves_no_ghost(a):
    "Chicken changed to Turkey in the basket and put back stayed in the usuals as chicken."
    a.open(); _add(a, 'Chicken'); a.tap(css='#h-body [data-buy]'); _open_item(a, 'Chicken'); a.js("document.querySelector('#i-name').value = 'Turkey'"); a.tap('Save'); a.tap(css='#h-body [data-unbuy]')
    a.yes(a.saved['shopping:v1']['hist'] == {}, f'never bought, yet kept: {list(a.saved["shopping:v1"]["hist"])}')


def a_shop_that_finished_itself_claims_no_total_it_cannot_know(a):
    "Four things, one with a price: left overnight, the shop said 1.55 was spent. And there was no way back."
    a.open(); _add(a, 'Milk', 'Eggs', 'Steak'); _open_item(a, 'Milk'); a.type('1.55', css='#i-p'); a.tap('Save')
    for _ in range(3): a.tap(css='#h-body [data-buy]'); a.wait(400)
    a.days(1); t = a.saved['shopping:v1']['trips']
    a.yes(len(t) == 1 and t[0]['n'] == 3 and t[0]['spent'] is None, f'it was kept as {t}')
    a.tap('Undo'); a.yes(len(_rows(a)) == 3 and not a.saved['shopping:v1']['trips'], 'Undo did not bring the basket back')
    a.reopen(); a.yes(len(_rows(a)) == 3, 'it finished itself again straight after the Undo')


def the_same_price_is_not_a_price_drop(a):
    "1kg for 4.50 and then 500g for 2.25 was shown as down 2.25."
    d = _one({'name': 'Milk', 'cat': 'dairy'}); h = _bought('Chicken', 4.5, 1, 'kg', 'meat'); h['chicken']['d'].append(1765600000000); h['chicken']['p'].append({'d': 1765600000000, 'v': 2.25, 'pe': False, 'shop': '', 'q': 500, 'u': 'g'})
    d['shopping:v1'] |= {'hist': h, 'trips': [{'id': 't', 'd': 1765600000000, 'list': 'l1', 'ln': 'Shopping', 'shop': 'Market', 'n': 1, 'spent': 2.25, 'items': []}]}
    a.open(d); a.tap('Your shops'); a.yes('Down' not in a.text() and 'same as last time' in a.text().lower(), 'a price that did not change is shown as changed')
    a.tap('Chicken'); a.yes('£4.50 for 1kg' in a.text(), 'what each price was for is not shown')


def a_recipe_is_read_as_things_to_buy(a):
    "Headings were ticked as things to buy, and 1 1/2 tbsp, 2 x 400g tins and 2-3 cloves came out as nonsense."
    a.open(); a.tap(css='#h-go')
    a.js("(t => { const e = document.querySelector('#p-text'); e.value = t; e.dispatchEvent(new Event('input')) })(%s)" % json.dumps('Spaghetti bolognese (serves 4)\nIngredients\n1 1/2 tbsp olive oil\n2 x 400g tins chopped tomatoes\n500g beef mince\n2-3 garlic cloves\n400g/14oz spaghetti\nhandful of basil\nMethod\nFry the onion for 5 minutes')); a.wait(400)
    on = a.js("[...document.querySelectorAll('#p-prev button.on')].map(x => x.querySelector('b').textContent + ' | ' + x.querySelector('small').textContent)")
    a.yes(on == ['Olive oil | 1½ tbsp', 'Chopped tomatoes | 2 tins · 400g', 'Beef mince | 500g', 'Garlic cloves | 3', 'Spaghetti | 400g', 'Basil | a handful'], f'to buy: {on}')


def typed_amounts_are_read_right(a):
    "7up became 7 of Up, and 1,5 kg potatoes became 5kg."
    a.open(); _add(a, '7up', '1,5 kg potatoes', '6eggs', '50/50 bread', '6 x 330ml cola')
    a.yes(sorted(_rows(a)) == sorted(['7up', 'Potatoes | 1.5kg', 'Eggs | 6', '50/50 bread', 'Cola | 6 · 330ml']), f'the list says {_rows(a)}')


def american_words_find_their_aisle(a):
    "Diapers, soda, shrimp and zucchini went to Other, and a gallon of milk was a thing called Gallon milk."
    a.open(us=True); _add(a, 'Zucchini', 'Eggplant', 'Diapers', 'Paper towels', 'Trash bags', 'Dish soap', 'Soda', 'Candy', 'Cookies', 'Shrimp', 'Chips', 'Cilantro', 'Half and half', '1 gallon milk', '12 fl oz cream', '1 quart broth')
    got = {n: _aisle(a, n) for n in ('Zucchini', 'Eggplant', 'Diapers', 'Paper towels', 'Trash bags', 'Dish soap', 'Soda', 'Candy', 'Cookies', 'Shrimp', 'Chips', 'Cilantro', 'Half and half', 'Broth')}
    want = {'Zucchini': 'Fruit and veg', 'Eggplant': 'Fruit and veg', 'Cilantro': 'Fruit and veg', 'Diapers': 'Baby', 'Paper towels': 'Household', 'Trash bags': 'Household', 'Dish soap': 'Household', 'Soda': 'Drinks', 'Candy': 'Snacks', 'Cookies': 'Snacks', 'Chips': 'Snacks', 'Shrimp': 'Meat and fish', 'Half and half': 'Dairy and eggs', 'Broth': 'Cupboard'}
    a.yes(got == want, f'wrong aisle: { {k: v for k, v in got.items() if want[k] != v} }')
    a.yes('Milk | 1 gallon' in _rows(a) and 'Cream | 12 fl oz' in _rows(a) and 'Broth | 1 quart' in _rows(a), f'amounts: {_rows(a)}')


def an_american_phone_is_offered_american_things(a):
    "An American was offered courgettes, nappies and crisps, and what is in season in Britain."
    a.open(us=True); t = a.js("document.querySelector('#h-more').innerText")
    a.yes('Diapers' in t and not any(w in t for w in ('Nappies', 'Crisps', 'Bin bags', 'Washing-up', 'In season')), 'British things are offered'); a.open(); a.yes('Nappies' in a.js("document.querySelector('#h-more').innerText"), 'British names are gone from a British phone')


def nothing_covers_the_list_while_typing(a):
    "The dark bar and the note lay over the list while the keyboard was up."
    a.open(); _add(a, 'Milk'); a.js("document.documentElement.classList.add('kb')")
    a.yes(a.count('#h-foot') == 0, 'the dark bar is still there with the keyboard up'); a.js("document.documentElement.classList.remove('kb')"); a.yes(a.count('#h-foot') == 1, 'the dark bar did not come back')


def letting_go_after_a_hold_presses_nothing(a):
    "Holding a thing opened its sheet, and letting go pressed the button that came up under the finger."
    if a.b.browser_type.name != 'chromium': return
    a.open(_one({'name': 'Eggs', 'cat': 'dairy', 'note': 'Free-range'})); c = a.page.context.new_cdp_session(a.page)
    a.js("(() => { document.querySelector('.sp-rows').style.marginTop = '330px'; window.__n = 0; document.querySelector('#sh-item').addEventListener('click', () => window.__n++) })()")
    r = a.js("(() => { const b = document.querySelector('#h-body .sp-row').getBoundingClientRect(); return [b.left + 90, b.top + 30] })()")
    c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': r[0], 'y': r[1]}]}); a.wait(1200); c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); a.page.wait_for_timeout(120)
    a.yes(a.count('#sh-item') == 1, 'the hold did not open it'); a.yes(a.js('window.__n') == 0, 'letting go pressed what was under the finger'); a.wait(600)
    a.tap('Cancel'); a.yes(a.count('#sh-item') == 0, 'the next tap did nothing')


def every_row_shows_how_to_change_it(a):
    "Changing how many or the price lived only behind a long hold that nothing spoke of."
    a.open(); _add(a, 'Milk'); a.tap(css='[aria-label="Change Milk"]'); a.yes(a.count('#sh-item') == 1, 'it did not open'); a.tap('Cancel')
    a.tap(css='#h-body [data-buy]'); a.tap(css='[aria-label="Change Milk"]'); a.yes('Put it back on the list' in a.text(), 'it does not open from the basket')


def a_budget_is_shown_as_it_was_typed(a):
    "A budget of 62.50 was shown as 63, and a receipt of 1,234.50 as 1,235."
    d = _one({'name': 'Milk', 'cat': 'dairy', 'p': 2}); d['shopping:v1']['lists'][0]['budget'] = 62.5; d['shopping:v1']['trips'] = [{'id': 't', 'd': 1765600000000, 'list': 'l1', 'ln': 'Shopping', 'shop': 'Market', 'n': 0, 'spent': 1234.5, 'items': []}]
    a.open(d); a.yes('£60.50 left of your £62.50 budget' in a.text(), 'the budget is rounded'); a.tap('Your shops'); a.yes('£1,234.50' in a.text(), 'the receipt is rounded')


def a_shop_added_by_hand_does_not_say_0_things(a):
    "It said 0 things, and a shop with no name was called Somewhere."
    d = _one({'name': 'Milk', 'cat': 'dairy'}); d['shopping:v1']['trips'] = [{'id': 't', 'd': 1765600000000, 'list': 'l1', 'ln': 'Shopping', 'shop': '', 'n': 0, 'spent': 20, 'items': []}]
    a.open(d); a.tap('Your shops'); a.yes('0 things' not in a.text() and 'Somewhere' not in a.text(), 'it says 0 things or Somewhere')


def the_season_shows_each_thing_and_not_a_basket(a):
    "Sprouts and cranberries in the December tiles were both the same picnic basket, and hummus was a glass of milk."
    a.open(); a.yes(a.js("[...document.querySelectorAll('#h-more .sp-sec')].filter(x => /In season/.test(x.textContent)).every(x => ![...x.querySelectorAll('img')].some(i => /basket/.test(i.src)))"), 'a basket stands for a vegetable')
    _add(a, 'Hummus', 'Peas'); a.yes(a.js("[...document.querySelectorAll('#h-tobuy img')].map(i => i.src.match(/([\\w-]+)\\.webp/)[1]).sort().join()") == 'jar,peas', 'the pictures are of something else')


def titles_in_a_sheet_stand_clear_of_the_box_above(a):
    "Price and Which one sat 4 points under the box above them."
    a.open(_one({'name': 'Eggs', 'cat': 'dairy'})); _open_item(a, 'Eggs'); a.yes(a.js("parseFloat(getComputedStyle(document.querySelector('#i-plab')).marginTop)") >= 16, 'the title is stuck to the box above')


def three_of_something_priced_without_an_amount_cost_three_times_as_much(a):
    "Milk at 1.50 with no amount, then 3 milk: all three were 1.50, typed or with the plus."
    milk = {'name': 'Milk', 'cat': 'dairy', 'p': 1.5}
    a.open(_one(milk)); _add(a, '3 milk'); a.yes(_rows(a) == ['Milk | 3 | £4.50'], f'the list says {_rows(a)}')
    a.tap('Undo'); a.yes(_rows(a) == ['Milk | £1.50'], f'after Undo it says {_rows(a)}')
    a.open(_one(milk)); _open_item(a, 'Milk'); a.tap(css='#i-plus'); a.tap(css='#i-plus'); a.tap('Save'); a.yes(_rows(a) == ['Milk | 2 | £3.00'], f'with the plus it says {_rows(a)}')
    a.open(_one(milk)); _add(a, '500g milk'); a.yes(_rows(a) == ['Milk | 500g'], f'a price for one was given to 500g: {_rows(a)}')


def the_note_about_prices_reads_right(a):
    "4 things have no price yet. Tap its three dots to add it."
    a.open(_one({'name': 'Milk', 'cat': 'dairy', 'p': 1.5})); _add(a, 'Bread', 'Eggs'); a.yes('2 things have no price yet. Tap the three dots to add one.' in a.text(), 'the words do not fit two things')


def an_american_phone_is_shown_american_amounts(a):
    "Paste a list spoke of 200g and tins on an American phone."
    a.open(us=True); a.js("[...document.querySelectorAll('#h-tools button')].find(b => /Paste/.test(b.textContent)).click()"); a.wait(700); t = a.text()
    a.yes('8 oz or 2 cans' in t and '200g' not in t, 'the hint is still in grams and tins')


def _shop(a, *things):
    _add(a, *things)
    for _ in things: a.tap(css='#h-body [data-buy]')


def after_one_shop_what_was_bought_is_offered(a):
    "Two days after the first shop nothing of it was offered: the app only counted a thing bought twice."
    a.open(); _shop(a, 'Milk', 'Oat biscuits', 'Eggs'); a.tap('Finish'); a.tap(css='#fn-go'); a.days(2)
    t = a.js("document.querySelector('#h-more').innerText"); a.yes('Bought before' in t and 'Oat biscuits' in t and 'Last 2 days ago' in t, 'the last shop is not offered')
    a.tap('Oat biscuits'); a.yes(any(r.startswith('Oat biscuits') for r in _rows(a)), 'a tap does not add it')


def the_last_shop_can_be_had_again(a):
    "An empty list offered the same twenty basics every week, never what they had bought last time."
    a.open(); a.yes('Start with your weekly basics' in a.text(), 'the first day offers nothing to start with')
    _shop(a, '2 pints milk', '6 eggs', 'Bread'); a.tap('Finish'); a.tap(css='#fn-go'); a.days(7)
    a.tap('Get the same as last time'); a.yes('Make it a new list' not in a.text() and 'Delete this one' not in a.text(), 'it is treated as a list of their own')
    a.tap('Eggs'); a.tap(css='#t-add'); a.yes(sorted(_rows(a)) == ['Bread', 'Milk | 2 pints'], f'the list says {_rows(a)}')
    a.tap('Undo'); a.yes(_rows(a) == [], 'Undo left some of it')


def a_shop_kept_before_today_can_be_had_again_too(a):
    "Shops kept by the version before hold only names."
    d = _one({'name': 'Milk', 'cat': 'dairy'}); d['shopping:v1']['items'] = {}; d['shopping:v1']['trips'] = [{'id': 't', 'd': 1765600000000, 'list': 'l1', 'ln': 'Shopping', 'shop': '', 'n': 3, 'spent': None, 'items': ['Milk', 'Eggs', 'Rice']}]
    a.open(d); a.tap('Get the same as last time'); a.tap(css='#t-add'); a.yes(sorted(_rows(a)) == ['Eggs', 'Milk', 'Rice'], f'the list says {_rows(a)}')


def a_half_typed_thing_is_there_after_a_phone_call(a):
    "Half a line typed was gone when the app was opened again."
    a.open(); a.type('2 bags spin', css='#h-in'); a.reopen(); a.yes(a.js("document.querySelector('#h-in').value") == '2 bags spin' and 'Spinach' in a.text(), 'the words are gone')
    a.tap('Spinach', exact=False); a.reopen(); a.yes(a.js("document.querySelector('#h-in').value") == '' and _rows(a) == ['Spinach | 2 bags'], 'the words came back after they were used')
    a.type('ri', css='#h-in'); a.days(2); a.yes(a.js("document.querySelector('#h-in').value") == '', 'two days later the old words are still in the box')


def a_shop_with_every_price_known_keeps_its_total(a):
    "Finished with nothing typed, a shop of 4.50 was kept with no total, though walking off without finishing kept one."
    a.open(_one({'name': 'Chicken', 'cat': 'meat', 'p': 4.5})); a.tap(css='#h-body [data-buy]'); a.tap('Finish'); a.yes('about £4.50 is kept' in a.text(), 'the sheet does not say so'); a.tap(css='#fn-go')
    t = a.saved['shopping:v1']['trips'][0]; a.yes(t['spent'] == 4.5 and t.get('est') is True, f'kept as {t}')
    a.open(_one({'name': 'Chicken', 'cat': 'meat', 'p': 4.5})); _add(a, 'Milk'); a.tap(css='#h-body [data-buy]'); a.tap(css='#h-body [data-buy]'); a.tap('Finish'); a.tap(css='#fn-go')
    a.yes(a.saved['shopping:v1']['trips'][0]['spent'] is None, 'the price of one of two things was kept as the total'); a.tap('Your shops'); a.yes('Add total' in a.text(), 'nothing asks what it came to')


def a_price_is_kept_with_the_shop_it_was_paid_at(a):
    "The shop's name is asked at the end, so the prices ticked off before it said no shop, or the wrong one."
    a.open(_one({'name': 'Chicken', 'cat': 'meat', 'p': 4.5})); a.tap(css='#h-body [data-buy]'); a.tap('Finish'); a.type('Market', css='#fn-shop'); a.tap(css='#fn-go')
    p = lambda: [x['shop'] for x in a.saved['shopping:v1']['hist']['chicken']['p']]
    a.yes(p() == ['Market'], f'the price is kept with {p()}'); a.tap('Undo'); a.yes(p() == [''], f'after Undo: {p()}')


def an_american_week_of_spending_begins_on_sunday(a):
    "The bars of each week went from Monday on an American phone."
    d = _one({'name': 'Milk', 'cat': 'dairy', 'p': 2}); d['shopping:v1']['trips'] = [{'id': 't', 'd': 1797136000000, 'list': 'l1', 'ln': 'Shopping', 'shop': 'Market', 'n': 1, 'spent': 20, 'items': []}]
    for us, want, no in ((True, 'Dec 13', 'Dec 14'), (False, '14 Dec', '13 Dec')):
        a.open(d, us=us); a.tap('Your shops'); t = a.js("document.querySelector('#tr-chart').textContent"); a.yes(want in t and no not in t, f'the weeks are {t}')


def yesterdays_basket_is_finished_when_the_phone_is_picked_up_again(a):
    "An app left open kept yesterday's basket and mixed it with today's: only opening it anew finished the shop."
    a.open(); _shop(a, 'Milk'); a.hours(14); a.js("document.dispatchEvent(new Event('visibilitychange'))"); a.wait(900)
    a.yes(len(a.saved['shopping:v1']['trips']) == 1 and _rows(a) == [], f'the basket still holds {_rows(a)}')


def a_price_does_not_stay_for_an_amount_it_was_not_for(a):
    "Milk at 1.50 each, changed to kilos, said 1.50 for a kilo."
    a.open(_one({'name': 'Rice', 'cat': 'cupboard', 'q': 2, 'p': 3})); _open_item(a, 'Rice'); a.tap(css='#i-units [data-u="kg"]'); v = a.js("document.querySelector('#i-p').value")
    a.yes(v == '', f'it says {v}'); a.tap(css='#i-units [data-u=""]'); a.js("document.querySelector('#i-plus').click()"); a.yes(a.js("document.querySelector('#i-p').value") in ('3.00', '1.50'), 'going back does not bring the price back')


def a_tile_shows_all_its_words_on_a_small_phone(a):
    "On the smallest phone the line under a tile's name was cut in half."
    a.open('demo', w=375, h=667); a.yes(a.js("[...document.querySelectorAll('#h-more .sp-tile')].every(t => t.scrollHeight <= t.clientHeight + 1)"), 'a tile is too short for its words')


def a_new_list_says_what_a_tap_does(a):
    "Nothing in the list by aisle said that a tap puts a thing in the basket; the bar only said how many twice."
    a.open(); _add(a, 'Milk', 'Eggs'); a.yes('Tap each thing as you get it' in a.text(), 'it is not said'); a.tap(css='#h-body [data-buy]'); a.yes('Tap each thing' not in a.text() and '1 to get' in a.text(), 'it is still said once they know')
    a.open(_one({'name': 'Milk', 'cat': 'dairy', 'p': 2})); a.yes('£0.00' not in a.text() and '0 of 1 in the basket' in a.text(), 'an empty basket is a big nought')


def toilet_paper_is_not_a_sponge(a):
    "On an American phone toilet paper and paper towels were drawn as a sponge."
    a.open(us=True); _add(a, 'Toilet paper', 'Paper towels'); a.yes(a.js("[...document.querySelectorAll('#h-tobuy img')].every(i => !/sponge/.test(i.src))"), 'it is a sponge')


def a_thing_is_carried_to_another_aisle(a):
    "In the wrong aisle, it took its page and a list of fifteen (1 January 2027)."
    a.open(); _add(a, 'Apples', 'Blorptin', 'Milk'); at = lambda: a.js("[...document.querySelectorAll('#h-tobuy [data-aisle]')].filter(g => /Blorptin/.test(g.innerText)).map(g => g.dataset.aisle)"); was = at()
    to = a.js("[...document.querySelectorAll('#h-tobuy [data-aisle]')].find(g => /Apples/.test(g.innerText)).dataset.aisle"); a.js("[...document.querySelectorAll('#h-tobuy [data-buy]')].find(g => /Blorptin/.test(g.innerText)).id = 'blorp'")
    a.carry('#blorp', f'#h-tobuy [data-aisle="{to}"]'); a.yes(was != [to] and at() == [to], f'{was} carried to {to} is in {at()}'); a.tap('Undo'); a.yes(at() == was, f'taken back: {at()}')
