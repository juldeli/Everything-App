import re


def _set(cards, title='Mine', i='s1', **more):
    return dict({'id': i, 'title': title, 'made': 1765000000000, 'cards': [dict({'id': f'{i}c{n}', 'star': False}, **({'t': c[0], 'd': c[1]})) for n, c in enumerate(cards)]}, **more)


def _data(*sets, **more): return {'cards:v2': dict({'sets': list(sets), 'prog': {}, 'days': {}, 'ach': {}, 'last': '', 'ok': 1}, **more)}


def _s(a): return a.saved['cards:v2']


def _go(a, set_id='s1', mode=None):
    a.tap(css=f'#sets [data-set="{set_id}"]')
    if mode: a.tap(css=f'#modes [data-mode={mode}]')


def _swipe(a, way):
    b = a.page.locator('#fl-wrap').bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + 150
    a.finger.move(x, y); a.finger.down(); [a.finger.move(x + way * 30 * k, y) for k in range(1, 8)]; a.finger.up(); a.wait(900)


def _figures(a): return a.js("[...document.querySelectorAll('#prog em')].map(e => +e.textContent)")  # know, still learning, not studied


def _typed(a, right, said, others=()):
    """what a typed test says of one answer: 'right', 'close' or 'wrong'"""
    a.open(_data(_set([('Q', right), *others]), opt={'test': {'n': 20, 'with': 'def', 'tf': False, 'mc': False, 'wr': True}}))
    _go(a, mode='test'); a.tap(css='#tu-go')
    for i in range(1 + len(others)):
        if a.js(f"document.querySelector('[data-q=\"{i}\"] .qt').textContent") == 'Q': q = i
        else: a.page.locator(f'[data-q="{i}"] input').fill('zz')
    a.page.locator(f'[data-q="{q}"] input').fill(said); a.tap(css='#ts-submit'); a.wait(600)
    v = a.js(f"document.querySelector('[data-q=\"{q}\"] .verdict').innerText")
    return 'wrong' if 'Not quite' in v else 'close' if 'spelling' in v else 'right'


def the_wrong_sum_is_marked_wrong(a):
    "mass x volume was marked Right for mass ÷ volume, and atomic number 2 for 1."
    for right, said in (('mass ÷ volume', 'mass x volume'), ('mass ÷ volume', 'mass volume'), ('H, atomic number 1', 'atomic number 2'), ('final speed − first speed', 'final speed + first speed'), ('reigned 1485 to 1509', 'reigned 1485 to 1508'), ('1,000 metres', '1')):
        a.yes(_typed(a, right, said) == 'wrong', f'"{said}" passes for "{right}"')


def the_opposite_word_is_marked_wrong(a):
    "One or two letters were forgiven even where they make it the other thing: hypotension for hypertension, RNA for DNA, Henry VII for Henry VIII."
    for right, said in (('hypertension', 'hypotension'), ('DNA replication', 'RNA replication'), ('King Henry VIII', 'King Henry VII'), ('an increase in heart rate', 'a decrease in heart rate'), ('abduction', 'adduction')):
        a.yes(_typed(a, right, said) == 'wrong', f'"{said}" passes for "{right}"')
    a.yes(_typed(a, 'perineal', 'peroneal', [('R', 'peroneal')]) == 'wrong', 'the answer of another card passes as a slip')


def a_slip_of_the_finger_still_counts_and_is_shown(a):
    "A test never said that an answer it passed was spelt wrong; and signs typed another way must pass."
    a.yes(_typed(a, 'Mitochondria', 'mitocondria') == 'close', 'a small slip is not named')
    for right, said in (('mass ÷ volume', 'Mass / volume'), ('mass × acceleration', 'mass x acceleration'), ('mass ÷ volume', 'mass divided by volume'), ('½ × mass × speed²', '1/2 x mass x speed squared'), ('5 − 3', '5 - 3'), ('jelly-like', 'jelly like'), ('to do, to make', 'to make'), ('Paris - the capital', 'paris the capital'), ('1,000', '1000'), ('to know (a fact)', 'to know'), ('(2, -3)', '(2,-3)'), ('he/she', 'he she'), ('être', 'etre')):
        a.yes(_typed(a, right, said) == 'right', f'"{said}" does not pass for "{right}"')


def cards_swiped_as_known_are_known(a):
    "A card met in Learn stayed Still learning after a swipe to the right, and one learned stayed Know after a swipe to the left."
    a.open(_data(_set([('one', 'uno'), ('two', 'dos')]), prog={'s1c0': {'m': 1}, 's1c1': {'k': 1, 'm': 2}})); _go(a, mode='flash')
    _swipe(a, 1); _swipe(a, -1); a.tap(css='#flash [data-close]')
    p = _s(a)['prog']; a.yes(p['s1c0']['k'] == 1 and p['s1c1']['m'] == 1, f'kept as {p}')
    a.yes(_figures(a) == [1, 1, 0], f'the set says know, learning, not studied: {_figures(a)}')


def a_wrong_answer_in_learn_is_still_learning(a):
    "A card got wrong in Learn was shown as Not studied, or still as Know."
    a.open(_data(_set([(f't{i}', f'd{i}') for i in range(5)]), prog={'s1c0': {'k': 1}}, opt={'round': 3})); _go(a, mode='learn')
    for _ in range(2): a.tap('Don’t know?'); a.tap(css='#ln-next')
    a.tap(css='#learn [data-close]'); f = _figures(a); a.yes(f[1] == 2, f'two wrong, and still learning is {f[1]} ({f})')


def learn_ends_with_typing_switched_off(a):
    "With Type the answer switched off, Learn asked the same cards for ever."
    a.open(_data(_set([(f't{i}', f'd{i}') for i in range(3)]), opt={'written': False, 'round': 3})); _go(a, mode='learn')
    for _ in range(12):
        if a.count('.fc-opt'): q = a.js("document.querySelector('.fc-qtext').textContent"); a.tap(css=f'.fc-opt[data-id="s1c{q[1]}"]', wait=1100)
        elif a.count('#ln-next'): a.tap(css='#ln-next')
    a.yes('learned all 3' in a.text(), 'every card right again and again, and it goes on: ' + a.text()[:120])


def cancel_can_be_taken_back(a):
    "Cancel threw away every card typed, with no word."
    a.open(); a.tap(css='#hero-new'); a.type('Bones', '#ed-name'); a.type('Femur', '#ed-cards [data-f=t]'); a.type('Thigh bone', '#ed-cards [data-f=d]'); a.tap(css='#ed-cancel')
    a.yes('Open again' in a.text(), 'nothing says that the set was not kept'); a.tap('Open again')
    a.yes(a.js("[document.querySelector('#ed-name').value, ...[...document.querySelectorAll('#ed-cards input')].slice(0, 2).map(x => x.value)].join()") == 'Bones,Femur,Thigh bone', 'the words are not back')


def a_half_made_set_survives_going_home(a):
    "Going home in the middle of making a set lost all of it."
    a.open(); a.tap(css='#hero-new'); a.type('Bones', '#ed-name'); a.type('Femur', '#ed-cards [data-f=t]'); a.type('Thigh bone', '#ed-cards [data-f=d]'); a.wait(600); a.reopen()
    a.yes(a.count('#draft-row') == 1, 'nothing on the first page leads back to it'); a.tap(css='#draft-row')
    a.yes(a.js("document.querySelector('#ed-cards [data-f=d]').value") == 'Thigh bone', 'the card is gone'); a.tap(css='#ed-done')
    a.yes(len(_s(a)['sets']) == 1, 'it did not become a set'); a.reopen(); a.yes(a.count('#draft-row') == 0, 'the finished set is still offered as unfinished')


def a_card_with_one_side_is_not_dropped(a):
    "A card with only a term vanished at Done, and nothing was said."
    a.open(); a.tap(css='#hero-new'); a.type('Femur', '#ed-cards [data-f=t]'); a.type('Thigh bone', '#ed-cards [data-f=d]'); a.type('Tibia', '#ed-cards [data-f=t]', nth=1); a.tap(css='#ed-done')
    a.yes('Add a definition' in a.text(), 'nothing says which side is missing'); a.type('Shin bone', '#ed-cards [data-f=d]', nth=1); a.tap(css='#ed-done')
    a.yes([c['t'] for c in _s(a)['sets'][0]['cards']] == ['Femur', 'Tibia'], 'not both cards were kept')


def return_goes_on_to_the_next_box(a):
    "Return left the box and went nowhere: forty extra taps for twenty cards."
    a.open(); a.tap(css='#hero-new'); a.type('Bones', '#ed-name'); a.enter()
    for i in range(4): a.page.keyboard.type(f'term{i}'); a.enter(); a.page.keyboard.type(f'meaning{i}'); a.enter()
    a.tap(css='#ed-done'); c = (_s(a)['sets'] or [{'cards': []}])[0]['cards'] if 'cards:v2' in a.saved else []
    a.yes([(x['t'], x['d']) for x in c] == [(f'term{i}', f'meaning{i}') for i in range(4)], f'typed four cards with Return alone, kept {len(c)}')


def undo_brings_a_card_back_after_done(a):
    "Undo after Done did nothing, and the page broke."
    a.open(_data(_set([('one', 'uno'), ('two', 'dos'), ('three', 'tres')]))); _go(a); a.tap(css='#set-edit'); a.tap(css='#ed-cards [data-del]', nth=1); a.tap(css='#ed-done'); a.tap('Undo')
    a.yes([c['t'] for c in _s(a)['sets'][0]['cards']] == ['one', 'two', 'three'], 'the card is not back in its place')


def a_retake_is_not_the_score_of_the_set(a):
    "Getting the one missed question right turned 50% into 100% and a badge."
    a.open(_data(_set([('one', 'uno'), ('two', 'dos')]), opt={'test': {'n': 20, 'with': 'def', 'tf': False, 'mc': False, 'wr': True}})); _go(a, mode='test'); a.tap(css='#tu-go')
    W = {'one': 'uno', 'two': 'dos'}; q = [a.js(f"document.querySelector('[data-q=\"{i}\"] .qt').textContent") for i in (0, 1)]
    a.type(W[q[0]], '[data-q="0"] input'); a.type('zz', '[data-q="1"] input'); a.tap(css='#ts-submit'); a.tap(css='#ts-retake'); a.type(W[q[1]], '[data-q="0"] input'); a.tap(css='#ts-submit')
    a.yes(_s(a)['sets'][0]['test'] == 50, f"the set says {_s(a)['sets'][0]['test']}%"); a.yes('perfect' not in _s(a)['ach'], 'a badge for a perfect test')


def a_test_with_blanks_asks_first(a):
    "Submit with nothing answered saved 0% at once."
    a.open('demo'); a.tap('Cell biology'); a.tap(css='[data-mode=test]'); a.tap(css='#tu-go'); a.tap(css='#ts-submit')
    a.yes('not answered yet' in a.text() and not a.count('.fc-result'), 'it was marked without a word'); a.tap(css='#ts-submit'); a.yes(a.count('.fc-result') == 1, 'a second tap does not hand it in')


def a_test_closed_by_mistake_opens_again(a):
    "The cross threw away a half done test."
    a.open('demo'); a.tap('Cell biology'); a.tap(css='[data-mode=test]'); a.tap(css='#tu-go'); a.tap(css='#ts-body .fc-opt'); a.tap(css='#test [data-close]'); a.tap('Open again')
    a.yes(a.count('#ts-body .fc-opt.picked') == 1, 'the answer given is gone')


def the_marked_answer_can_be_read(a):
    "The right choice was white on pale green once a test was marked."
    a.open('demo'); a.tap('Cell biology'); a.tap(css='[data-mode=test]'); a.tap(css='#tu-go'); a.tap(css='#ts-body .fc-opt'); a.tap(css='#ts-submit'); 
    if not a.count('.fc-result'): a.tap(css='#ts-submit')
    a.wait(3000); c = a.js("getComputedStyle(document.querySelector('.fc-opt.right')).color"); a.yes(sum(map(int, re.findall(r'\d+', c)[:3])) < 300, 'its words are ' + c)


def the_card_on_the_first_page_turns_over(a):
    "It said Tap to see the answer, and opened another card with no answer."
    a.open('demo'); w = a.js("[...document.querySelectorAll('#hero-stk b')].pop().textContent"); d = {c['t']: c['d'] for s in _s(a)['sets'] for c in s['cards']}[w]
    a.tap(css='#hero-stk'); a.yes(a.js('UI.top()') == 'home' and d in a.js("document.querySelector('#hero-stk').textContent"), f'a tap on {w} does not show {d}')
    a.yes(a.js("document.querySelector('#hero-stk').classList.contains('is-over')"), 'it does not turn')


def clear_progress_gives_the_new_cards_back(a):
    "After Clear my progress, Review said All caught up with no card studied."
    a.open(_data(_set([(f't{i}', f'd{i}') for i in range(6)]), opt={'newDay': 5})); _go(a, mode='review')
    for _ in range(5): a.tap(css='#rv-show', wait=100); a.tap(css='#rv-rate .easy', wait=100)
    a.wait(500); a.tap(css='#review [data-close]'); a.tap(css='#set-more'); a.tap('Clear my progress')
    a.yes('5 new cards to start today' in a.text(), 'none of today’s cards are offered again'); a.tap('Undo'); a.yes(_s(a)['newOn']['n'].get('s1') == 5 and _figures(a)[0] == 5, 'Undo does not bring it all back')


def an_undone_swipe_is_not_counted(a):
    "Four swipes undone still counted as four cards studied today."
    a.open('demo'); a.tap('Cell biology'); a.tap(css='[data-mode=flash]'); _swipe(a, 1); _swipe(a, -1); a.tap(css='#fl-undo'); a.tap(css='#fl-undo')
    d = _s(a)['log']['2025-12-15'] if '2025-12-15' in _s(a)['log'] else _s(a)['log']['2026-12-15']; a.yes((d['n'], d['r'], d['w']) == (0, 0, 0), f'today still counts {d}')


def a_match_left_open_is_not_eight_hours(a):
    "Match started and finished eight hours later put eight hours on the week."
    a.open(_data(_set([('one', 'uno'), ('two', 'dos')]))); _go(a, mode='match'); a.tap(css='#mt-start'); a.hours(8)
    P = {'one': 'uno', 'two': 'dos'}
    for t, d in P.items(): a.tap(css=f'#mt-grid .ui-tile:has(span:text-is("{t}"))', wait=100); a.tap(css=f'#mt-grid .ui-tile:has(span:text-is("{d}"))', wait=100)
    a.wait(600); a.yes(max(v['t'] for v in _s(a)['log'].values()) <= 120, f"time studied: {_s(a)['log']}")


def a_new_card_rated_good_is_started(a):
    "A new card rated Good in Review still said Not studied."
    a.open(_data(_set([('one', 'uno'), ('two', 'dos')]))); _go(a, mode='review'); a.tap(css='#rv-show'); a.tap(css='#rv-rate .good'); a.tap(css='#review [data-close]'); a.yes(_figures(a) == [0, 1, 1], f'know, learning, not studied: {_figures(a)}')


def the_week_has_seven_days_when_the_clocks_change(a):
    "Days were counted as 24 hours: just after midnight in the week the clocks go forward, one day was missing and another came a day early."
    a.open(_data(_set([('one', 'uno')]), log={'2026-03-29': {'n': 7, 't': 60, 'r': 7, 'w': 0}, '2026-03-28': {'n': 5, 't': 60, 'r': 5, 'w': 0}}), at='2026-03-29T23:30')  # half past midnight on the 30th in London
    a.yes('12 cards studied' in a.text().replace('\n', ' '), 'the week leaves out a day: ' + a.js("document.querySelector('#week-head').textContent"))


def two_hundred_sets_stay_light(a):
    "With 200 sets of 100 cards every one was drawn, on the first page and in each set, and each tap waited for them."
    a.open(_data(*[_set([(f'term {i} {j}', 'what it means') for j in range(100)], f'Lecture {i}', f's{i}') for i in range(200)])); n = a.js("document.querySelectorAll('#home *').length")
    a.yes(n < 1200, f'{n} pieces on the first page')
    for _ in range(12): a.js("document.querySelector('#home .ui-scroll').scrollTop = 1e6"); a.wait(120); a.page.wait_for_timeout(80)
    k = a.js("new Set([...document.querySelectorAll('#sets [data-set]')].map(x => x.dataset.set)).size"); a.yes(k == 200, f'scrolled to the end, {k} of 200 sets are there')
    _go(a, 's0'); n = a.js("document.querySelectorAll('#terms .fc-term').length"); a.yes(n <= 80, f'{n} cards drawn as the set opens')


def an_answer_typed_on_a_phone_counts(a):
    "x2 + 5x + 6, 9.8 m/s2 and 12.30 were marked wrong for x², m/s² and 12:30: an iPhone's keys have no small 2."
    for right, said in (('x² + 5x + 6', 'x2 + 5x + 6'), ('9.8 m/s²', '9.8 m/s2'), ('12:30', '12.30'), ('½ × mass × speed²', '1/2 x mass x speed2'), ('E = mc²', 'E=mc2'), ('mass × acceleration', 'massxacceleration'), ('cm³', 'cm3')):
        a.yes(_typed(a, right, said) == 'right', f'"{said}" does not pass for "{right}"')
    for right, said in (('10³', '103'), ('x² + 5x + 6', 'x3 + 5x + 6'), ('x² + 5x + 6', 'x2 - 5x + 6'), ('12:30', '12.40'), ('3 × 2', '3x²'), ('mass × velocity', 'mass velocity')):
        a.yes(_typed(a, right, said) == 'wrong', f'"{said}" passes for "{right}"')


def a_deleted_set_leaves_no_half_change(a):
    "After deleting a set, Finish changing your set stayed on the first page and opened an empty one."
    card = {'id': 's1c0', 't': 'one', 'd': 'eins', 'star': False}
    a.open({**_data(_set([('one', 'uno')])), 'cards:draft': {'s1': {'title': 'Mine', 'desc': '', 'tl': '', 'dl': '', 'cards': [card], 'at': 1765000000000}}})
    a.yes(a.count('#draft-row') == 1, 'the half made change is not offered'); _go(a); a.tap(css='#set-more'); a.tap('Delete set')
    a.yes(a.count('#draft-row') == 0, 'it is still offered for a set that is gone')
    a.tap('Undo'); a.yes(a.count('#draft-row') == 1, 'Undo does not bring it back')


def the_first_button_always_starts_something(a):
    "Somebody whose last way of studying is no longer there got a Keep studying button that started nothing."
    a.open(_data(_set([('one', 'uno'), ('two', 'dos')], lastMode='gone', studied=1765000000000), last='s1')); a.tap(css='#hero-go')
    a.yes(a.js('UI.top()') == 'learn', 'it opens ' + str(a.js('UI.top()')))


def no_hole_beside_the_last_way_to_study(a):
    "In the iPhone app, which has four ways to study, Test sat alone beside an empty space."
    a.open(_data(_set([('one', 'uno'), ('two', 'dos')]))); _go(a); a.js("(() => { const m = document.querySelector('#modes [data-mode=match]'); if (m) m.remove(); })()")
    w = a.js("['flash', 'test'].map(k => document.querySelector('#modes [data-mode=' + k + ']').offsetWidth)"); a.yes(w[0] == w[1], f'widths {w}')


def the_iphone_page_holds_nothing_of_match(a):
    "The iPhone app kept the look of the Match game and its badge's rule, after the game itself was taken out."
    import os, pathlib
    t = (pathlib.Path(os.environ.get('KIT_OUT', 'kit/out')) / 'flashcards.html').read_text(); a.yes('/*lines>*/' in t, 'the marks that take them out are gone')
    t = re.sub(r'[ \t]*/\*lines>\*/[\s\S]*?/\*<lines\*/\n?|[ \t]*<!--lines>-->[\s\S]*?<!--<lines-->\n?', '', t)  # as vite.config.ts does for the iPhone
    left = re.findall(r'#match|matchhint|speedy|mt-grid|Play Match|fmtTime|match: \'<svg', t); a.yes(not left, f'still there: {left}')


# the third round, 30 December 2026: a week of a student's French cards
def _due(n, **more):
    "n cards, all due today, the longest waiting being the last"
    return _data(_set([(f'mot {i}', f'word {i}') for i in range(n)], studied=1765700000000, lastMode='review'), srs={f's1c{i}': {'q': 2, 'ivl': 3, 'ease': 2.5, 'reps': 2, 'lapses': 0, 'step': 0, 'due': 1765600000000 - i * 86400000} for i in range(n)}, **more)


def the_first_card_is_in_view_while_the_title_is_typed(a):
    "A description and two languages stood between the title and the first card, which lay under the keyboard."
    a.open(h=874); a.tap(css='#hero-new'); y = a.js("document.querySelector('#ed-cards [data-f=t]').getBoundingClientRect().bottom"); a.yes(y < 874 - 336 - 50, f'the first box ends at {y}, under the keyboard')
    a.type('Bones', '#ed-name'); a.enter(); a.yes(a.js("document.activeElement.dataset.f") == 't', 'Return on the title does not go to the first card')
    a.tap(css='#ed-more'); a.type('For Friday', '#ed-desc'); a.enter(); a.page.keyboard.type('Femur'); a.enter(); a.page.keyboard.type('Thigh bone'); a.tap(css='#ed-done')
    a.yes(_s(a)['sets'][0]['desc'] == 'For Friday', 'the description is not kept'); a.tap(css='#set-edit'); a.yes(a.count('#ed-desc') == 1, 'a set that has a description hides it')


def review_counts_cards_not_answers(a):
    "Five new cards, each asked twice, were called eleven cards reviewed."
    a.open(_data(_set([('one', 'uno'), ('two', 'dos'), ('three', 'tres')]))); _go(a, mode='review')
    a.tap(css='#rv-show'); a.tap(css='#rv-rate .again')
    for _ in range(12):
        if a.count('#rv-done'): break
        a.tap(css='#rv-show'); a.tap(css='#rv-rate .good')
    a.yes('You reviewed 3 cards' in a.text() and 'and 1 needed another go' in a.text(), a.js("document.querySelector('#rv-done').innerText")[:160])


def review_begins_with_the_card_on_the_first_page(a):
    "The card on the first page was not the one Review asked first."
    a.open(_due(6)); w = a.js("document.querySelector('#hero-stk .front b').textContent"); a.tap(css='#hero-review')
    got = a.js("document.querySelector('#rv-front').textContent"); a.yes(got == w, f'{w} lay on top, and {got} was asked')
    seen = []
    for _ in range(6): seen.append(a.js("document.querySelector('#rv-front').textContent")); a.tap(css='#rv-show'); a.tap(css='#rv-rate .good')
    a.yes(len(set(seen)) == 6 and a.count('#rv-done') == 1, f'not each card once: {seen}')


def nothing_left_to_review_leads_somewhere(a):
    "With all cards reviewed for the day, the big button opened a page saying that nothing was due."
    a.open(_due(2)); a.tap(css='#hero-review')
    for _ in range(2): a.tap(css='#rv-show'); a.tap(css='#rv-rate .good')
    a.tap(css='#rd-close'); a.reopen(); a.yes('Next review in ' in a.text(), 'the first page does not say when the cards come back'); a.tap(css='#hero-go')
    a.yes(a.js('UI.top()') in ('learn', 'flash') and 'Nothing is due' not in a.text(), 'it opens ' + a.js('UI.top()'))


def the_first_page_counts_down_to_the_exam(a):
    "An exam date was kept, and only the set's own page ever spoke of it."
    a.open(_data(_set([('one', 'uno'), ('two', 'dos')], exam='2026-12-24'))); a.yes('Exam in 9 days' in a.js("document.querySelector('#hero').innerText"), 'no word of it')
    a.days(8); a.yes('Exam tomorrow' in a.js("document.querySelector('#hero').innerText"), 'not on the day before'); a.days(2); a.yes('Exam' not in a.js("document.querySelector('#hero').innerText"), 'still there once it is over')


def flashcards_carry_on_where_they_were_left(a):
    "Leaving at card 4 of 6 began again at card 1."
    a.open(_data(_set([(f't{i}', f'd{i}') for i in range(6)]))); _go(a, mode='flash'); _swipe(a, 1); _swipe(a, -1); _swipe(a, 1); a.reopen(); _go(a)
    a.yes('Carry on from card 4 of 6' in a.text(), 'the set does not say so'); a.tap(css='#modes [data-mode=flash]')
    at = lambda: a.js("[document.querySelector('#fl-pos').textContent, document.querySelector('#fl-front').textContent, document.querySelector('#fl-know').textContent].join()")
    a.yes(at() == '4 / 6,t3,2', f'it opens at {at()}'); a.tap('Start again'); a.yes(at() == '1 / 6,t0,0', f'Start again opens {at()}')
    for _ in range(6): _swipe(a, 1)
    a.yes(a.count('#fl-done') == 1 and 'at' not in _s(a)['sets'][0], 'a finished pass is still kept as half done')


def a_card_can_be_put_right_in_flashcards(a):
    "A slip seen while going through the cards could not be mended there."
    a.open(_data(_set([('one', 'unno'), ('two', 'dos')]))); _go(a, mode='flash'); a.tap(css='#fl-edit'); a.page.locator('#ce-d').fill('uno'); a.tap(css='#ce-save')
    a.yes(_s(a)['sets'][0]['cards'][0]['d'] == 'uno' and a.js("document.querySelector('#fl-back').textContent") == 'uno', 'it is not put right')


def a_half_done_test_survives_going_home(a):
    "Going home, or a call, in the middle of a test lost every answer."
    a.open(_data(_set([('one', 'uno'), ('two', 'dos'), ('three', 'tres')]), opt={'test': {'n': 20, 'with': 'def', 'tf': False, 'mc': True, 'wr': True}})); _go(a, mode='test'); a.tap(css='#tu-go')
    a.tap(css='#ts-body .fc-opt'); a.type('dos', '#ts-body input'); a.wait(600); q = a.js("[...document.querySelectorAll('#ts-body .qt')].map(x => x.textContent).join()"); a.reopen(); _go(a)
    a.yes('Half done, 2 of 3 answered' in a.text(), 'the set does not say so'); a.tap(css='#modes [data-mode=test]')
    a.yes(a.js("[...document.querySelectorAll('#ts-body .qt')].map(x => x.textContent).join()") == q, 'other questions'); a.yes(a.count('#ts-body .picked') == 1 and a.js("document.querySelector('#ts-body input').value") == 'dos', 'the answers are gone')
    a.tap(css='#ts-submit')
    if not a.count('.fc-result'): a.tap(css='#ts-submit')
    a.yes(a.count('.fc-result') == 1 and a.saved.get('cards:test') is None and _s(a)['sets'][0]['test'] is not None, 'it is not marked, or still kept')


def a_first_set_is_not_announced_over_the_buttons(a):
    "You earned a badge: First set lay over the buttons of the set just made."
    a.open(); a.tap(css='#hero-new'); a.type('Femur', '#ed-cards [data-f=t]'); a.type('Thigh bone', '#ed-cards [data-f=d]'); a.tap(css='#ed-done')
    a.yes('You earned a badge' not in a.text() and 'first' in _s(a)['ach'], 'it is there, or the badge is not kept')


def a_long_word_is_not_broken_in_two(a):
    "electroencephalography was cut in the middle of the word on its card."
    a.open(_data(_set([('electroencephalography', 'a record of the brain'), ('two', 'dos')])), w=375, h=667)
    for m, css in (('flash', '#fl-front'), ('review', '#rv-front')):
        _go(a, mode=m); n = a.js(f"(() => {{ const r = document.createRange(); r.selectNodeContents(document.querySelector('{css}')); return new Set([...r.getClientRects()].map(x => Math.round(x.top))).size }})()"); a.yes(n == 1, f'{m}: on {n} lines'); a.reopen()


def a_word_that_has_a_card_says_so(a):
    "The same word could be made twice without a word about it, and a list brought in twice doubled every card (the most wanted thing on Mochi's board)."
    a.open(_data(_set([('el perro', 'the dog'), ('la casa', 'the house')]), _set([('comer', 'to eat')], title='Verbs', i='s2')))
    _go(a); a.tap(css='#set-edit'); a.yes(not a.js("[...document.querySelectorAll('.fc-twin')].map(e => e.textContent).join('')"), 'it says so of cards that stand once')
    a.tap(css='#ed-add'); a.wait(500); new = '#ed-cards .fc-ecard:last-child '
    for said, want in (('El  Perro', 'Same as card 1: the dog'), ('comer', 'Also in Verbs: to eat'), ('beber', '')):
        a.tap(css=new + '[data-f=t]'); a.page.keyboard.press('Control+A'); a.page.keyboard.type(said); a.page.locator(new + '[data-f=d]').focus(); a.wait(150); t = a.js(f"document.querySelector('{new}.fc-twin').textContent"); a.yes(t == want, f'{said}: {t!r}')
    a.type('to drink', new + '[data-f=d]'); a.tap(css='#ed-done'); a.wait(600)
    for text, n, want in (('el perro - the dog\nla casa - the house', 3, 'You have these 2 cards already'), ('el perro - the dog\nel gato - the cat', 4, '1 card added, 1 you had already')):
        a.tap(css='#set-edit'); a.js("host => { try { Object.defineProperty(window.host || {}, 'importRows', { value: null, configurable: true }); } catch (e) {} }"); a.tap(css='#ed-imp'); a.wait(500)
        a.type(text, '#im-text'); a.tap(css='#im-add'); a.wait(600); a.yes(want in a.text(), f'{want!r} is not said'); a.tap(css='#ed-done'); a.wait(600)
        a.yes(len(_s(a)['sets'][0]['cards']) == n, f"{len(_s(a)['sets'][0]['cards'])} cards, not {n}")


def a_card_is_fixed_by_a_tap_and_can_change_sets(a):
    "A word in the list of a set could only be put right through the whole set's editor, and a card in the wrong set had to be typed again."
    a.open(_data(_set([('el perro', 'the dog'), ('comer', 'to eat')]), _set([('beber', 'to drink')], title='Verbs', i='s2')))
    _go(a); card = _s(a)['sets'][0]['cards'][1]; row = f"#terms [data-fix=\"{card['id']}\"]"
    a.tap(css=row); a.wait(500); a.page.locator('#ce-d').fill('to eat, to have lunch'); a.page.locator('#ce-set').select_option('s2'); a.tap(css='#ce-save'); a.wait(600)
    one, two = _s(a)['sets']; a.yes(len(one['cards']) == 1 and [c['t'] for c in two['cards']] == ['beber', 'comer'] and two['cards'][1]['d'] == 'to eat, to have lunch', 'it did not go over, or not as it was put right')
    a.yes('Moved to Verbs' in a.text(), 'nothing says so'); a.tap('Undo'); a.wait(400)
    a.yes([len(x['cards']) for x in _s(a)['sets']] == [2, 1] and _s(a)['sets'][0]['cards'][1]['id'] == card['id'], 'Undo does not bring it back to its place')


def pasted_words_are_kept_until_they_are_cards(a):
    "Words pasted into Import were lost when the phone closed the app before Add (the button test, 2 January 2027)."
    a.open(_data()); a.js("document.querySelector('#home-import').click()"); a.wait(700); a.type('le chat - the cat', css='#im-text'); a.wait(600)
    a.reopen(); a.js("document.querySelector('#home-import').click()"); a.wait(700); a.yes(a.js("document.querySelector('#im-text').value") == 'le chat - the cat', 'the pasted words are gone')
    a.tap(css='#im-add'); a.wait(900); a.yes(_s(a)['sets'][0]['cards'][0]['t'] == 'le chat', 'no card was made'); a.reopen(); a.js("document.querySelector('#home-import').click()"); a.wait(700); a.yes(a.js("document.querySelector('#im-text').value") == '', 'they are still there after they were added')


def the_circles_of_the_week_are_not_buttons_that_do_nothing(a):
    "On the streak sheet each day was a button and a tap did nothing. Every week without a tap of its own (the button test, 2 January 2027)."
    a.open(_data(_set([('a', 'b')]), days={'2026-12-14': 3, '2026-12-15': 2})); a.js("document.querySelector('#stat-streak').click()"); a.wait(700)
    a.yes(a.count('#sk-week .ui-wday') == 7, 'the week is not there'); a.yes(a.count('#sk-week button') == 0, 'its days are buttons')
