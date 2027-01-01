"""Skincare, 30 December 2026."""
def _p(id, type, name=None, **more): return {'id': id, 'name': name or type.capitalize(), 'brand': '', 'type': type, 'act': [], 'am': True, 'pm': True, 'days': 'all', 'start': '2026-12-15', 'opened': None, 'pao': None, 'price': None, 'status': 'use', **more}
def _data(prods, **more): return {'skincare:v1': {'set': {'skin': '', 'ease': True, 'conc': [], 'preg': False}, 'checks': [], 'chat': [], 'prods': prods, 'done': {}, 'diary': {}, **more}}
def _tab(a, id): a.tap(css=f'.ui-screen:not([hidden]) [data-tab={id}]')
def _s(a): return a.saved['skincare:v1']
def _words(a, css): return a.js(f"document.querySelector('{css}').innerText.replace(/\\s+/g, ' ').trim()")
def _names(a): return a.js("[...document.querySelectorAll('#rt-body .sk-er b')].map(e => e.innerText)")
def _all(days, ids, w='pm'): return {d: {'am': [], 'pm': [], w: list(ids)} for d in days}
TWO = [_p('c', 'cleanser'), _p('m', 'moisturiser')]
OLD = {'2026-12-14': {'r': 2, 'c': ['redness'], 'f': [], 'z': [], 'note': 'Stung after the serum', 'ph': None}}

def another_day_in_the_diary_shows_what_it_has(a):
    "Great for today, then Yesterday, then Save wrote over yesterday's entry and its note."
    a.open(_data(TWO, diary=OLD)); _tab(a, 'diary'); a.tap(css='[data-dq="5"]'); a.tap('Yesterday')
    a.yes(a.js("document.querySelector('#en-note').value") == 'Stung after the serum', 'the note of that day is not shown')
    a.tap(css='#en-save'); a.yes(_s(a)['diary']['2026-12-14']['r'] == 2 and _s(a)['diary']['2026-12-14']['note'], 'yesterday was written over')

def going_back_to_today_does_not_copy_yesterday(a):
    "Yesterday, then Today, then Save put yesterday's entry on today."
    a.open(_data(TWO, diary=OLD)); _tab(a, 'diary'); a.tap(css='#dy-add'); a.tap('Yesterday'); a.tap(css='[data-ek="2026-12-15"]')
    a.yes(a.js("document.querySelector('#en-note').value") == '' and not a.count('#en-body .sk-fb.on'), 'today shows what yesterday had')

def a_changed_entry_can_be_undone(a):
    "Saving over an entry had no Undo."
    a.open(_data(TWO, diary=OLD)); _tab(a, 'diary'); a.tap(css='[data-ent]'); a.tap(css='[data-er="5"]'); a.tap(css='#en-save'); a.yes(_s(a)['diary']['2026-12-14']['r'] == 5, 'the change was not saved')
    a.tap(css='.ui-toast button'); a.yes(_s(a)['diary']['2026-12-14'] == OLD['2026-12-14'], 'undo did not bring it back')

def the_bottle_stays_in_its_circle(a):
    "In step by step the bottle was drawn over the step's name and how to do it."
    for h in (874, 667):
        a.open(_data(TWO), w=375 if h == 667 else 402, h=h); a.tap('Start, step by step'); a.js("(() => { const i = document.querySelector('.sk-part .art img'); i.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"150\" height=\"410\"/>'); return i.decode(); })()"); a.wait(600)  # the pictures come from the phone, so a tall one stands in
        a.yes(a.js("document.querySelector('.sk-part .art img').getBoundingClientRect().bottom <= document.querySelector('.sk-part .art').getBoundingClientRect().bottom + 1"), f'the picture hangs out of the circle at {h}')

def a_change_of_plan_counts_from_today(a):
    "Changing how often retinol is used turned five full evenings into one of five."
    days = [f'2026-12-{d}' for d in (10, 11, 12, 13, 14)]; seen = {d: ['c', 'r'] if d in ('2026-12-10', '2026-12-14') else ['c'] for d in days}
    a.open(_data([_p('c', 'cleanser', start='2026-12-10'), _p('r', 'treatment', 'Retinol', act=['ret'], am=False, days='ease', start='2026-12-10')], done={d: {'am': [], 'pm': v} for d, v in seen.items()}))
    _tab(a, 'ins'); a.yes('5 of 5 days' in a.text(), 'before: ' + _words(a, '.sk-rings')); _tab(a, 'shelf'); a.tap(css='#sh-body .sk-plist [data-p=r]'); a.tap(css='#pd-edit'); a.tap(css='[data-dv=all]'); a.tap(css='#pf-save'); a.tap(css='#pd [data-back]')
    _tab(a, 'ins'); a.yes('5 of 5 days' in a.text(), 'after: ' + _words(a, '.sk-rings')); a.days(1); _tab(a, 'ins'); a.yes('5 of 6 days' in a.text(), 'a day later: ' + _words(a, '.sk-rings'))

def a_finished_bottle_leaves_its_days_alone(a):
    "Finishing a bottle took it out of the days it was used on, and a missed step was no longer missed."
    a.open(_data([_p('c', 'cleanser', start='2026-12-12'), _p('m', 'moisturiser', start='2026-12-12')], done=_all(['2026-12-13'], ['c', 'm']) | _all(['2026-12-14'], ['c'])))
    _tab(a, 'ins'); a.yes('1 of 2 days' in a.text(), 'before: ' + _words(a, '.sk-rings')); _tab(a, 'shelf'); a.tap(css='#sh-body .sk-plist [data-p=m]'); a.tap(css='#pd-fin'); a.tap(css='#pd [data-back]'); _tab(a, 'ins'); a.yes('1 of 2 days' in a.text(), 'after: ' + _words(a, '.sk-rings'))

def americans_are_told_911_and_their_own_words(a):
    "An American phone was told to call 999, see a GP, and what the NHS says."
    a.open(_data([_p('c', 'cleanser')]), us=True); t = a.js("document.querySelector('#gp-body').textContent + document.querySelector('#set').textContent")
    a.yes('call 911' in t and '999' not in t and 'GP' not in t, 'it still names 999 or a GP'); tips = ''
    for _ in range(21): tips += _words(a, '#t-tipx'); a.tap(css='#t-tip', wait=60)
    a.yes('NHS' not in tips and 'oisturis' not in tips, 'a tip is still British'); a.tap(css='[data-edit]'); a.yes('NHS' not in a.text() and 'moisturizer' in a.text(), 'Edit steps is still British')

def steps_can_be_dragged_and_stay(a):
    "There was no way to change the order of the steps."
    a.open(_data([_p('c', 'cleanser'), _p('a', 'serum', 'A serum'), _p('b', 'serum', 'B serum'), _p('m', 'moisturiser')])); a.tap(css='[data-edit]'); a.page.wait_for_timeout(500)  # timing: why the page slides in by the browser's own clock, and the lines were measured on the way
    r = a.js("(() => { const r = document.querySelectorAll('.sk-grip')[2].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.height] })()"); m = a.page.mouse
    m.move(r[0], r[1]); m.down(); [m.move(r[0], r[1] - r[2] * i / 8) for i in range(1, 9)]; m.up(); a.wait(700)
    a.yes(_names(a) == ['Cleanser', 'B serum', 'A serum', 'Moisturiser'], str(_names(a))); a.reopen(); a.yes(a.js("[...document.querySelectorAll('.sk-step small')].map(e => e.innerText)")[1] == 'B serum', 'the order was not kept')
    a.tap(css='[data-edit]'); a.tap(css='#rt-ours'); a.yes(_names(a)[1] == 'A serum', 'our order does not come back')

def an_oil_cleanser_goes_first(a):
    "Cleanser went before Oil Cleanser, by the alphabet."
    a.open(_data([_p('c', 'cleanser'), _p('o', 'cleanser', 'Oil Cleanser'), _p('f', 'cleanser', 'Oil-free wash')])); a.tap(css='[data-edit]'); a.yes(_names(a) == ['Oil Cleanser', 'Cleanser', 'Oil-free wash'], str(_names(a)))

def a_mask_is_rinsed_off_before_the_creams(a):
    "A clay mask was the last step, after moisturiser and oil."
    a.open(_data([_p('k', 'mask', 'Clay Mask'), _p('n', 'mask', 'Overnight mask'), _p('e', 'exfoliant'), _p('m', 'moisturiser'), _p('c', 'cleanser')])); a.tap(css='[data-edit]')
    a.yes(_names(a) == ['Cleanser', 'Clay Mask', 'Exfoliant', 'Moisturiser', 'Overnight mask'], str(_names(a)))

def our_own_routine_never_earns_our_warning(a):
    "After four weeks the retinol of a routine we made fell on the acid nights, and the app warned about it."
    a.open(); a.tap('Oily'); a.tap('Breakouts'); a.tap('Fine lines'); a.tap(css='#t-plan'); a.tap(css='#t-use'); a.days(28)
    for _ in range(6):
        a.tap(css='[data-half=pm]'); a.tap(css='[data-edit]'); a.yes('acid together' not in a.text(), f'it warns on {a.now:%d %B}'); a.yes('About 3 nights a week' in a.text(), 'how often is not said right'); a.days(7)

def a_tick_leaves_the_pictures_where_they_are(a):
    "Every tick drew the whole page again, and all the bottles blinked."
    a.open(_data(TWO)); a.js("window.__was = document.querySelector('.sk-step img')"); a.tap(css='.sk-tick'); a.yes(a.js("window.__was === document.querySelector('.sk-step img')"), 'the pictures were drawn again')
    a.yes('1 of 2 done' in _words(a, '#t-date') and a.count('.sk-step.done') == 1, 'the count or the tick did not follow'); a.tap(css='.sk-tick', nth=1); a.yes(not a.count('[data-play]') and 'All done' in _words(a, '#t-date'), 'Start is still there with all done')
    a.tap(css='.sk-tick'); a.yes(a.count('[data-play]') and '1 of 2 done' in _words(a, '#t-date'), 'Start did not come back'); a.tap('Start, step by step'); a.yes(a.count('#pl-done'), 'Start does nothing')

def an_evening_still_to_come_is_not_missed(a):
    "On the first morning Progress said Evenings 0%, 0 of 1 days."
    a.open(_data(TWO)); _tab(a, 'ins'); a.yes('0%' not in a.text() and '1 days' not in a.text(), _words(a, '.sk-rings')); _tab(a, 'today'); a.tap(css='.sk-tick'); a.tap(css='.sk-tick', nth=1); _tab(a, 'ins')
    a.yes('1 of 1 day' in a.text() and '1 of 1 days' not in a.text(), _words(a, '.sk-rings')); a.days(2); _tab(a, 'ins'); a.yes('1 of 2 days' in a.text() and '0 of 1 day' in a.text(), 'after a missed day: ' + _words(a, '.sk-rings'))

def after_midnight_it_is_still_last_night(a):
    "At twenty past midnight tonight's half done evening was gone and the morning showed."
    a.open(_data(TWO, done=_all(['2026-12-15'], ['c'])), at='2026-12-16T00:20'); a.yes(_words(a, '#t-title') == 'Last night' and '1 of 2 done' in _words(a, '#t-date'), _words(a, '#t-title') + ', ' + _words(a, '#t-date'))
    a.tap(css='.sk-tick', nth=1); a.yes(len(_s(a)['done']['2026-12-15']['pm']) == 2, 'the tick went to another day'); a.reopen(); a.yes(_words(a, '#t-title') == 'Skincare', 'a finished evening is still shown'); a.open(_data(TWO, done=_all(['2026-12-15'], ['c'])), at='2026-12-16T07:20'); a.yes(_words(a, '#t-title') == 'Skincare', 'in the morning it still shows last night')

def a_checked_product_is_set_against_what_clashes(a):
    "A product with retinol and an acid was 'Not with your Cleanser', which has nothing in it."
    a.open(_data(TWO + [_p('r', 'treatment', 'Night drops', act=['ret'], am=False)])); _tab(a, 'shelf'); a.tap(css='#shelf-chk'); a.type('Aqua, Retinol, Salicylic Acid, Glycerin', css='#ck-text'); a.tap(css='#ck-go', wait=1500)
    t = a.text(); a.yes('Not with your Night drops' in t, 'the real clash is not said'); a.yes('Not with your Cleanser' not in t and 'Not with your Moisturiser' not in t, 'plain products are blamed'); a.yes('Retinol and an acid in one' in t, 'it does not say that both are in it')

def a_new_routine_starts_at_its_top(a):
    "After Use this routine the page stayed scrolled, with the first steps out of sight."
    a.open(w=375, h=600); a.tap('Oily'); a.tap('Breakouts'); a.tap(css='#t-plan'); a.tap(css='#t-use'); a.wait(600); a.yes(a.js("document.querySelector('#today .ui-scroll').scrollTop") == 0, 'the page is still scrolled down')

def skipping_everything_earns_no_tick(a):
    "Skip on every step ended in a big tick and Every step counts."
    a.open(_data(TWO)); a.tap('Start, step by step'); a.tap('Skip'); a.tap('Skip'); a.yes('Nothing ticked yet' in a.text() and 'Every step counts' not in a.text(), a.text()[:200]); a.tap('Go to the first step'); a.yes('Step 1 of 2' in a.text(), 'it does not go back')

def a_price_in_words_is_asked_again(a):
    "Words in the price box were dropped without a sound."
    a.open(_data(TWO)); _tab(a, 'shelf'); a.tap(css='#sh-add'); a.type('twelve', css='#pf-price'); a.tap(css='#pf-save'); a.yes(len(_s(a)['prods'] if a.saved.get('skincare:v1') else TWO) == 2 and 'in numbers' in a.text(), 'it was saved with no price')

def the_week_starts_where_theirs_does(a):
    "The rows of days began on Monday for an American."
    a.open(_data([_p('r', 'treatment', 'Retinol', act=['ret'], am=False, days=[1, 4], start='2026-12-01')]), us=True); a.tap(css='[data-half=pm]'); a.tap(css='[data-edit]'); a.yes(_words(a, '.sk-wk').startswith('S M T W T F S') and a.js("[...document.querySelectorAll('.sk-wk i')].findIndex(e => e.className)") == 1, _words(a, '.sk-wk'))

def evenings_done_before_the_update_stay_done(a):
    "The first opening after the update set new retinol nights on days gone by, and full evenings became missed ones for good."
    import datetime as D
    t, st, done = D.date(2026, 12, 15), D.date(2026, 10, 6), {}
    for i in range(70):
        d = st + D.timedelta(days=i); w = i // 7; n = (d.weekday() + 1) % 7; ret = n in (1, 4) if w < 2 else n in (1, 3, 5) if w < 4 else i % 2 == 0
        done[d.isoformat()] = {'am': ['c'], 'pm': ['c'] + ['r'] * ret + ['b'] * (n in (2, 6))}
    a.open(_data([_p('c', 'cleanser', start='2026-10-06'), _p('r', 'treatment', 'Retinol', act=['ret'], am=False, days='ease', start='2026-10-06'), _p('b', 'exfoliant', 'BHA', act=['bha'], am=False, days=[2, 6], start='2026-10-06')], done=done))
    _tab(a, 'ins'); a.yes(_words(a, '.sk-rings').count('29 of 29 days') == 2, _words(a, '.sk-rings')); a.days(1); _tab(a, 'ins'); a.yes('29 of 29 days' not in _words(a, '.sk-rings'), 'the missed day after is not counted')
    _tab(a, 'today'); a.tap(css='[data-half=pm]'); a.tap(css='[data-edit]'); a.yes('acid together' not in a.text(), 'the plan from today on earns our own warning')

def today_is_kept_when_yesterday_is_saved(a):
    "Words typed for today were gone after a look at Yesterday and Save."
    a.open(_data(TWO, diary=OLD)); _tab(a, 'diary'); a.tap(css='[data-dq="5"]'); a.type('Calm today', css='#en-note'); a.tap('Yesterday'); a.tap(css='[data-er="3"]'); a.tap(css='#en-save'); d = _s(a)['diary']
    a.yes(d.get('2026-12-15', {}).get('r') == 5 and d['2026-12-15']['note'] == 'Calm today', 'today is lost'); a.yes(d['2026-12-14']['r'] == 3, 'yesterday was not changed'); a.yes('2 days saved' in a.text(), 'it does not say so')
    a.tap(css='.ui-toast button'); a.yes(_s(a)['diary'] == OLD, 'undo did not put both back')

def words_moved_to_another_day_are_saved_once(a):
    "Words taken along to a day with nothing in it must not land on both days."
    a.open(_data(TWO)); _tab(a, 'diary'); a.tap(css='[data-dq="4"]'); a.type('Late night', css='#en-note'); a.tap('Yesterday'); a.tap(css='#en-save'); a.yes(list(_s(a)['diary']) == ['2026-12-14'], str(_s(a)['diary']))

def a_day_only_looked_at_is_not_changed(a):
    "A look at another day and back must save the one day."
    a.open(_data(TWO, diary=OLD)); _tab(a, 'diary'); a.tap(css='[data-dq="4"]'); a.tap('Yesterday'); a.tap(css='[data-ek="2026-12-15"]'); a.tap(css='#en-save'); a.yes(_s(a)['diary']['2026-12-14'] == OLD['2026-12-14'] and _s(a)['diary']['2026-12-15']['r'] == 4 and 'days saved' not in a.text(), str(_s(a)['diary']))

# ---------- 30 December 2026, the afternoon ----------
def _who(a, who, data=None):
    a.open(data or 'empty'); a.page.add_init_script("new MutationObserver((m, o) => { const e = document.documentElement; if (e) { e.setAttribute('data-who', '%s'); o.disconnect(); } }).observe(document, { childList: true })" % who); a.page.reload(); a.wait(900)

def under_18_no_retinol_or_glycolic_routine(a):
    "Somebody of 12 who tapped Fine lines got a retinol routine, and Texture or Dullness a glycolic acid."
    _who(a, 'young'); t = a.text(); a.yes(not any(x in t for x in ('Fine lines', 'Texture', 'Dullness', 'etinol')), t[:600]); a.yes('Breakouts' in t, 'Breakouts is gone too')
    a.tap('Breakouts'); a.tap(css='#t-plan'); t = a.text(); a.yes('BHA' in t and 'etinol' not in t and 'glycolic' not in t, t[:500])
    _who(a, 'young', _data(TWO, set={'skin': '', 'ease': True, 'conc': ['lines', 'texture', 'dull', 'breakouts'], 'preg': False})); a.tap(css='[data-half=pm]'); a.tap(css='[data-edit]'); t = a.text()
    a.yes('For your breakouts' in t and 'fine lines' not in t and 'texture' not in t and 'dullness' not in t, 'what was picked before still brings the step: ' + t[:500])

def under_18_what_they_add_stays(a):
    "A product a teenager was given by a doctor must stay, and one can be added."
    _who(a, 'young', _data(TWO + [_p('r', 'treatment', 'Adapalene gel', act=['ret'], am=False)])); a.tap(css='[data-half=pm]'); a.yes('Adapalene gel' in a.text(), 'their own product is gone'); _tab(a, 'shelf'); a.tap(css='#sh-add'); a.yes(a.count('[data-act=ret]'), 'retinol cannot be marked')

def a_grown_up_still_has_every_choice(a):
    "Leaving things out for the young must not take them from anybody else."
    _who(a, 'grown'); t = a.text(); a.yes(all(x in t for x in ('Fine lines', 'Texture', 'Dullness', 'With retinol')), t[:600])

def delete_everything_takes_what_was_said_of_their_skin(a):
    "Pregnant or breastfeeding, the skin type and the goals stayed after Delete everything."
    was = {'skin': 'Dry', 'ease': False, 'conc': ['redness'], 'preg': True}; a.open(_data(TWO, set=was)); a.tap(css='[data-settings]'); a.yes('about your skin' in a.js("document.querySelector('#st-wipe').dataset.confirm"), 'the question does not say so')
    a.js("document.querySelector('#st-wipe').removeAttribute('data-confirm')"); a.tap(css='#st-wipe'); got = _s(a)['set']; a.yes(got['preg'] is False and got['skin'] == '' and got['conc'] == [], str(got))
    a.tap(css='.ui-toast button'); a.yes(_s(a)['set'] == was and len(_s(a)['prods']) == 2, 'undo did not bring it back'); a.tap(css='[data-settings]'); a.yes(a.js("document.querySelector('#st-preg').getAttribute('aria-checked')") == 'true', 'the switch does not show it')

def a_mask_goes_on_when_they_come_back(a):
    "Leaving in the middle of step by step lost the step and the ten minutes of a mask."
    a.open(_data([_p('c', 'cleanser', am=False), _p('k', 'mask', 'Clay Mask', am=False)]), at='2026-12-15T20:00'); a.tap('Start, step by step'); a.tap(css='#pl-done'); a.tap(css='#pl-time'); a.reopen(); a.yes('Step 2 of 2' in a.text(), a.text()[:200])
    m = _words(a, '#pl-left'); a.yes(m.startswith('9:'), 'the time left is ' + m); a.hours(0.2); a.yes(_words(a, '#pl-left') == 'Ready', _words(a, '#pl-left')); a.tap('Back'); a.reopen(); a.yes(not a.count('#pl-done:visible') and a.count('#t-half'), 'it opens again after Back')

def an_old_routine_does_not_come_back(a):
    "Step by step left at night must not be on the screen in the morning."
    a.open(_data(TWO), at='2026-12-15T20:00'); a.tap('Start, step by step'); a.days(1); a.yes('Step 1' not in a.text(), a.text()[:200])

def ticks_from_step_by_step_are_there_after_a_swipe(a):
    "Swiping back out of step by step showed the steps as not done."
    a.open(_data(TWO)); a.tap('Start, step by step'); a.tap(css='#pl-done'); a.js("UI.pop()"); a.wait(700); a.yes(a.count('#today .sk-step.done') == 1 and '1 of 2 done' in _words(a, '#t-date'), _words(a, '#t-date'))

def a_product_half_typed_is_there_after_a_call(a):
    "A product half typed was gone when the phone rang."
    a.open(_data(TWO)); _tab(a, 'shelf'); a.tap(css='#sh-add'); a.type('Aveeno cream', css='#pf-name'); a.type('12.', css='#pf-price'); a.reopen(); a.yes(a.js("document.querySelector('#pf-name') && document.querySelector('#pf-name').value") == 'Aveeno cream', 'the name is gone'); a.yes(a.js("document.querySelector('#pf-price').value") == '12.', 'the price is gone')
    a.tap(css='#pf-save'); a.yes(len(_s(a)['prods']) == 3 and 'typed' not in _s(a)['prods'][2], 'it was not saved right'); a.wait(800); a.reopen(); a.yes(not a.count('.ui-sheet.is-open'), 'it comes back after Save')
    _tab(a, 'shelf'); a.tap(css='#sh-add'); a.type('Oops', css='#pf-name'); a.tap(css='[data-close=sh-prod]'); a.wait(800); a.reopen(); a.yes(not a.count('.ui-sheet.is-open'), 'it comes back after Cancel')

def a_diary_note_half_typed_is_there_after_a_call(a):
    "A note half typed in the diary was gone when the phone rang."
    a.open(_data(TWO, diary=OLD)); _tab(a, 'diary'); a.tap(css='[data-dq="4"]'); a.type('Itchy chin', css='#en-note'); a.reopen(); a.yes(a.js("document.querySelector('#en-note') && document.querySelector('#en-note').value") == 'Itchy chin', 'the note is gone'); a.tap(css='#en-save'); a.yes(_s(a)['diary']['2026-12-15'] == {'r': 4, 'c': [], 'f': [], 'z': [], 'note': 'Itchy chin', 'ph': None}, str(_s(a)['diary']))

def words_for_a_day_with_no_face_are_asked_about(a):
    "A note for today with no face picked was lost when yesterday was saved, or deleted, in the same sheet."
    for how in ('#en-save', '#en-del'):
        a.open(_data(TWO, diary=OLD)); _tab(a, 'diary'); a.tap(css='#dy-add'); a.type('Calm today', css='#en-note'); a.tap('Yesterday'); a.js("document.querySelectorAll('[data-confirm]').forEach(e => e.removeAttribute('data-confirm'))"); a.tap(css=how)
        a.yes(a.js("document.querySelector('#en-note').value") == 'Calm today' and a.count('.ui-sheet.is-open'), how + ': the words are gone'); a.tap(css='[data-er="5"]'); a.tap(css='#en-save'); d = _s(a)['diary']
        a.yes(d['2026-12-15']['note'] == 'Calm today' and ('2026-12-14' in d) == (how == '#en-save'), how + ': ' + str(d))

def the_questions_stay_where_they_are(a):
    "Picking a skin type pushed the next question down."
    a.open(); y = "document.querySelector('[data-qc]').getBoundingClientRect().y"; was = a.js(y); a.tap('Dry'); a.yes(a.js(y) == was and 'Feels tight' in a.text(), f'{was} became {a.js(y)}')

def an_american_date_has_the_month_first(a):
    "An American phone read Tuesday 15 December."
    a.open(us=True); a.yes('December 15' in a.text(), a.text()[:80])

def their_own_cream_takes_the_place_of_ours(a):
    "Adding their own moisturiser to a routine of ours left two moisturisers in it."
    a.open(); a.tap(css='[data-tpl=basic]'); a.tap(css='.sk-tick', nth=1); _tab(a, 'shelf'); a.tap(css='#sh-add'); a.tap(css='[data-ty=moisturiser]'); a.type('E45 cream', css='#pf-name'); a.tap(css='#pf-save')
    n = lambda: [p['name'] for p in _s(a)['prods'] if p['type'] == 'moisturiser']; a.yes(n() == ['E45 cream'], str(n())); _tab(a, 'today'); a.yes('1 of 3 done' in _words(a, '#t-date') and 'E45 cream' in a.text(), 'the tick was lost: ' + _words(a, '#t-date'))
    _tab(a, 'shelf'); a.tap(css='#sh-add'); a.tap(css='[data-ty=moisturiser]'); a.type('Night cream', css='#pf-name'); a.tap(css='#pf-save'); a.yes(n() == ['E45 cream', 'Night cream'], 'a second one of their own must be added: ' + str(n()))
    _tab(a, 'shelf'); a.tap(css='#sh-add'); a.tap(css='[data-ty=spf]'); a.type('Factor 50', css='#pf-name'); a.tap(css='#pf-save'); a.tap('Keep both'); a.yes([p['name'] for p in _s(a)['prods'] if p['type'] == 'spf'] == ['Sunscreen', 'Factor 50'] and len({p['id'] for p in _s(a)['prods']}) == 5, 'Keep both does not keep both')


def a_step_done_is_felt_and_the_last_one_more(a):
    "Ticking a step off was not felt (1 January 2027): a tap for each, the thump for the whole routine."
    a.open(); a.tap(css='[data-tpl=basic]'); n = a.count('.sk-tick'); a.felt()
    for i in range(n): a.tap(css='.sk-tick', nth=i)
    got = a.felt(); a.yes(n >= 3 and got == [8] * (n - 1) + [24], f'{n} steps were felt as {got}')
