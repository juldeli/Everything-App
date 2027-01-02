"""Meal plan (30 December 2026). 15 December 2026 is a Tuesday; the 20th is the Sunday of that week."""
KEY = 'meals:v1'
AT = '2026-12-15T09:41'


def _m(id_, lib, serves=2, slot='d', **k): return {'id': id_, 'slot': slot, 'r': 'L:' + lib if lib else None, 't': '', 'serves': serves, 'done': False, **k}


def _open(a, us=False, at=AT, **s):
    a.open({KEY: {'recipes': [], 'saved': {}, 'books': [], 'plan': {}, 'shop': [], **s}}, us=us, at=at)


def _got(a, name, done=False): return [x for x in a.saved[KEY]['shop'] if x['n'].lower() == name and bool(x['done']) == done]


def _q(a, name): return sum(x['q'] or 0 for x in _got(a, name))


def _list(a): return str(a.saved[KEY]['shop'])


def _hold(a, nth=0): a.js(f"document.querySelectorAll('.ml-day.big [data-meal]')[{nth}].dispatchEvent(new Event('contextmenu', {{bubbles: true, cancelable: true}}))"); a.wait(700)


def _tab(a, t): a.js(f"[...document.querySelectorAll('.ui-screen:not([hidden]) [data-tab={t}]')].pop().click()"); a.wait(700)


def the_tick_on_a_big_card_ticks(a):
    "The dish's picture lay over the tick, so a tap on it opened the recipe."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese'), _m('m2', 'porridge', slot='b')]})
    a.yes(a.js("[...document.querySelectorAll('.ml-meal .tick')].every(t => { t.scrollIntoView({block: 'center'}); const r = t.getBoundingClientRect(); return [[0, 0], [-19, 0], [0, 19]].every(([x, y]) => t.contains(document.elementFromPoint(r.x + r.width / 2 + x, r.y + r.height / 2 + y))); })"), 'the middle of a tick, or 19 points from it, belongs to something else')
    r = a.js("(() => { const r = document.querySelector('.ml-day.big [data-meal=m1] .tick').getBoundingClientRect(); return [r.x + 15, r.y + 15]; })()")
    a.page.mouse.click(*r); a.wait(500)
    a.yes(a.js('UI.top()') == 'pl', 'a tap on the tick opened the recipe'); a.yes([m for m in a.saved[KEY]['plan']['2026-12-15'] if m['id'] == 'm1'][0]['done'], 'the meal was not ticked')


def more_servings_change_the_list_by_that_much(a):
    "Two servings on the list, then four: the list said 750 g of mince, not 500."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese')]})
    a.tap(css='#pl-shop'); a.yes(_q(a, 'beef mince') == 250, f"250 g for two, not {_q(a, 'beef mince')}")
    _hold(a); a.tap('Servings'); a.tap('4 servings')
    if a.saved[KEY]['plan']['2026-12-15'][0].get('listed') is not True: a.tap(css='#pl-shop')
    a.yes(_q(a, 'beef mince') == 500, f"500 g for four, not {_q(a, 'beef mince')}")


def what_is_already_in_the_basket_is_not_asked_for_again(a):
    "Mince for two was bought, then the meal was made for four: all of it was put on the list again."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese')]})
    a.tap(css='#pl-shop'); _tab(a, 'gr'); a.tap('Beef mince'); _tab(a, 'pl'); _hold(a); a.tap('Servings'); a.tap('4 servings')
    if a.saved[KEY]['plan']['2026-12-15'][0].get('listed') is not True: a.tap(css='#pl-shop')
    a.yes(_q(a, 'beef mince') == 250, f"250 g more to get, not {_q(a, 'beef mince')}")


def a_meal_taken_off_the_list_takes_its_food_with_it(a):
    "Bolognese and chilli on the list, bolognese taken off with its cross: chilli alone still asked for all the mince."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese'), _m('m2', 'chilli', slot='l')]})
    a.tap(css='#pl-shop'); a.yes(_q(a, 'beef mince') == 500, 'both meals together are 500 g'); _tab(a, 'gr')
    a.js("document.querySelector('[aria-label=\"Take Spaghetti bolognese off the list\"]').click()"); a.wait(400)
    a.yes(_q(a, 'beef mince') == 250, f"250 g for the chilli alone, not {_q(a, 'beef mince')}"); a.yes(_q(a, 'onion') == .5, 'half an onion for the chilli alone')
    a.tap('Undo'); a.yes(_q(a, 'beef mince') == 500, 'Undo did not bring the mince back')


def a_meal_removed_from_the_plan_leaves_the_list(a):
    "Its food stayed on the shopping list, and what was typed by hand must stay."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese'), _m('m2', 'chilli', slot='l')]})
    _tab(a, 'gr'); a.type('100 g spaghetti', css='#gr-in').enter(); _tab(a, 'pl'); a.tap(css='#pl-shop'); a.yes(_q(a, 'spaghetti') == 260, 'typed and planned spaghetti are added up')
    a.js("(() => { const b = document.querySelector('.ml-day.big [data-meal=m1]'); b.dispatchEvent(new Event('contextmenu', {bubbles: true, cancelable: true})); })()"); a.wait(700); a.tap('Remove from plan')
    a.yes(_q(a, 'beef mince') == 250, f"250 g of mince left for the chilli, not {_q(a, 'beef mince')}"); a.yes(_q(a, 'spaghetti') == 100, 'the spaghetti typed by hand did not stay as it was')
    a.tap('Undo'); a.yes(_q(a, 'beef mince') == 500, 'Undo did not put the mince back')


def a_swap_changes_the_list_and_undo_puts_it_back(a):
    "A swap left the old meal's food on the list, and after Undo it offered to add it all again."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese')]}); a.tap(css='#pl-shop'); _hold(a); a.tap('Swap for something else')
    a.yes('Spaghetti bolognese' not in _list(a), 'the list still shops for the meal that was swapped away')
    a.tap('Undo'); m = a.saved[KEY]['plan']['2026-12-15'][0]; a.yes(m.get('listed') is True and _q(a, 'beef mince') == 250, 'after Undo the meal is not on the list as it was')


def a_list_from_before_is_put_right_too(a):
    "Lists saved before each meal's share was kept must open, and change by the right amount."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese', listed=True)]}, shop=[{'id': 'a', 'n': 'beef mince', 'q': 250, 'u': 'g', 'a': 'meat', 'done': False, 'from': ['Spaghetti bolognese'], 'at': 1}, {'id': 'b', 'n': 'Potatoes', 'q': 1.5, 'u': 'kg', 'a': 'veg', 'done': False, 'from': [], 'at': 1}])
    _tab(a, 'gr'); a.yes('250g' in a.text() and '1.5kg' in a.text(), 'an old list does not read the same')
    _tab(a, 'pl'); _hold(a); a.tap('Remove from plan'); a.yes(not _got(a, 'beef mince') and _got(a, 'potatoes'), 'the mince did not go with its meal, or the potatoes did')


def no_photo_is_looked_up_until_real_photos_is_turned_on(a):
    "Every dish in view asked for a photo by itself, and the note asking to look things up covered the top of most screens."
    a.open('demo', at=AT); a.js('(() => { window.__n = 0; const w = host.web; host.web = function () { __n++; return w.apply(host, arguments); }; })()'); _tab(a, 'dc'); a.wait(2000); a.tap(css='#dc-list [data-open]'); a.wait(1500)
    a.yes(a.js('__n') == 0, 'a photo was looked up with nobody asking for one'); a.yes(a.js("document.querySelectorAll('#rp .is-pic img').length") > 0, 'the drawing is not there')
    a.js('UI.pop()'); a.wait(600); _tab(a, 'pl'); a.js("document.querySelector('#pl-set').click()"); a.wait(700); a.tap(css='#s-ph')
    a.yes(a.js('__n') > 0, 'turning Real photos on looks nothing up')


def opening_and_saving_a_recipe_changes_no_amount(a):
    "1250 g of beef came back as 1.3 kg, and half a lemon lost its amount for good."
    ing = [{'q': 1250, 'u': 'g', 'n': 'beef'}, {'q': .5, 'u': '', 'n': 'lemon'}, {'q': 1.5, 'u': 'tsp', 'n': 'salt'}, {'q': 185, 'u': 'g', 'n': 'rice'}]
    _open(a, recipes=[{'id': 'r1', 't': 'Stew', 'serves': 4, 'mins': 90, 'ing': ing, 'steps': [], 'tags': ['d'], 'kcal': 0, 'alg': [], 'books': [], 'at': 1}])
    _tab(a, 'rc'); a.tap(css='#rc-grid [data-open]'); a.tap(css='#rp-more'); a.tap('Edit recipe'); a.tap(css='#ed-save')
    a.yes(a.saved[KEY]['recipes'][0]['ing'] == ing, f"saved with nothing changed, it is now {a.saved[KEY]['recipes'][0]['ing']}")


def typed_fractions_and_ounces_are_read_as_amounts(a):
    "1½ onions, 2 lb of beef and 8 oz of cheese became part of the name."
    _open(a); _tab(a, 'rc'); a.tap(css='#rc-add'); a.tap('Type it in'); a.type('Stew', css='#ed-n'); a.type('1½ onions\n2 lb ground beef\n1 cup sugar', css='#ed-i'); a.tap(css='#ed-save')
    a.yes([(i['q'], i['u'], i['n']) for i in a.saved[KEY]['recipes'][0]['ing']] == [(1.5, '', 'onions'), (2, 'lb', 'ground beef'), (1, 'cup', 'sugar')], f"read as {a.saved[KEY]['recipes'][0]['ing']}")


def an_american_phone_shops_and_cooks_in_its_own_measures(a):
    "The list said 400 g of potatoes, the oven 200C, and 2 lb of ground beef went under Herbs and spices as Lb ground beef."
    _open(a, us=True, plan={'2026-12-15': [_m('m1', 'salmon')]}); a.tap(css='#pl-shop'); _tab(a, 'gr'); a.type('2 lb ground beef', css='#gr-in').enter(); t = a.js("document.querySelector('#gr-body').innerText")
    a.yes('14 oz' in t and '400g' not in t, 'the potatoes are still in grams'); a.yes('2 lb' in t and _got(a, 'ground beef') and _got(a, 'ground beef')[0]['a'] == 'meat', 'ground beef is not 2 lb under Meat and fish')
    _tab(a, 'pl'); a.tap(css='.ml-day.big [data-meal]'); t = a.js("document.querySelector('.ml-steps').innerText"); a.yes('400°F' in t and '200C' not in t, 'the oven is still in Celsius')


def foods_left_out_count_what_a_paste_or_a_mix_has_in_it(a):
    "With shellfish and nuts left out, Thai green curry and a granola bowl were still suggested."
    _open(a, set={'people': 2, 'diet': 'any', 'avoid': ['shellfish', 'nuts'], 'slots': {'b': True, 'l': True, 'd': True, 's': False}, 'kcal': True, 'week': 1, 'units': 'metric'}); _tab(a, 'dc'); t = a.text()
    a.yes('Thai green' not in t and 'Greek yogurt bowl' not in t, 'one of them is still there'); a.yes('Berry porridge' in t, 'nothing is left')


def the_cooking_timer_reads_the_whole_time(a):
    "1.5 hours offered a timer of 5 hours, and 1 hour 30 minutes one of 1 hour."
    _open(a, recipes=[{'id': 'r1', 't': 'Stew', 'serves': 4, 'mins': 90, 'ing': [], 'steps': ['Cook for 1.5 hours.', 'Then for 1 hour 20 minutes.', 'Then 4 to 5 minutes.'], 'tags': ['d'], 'at': 1}])
    _tab(a, 'rc'); a.tap(css='#rc-grid [data-open]'); a.tap(css='#rp-cook')
    for want in ('Start a 1 hour 30 min timer', 'Start a 1 hour 20 min timer', 'Start a 4 min timer'): a.yes(a.js("document.querySelector('#ck-tt').textContent") == want, f"{want}, not {a.js('document.querySelector(`#ck-tt`).textContent')}"); a.tap(css='#ck-next') if '4 min' not in want else None


def cooking_goes_on_where_it_was_after_leaving(a):
    "Left with E. while a timer ran, the app came back on the plan, at step 1, with no timer."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese')]}); a.tap(css='.ml-day.big [data-meal]'); a.tap(css='#rp-cook'); a.tap(css='#ck-next'); a.tap(css='#ck-next'); a.tap(css='#ck-t'); a.wait(2000)
    a.reopen(); t = a.text(); a.yes(a.js('UI.top()') == 'ck' and 'Step 3 of 5' in t, 'it did not open at step 3'); a.yes(a.count('#ck-t.run') and a.js("document.querySelector('#ck-tt').textContent")[:3] in ('23:', '24:'), 'the timer did not go on')
    a.days(1); a.yes(a.js('UI.top()') == 'pl', 'a day later it still opens in the middle of yesterday\'s cooking')


def vegans_get_breakfast_for_breakfast(a):
    "Fill my week gave a vegan chickpea curry and tomato soup for breakfast."
    _open(a, set={'people': 2, 'diet': 'vegan', 'avoid': [], 'slots': {'b': True, 'l': True, 'd': True, 's': False}, 'kcal': True, 'week': 1, 'units': 'metric'}, at='2026-12-14T09:00'); a.tap(css='#pl-fill')
    ms = [m for d in a.saved[KEY]['plan'].values() for m in d]; b = [m['r'] for m in ms if m['slot'] == 'b']
    a.yes(len(ms) == 21, f'{len(ms)} meals, not 21'); a.yes(b and set(b) <= {'L:pbtoast', 'L:appleoats', 'L:scramble'}, f'for breakfast: {b}'); a.yes(max(b.count(x) for x in b) <= 3, 'the same breakfast more than three times')


def a_deleted_recipe_leaves_its_name_in_the_plan(a):
    "Its meal became an empty card called Note."
    _open(a, recipes=[{'id': 'r1', 't': 'Big stew', 'serves': 4, 'mins': 90, 'ing': [], 'steps': [], 'tags': ['d'], 'at': 1}], plan={'2026-12-15': [dict(_m('m1', ''), r='r1')]})
    a.tap(css='.ml-day.big [data-meal]'); a.tap(css='#rp-more'); a.tap('Delete recipe'); a.yes('Big stew' in a.js("document.querySelector('.ml-day.big').innerText"), 'the card has lost its name')
    a.tap('Undo'); a.yes(a.saved[KEY]['plan']['2026-12-15'][0]['r'] == 'r1', 'Undo did not join them up again')


def a_half_written_recipe_is_kept(a):
    "Cancel, or leaving the app, threw a typed recipe away without a word."
    _open(a); _tab(a, 'rc'); a.tap(css='#rc-add'); a.tap('Type it in'); a.type('Fish pie', css='#ed-n'); a.type('1/2 lemon', css='#ed-i'); a.wait(400); a.tap(css='[data-close=sh-ed]')
    a.yes('Open again' in a.text(), 'Cancel says nothing'); a.reopen(); _tab(a, 'rc'); a.tap(css='#rc-add'); a.tap('Type it in')
    a.yes(a.js("[document.querySelector('#ed-n').value, document.querySelector('#ed-i').value].join()") == 'Fish pie,1/2 lemon', 'it is empty the next time')
    a.tap(css='#ed-save'); a.js('UI.pop()'); a.wait(600); a.tap(css='#rc-add'); a.tap('Type it in'); a.yes(a.js("document.querySelector('#ed-n').value") == '', 'once saved, the next one does not start empty')


def on_sunday_the_week_ahead_is_what_gets_planned_and_shopped(a):
    "On a Sunday Fill my week planned one day, and Groceries left next week out."
    _open(a, at='2026-12-20T10:00'); a.yes('Next week' in a.text(), 'it does not open on next week'); a.tap(css='#pl-fill'); a.yes(sum(map(len, a.saved[KEY]['plan'].values())) == 21, 'not 21 meals')
    _tab(a, 'gr'); a.yes('21 meals' in a.text(), 'Groceries does not offer them'); a.tap(css='#gr-plan'); a.yes(a.saved[KEY]['shop'], 'nothing came onto the list')


def yesterdays_dinner_is_not_shopped_for(a):
    "Add to groceries on a Tuesday also bought Monday's dinner."
    _open(a, plan={'2026-12-14': [_m('m0', 'thai')], '2026-12-15': [_m('m1', 'bolognese')]}); a.tap(css='#pl-shop'); a.yes('Thai' not in _list(a) and 'bolognese' in _list(a), "yesterday's food is on the list")


def a_swipe_to_another_week_slides_like_the_arrows(a):
    "The new week was just there, and a second gear showed for a moment."
    a.open('demo', at=AT); a.js("document.querySelector('#pl-set').classList.add('ui-host-hide')")
    a.js("(() => { const s = document.querySelector('#pl-strip'), t = x => [new Touch({identifier: 1, target: s, clientX: x, clientY: 90})]; s.dispatchEvent(new TouchEvent('touchstart', {touches: t(300), changedTouches: t(300)})); s.dispatchEvent(new TouchEvent('touchend', {changedTouches: t(100)})); })()")
    a.yes('Next week' in a.text(), 'the swipe did nothing'); a.yes(a.js("!!document.querySelector('#pl-strip.from-r')"), 'it does not slide'); a.yes(a.js("document.querySelector('#pl-set').classList.contains('ui-host-hide')"), 'the gear the strip put away is back')


def things_for_the_house_are_not_food(a):
    "Toilet roll went under Bread, shampoo under Meat and ice cream under Dairy."
    _open(a); _tab(a, 'gr')
    for w, to in [('toilet roll', 'home'), ('shampoo', 'home'), ('toothpaste', 'home'), ('ice cream', 'frozen'), ('eggplant', 'veg'), ('ham', 'meat'), ('bread rolls', 'bake')]:
        a.type(w, css='#gr-in').enter(); a.yes(_got(a, w) and _got(a, w)[0]['a'] == to, f'{w} is not under {to}')


def a_hidden_idea_stays_hidden(a):
    "Hide this idea only went back, and the idea was still there."
    _open(a); _tab(a, 'dc'); a.tap(css='#dc-list [data-open="L:eggrice"]'); a.tap(css='#rp-more'); a.tap('Hide this idea')
    a.yes(a.js("!document.querySelector('#dc-list [data-open=\"L:eggrice\"]')"), 'it is still in Discover'); a.tap('Undo'); a.yes(a.js("!!document.querySelector('#dc-list [data-open=\"L:eggrice\"]')"), 'Undo did not bring it back')


def real_photos_come_once_asked_for_and_go_again(a):
    "There was no way to choose between photos and drawings. After a no the switch goes back off, and nothing more is asked."
    a.open('demo', at=AT); a.js("(() => { window.__n = 0; window.__a = null; host.web = async () => { __n++; return __a; }; })()"); a.js("document.querySelector('#pl-set').click()"); a.wait(700)
    a.tap(css='#s-ph'); a.yes(a.js("document.querySelector('#s-ph').getAttribute('aria-checked')") == 'false', 'after a no the switch is still on'); n = a.js('__n')
    a.js('UI.pop()'); a.wait(600); _tab(a, 'dc'); a.wait(1500); a.yes(a.js('__n') == n, 'it asks again by itself after a no'); _tab(a, 'pl')
    a.js("(() => { const c = document.createElement('canvas'); c.width = c.height = 8; __a = {found: true, image: c.toDataURL(), credit: 'Test'}; document.querySelector('#pl-set').click(); })()"); a.wait(700); a.tap(css='#s-ph'); a.yes(a.js("document.querySelector('#s-ph').getAttribute('aria-checked')") == 'true', 'the switch does not stay on')
    a.js('UI.pop()'); a.wait(600); _tab(a, 'dc'); a.wait(1500); a.wait(1500); a.yes(a.js("document.querySelectorAll('#dc-body img[src^=\"data:image/jpeg\"]').length") > 1, 'no photo landed in Discover')
    _tab(a, 'pl'); a.js("document.querySelector('#pl-set').click()"); a.wait(700); a.tap(css='#s-ph'); a.js('UI.pop()'); a.wait(600); _tab(a, 'dc'); a.yes(a.js("document.querySelectorAll('#dc-body img[src^=\"data:image/jpeg\"]').length") == 0, 'switched off, a photo is still there')


def _write(a, name): a.tap(css='#rc-add'); a.tap('Type it in'); a.type(name, css='#ed-n'); a.wait(400)


def _box(a): return a.js("document.querySelector('#ed-n').value")


def a_kept_recipe_stays_when_another_is_edited(a):
    "A new recipe was kept after Cancel, then editing another one, saved or cancelled, threw it away."
    _open(a, recipes=[{'id': 'r1', 't': 'Old soup', 'serves': 2, 'mins': 0, 'ing': [], 'steps': [], 'tags': ['d'], 'books': [], 'at': 1}]); _tab(a, 'rc'); _write(a, 'Fish pie'); a.tap(css='[data-close=sh-ed]')
    for end in ('#ed-save', '[data-close=sh-ed]'):
        a.tap('Old soup'); a.tap(css='#rp-more'); a.tap('Edit recipe'); a.yes(_box(a) == 'Old soup', 'the wrong recipe opened'); a.type('20', css='#ed-m'); a.wait(400); a.tap(css=end); a.js('UI.pop()'); a.wait(600)
        a.tap(css='#rc-add'); a.tap('Type it in'); a.yes(_box(a) == 'Fish pie', f'after {end} the kept recipe is gone'); a.tap(css='[data-close=sh-ed]')
    a.tap(css='#rc-add'); a.tap('Type it in'); a.tap('Start again'); a.yes(_box(a) == '', 'Start again is not empty')


def a_recipe_kept_by_the_version_before_opens(a):
    "Where a half-written recipe is kept has changed: one kept before must still come back."
    _open(a, draft={'id': None, 't': 'Fish pie', 'serves': 2, 'mins': 0, 'ingT': '1/2 lemon', 'steps': [], 'kcal': 0, 'tags': ['d'], 'img': '', 'books': []})
    _tab(a, 'rc'); a.tap(css='#rc-add'); a.tap('Type it in'); a.yes(_box(a) == 'Fish pie', 'it is gone'); a.tap(css='#ed-save'); a.js('UI.pop()'); a.wait(600)
    a.reopen(); _tab(a, 'rc'); a.tap(css='#rc-add'); a.tap('Type it in'); a.yes(_box(a) == '', 'once saved, it came back')


def a_pasted_recipe_does_not_push_out_a_typed_one(a):
    "A recipe read from a paste took the place of the one kept from typing. Each comes back in turn."
    d = {'id': None, 'serves': 2, 'mins': 0, 'ingT': '', 'steps': [], 'kcal': 0, 'tags': ['d'], 'img': '', 'books': []}
    _open(a, drafts={'new': {**d, 't': 'Fish pie'}, 'read': {**d, 't': 'Pasted stew', 'ai': True}}); _tab(a, 'rc')
    for want in ('Fish pie', 'Pasted stew', ''):
        a.tap(css='#rc-add'); a.tap('Type it in'); a.yes(_box(a) == want, f'{want or "an empty one"} should be there, not {_box(a)}')
        if want: a.tap(css='#ed-save'); a.js('UI.pop()'); a.wait(600)


# ---------- the third round: a week with a family (30 December 2026) ----------

def the_week_begins_as_the_phone_does_until_they_choose(a):
    "On an American phone the week began on Monday. Whoever has a day saved keeps it."
    first = "document.querySelector('#pl-strip i').textContent"
    a.open('empty', us=True, at=AT); a.yes(a.js(first) == 'Sun', 'an American week does not begin on Sunday'); a.reopen(); a.yes(a.js(first) == 'Sun', 'opened again it begins on another day')
    a.js("document.querySelector('#pl-set').click()"); a.wait(700); a.tap(css='#s-wk [data-v="1"]'); a.reopen(); a.yes(a.js(first) == 'Mon', 'the day they chose was not kept')
    _open(a, us=True, set={'people': 2, 'week': 1}, plan={'2026-12-15': [_m('m1', 'bolognese')]}); a.yes(a.js(first) == 'Mon' and 'Spaghetti bolognese' in a.text(), "somebody's saved week has moved")
    a.open('empty', at=AT); a.yes(a.js(first) == 'Mon', 'a British week does not begin on Monday')


def the_first_week_is_for_their_family(a):
    "People and how they eat were only in Settings, so the first week came for two, with meat."
    a.open('empty', at=AT, w=375, h=560); a.tap(css='#who-up'); a.tap(css='#who-up'); a.tap(css='#who-eat'); a.tap('Vegan'); a.yes(a.js("document.querySelector('#who-eat').innerText").find('Vegan') > 0, 'the first screen does not say Vegan'); a.tap(css='#pl-fill')
    ms = [m for d in a.saved[KEY]['plan'].values() for m in d]; a.yes(ms and all(m['serves'] == 4 for m in ms), 'the meals are not for four'); a.yes(not {'L:bolognese', 'L:tikka', 'L:salmon', 'L:eggs'} & {m['r'] for m in ms}, 'a vegan week has meat, fish or eggs')
    a.tap(css='#pl-next'); a.yes(a.count('#pl-fill') and not a.count('#who-n'), 'it asks again on the next empty week')


def last_weeks_meals_can_be_had_again(a):
    "A week that went well had to be planned again from nothing."
    _open(a, plan={'2026-12-08': [_m('m1', 'bolognese', serves=5, done=True, listed=True)], '2026-12-10': [_m('m2', 'tikka')], '2026-12-07': [_m('m3', 'thai')]})
    a.tap('Same meals as last week'); p = a.saved[KEY]['plan']; m = p.get('2026-12-15', [{}])[0]
    a.yes(m.get('r') == 'L:bolognese' and m['serves'] == 5 and not m['done'] and not m.get('listed') and m['id'] != 'm1', f'Tuesday is not last Tuesday, fresh: {m}'); a.yes('2026-12-17' in p and '2026-12-14' not in p, 'not only the days still to come')
    a.tap('Undo'); a.yes('2026-12-15' not in a.saved[KEY]['plan'] and '2026-12-08' in a.saved[KEY]['plan'], 'Undo did not take them away, or took last week too')


def what_is_still_to_come_stands_first(a):
    "Started on a Thursday, the rest of the week began with nine empty lines for Monday, Tuesday and Wednesday."
    _open(a, at='2026-12-17T09:41', plan={'2026-12-15': [_m('m1', 'bolognese')], '2026-12-17': [_m('m2', 'tikka')], '2026-12-18': [_m('m3', 'thai')]})
    ds = a.js("[...document.querySelectorAll('.ml-day')].map(e => e.id.slice(-2))"); a.yes(ds == ['17', '18', '19', '20', '15'], f'the days stand as {ds}'); a.yes('Earlier this week' in a.text(), 'Tuesday has no heading')
    a.tap(css='#pl-strip [data-day="2026-12-14"]'); a.yes(a.count('.ml-day.big .ml-ghost') == 3, 'nothing can be added to a day gone by any more')


def a_planned_meal_can_be_swapped_and_scaled_on_its_own_page(a):
    "Swap and Servings were only under a long press, and more servings on the recipe's page changed neither the plan nor the list."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese')]}); a.tap(css='#pl-shop'); a.tap(css='.ml-day.big [data-meal]')
    a.tap(css='#rp-up'); a.tap(css='#rp-up'); m = a.saved[KEY]['plan']['2026-12-15'][0]; a.yes(m['serves'] == 4 and _q(a, 'beef mince') == 500, f"the plan says {m['serves']}, the list {_q(a, 'beef mince')} g")
    a.tap(css='#rp-swap'); m = a.saved[KEY]['plan']['2026-12-15'][0]; a.yes(m['r'] != 'L:bolognese' and 'Spaghetti bolognese' not in _list(a), 'nothing was swapped'); a.yes('Spaghetti bolognese' not in a.js("document.querySelector('#rp h1').innerText"), 'the page still shows the old dish')
    a.tap('Undo'); a.yes(a.js("document.querySelector('#rp h1').innerText") == 'Spaghetti bolognese' and _q(a, 'beef mince') == 500, 'Undo did not bring the dish and its food back')
    a.tap('On your list'); a.yes(a.js('UI.top()') == 'gr' and _q(a, 'beef mince') == 500, 'its food was put on the list a second time')


def a_dinner_that_was_cooked_is_ticked_in_the_plan(a):
    "Cooked to the last step and rated, tonight's dinner still stood unticked in the plan."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese')], '2026-12-16': [_m('m2', 'eggrice'), _m('m3', 'bolognese')]}); a.tap(css='.ml-day.big [data-meal]'); a.tap(css='#rp-cook')
    for _ in range(5): a.tap(css='#ck-next')
    a.wait(600); a.tap(css='#md-save'); p = a.saved[KEY]['plan']; a.yes(p['2026-12-15'][0]['done'], 'it is not ticked'); a.yes(not p['2026-12-16'][1]['done'], "tomorrow's is ticked too")
    a.tap(css='#rp-back'); a.yes(a.count('.ml-day.big .ml-meal.done') == 1, 'the plan does not show it')
    a.tap(css='#pl-strip [data-day="2026-12-16"]'); a.tap(css='.ml-day.big [data-meal=m2]'); a.tap(css='#rp-made'); a.tap(css='#md-save'); a.yes(not a.saved[KEY]['plan']['2026-12-16'][0]['done'], "a meal for tomorrow is ticked today")


def one_carrot_and_two_carrots(a):
    "Half the servings said 1 garlic cloves and 1 carrots, and double said 2 onion."
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese')]}); a.tap(css='.ml-day.big [data-meal]'); a.tap(css='#rp-cook'); t = a.text(); a.yes('1 carrot ' in t.replace('·', ' ') and '1 carrots' not in t, 'one carrots'); a.tap(css='#ck-next'); a.yes('1 garlic cloves' not in a.text(), 'one garlic cloves')
    _open(a, plan={'2026-12-15': [_m('m1', 'bolognese', serves=8)]}); a.tap(css='#pl-shop'); _tab(a, 'gr'); t = a.text(); a.yes('Onions' in t and 'Garlic cloves' in t and 'Beef mince' in t, 'two onion'); a.yes(a.saved[KEY]['shop'][1]['n'] == 'onion', 'the name that is saved has changed')


def words_half_typed_on_the_list_stay(a):
    "A call, or a tick on another item, wiped what was being typed into Add an item."
    _open(a, shop=[{'id': 'a', 'n': 'Milk', 'q': None, 'u': '', 'a': 'dairy', 'done': False, 'from': [], 'at': 1}, {'id': 'b', 'n': 'Bread', 'q': None, 'u': '', 'a': 'bake', 'done': False, 'from': [], 'at': 1}])
    _tab(a, 'gr'); a.type('6 eg', css='#gr-in'); box = "document.querySelector('#gr-in').value"
    a.js("document.dispatchEvent(new Event('visibilitychange'))"); a.wait(300); a.yes(a.js(box) == '6 eg', 'a call wiped it'); a.tap('Milk', wait=1200); a.yes(a.js(box) == '6 eg', 'a tick wiped it')
    a.reopen(); _tab(a, 'gr'); a.yes(a.js(box) == '6 eg', 'leaving the app wiped it'); a.type('gs', css='#gr-in').enter(); a.yes(a.js(box) == '' and _q(a, 'eggs') == 6, 'it was not added, or stays in the box'); a.reopen(); _tab(a, 'gr'); a.yes(a.js(box) == '', 'once added it comes back')


def things_ticked_one_after_another_all_go_in_the_basket(a):
    "The list jumped at each tick. Closing the rows must lose no tick, nor one that was taken back."
    _open(a, shop=[{'id': x, 'n': x, 'q': None, 'u': '', 'a': 'other', 'done': False, 'from': [], 'at': 1} for x in ('One', 'Two', 'Three', 'Four')]); _tab(a, 'gr')
    a.tap('One', wait=100); a.tap('Two', wait=100); a.tap('Three', wait=100); a.tap('Three', wait=1500); d = {x['n']: x['done'] for x in a.saved[KEY]['shop']}
    a.yes(d == {'One': True, 'Two': True, 'Three': False, 'Four': False}, f'saved as {d}'); a.yes(a.count('.ml-gi') == 2 and 'Show 2' in a.text(), 'the page does not say the same')


def back_to_this_week_is_back_to_today(a):
    "The arrows back from next week landed on Monday, a day gone by, with nothing but lines to fill."
    _open(a, at='2026-12-17T09:41', plan={'2026-12-17': [_m('m2', 'tikka')]}); sel = "document.querySelector('#pl-strip .sel').getAttribute('data-day')"
    a.tap(css='#pl-next'); a.yes(a.js(sel) == '2026-12-21', 'next week does not open on its first day'); a.tap(css='#pl-prev'); a.yes(a.js(sel) == '2026-12-17', f'it opens on {a.js(sel)}')


def _who(a, who, data):
    a.open(data); a.page.add_init_script("new MutationObserver((m, o) => { const e = document.documentElement; if (e) { e.setAttribute('data-who', '%s'); o.disconnect(); } }).observe(document, { childList: true })" % who); a.page.reload(); a.wait(900)


def _own(**k): return {'id': 'r1', 't': 'Peanut satay chicken', 'serves': 2, 'mins': 30, 'ing': [{'q': 3, 'u': 'tbsp', 'n': 'peanut butter'}], 'steps': ['Fry.'], 'tags': ['d'], 'kcal': 0, 'pro': 0, 'carb': 0, 'fat': 0, 'alg': [], 'books': [], 'fav': False, 'note': '', 'at': 1, **k}


def your_own_recipe_is_left_out_until_you_mark_it(a):
    "Somebody who left nuts out got their own peanut satay planned by Fill my week, with no word."
    base = {'people': 2, 'diet': 'any', 'slots': {'b': False, 'l': False, 'd': True, 's': False}, 'kcal': True, 'week': 1, 'units': 'metric'}
    ids = lambda: [m['r'] for d in a.saved[KEY]['plan'].values() for m in d]
    a.open({KEY: {'recipes': [_own()], 'saved': {}, 'books': [], 'plan': {}, 'shop': [], 'hidden': [], 'set': {**base, 'avoid': ['nuts']}}}, at=AT)
    for _ in range(4):
        a.js("document.querySelector('#pl-fill, [data-fill], #pl-auto').click()"); a.wait(500); a.yes(ids() and 'r1' not in ids(), f'it was planned: {ids()}'); a.yes('One recipe of yours left out, as it may have nuts' in a.text(), 'it does not say what it left out')
        a.tap('Undo')
    _tab(a, 'rc'); a.tap('Peanut satay chicken'); a.yes('This may have nuts' in a.text(), 'its own page does not say so')
    a.tap(css='#rp-more'); a.tap('Edit recipe'); a.tap(css='#ed-free [data-v=nuts]'); a.tap(css='#ed-save'); a.yes(a.saved[KEY]['recipes'][0]['free'] == ['nuts'], 'the mark is not kept'); a.yes('This may have' not in a.text(), 'it still says it may have nuts')


def nobody_under_18_sees_calories(a):
    "Somebody of 13 saw calories on every meal, a ring of them on each recipe, and a box for them."
    d = {KEY: {'recipes': [_own(kcal=420)], 'saved': {}, 'books': [], 'plan': {'2026-12-15': [_m('m1', 'bolognese')]}, 'shop': []}}
    for who, n in (('grown', True), ('young', False)):
        _who(a, who, d); a.yes(('kcal' in a.text()) == n, f'{who}: the plan'); a.tap(css='.ml-day.big [data-meal]'); a.yes((a.count('.ml-nut') > 0) == n, f'{who}: the ring')
        a.tap(css='#rp-back'); _tab(a, 'rc'); a.tap('Peanut satay chicken'); a.tap(css='#rp-more'); a.tap('Edit recipe'); a.yes(a.js("document.querySelector('#ed-k').offsetHeight > 0") == n, f'{who}: the box'); a.tap(css='#ed-save'); a.yes(a.saved[KEY]['recipes'][0]['kcal'] == 420, 'what was saved is lost')


def a_meal_is_carried_to_another_day(a):
    "Moving a dinner took a menu and a list of fourteen days (1 January 2027)."
    a.open({KEY: {'recipes': [], 'saved': {}, 'books': [], 'plan': {'2026-12-15': [dict(_m('m1', None), r=None, t='Soup')]}, 'shop': []}}, at=AT); day = lambda: [d for d, l in a.saved[KEY]['plan'].items() for x in l if x['id'] == 'm1']
    a.carry('[data-meal=m1]', '#pl-strip [data-day="2026-12-17"]'); a.yes(day() == ['2026-12-17'], f'carried to Thursday it is on {day()}'); a.yes(a.count('.ui-ghost') == 0, 'what was carried is still there')
    a.tap('Undo'); a.yes(day() == ['2026-12-15'], f'taken back it is on {day()}')
    a.carry('[data-meal=m1]', '[data-meal=m1]'); a.yes(day() == ['2026-12-15'], 'put back where it was, it moved')
    x, y = a._mid('[data-meal=m1]'); a.finger.move(x, y); a.finger.down(); a.wait(500); a.finger.up(); a.wait(700); a.yes('Move to another day' in a.text(), 'a long press no longer opens its menu')


def an_idea_that_was_never_kept_is_not_offered_to_be_removed(a):
    "More, Cookbooks on a suggested recipe had Remove from my recipes, which said it was removed (the button test, 2 January 2027)."
    _open(a); _tab(a, 'dc'); a.tap(css='#dc-list [data-open="L:eggrice"]'); a.tap(css='#rp-more'); a.tap('Cookbooks')
    a.yes('New cookbook' in a.text(), 'the menu did not open'); a.yes('Remove from my recipes' not in a.text(), 'it offers to remove what they never kept')
