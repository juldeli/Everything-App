"""Calories, 30 December 2026."""
def _food(k=300, label='1 serving', name='Beans on toast', **m): return {'id': 'f1', 'name': name, 'serv': {'label': label, 'k': k, 'p': 0, 'c': 0, 'f': 0}, 'last': 1, 'uses': 3, **m}
def _row(k=300, amt='1 serving', **m): return {'id': 'r1', 'meal': 'b', 'name': 'Beans on toast', 'k': k, 'p': 0, 'c': 0, 'f': 0, 'amt': amt, 'src': 'quick', 'fid': 'f1', 'at': 1, **m}
def _data(**m): return {'calories:v1': {'ob': 1, 'days': {}, 'foods': {}, 'weights': {}, **m}}
GOAL = {'kcal': 1850, 'p': 130, 'c': 200, 'f': 60, 'how': 'worked'}
def _s(a): return a.saved['calories:v1']
def _tab(a, t): a.tap(css=f'.ui-screen:not([hidden]) [data-tab={t}]')
def _words(a, css): return a.js(f"document.querySelector('{css}').innerText.replace(/\\s+/g, ' ').trim()")
def _quick(a, k, name):
    a.tap(css='#fab'); a.tap(css='[data-more=quick]', wait=1100); a.type(k, css='#q-kcal'); a.type(name, css='#q-name'); a.tap(css='#q-add', wait=1500)
def _put(a, css, v): a.js(f"(() => {{ const e = document.querySelector('{css}'); e.value = '{v}'; e.dispatchEvent(new Event('input', {{ bubbles: true }})); }})()"); a.wait(100)
def _rows(a, day='2026-12-15'): return [(r['k'], r['amt']) for r in _s(a)['days'].get(day, {}).get('items', [])]

def two_servings_leave_the_saved_food_alone(a):
    "Logging 2 servings made 2 the new serving, and it doubled again each time."
    a.open(_data()); _quick(a, 300, 'Beans on toast'); _tab(a, 'foods')
    for _ in range(2): a.tap(css='#f-body [data-food] b'); a.tap(css='#amt-body [data-q="2"]'); a.tap(css='#amt-add', wait=1500)
    a.yes('1 serving · 300 kcal' in _words(a, '#f-body'), _words(a, '#f-body')); a.yes(_rows(a)[1:] == [(600, '2 × 1 serving')] * 2, str(_rows(a)))

def a_food_doubled_before_is_read_back_as_one(a):
    "Foods saved by the fault said 2 × 2 × 1 serving, 1,200 kcal."
    a.open(_data(foods={'f1': _food(1200, '2 × 2 × 1 serving'), 'f2': {**_food(500, '2 × fish fingers', 'Fish fingers', mine=1), 'id': 'f2'}})); _tab(a, 'foods')
    t = _words(a, '#f-body'); a.yes('1 serving · 300 kcal' in t and '2 × 2' not in t, t); a.yes('2 × fish fingers · 500 kcal' in t, 'a food they made themselves was changed: ' + t)

def log_again_in_the_log_sheet_adds_the_food(a):
    "The foods under Log again did nothing when tapped."
    a.open(_data(foods={'f1': _food()})); a.tap(css='#fab'); a.wait(800); a.tap(css='#log-recent button', wait=1500); a.yes(_rows(a) == [(300, '1 serving')], 'nothing was logged: ' + str(_rows(a)))

def log_again_at_twice_the_amount_says_so(a):
    "Twice the food was logged again as 1 serving, and saved as one."
    a.open(_data(foods={'f1': _food()}, days={'2026-12-15': {'items': [_row()]}})); a.tap(css='[data-item]')
    for _ in range(4): a.tap(css='#i-up', wait=60)
    a.tap(css='#i-again', wait=1500); a.yes(_rows(a) == [(300, '1 serving'), (600, '2 × 1 serving')], str(_rows(a))); a.yes(_s(a)['foods']['f1']['serv']['k'] == 300, 'the saved food changed')

def a_mistake_put_right_is_right_in_foods_too(a):
    "Calories put right in the log stayed wrong in Foods, so the next tap logged the mistake again."
    a.open(_data()); _quick(a, 300, 'Beans on toast'); a.tap(css='[data-item]'); _put(a, '#i-k', 200); a.tap(css='#i-save'); _tab(a, 'foods')
    a.yes('200 kcal' in _words(a, '#f-body'), _words(a, '#f-body'))

def undoing_an_add_takes_its_food_away(a):
    "A misspelt food that was undone stayed in Foods."
    a.open(_data(foods={'f1': _food()})); _quick(a, 1200, 'Cakke'); a.tap('Undo'); a.yes([f['name'] for f in _s(a)['foods'].values()] == ['Beans on toast'], 'still there'); a.yes(not _rows(a), 'the row is still there')
    a.tap(css='#fab'); a.wait(800); a.tap(css='#log-recent button', wait=1500) if a.count('#log-recent button') else None; a.tap('Undo'); a.yes(_s(a)['foods']['f1']['uses'] == 3, 'a food from before did not go back')

def a_meal_with_no_name_is_not_made_a_food(a):
    "Copying yesterday's meal put a food called Quick add in Foods."
    a.open(_data(days={'2026-12-14': {'items': [{**_row(), 'name': 'Quick add', 'fid': None, 'amt': ''}]}})); a.tap(css='[data-again=b]', wait=1500); a.yes(len(_rows(a)) == 1 and not _s(a)['foods'], str(_s(a)['foods']))

def boxes_do_not_have_the_colour_of_the_sheet(a):
    "Boxes to type in were white on a white sheet."
    a.open(_data(foods={'f1': _food()}, days={'2026-12-15': {'items': [_row()]}})); a.tap(css='[data-item]')
    bg = lambda css: a.js(f"getComputedStyle(document.querySelector('{css}')).backgroundColor"); sheet = bg('#item')
    for css in ('#item .cl-macin label', '#item .ui-list', '#q-name', '#log-recent button', '#make .ui-list'):
        css = '#quick .ui-list' if css == '#q-name' else css
        if css.startswith('#log'): a.tap(css='#item [data-close]'); a.tap(css='#fab')
        a.yes(bg(css) != sheet, css + ' is ' + sheet)

def _plan(a, aim, kg, tg, age=30):
    a.tap(css='[data-goal=work]'); a.tap(css=f'[data-c={aim}]', wait=900); a.tap(css='#g-sex [data-v=f]'); a.tap(css='#g-units [data-v=kg]')
    for k, v in (('g-age', age), ('g-cm', 170), ('g-kg-a', kg), ('g-tg-a', tg)): _put(a, '#' + k, v)
    a.tap(css='#g-next', wait=900)

def a_goal_weight_on_the_wrong_side_is_asked_about(a):
    "Losing from 70 kg to 80 kg was taken, and shown as Reached on the first day."
    a.open(_data()); _plan(a, 'lose', 70, 80); a.yes('has to be less than you weigh now' in _words(a, '#goal') and a.count('#g-kg-a'), 'it went on'); _put(a, '#g-tg-a', 65); a.tap(css='#g-next', wait=900); a.yes('How fast' in _words(a, '#goal'), 'a right one is stopped')
    a.open(_data()); _plan(a, 'gain', 70, 60); a.yes('has to be more than you weigh now' in _words(a, '#goal'), 'gaining down to 60 kg was taken')

def protein_carbs_and_fat_follow_the_calories(a):
    "A daily goal changed from 1,850 to 2,600 left protein, carbs and fat at the old one."
    a.open(_data(goal=GOAL)); a.js("document.querySelector('#open-set').click()"); a.wait(700); a.tap(css='#s-goal [data-act=mine]'); _put(a, '#g-k', 2600); a.tap(css='#g-next'); g = _s(a)['goal']
    a.yes((g['p'], g['c'], g['f']) == (183, 281, 84), str(g))
    a.tap(css='#s-goal [data-act=mine]'); _put(a, '#g-p', 150); _put(a, '#g-k', 2000); a.tap(css='#g-next'); a.yes(_s(a)['goal']['p'] == 150, 'their own protein was changed')

def a_new_goal_leaves_the_days_before_it_alone(a):
    "Raising the goal today changed what was left, and the ring, on every day before."
    a.open(_data(goal=GOAL, days={'2026-12-14': {'items': [_row(1850)]}})); a.js("document.querySelector('#open-set').click()"); a.wait(700); a.tap(css='#s-goal [data-act=mine]'); _put(a, '#g-k', 3000); a.tap(css='#g-next'); a.js("UI.pop()"); a.wait(700)
    a.yes('3,000' in _words(a, '#hero'), 'today: ' + _words(a, '#hero')); a.tap(css='#week [data-d="2026-12-14"]', wait=1500); a.yes(_words(a, '#hero').startswith('0 '), 'yesterday: ' + _words(a, '#hero'))
    a.days(1); a.tap(css='#week [data-d="2026-12-15"]', wait=1500); a.yes('3,000' in _words(a, '#hero'), 'the day of the change: ' + _words(a, '#hero'))

def what_is_missing_is_said_in_view_over_the_keyboard(a):
    "Add your height. stood at the foot of the page, under the keyboard."
    a.open(_data(), w=375, h=300); a.js("document.documentElement.classList.add('kb')"); a.js("document.querySelector('[data-goal=work]').click()"); a.wait(700); a.js("document.querySelector('[data-c=lose]').click()"); a.wait(900); a.js("document.querySelector('#g-sex [data-v=f]').click()"); _put(a, '#g-age', 30); a.js("document.querySelector('#g-next').click()"); a.wait(900)
    a.yes(a.js("(() => { const w = document.createTreeWalker(document.querySelector('#goal'), 4); while (w.nextNode()) if (w.currentNode.data === 'Add your height.') { const r = w.currentNode.parentNode.getBoundingClientRect(), b = document.querySelector('#g-body').getBoundingClientRect(); return r.height > 0 && r.bottom <= document.querySelector('#g-foot').getBoundingClientRect().top + 9 && r.top >= b.top; } return false; })()"), 'it is out of view')
    a.yes(a.js("document.activeElement.id") in ('g-ft', 'g-cm'), 'the box to fill was not gone to')

def describe_it_shows_the_words_over_the_keyboard(a):
    "On a small phone the button lay over all but one line of what was typed."
    a.open(_data(), w=375, h=290); a.js("document.documentElement.classList.add('kb')"); a.js("document.querySelector('#fab').click()"); a.wait(700); a.js("document.querySelector('[data-opt=say]').click()"); a.wait(1200); a.page.wait_for_timeout(600)  # timing: why the sheet slides up by the browser's own clock, not the page's
    a.yes(a.js("(() => { const t = document.querySelector('#say-in').getBoundingClientRect(), b = document.querySelector('#say-go').getBoundingClientRect(); return t.bottom <= b.top + 1 && t.height >= 40 && b.bottom <= innerHeight; })()"), 'the button covers the box: ' + str(a.js("['#say-in', '#say-go'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.top, r.bottom]; }).concat(innerHeight)")))

def a_glass_of_water_says_it_was_added(a):
    "A glass of water from + Food gave no sign, so people added two."
    a.open(_data()); a.tap(css='#fab'); a.tap(css='[data-more=water]', wait=1200); a.yes('Glass of water added' in a.text(), 'nothing is said'); a.tap('Undo'); a.yes(_s(a)['days']['2026-12-15']['water'] == 0, 'undo left the glass')

def weights_in_stones_add_up(a):
    "11 st 4 lb to 10 st 6 lb was 12.8 lb to go, and the side of the chart was in pounds."
    a.open(_data(units={'w': 'st'}, prof={'aim': 'lose', 'target': 66.2, 'kg': 71.8, 'cm': 168, 'age': 29}, weights={'2026-12-01': 73.1, '2026-12-15': 71.8})); _tab(a, 'prog'); t = _words(a, '#p-weight')
    a.yes('11 st 4 lb' in t and '10 st 6 lb' in t and '12 lb' in t and '12.' not in t, t); a.yes('11 st' in a.js("[...document.querySelectorAll('#w-line text')].slice(0, 3).map(e => e.textContent).join()"), 'the chart is in pounds')

def a_food_can_be_changed(a):
    "A food could only be deleted and typed again."
    a.open(_data(foods={'f1': _food(mine=1)}, days={'2026-12-15': {'items': [_row()]}})); _tab(a, 'foods'); a.tap(css='#f-body [data-food] b'); a.tap('Change this food', wait=1200); _put(a, '#m-kcal', 250); a.tap(css='#m-save')
    a.yes('250 kcal' in _words(a, '#f-body') and len(_s(a)['foods']) == 1, _words(a, '#f-body')); a.yes(_rows(a) == [(300, '1 serving')], 'the log was changed too'); a.tap('Undo'); a.yes('300 kcal' in _words(a, '#f-body'), 'undo')

def foods_have_a_picture_of_what_they_are(a):
    "Every food in Foods had the same grey fork."
    a.open(_data(foods={n: {**_food(name=n), 'id': n} for n in ('Banana', 'Prune juice', 'Eggplant', 'Oat milk', 'Flat white')})); _tab(a, 'foods')
    got = a.js("Object.fromEntries([...document.querySelectorAll('#f-body [data-food]')].map(e => [e.dataset.food, (e.querySelector('.cl-thumb img') || { src: '' }).src.split('/').pop()]))")
    a.yes(got['Banana'].startswith('banana') and got['Flat white'].startswith('coffee') and got['Eggplant'].startswith('meal') and got['Prune juice'].startswith('meal'), str(got))

def in_america_nothing_is_in_100_g(a):
    "Search and How much said 100 g on a phone that weighs in ounces."
    a.open(_data(), us=True); a.js("window.host.web = () => Promise.resolve({ items: [{ name: 'Oat drink', per100: { kcal: 46, protein: 1, carbs: 7, fat: 1 } }, { name: 'Oat bar', per100: { kcal: 400, protein: 1, carbs: 7, fat: 1 }, serving: { grams: 30, label: '30 g' } }] })")
    a.tap(css='#fab'); a.tap(css='[data-opt=find]', wait=1000); a.type('oat', css='#find-q'); a.wait(1500); t = _words(a, '#find-body'); a.yes('100 g' not in t and '30 g' not in t and '3.5 oz' in t, t)
    a.tap(css='[data-off="0"]', wait=900); t = _words(a, '#amt-body'); a.yes('In 100 g' not in t and 'In 3.5 oz' in t, t)

def in_america_nobody_is_sent_to_a_gp(a):
    "An American phone was told what the NHS suggests, and to ask a GP."
    a.open(_data(prof={'aim': 'lose', 'kg': 71.8, 'cm': 168, 'age': 29, 'sex': 'f', 'act': 1.2}, weights={'2026-12-15': 71.8}), us=True); _tab(a, 'prog'); t = _words(a, '#p-bmi'); a.yes('GP' not in t and 'NHS' not in t and 'doctor' in t, t)
    _tab(a, 'home'); a.tap(css='[data-goal=work]'); a.tap(css='[data-c=lose]', wait=900); a.tap(css='#g-next', wait=900); t = _words(a, '#goal'); a.yes('How fast' in t and 'NHS' not in t, t)

def bmi_in_pounds_is_worked_out_in_pounds(a):
    "With the weight in pounds, the sum under BMI was in kilos and metres."
    for us, sum_ in ((True, '158.3 ÷ 66.14 ÷ 66.14 × 703'), (False, '71.8 ÷ 1.68 ÷ 1.68')):
        a.open(_data(prof={'aim': 'lose', 'kg': 71.8, 'cm': 168, 'age': 29, 'sex': 'f', 'act': 1.2}, weights={'2026-12-15': 71.8}), us=us); _tab(a, 'prog'); t = _words(a, '#p-bmi')
        a.yes('25.4' in t and sum_ in t and ('metres' in t) != us, t)

# ---------- the third round, 30 December 2026 ----------
def _find(a, q): a.tap(css='#fab'); a.tap(css='[data-opt=find]', wait=1000); a.type(q, css='#find-q'); a.wait(1500)

def a_banana_is_found_with_no_signal(a):
    "Search knew only packets from the shops, and nothing at all with no signal."
    a.open(_data()); _find(a, 'banana'); t = _words(a, '#find-body'); a.yes('Banana 1 medium · 105 kcal' in t, t); a.tap(css='#find-body [data-pplus]', wait=1500); a.yes(_rows(a) == [(105, '1 medium')], str(_rows(a)))
    _find(a, 'banana'); t = _words(a, '#find-body'); a.yes(t.count('Banana') == 1 and 'Your foods' in t, 'it is there twice: ' + t)
    a.open(_data()); _find(a, 'eggs'); a.yes('Egg, boiled 1 large · 78 kcal' in _words(a, '#find-body'), _words(a, '#find-body'))
    a.open(_data()); _find(a, 'rice'); a.tap(css='#find-body [data-plain] b', wait=900); a.yes('150' == a.js("document.querySelector('#amt-n').value") and '195' in _words(a, '#amt-k'), _words(a, '#amt-body')); a.tap(css='#amt-add', wait=1500); a.yes(_rows(a) == [(195, '150 g')], str(_rows(a)))

def everyday_foods_are_american_in_america(a):
    "Plain foods are new: on an American phone they have American names, cups and ounces."
    a.open(_data(), us=True); _find(a, 'chips'); t = _words(a, '#find-body'); a.yes('Potato chips 1 oz' in t and 'French fries' in t and 'Crisps' not in t, t)
    a.open(_data(), us=True); _find(a, 'milk'); t = _words(a, '#find-body'); a.yes('2% milk 1 cup' in t and ' ml' not in t, t)

def calories_alone_still_make_a_bar(a):
    "Food put in with only its calories left the chart on Progress empty, and said 0 g of protein."
    day = {'items': [_row(1390, '')]}; a.open(_data(goal=GOAL, days={'2026-12-14': day})); _tab(a, 'prog'); a.wait(900)
    wide = "[...document.querySelectorAll('#k-bars .ui-bars-col > i')].filter(e => { const w = [e, ...e.children].filter(x => getComputedStyle(x).backgroundColor !== 'rgba(0, 0, 0, 0)' && x.getBoundingClientRect().width > 2); return e.getBoundingClientRect().height > 20 && w.some(x => x.getBoundingClientRect().height > 2); }).length"
    a.yes(a.js(wide) == 1, 'no bar'); a.yes(a.count('#p-mac') == 0, 'it says 0 g')
    a.open(_data(goal=GOAL, days={'2026-12-14': day, '2026-12-13': {'items': [{**_row(400), 'p': 20, 'c': 50, 'f': 13}]}})); _tab(a, 'prog'); a.wait(900); a.yes(a.js(wide) == 2 and 'Only calories' in _words(a, '#p-kcal'), _words(a, '#p-kcal'))

def today_does_not_pull_the_average_down(a):
    "Breakfast alone made the average of 1,800 and 320 a day 1,060."
    a.open(_data(goal=GOAL, days={'2026-12-14': {'items': [_row(1800)]}, '2026-12-15': {'items': [_row(320)]}})); _tab(a, 'prog'); t = _words(a, '#p-kcal'); a.yes('Average 1,800 kcal, up to yesterday' in t, t)
    a.open(_data(days={'2026-12-15': {'items': [_row(320)]}})); _tab(a, 'prog'); t = _words(a, '#p-kcal'); a.yes('320 kcal so far today' in t, t)

def a_missed_day_keeps_the_one_tap_meal(a):
    "After a day with nothing logged, Same as yesterday was gone."
    a.open(_data(foods={'f1': _food()}, days={'2026-12-12': {'items': [_row()]}})); a.yes('Same as Saturday' in _words(a, '#meals'), _words(a, '#meals')); a.tap(css='[data-again=b]', wait=1500); a.yes(_rows(a) == [(300, '1 serving')], str(_rows(a)))
    a.open(_data(days={'2026-12-08': {'items': [_row()]}})); a.yes(a.count('[data-again]') == 0, 'a week ago is offered by the name of today')

def log_again_starts_with_the_foods_of_this_meal(a):
    "At breakfast the first food under Log again was last night's dinner."
    a.open(_data(foods={'f1': {**_food(), 'last': 1}, 'f2': {**_food(name='Curry'), 'id': 'f2', 'last': 9}}, days={'2026-12-14': {'items': [_row(), {**_row(), 'id': 'r2', 'meal': 'd', 'name': 'Curry', 'fid': 'f2'}]}}))
    first = lambda: _words(a, '#log-recent button'); a.tap(css='[data-add=b]'); a.yes(first().startswith('Beans'), first()); a.tap(css='#log [data-close]'); a.tap(css='[data-add=d]'); a.yes(first().startswith('Curry'), first())

def exercise_can_be_changed(a):
    "Exercise in the log could only be swiped away."
    a.open(_data(days={'2026-12-15': {'items': [], 'water': 0, 'burn': [{'id': 'b1', 'name': 'Walking', 'min': 30, 'k': 133}]}})); a.tap(css='[data-bitem]', wait=900); _put(a, '#b-min', 60); a.tap(css='#b-add'); b = _s(a)['days']['2026-12-15']['burn']
    a.yes(len(b) == 1 and b[0]['min'] == 60 and b[0]['k'] == 266, str(b)); a.tap('Undo'); a.yes(_s(a)['days']['2026-12-15']['burn'][0]['k'] == 133, 'undo')
    a.tap(css='[data-bitem]', wait=900); a.tap(css='#b-del'); a.yes(not _s(a)['days']['2026-12-15']['burn'], 'still there'); a.tap(css='[data-burn]', wait=900); a.yes(a.count('#b-del') == 0, 'a new one has a Delete')

def a_weight_can_be_deleted(a):
    "A weight typed on the wrong day could be written over but never taken out."
    a.open(_data(weights={'2026-12-14': 80, '2026-12-15': 71.8}, prof={'aim': 'lose', 'kg': 71.8, 'cm': 168, 'age': 29, 'target': 66})); _tab(a, 'prog'); a.tap(css='#p-weight [data-weigh]', wait=900); a.tap(css='#w-when [data-v="1"]')
    a.yes(a.js("document.querySelector('#w-a').value") != '' and a.count('#w-del') == 1, 'no way to delete it'); a.tap(css='#w-del'); a.yes(_s(a)['weights'] == {'2026-12-15': 71.8}, str(_s(a)['weights'])); a.tap('Undo'); a.yes(_s(a)['weights'].get('2026-12-14') == 80, 'undo')
    a.tap(css='#p-weight [data-weigh]', wait=900); _put(a, '#w-fields input', 12); a.tap(css='#w-when [data-v="1"]'); a.yes(a.js("document.querySelector('#w-fields input').value") == '12', 'what was typed was changed')

def a_phone_call_does_not_lose_the_answers(a):
    "Leaving in the middle of the questions for a goal lost every answer, and so did leaving Describe it."
    a.open(_data()); a.tap(css='[data-goal=work]'); a.tap(css='[data-c=lose]', wait=900); a.tap(css='#g-sex [data-v=m]'); a.type('60', css='#g-age'); a.reopen()
    a.yes('Finish your daily goal' in a.text(), 'nothing says so'); a.tap('Carry on', wait=900); a.yes(a.js("(document.querySelector('#g-age') || {}).value") == '60' and a.count('#g-sex .on') == 1, _words(a, '#g-body'))
    a.tap(css='#g-back', wait=900); a.yes('Set your daily goal' in a.text(), 'a Cancel is not kept to'); a.tap(css='#fab'); a.tap(css='[data-opt=say]', wait=1200); a.type('Two eggs', css='#say-in'); a.reopen(); a.tap(css='#fab'); a.tap(css='[data-opt=say]', wait=1200); a.yes(a.js("document.querySelector('#say-in').value") == 'Two eggs', 'the words are gone')
    a.days(1); a.tap(css='#fab'); a.tap(css='[data-opt=say]', wait=1200); a.yes(a.js("document.querySelector('#say-in').value") == '', 'the next day it still has them')


def a_food_is_carried_to_another_meal(a):
    "Logged under breakfast and eaten at lunch: now it is held and carried over (1 January 2027)."
    a.open(_data()); _quick(a, 300, 'Beans on toast'); d = lambda: [x['meal'] for v in a.saved.values() if isinstance(v, dict) for y in (v.get('days') or {}).values() for x in y.get('items', [])]; was = d()
    a.js("document.querySelector('#meals').scrollIntoView()"); a.carry('#meals [data-swipe]', '.cl-meal[data-meal=d]' if was != ['d'] else '.cl-meal[data-meal=l]'); a.yes(len(was) == 1 and d() != was, f'{was} became {d()}'); a.tap('Undo'); a.yes(d() == was, f'taken back: {d()}')


def undo_of_a_weight_takes_it_out_of_the_plan_too(a):
    "Undo after Log weight put the diary back and left the undone weight in their profile, which the plan goes by."
    a.open(_data(units={'w': 'kg'}, prof={'aim': 'lose', 'target': 66, 'kg': 72, 'cm': 168, 'age': 29})); _tab(a, 'prog'); a.js("document.querySelector('#prog [data-weigh]').click()"); a.wait(600)
    _put(a, '#weigh input:not([type=date])', 90); a.tap(css='#w-save'); a.wait(400); a.yes(_s(a)['prof']['kg'] == 90, 'it was not saved'); a.tap('Undo'); a.wait(300)
    a.yes(not _s(a)['weights'] and _s(a)['prof']['kg'] == 72, f"{_s(a)['weights']}, and the profile says {_s(a)['prof']['kg']}")
