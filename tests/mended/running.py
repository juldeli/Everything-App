"""Running: what was mended on 30 December 2026. See tests/mended.py."""
import datetime
K = 'running:v1'


def _go(a, plan='First 5K', **k):
    a.open(**k); a.tap(plan); a.tap(css='#pp-go'); a.tap(css='#nx-go')


def _on(a, minutes):
    "Minutes that pass with the page awake"
    for _ in range(int(minutes)): a.page.clock.fast_forward(60000)
    a.wait(300)


def _end(a):
    a.tap(css='#g-end')
    if a.count('#ak-yes'): a.tap(css='#ak-yes', wait=1200)


def _s(a): return a.saved.get(K) or {}


def _runs(a): return _s(a).get('runs') or []


def _tab(a, to): a.tap(css=f'.ui-screen:not([hidden]) [data-tab={to}]')


def _was(weeks, plan='c25k', **more):
    done = {f'{w}-{r}': f'x{w}{r}' for w in range(weeks) for r in range(3)}
    return {K: {'plan': {'id': plan, 'start': 1796000000000, 'done': done}, 'runs': [], 'unit': 'km', **more}}


def a_finished_run_is_kept_when_its_sheet_is_swiped_away(a):
    "Twenty minutes were gone, with nothing said, when the sheet after a run was swiped down."
    a.open(); a.tap('Just log my runs'); a.tap(css='#n-run'); _on(a, 20); _end(a)
    a.yes(a.count('#sv-save'), 'the sheet after the run did not open')
    a.tap('Good'); a.js("UI.close('sh-save')"); a.wait(900)
    a.yes(len(_runs(a)) == 1 and abs(_runs(a)[0]['s'] - 1200) < 10, f'the run is not kept: {_runs(a)}')
    a.yes(_runs(a) and _runs(a)[0]['feel'] == 'good', 'what was filled in before the swipe is gone')
    a.reopen(); _tab(a, 'runs'); a.yes('1 run' in a.text(), 'the run is not in the list')


def delete_after_a_run_takes_it_away_and_undo_brings_it_back(a):
    "The run was kept only by Save, so there was nothing to delete or bring back."
    _go(a); _on(a, 31); a.wait(1200)
    a.yes(len(_runs(a)) == 1 and '0-0' in _s(a)['plan']['done'], 'the run is not kept as it ends')
    a.tap(css='#sv-cancel')
    a.yes(not _runs(a) and not _s(a)['plan']['done'], 'Delete leaves the run or its tick')
    a.tap('Undo'); a.yes(len(_runs(a)) == 1 and '0-0' in _s(a)['plan']['done'], 'Undo does not bring back the run and its tick')


def skipped_parts_are_not_counted_as_run(a):
    "Skip through all 18 parts saved a 30 minute run, with a trophy and a medal, in ten seconds."
    _go(a); a.tap(css='#g-skip'); _on(a, 1); a.wait(3000)
    for _ in range(18):
        if not a.count('#g-skip'): break
        a.tap(css='#g-skip', wait=300)
    a.wait(1200); r = _runs(a)
    a.yes(r and r[0]['s'] < 90, f'skipped minutes were counted: {r}')
    a.yes(not _s(a)['plan']['done'], 'a skipped run is ticked off the plan')


def skipping_only_the_warm_up_still_ticks_the_run(a):
    "The five minutes of a skipped warm up were added to the run's time."
    _go(a); a.tap(css='#g-skip'); _on(a, 26); a.wait(1200); a.tap(css='#sv-save') if a.count('#sv-save') else None
    r = _runs(a); a.yes(r and abs(r[0]['s'] - 1500) < 5, f'25 minutes were done, and it says {r}')
    a.yes('0-0' in _s(a)['plan']['done'], 'all of the running was done, and the run is not ticked')


def a_run_goes_on_after_going_home(a):
    "Going home with E. in the middle of a run threw it away."
    _go(a); _on(a, 12); a.now += datetime.timedelta(minutes=12); a.reopen()  # the page's own clock went on by 12
    a.yes(a.count('#g-end') and 'Week 1 · Run 1' in a.text(), 'the run is not there after going home and back')
    a.yes('12:' in a.js("document.querySelector('#g-live-figs').innerText") or '13:' in a.js("document.querySelector('#g-live-figs').innerText"), 'its time is lost')
    _on(a, 2); _end(a); a.yes(len(_runs(a)) == 1 and 840 <= _runs(a)[0]['s'] <= 1000, f'it does not end as a run of about 15 minutes: {_runs(a)}')
    a.reopen(); a.yes(not a.count('#g-end'), 'a run that has ended comes back')


def a_plan_run_never_saves_more_than_its_length(a):
    "A phone asleep past the end saved 8 hours for a run of 30 minutes."
    _go(a); _on(a, 12); a.hours(8)
    a.yes('Did you finish this run?' in a.text(), 'nobody asks after eight hours')
    if a.count('#ak-yes'): a.tap(css='#ak-yes', wait=1200)
    a.tap(css='#sv-save'); a.yes(_runs(a)[0]['s'] == 1800, f"it saved {_runs(a)[0]['s']} seconds")


def a_free_run_left_overnight_asks(a):
    "A free run left going with nobody running counted the whole night."
    a.open(); a.tap('Just log my runs'); a.tap(css='#n-run'); _on(a, 12); a.hours(8)
    a.yes('Are you still running?' in a.text(), 'nobody asks after eight hours')
    a.tap(css='#ak-no', wait=1200); a.yes(_runs(a) and 700 < _runs(a)[0]['s'] < 760, f'it did not stop where they stopped: {_runs(a)}')


def the_arrow_keeps_the_run_going(a):
    "The small arrow at the top of a run ended it for good."
    _go(a); _on(a, 6); a.tap(css='#g-min')
    a.yes(not a.count('#sh-save') and a.count('#going') and 'Run going, 6:' in a.text(), 'the plan does not show the run that is going')
    a.tap(css='#going'); a.yes(a.count('#g-end'), 'there is no way back into the run')


def one_tap_on_end_does_not_end_the_run(a):
    "One stray tap on End was the end of the run."
    _go(a); _on(a, 6); a.tap(css='#g-end')
    a.yes(a.count('#ak-no') and not _runs(a), 'one tap ended it'); a.tap(css='#ak-no'); _on(a, 1)
    a.yes(a.count('#g-end') and not _runs(a), 'Carry on does not carry on')


def running_time_leaves_out_the_walking(a):
    "Running time, records and the longest run counted the warm up and the walks."
    a.open('demo'); _tab(a, 'prog'); t = a.text()
    a.yes('1h 39m' in t, 'the running in the ten runs is 1h 39m'); a.yes('13:20' not in t, 'a record comes from a run that was mostly walking')
    a.yes('21:00' in t and '31:00' not in t, 'the longest run has walking in it')


def the_pace_leaves_out_the_walks_and_the_race_ends_at_its_distance(a):
    "The pace counted the warm up walk, and a race of 5K stopped after 30 minutes and not after 5K."
    d = _was(5, 'k5'); d[K]['plan']['done'].update({'5-0': 'a', '5-1': 'b'}); a.open(d)
    a.page.add_init_script("window.host.location = { start: (f) => { window.__loc = f; }, stop: () => {} }")
    a.page.reload(); a.wait(900); a.tap(css='#nx-go')
    # 5 minutes walking at 1 m a second, then 25 minutes at 3.4 m a second: a fix every 20 seconds
    a.js("window.__at = 51.5; window.__fix = (m) => { window.__at += m / 111195; __loc && __loc({ lat: window.__at, lon: -0.12, acc: 8, t: Date.now() }); }; __fix(0)"); a.wait(300)
    for i in range(15): a.page.clock.fast_forward(20000); a.js('__fix(20)')
    for i in range(80):
        a.page.clock.fast_forward(20000); a.js('__fix(68)')
        if 'Cool' in a.js("document.querySelector('#dial').innerText"): break
    a.yes(i < 76, 'the race goes on after 5K'); a.tap(css='#g-end'); a.tap(css='#ak-yes', wait=1200); r = _runs(a)[-1]
    a.yes(r['w'] == 5 and r['r'] == 2 and 1440 <= r['rs'] <= 1500 and 4.95 <= r['rkm'] <= 5.1, f'the running part is not kept by itself: {r}')
    a.tap(css='#sv-save'); _tab(a, 'prog'); a.yes('4:5' in a.text(), 'the pace has the walk in it')


def the_thirty_minute_medal_needs_thirty_minutes(a):
    "Eight minutes of running on the first day won the medal for 30 minutes."
    run = {'id': 'x00', 't': 1797000000000, 's': 1800, 'km': 0, 'feel': '', 'plan': 'c25k', 'w': 0, 'r': 0}
    d = _was(0, runs=[run]); d[K]['plan']['done'] = {'0-0': 'x00'}; a.open(d); _tab(a, 'prog')
    a.yes(a.js("[...document.querySelectorAll('.rn-med')].find(e => /30 minutes/.test(e.textContent)).classList.contains('off')"), 'the medal is given for a run and walk')
    d[K]['runs'] = [{'id': 'f', 't': 1797000000000, 's': 1800, 'km': 0, 'feel': ''}]; d[K]['plan']['done'] = {}; a.open(d); _tab(a, 'prog')
    a.yes(a.js("![...document.querySelectorAll('.rn-med')].find(e => /30 minutes/.test(e.textContent)).classList.contains('off')"), 'thirty minutes without a stop do not win it')


def a_plan_can_start_at_your_own_week(a):
    "Somebody already on week 5 had to start again at week 1."
    a.open(); a.tap('First 5K'); a.tap(css='#pp-body .ui-row', nth=4); a.tap(css='#pp-go')
    a.yes('Week 5, run 1' in a.text(), 'tapping week 5 does not start there')
    a.yes('done' not in a.js("document.querySelector('#wks-s').textContent"), 'weeks that were never run count as done')
    a.tap(css='#wks > *', nth=1); a.tap('Start from this week'); a.yes('Week 2, run 1' in a.text(), 'a week cannot be chosen later')


def changing_plan_and_back_finds_the_ticks(a):
    "Trying another plan and going back wiped every week that was done."
    a.open(_was(3)); a.js("document.querySelector('#s-plan').onclick()"); a.wait(500); a.tap(css='#pp-body [data-plan=k5]', wait=1000); a.tap(css='#pp-go')
    a.yes('Week 1, run 1' in a.text(), 'the new plan does not begin')
    a.reopen(); a.js("document.querySelector('#s-plan').onclick()"); a.wait(500); a.tap(css='#pp-body [data-plan=c25k]', wait=1000); a.tap(css='#pp-go')
    a.yes('Week 4, run 1' in a.text() and '3 of 9 weeks done' in a.text(), 'the first plan has lost its weeks')


def the_race_is_called_a_race(a):
    "In the race of the plan the coach said to run easy."
    d = _was(5, 'k5'); d[K]['plan']['done'].update({'5-0': 'a', '5-1': 'b'}); a.open(d); a.tap(css='#nx-go'); a.tap(css='#g-skip')
    t = a.js("document.querySelector('#dial').innerText"); a.yes('Race' in t and 'Easy' not in t, f'the race says {t!r}')


def miles_all_the_way_through(a):
    "Shoes, records and the goal spoke of kilometres to somebody who uses miles."
    a.open({K: {'plan': None, 'noplan': True, 'runs': [], 'unit': 'mi', 'shoes': [{'id': 's', 'name': 'Blue', 'c': '#2a8fd6', 'start': 100, 'at': 1}], 'shoe': 's'}}, us=True); _tab(a, 'prog'); t = a.text()
    a.yes('About 342 miles left' in t and '300 to 500 miles' in t and 'Miles or runs' in t, 'the words are not in miles')
    a.yes(' km left' not in t and '800 km' not in t and 'Run 5 km' not in t and 'Kilometres' not in t, 'kilometres are left')


def delete_everything_deletes_everything(a):
    "Delete everything left the shoes and the goal, and said it had deleted everything."
    a.open('demo'); a.js("document.querySelector('#h-set').click()"); a.wait(700); a.tap(css='#s-wipe'); a.tap(css='.ui-confirm-ok', wait=1200); s = _s(a)
    a.yes(not s['runs'] and not s['shoes'] and not s['goal'], 'the shoes or the goal are still there')
    a.tap('Undo'); s = _s(a); a.yes(len(s['runs']) == 10 and len(s['shoes']) == 1 and s['goal'], 'Undo does not bring it all back')


def _add(a, **box):
    a.open({K: {'plan': None, 'noplan': True, 'runs': [], 'unit': 'km'}}); a.tap(css='#n-add')
    for k, v in box.items(): a.js(f"(() => {{ const e = document.querySelector('#sv-{k}'); e.value = '{v}'; e.dispatchEvent(new Event('input', {{ bubbles: true }})); }})()")
    a.tap(css='#sv-save')


def a_run_cannot_be_in_the_future(a):
    "A run for next February was saved and counted in this month."
    _add(a, min=12, when='2027-02-14T09:00'); a.yes(not _runs(a) and 'has not come yet' in a.text(), 'a run in February is saved in December')


def a_distance_in_words_is_asked_about(a):
    "Two typed as a word was dropped, and it said the run was saved."
    _add(a, min=12, dist='two'); a.yes(not _runs(a) and 'as a number' in a.text(), 'the distance is dropped without a word')


def seventy_five_seconds_are_a_minute_and_fifteen(a):
    "12 minutes and 75 seconds became 12:59."
    _add(a, min=12, sec=75); a.yes(_runs(a) and _runs(a)[0]['s'] == 795, f'it became {_runs(a)}')


def saving_a_run_again_does_not_move_its_distance(a):
    "In miles, opening a run and tapping Save changed its distance a little each time."
    a.open({K: {'plan': None, 'noplan': True, 'unit': 'mi', 'runs': [{'id': 'r', 't': 1797000000000, 's': 1500, 'km': 5, 'feel': ''}]}}); _tab(a, 'runs'); a.tap(css='#r-list [data-run]'); a.tap(css='#sv-save')
    a.yes(_runs(a)[0]['km'] == 5, f"5 km became {_runs(a)[0]['km']}")


def a_medal_says_what_it_is_for(a):
    "Every plan and every medal was the same drawing."
    a.open(); got = a.js("[...document.querySelectorAll('#plans .rn-badge')].map(e => e.textContent)"); a.yes(got == ['5K', '5K', '10K', '21K'], f'the plans show {got}')


def the_warm_up_is_as_long_as_it_says(a):
    "The half marathon's hard run has a warm up of 10 minutes, and the plan said 5."
    d = _was(0, 'half'); d[K]['plan']['done'] = {'0-0': 'a'}; a.open(d); a.yes('10 minute warm up' in a.text(), 'it does not say 10 minutes')


def an_american_reads_doctor(a):
    "The note on starting gently sent an American to a GP."
    a.open(us=True); a.yes('your doctor' in a.js("document.querySelector('#set').textContent") and 'your GP' not in a.js("document.querySelector('#set').textContent"), 'it still says GP')


def _swipe(a): a.js("UI.close('sh-ask')"); a.wait(1500)


def swiping_the_question_away_never_ends_the_run(a):
    "Swiping 'Did you finish this run?' away counted as No: a run of 30 minutes was saved as 10 seconds."
    _go(a); a.page.clock.fast_forward(10000); a.wait(300); a.hours(.55); _swipe(a)
    a.yes(not _runs(a), f'the swipe ended the run: {_runs(a)}'); a.yes('Did you finish this run?' in a.text(), 'the question does not come back')
    if a.count('#ak-yes'): a.tap(css='#ak-yes', wait=1200)
    a.yes(_runs(a) and _runs(a)[0]['s'] == 1800 and '0-0' in _s(a)['plan']['done'], f'the whole run is not kept: {_runs(a)}')


def swiping_the_question_about_a_free_run_asks_again(a):
    "The same swipe ended a free run for somebody who was still running."
    a.open(); a.tap('Just log my runs'); a.tap(css='#n-run'); _on(a, 12); a.hours(1); _swipe(a)
    a.yes(not _runs(a) and 'Are you still running?' in a.text(), 'the swipe ended the run, or the question does not come back')
    if a.count('#ak-yes'): a.tap(css='#ak-yes')
    a.yes(a.count('#g-end') and not a.count('#ak-yes'), 'it does not carry on, or asks twice'); a.tap(css='#g-end'); a.tap(css='#ak-no'); a.yes(not _runs(a), 'Carry on ends it')


def going_home_without_an_answer_asks_again(a):
    "Leaving with the question open counted every hour of the sleep the next time."
    a.open(); a.tap('Just log my runs'); a.tap(css='#n-run'); _on(a, 12); a.hours(8)
    a.js("dispatchEvent(new Event('pagehide'))"); a.now += datetime.timedelta(hours=8, minutes=13); a.reopen()
    a.yes('Are you still running?' in a.text() and '12:' in a.js("document.querySelector('#ak-no').textContent"), 'it does not ask again, or has forgotten when they stopped')


def undo_brings_back_the_tick_after_changing_plan_and_back(a):
    "After changing plan and back, Undo of a deleted run left its tick off the plan."
    run = {'id': 'x00', 't': 1797000000000, 's': 1800, 'km': 0, 'feel': '', 'plan': 'c25k', 'w': 0, 'r': 0}
    d = _was(0, runs=[run]); d[K]['plan']['done'] = {'0-0': 'x00'}; d[K]['past'] = {'c25k': {'id': 'c25k', 'start': 1796000000000, 'done': {'0-0': 'x00'}}}
    a.open(d); a.tap(css='#last'); a.tap(css='#sv-del', wait=1000); s = _s(a); a.yes(not s['plan']['done'] and not s['past']['c25k']['done'], 'the tick stays after Delete')
    a.tap('Undo'); s = _s(a); a.yes(s['plan']['done'] == {'0-0': 'x00'} and len(s['runs']) == 1, f"the tick is not back: {s['plan']}")


def another_run_does_not_offer_start_while_one_is_going(a):
    "During a run, the page of another week's run said Start, and opened the run that was going."
    _go(a); _on(a, 6); a.tap(css='#g-min'); a.tap(css='#wks > *', nth=3); a.tap(css='#pp-body [data-r]', wait=1000)
    a.yes(a.js("document.querySelector('#pr-go').textContent") == 'Back to run', 'it offers Start'); a.tap(css='#pr-go', wait=1000); a.yes(a.count('#g-end') and 'Week 1 · Run 1' in a.text(), 'it does not go back to the run')


def _loc(a):
    "A stand-in GPS: __fix(m) moves them m metres"
    a.page.add_init_script("window.host.location = { start: (f) => { window.__loc = f; }, stop: () => {} }")
    a.page.reload(); a.wait(900)


FIX = "window.__at = 51.5; window.__fix = (m) => { window.__at += m / 111195; __loc && __loc({ lat: window.__at, lon: -0.12, acc: 8, t: Date.now() }); }; __fix(0)"


def a_slow_race_goes_on_to_its_distance(a):
    "Somebody running 5K in 40 minutes was told to cool down after 30, before the end."
    d = _was(5, 'k5'); d[K]['plan']['done'].update({'5-0': 'a', '5-1': 'b'}); a.open(d); _loc(a); a.tap(css='#nx-go'); a.js(FIX); a.wait(300)
    for i in range(15): a.page.clock.fast_forward(20000); a.js('__fix(20)')
    said = lambda: a.js("document.querySelector('#dial').innerText")
    for i in range(96): a.page.clock.fast_forward(20000); a.js('__fix(42)')  # 32 minutes, 4.03 km
    a.yes('Race' in said() and '0.9' in said() and 'km to go' in said(), f'after 32 minutes of the race it says {said()!r}')
    for i in range(30):
        a.page.clock.fast_forward(20000); a.js('__fix(42)')
        if 'Cool' in said(): break
    a.yes(20 < i < 28, f'it did not end at 5K: {i}, {said()!r}'); _end(a); r = _runs(a)[-1]
    a.yes(r.get('w') == 5 and 4.95 <= r['rkm'] <= 5.1 and 2300 < r['rs'] < 2480, f'the race is not kept whole: {r}')


def a_race_ends_if_they_stand_still(a):
    "A race that waits for its distance must not wait for ever."
    d = _was(5, 'k5'); d[K]['plan']['done'].update({'5-0': 'a', '5-1': 'b'}); a.open(d); _loc(a); a.tap(css='#nx-go'); a.js(FIX); a.wait(300)
    for i in range(90): a.page.clock.fast_forward(20000); a.js('__fix(40)')
    seen = 'km to go' in a.js("document.querySelector('#dial').innerText")
    for i in range(80):
        a.page.clock.fast_forward(20000)
        if not a.count('#g-end') or 'Race' not in a.js("document.querySelector('#dial').innerText"): break
    a.yes(seen and i < 75, 'the race never ends, or never says how far is left')


def the_coach_says_each_kilometre(a):
    "The coach never said how far you had gone."
    a.open({K: {'plan': None, 'noplan': True, 'runs': [], 'unit': 'km'}}); _loc(a); a.js("window.__said = []; UI.canSay = () => true; UI.say = (t) => __said.push(t); 0")
    a.tap(css='#n-run'); a.js(FIX); a.wait(300)
    for i in range(38): a.page.clock.fast_forward(20000); a.js('__fix(56)')
    s = a.js('__said'); a.yes([x[:12] for x in s if 'kilomet' in x] == ['1 kilometre ', '2 kilometres'] and '6 minutes' in ' '.join(s), f'it said {s}')


def a_free_run_has_no_skip(a):
    "A free run had a Skip button that only said there was nothing to skip."
    a.open(); a.tap('Just log my runs'); a.tap(css='#n-run'); a.yes(not a.count('#g-skip') and a.count('#g-end') and a.count('#g-play'), 'Skip is there, or End and Pause are not')
    _on(a, 6); _end(a); a.tap(css='#sv-save'); a.js("document.querySelector('[data-plan=c25k]').click()"); a.wait(600); a.tap(css='#pp-go'); a.tap(css='#nx-go'); a.yes(a.count('#g-skip'), 'a guided run has lost its Skip')


def _r(t, s=1800, km=5): return {'id': str(t), 't': int(datetime.datetime.fromisoformat(t).timestamp() * 1000), 's': s, 'km': km, 'feel': ''}


def progress_begins_with_this_week(a):
    "Nothing said how far you had run this week; Progress began with an empty ring."
    d = {K: {'plan': None, 'noplan': True, 'unit': 'km', 'runs': [_r('2026-12-13T09:00', km=4), _r('2026-12-14T08:00'), _r('2026-12-15T07:00', 1500)]}}
    a.open(d); _tab(a, 'prog'); t = a.js("(document.querySelector('#g-now-sec') || {}).innerText || ''")  # a Tuesday
    a.yes('10km' in t and '5:30 /km' in t and 'Last week 4 km' in t, f'it says {t!r}')
    a.open(d, us=True); _tab(a, 'prog'); t = a.js("(document.querySelector('#g-now-sec') || {}).innerText || ''"); a.yes('14' in t and 'Last week' not in t, f'in America the week begins on Sunday: {t!r}')
    a.days(7); _tab(a, 'prog'); t = a.js("(document.querySelector('#g-now-sec') || {}).innerText || ''"); a.yes('No run yet' in t and 'Last week 14 km' in t, f'a week with no run says {t!r}')


def a_first_run_is_one_run_and_no_wall_of_not_yet(a):
    "After the first run Progress said '1 runs in all', with four dashes and five times Not yet."
    a.open({K: {'plan': None, 'noplan': True, 'unit': 'km', 'runs': [_r('2026-12-15T07:00', km=0)]}}); _tab(a, 'prog'); t = a.text()
    a.yes('1 runs' not in t and '1 run in all' in t.replace('\n', ' '), 'it says 1 runs'); a.yes(t.count('Not yet') == 1 and 'on an average run' not in t, 'rows with nothing in them')


def the_day_after_a_run_is_for_rest(a):
    "The plan asks for a rest day between runs, and offered the next run the same evening with no word of it."
    a.open(_was(0, runs=[_r('2026-12-15T07:00')])); a.yes('You ran today. Rest tomorrow' in a.text(), 'nothing on the day itself')
    a.days(1); a.yes('Rest today' in a.text(), 'nothing on the day after'); a.days(1); a.yes('Rest' not in a.text() and 'You ran' not in a.text(), 'it still says rest two days later')


def a_run_that_ends_says_what_is_left_of_the_week(a):
    "Run 3 done with run 1 still to do said the week was completed."
    d = _was(0); d[K]['plan']['done'] = {'0-1': 'b'}; a.open(d); a.tap(css='#week [data-r]', nth=2); a.tap(css='#pr-go', wait=1200); _on(a, 31); a.wait(1200)
    t = a.js("document.querySelector('#sv-cap').textContent"); a.yes('1 more this week' in t and a.count('.rn-wkd i') == 3, f'it says {t!r}')


def an_empty_list_of_runs_has_a_button(a):
    "The empty Runs page only had a small plus in the corner."
    a.open(); _tab(a, 'runs'); a.yes(a.count('#r-first'), 'no button'); a.tap(css='#r-first') if a.count('#r-first') else None; a.yes(a.count('#sv-save'), 'it opens nothing')


def the_week_before_the_clocks_change_keeps_its_runs(a):
    "Weeks were counted in hours, so after the clocks changed a run late on Sunday sat in the wrong week."
    a.open({K: {'plan': None, 'noplan': True, 'unit': 'km', 'runs': [_r('2026-03-22T23:30', km=7)]}}, at='2026-04-01T09:00'); _tab(a, 'prog')
    got = a.js("[...document.querySelectorAll('#g-bars .ui-bars-col')].map(e => e.title)"); a.yes([x for x in got if x.endswith(': 7')] == ['16: 7'], f'the run is in {got}')


def a_plan_run_typed_in_has_no_pace_with_the_walks_in(a):
    "Typing the distance of a run with walks showed a pace that counted the walking."
    a.open(_was(0)); a.tap(css='#nx-see'); a.tap(css='#pr-mark', wait=1000); a.type('3', css='#sv-dist'); a.yes(a.js("document.querySelector('#sv-pace').textContent") == '', 'it shows a pace')
