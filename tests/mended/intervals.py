"""Intervals: what was mended in the night of 30 December 2026."""
import datetime


def _quick(a, secs):
    a.tap(css='#q-play'); a.hours(secs / 3600)


def _hist(a): return (a.saved.get('intervals:v1') or {}).get('hist') or []


def a_workout_goes_on_after_the_app_is_left(a):
    "Going home in the middle of a workout threw it away, and the history stayed empty."
    a.open(); _quick(a, 60); a.now += datetime.timedelta(minutes=1); a.reopen()
    a.yes(a.js("!document.querySelector('#run').hidden"), 'the workout is gone')
    a.yes(a.js("document.querySelector('#r-left').innerText").startswith('2:0'), 'the clock did not go on while the app was shut')


def a_paused_workout_waits_where_it_was(a):
    "A paused workout was lost too."
    a.open(); _quick(a, 60); a.tap(css='#r-p'); was = a.js("document.querySelector('#r-left').innerText"); a.reopen()
    a.yes(a.js("document.querySelector('#r-left').innerText") == was, 'it is not where it was paused')
    a.yes('Tap to carry on' in a.text(), 'it does not say how to carry on')


def a_workout_that_ran_out_is_dated_when_it_ended(a):
    "Left running overnight, it was lost, or dated by the morning."
    a.open(); _quick(a, 5); a.days(1); h = _hist(a)
    a.yes(len(h) == 1 and h[0]['secs'] == 240, f'the history holds {h}')
    a.yes(len(h) == 1 and a.js(f"new Date({h[0]['at']}).getDate()") == 15, 'it is dated the next day')
    a.yes('Remove' in a.text(), 'nobody asks')


def an_amrap_left_overnight_works_no_longer_than_its_cap(a):
    "A 12 minute AMRAP came back with 9 hours of working."
    a.open(); a.tap(css='[data-wod=amrap]'); a.tap(css='#w-start'); a.hours(60 / 3600); a.tap(css='#w-count'); a.hours(9); h = _hist(a)
    a.yes(h and h[-1]['work'] == 720 and h[-1]['secs'] == 720, f'time and working are {h and (h[-1]["secs"], h[-1]["work"])}')
    a.yes(h and a.js(f"new Date({h[-1]['at']}).getHours()") == 9, 'it is dated when somebody looked')


def a_for_time_with_no_cap_keeps_its_time(a):
    "For time with the cap off showed 0:00 and was never saved."
    a.open({'intervals:v1': {'v': 2, 'wod': {'fortime': {'cap': 0, 'rounds': 2, 'note': ''}}}}); a.tap(css='[data-wod=fortime]'); a.tap(css='#w-start'); a.hours(10 / 3600)
    a.hours(120 / 3600); a.tap(css='#w-count'); a.hours(120 / 3600); a.tap(css='#w-count'); h = _hist(a)
    a.yes(h and 235 <= h[0]['secs'] <= 250, f'saved as {h}'); a.yes('0:00' not in a.js("document.querySelector('.iv-dfigs').innerText"), 'the time reads 0:00')


def a_for_time_with_no_cap_left_for_hours_waits(a):
    "A clock with no end ran all night."
    a.open({'intervals:v1': {'v': 2, 'wod': {'fortime': {'cap': 0, 'rounds': 5, 'note': ''}}}}); a.tap(css='[data-wod=fortime]'); a.tap(css='#w-start'); a.hours(130 / 3600); a.tap(css='#w-count')
    a.days(1); a.yes('Tap to carry on' in a.text(), 'it is not paused'); a.yes(a.js("document.querySelector('#r-big').innerText").startswith('2:0'), 'it is not at the last round')


def skipped_parts_are_not_counted(a):
    "Skipping to the end in ten seconds was saved as 4 minutes and 8 rounds."
    a.open(); a.tap(css='#q-play')
    for _ in range(18):
        if a.count('#r-skip'): a.tap(css='#r-skip', wait=50)
    a.yes(not _hist(a), f'saved {_hist(a)}')


def skipping_the_get_ready_takes_its_seconds_off(a):
    "One part skipped was still counted in the time."
    a.open(); a.tap(css='#q-play', wait=300); a.tap(css='#r-skip'); a.hours(300 / 3600); h = _hist(a)
    a.yes(h and h[0]['secs'] <= 232 and h[0]['n'] == 8 and h[0]['full'], f'saved {h}')


def a_stopped_workout_can_be_carried_on(a):
    "One tap on the X ended a workout for good."
    a.open(); _quick(a, 60); a.tap(css='#r-x'); a.yes(len(_hist(a)) == 1, 'it was not saved'); a.tap('Carry on')
    a.yes(a.js("!document.querySelector('#run').hidden") and not _hist(a), 'it did not come back, or is in the history twice')


def teeth_are_not_a_workout(a):
    "Brushing your teeth filled the weekly goal."
    a.open(); a.js("document.querySelector('#h-all').click()"); a.wait(600); a.tap(css='#l-list [data-qp="12"]'); a.hours(130 / 3600)
    a.yes('0 of 3' in a.js("document.querySelector('.iv-dfigs').innerText"), 'it counts towards the goal'); a.yes(len(_hist(a)) == 1, 'it is not in the history')


def past_weeks_keep_their_own_goal(a):
    "Changing the goal changed how many past weeks had been at goal."
    day = 1765000000000
    a.open({'intervals:v1': {'v': 2, 'goal': 1, 'hist': [{'id': 'x', 'at': day, 'secs': 300, 'work': 200, 'n': 5, 'name': 'Old', 'kind': 'quick', 'full': True}]}})
    a.tap('History'); a.tap(css='#y-goal'); a.tap(css='#p-chips [data-c="5"]'); a.tap(css='#p-done')
    a.yes(a.js("document.querySelector('#y-figs b').innerText") == '1', 'the week that met its goal no longer does')


def changes_to_a_ready_made_timer_are_kept(a):
    "Change it, then Start, threw the changes away."
    a.open(); a.js("document.querySelector('[data-q=\"1\"]').click()"); a.wait(700); a.tap('Change it', wait=1200); a.type(' mine', css='#e-name'); a.js("document.querySelector('#e-start').click()"); a.wait(1200)
    a.yes(len(a.saved['intervals:v1']['timers'] if 'intervals:v1' in a.saved else []) == 1, 'it is not in Your timers')


def cancel_can_be_taken_back(a):
    "Cancel lost every step without a word."
    a.open(); a.tap(css='#h-new'); a.type('Mine', css='#e-name'); a.tap('Add a step'); a.tap('Cancel'); a.tap('Open again')
    a.yes(a.js("document.querySelector('#e-name').value") == 'Mine' and a.count('#e-secs .iv-srow') == 2, 'it did not come back as it was')


def do_it_again_runs_the_same_times(a):
    "Do it again ran what the quick timer is set to now."
    a.open(); _quick(a, 245); a.tap('Done'); a.js("for (let i = 0; i < 8; i++) document.querySelector('[data-qn=work][data-qd=\"1\"]').click()"); a.tap('History')
    a.js("document.querySelector('[data-open]').click()"); a.wait(700); a.js("document.querySelector('#s-again').click()"); a.wait(1200)
    a.yes(a.js("document.querySelector('#r-left').innerText").split(' · ')[1][:2] in ('3:', '4:'), 'it is another timer: ' + a.js("document.querySelector('#r-left').innerText"))


def a_minute_and_a_half_can_be_typed_with_a_comma(a):
    "1,5 became one second."
    a.open(); a.tap('Work'); a.js("document.querySelector('#p-val').value = ''"); a.type('1,5', css='#p-val'); a.tap(css='#p-done')
    a.yes(a.saved['intervals:v1']['quick']['work'] == 90, f"it became {a.saved['intervals:v1']['quick']['work']}")


def a_length_that_cannot_be_read_is_asked_for(a):
    "Half of what was typed was kept."
    a.open(); a.tap('Work'); a.js("document.querySelector('#p-val').value = ''"); a.type('12 or so', css='#p-val'); a.tap(css='#p-done')
    a.yes(a.count('#p-val') == 1 and 'like 1:30' in a.text(), 'the sheet closed on a value nobody typed')


def a_rest_says_what_comes_next(a):
    "The voice said only Rest."
    a.open(); a.js("window.__said = []; speechSynthesis.speak = u => { __said.push(u.text) }; document.querySelector('[data-q=\"2\"]').click()"); a.wait(700); a.tap(css='#v-start', wait=1200); a.hours(41 / 3600)
    said = a.js('__said'); a.yes('Get ready. First, Jumping jacks' in said and 'Rest. Next, Wall sit' in said, f'it said {said}')


def start_is_in_view_as_the_app_opens(a):
    "Start lay under the tab bar."
    for w, h in ((402, 774), (375, 603)):
        a.open(w=w, h=h); g = a.js("[document.querySelector('#q-play').getBoundingClientRect().bottom, document.querySelector('#home .ui-tabbar').getBoundingClientRect().top, document.querySelector('#q-rows').getBoundingClientRect().bottom, document.querySelector('#q-play').getBoundingClientRect().top]")
        a.yes(g[0] <= g[1] and g[2] <= g[3], f'{w}x{h}: {g}')


def the_end_screen_scrolls_clear_of_its_buttons(a):
    "On a small phone Done covered the note."
    a.open(w=375, h=603); a.tap(css='[data-wod=amrap]'); a.tap(css='#w-start'); a.hours(60 / 3600)
    for _ in range(6): a.hours(30 / 3600); a.tap(css='#w-count')
    a.hours(1); a.js("document.querySelector('#r-note').scrollIntoView({ block: 'end' })"); a.wait(200)
    a.yes(a.js("document.querySelector('#r-note').getBoundingClientRect().bottom <= document.querySelector('#r-done').getBoundingClientRect().top"), 'the note is under Done')


def the_strip_hears_of_each_new_colour(a):
    "The bar at the top kept the colour of the part before."
    a.open(); a.js("window.__looks = 0; addEventListener('ui-look', () => { __looks++ })"); a.tap(css='#q-play'); was = a.js('__looks'); a.hours(11 / 3600)
    a.yes(a.js('__looks') > was, 'nothing is said when the colour changes by itself')


def an_american_week_and_hour(a):
    "An American phone had 24 hour times and weeks from Monday."
    a.open('demo', us=True); a.tap('History'); a.yes(a.js("document.querySelector('#y-cal > i').innerText") == 'S', 'the week starts on Monday'); a.yes(' pm · ' in a.text(), 'the hours are of a 24 hour clock')


def the_number_is_there_the_moment_a_part_starts(a):
    "The big number was missing for a second when the next part began on the same figure."
    a.open(); a.tap(css='#q-play', wait=300); a.page.clock.fast_forward(20000); a.wait(250)
    a.yes(a.js("document.querySelector('#r-big').innerText") != '', 'no number in the ring')


def the_week_has_one_length_of_time(a):
    "The minutes this week stand in two places and must agree."
    a.open('demo'); a.tap('History'); x = a.js("[document.querySelectorAll('#y-figs b')[1].innerText, document.querySelector('#y-bs').innerText]"); a.yes(x[0] == x[1], str(x)); a.yes(a.js("document.querySelector('#y-ring b').innerText") == '1', 'the makeup counts as a workout')


def the_weekly_goal_fits_its_box(a):
    "The goal read 4 a weel, cut off at the edge."
    a.open('demo'); a.tap('History'); a.tap(css='#y-goal')
    for n in (4, 10): a.tap(f'{n} a week'); a.yes(a.js("(e => e.scrollWidth <= e.clientWidth)(document.querySelector('#p-val'))"), f'{n} a week is cut off')


def carry_on_never_lies_over_start(a):
    "After a workout that was stopped, the message with Carry on covered half of Start."
    for w, h in ((402, 774), (375, 603)):
        a.open(w=w, h=h); _quick(a, 60); a.tap(css='#r-x')
        a.yes(a.js("(() => { const s = document.querySelector('#q-play'), r = s.getBoundingClientRect(); return [.1, .5, .9].every(y => s.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height * y))) })()"), f'{w}x{h}: something lies over Start')
        a.yes(a.js("(e => !!e && e.scrollWidth <= e.clientWidth)(document.querySelector('#q-cont-s'))"), f'{w}x{h}: what is left does not fit')


def carry_on_is_still_there_after_a_phone_call(a):
    "Carry on was gone after eight seconds, or when the app was left."
    a.open(); _quick(a, 60); a.tap(css='#r-x'); a.reopen(); a.tap(css='#q-cont')
    a.yes(a.js("!document.querySelector('#run').hidden") and not _hist(a), 'it did not come back')
    a.yes('Tap to pause' in a.text(), 'it asks for a second tap to carry on')


def another_start_or_an_hour_takes_carry_on_away(a):
    "A workout stopped long ago must not stand beside Start."
    a.open(); _quick(a, 60); a.tap(css='#r-x'); a.yes(a.count('#q-cont') == 1, 'there is no Carry on beside Start'); a.days(1); a.yes(a.count('#q-cont') == 0, 'yesterday’s is still there')
    _quick(a, 60); a.tap(css='#r-x'); a.tap(css='#q-play'); a.hours(300 / 3600); a.tap('Done'); a.yes(a.count('#q-cont') == 0, 'it stands there after a whole new one')


def a_half_made_timer_is_kept(a):
    "A phone call in the middle of making a timer lost every step."
    a.open(); a.tap(css='#h-new'); a.type('Mine', css='#e-name'); a.tap('Add a step'); a.wait(600); a.reopen()
    a.yes(a.js("document.querySelector('#e-name').value") == 'Mine' and a.count('#e-secs .iv-srow') == 2, 'it is not there')
    a.tap(css='#e-save'); a.wait(600); a.reopen(); a.yes(a.count('#sh-edit') == 0, 'the editor opens again after Save')


def the_end_fills_the_week(a):
    "The end was a trophy and confetti, the time in small figures."
    a.open(); a.tap(css='#q-play'); a.hours(300 / 3600)
    a.yes(a.js("document.querySelectorAll('.iv-dweek i').length") == 3 and a.js("document.querySelectorAll('.iv-dweek b').length") == 1, 'the week has no pieces')
    a.yes(a.js("parseFloat(getComputedStyle(document.querySelector('.iv-dfigs b')).fontSize)") > 90, 'the time is small')


def your_own_timers_stand_first(a):
    "Your own timers lay under three clocks nobody had asked for."
    a.open('demo'); a.yes(a.js("document.querySelector('#h-mine').getBoundingClientRect().top < document.querySelector('#h-wods').getBoundingClientRect().top"), 'they are below the workout clocks')


def a_button_stays_the_same_button(a):
    "Each tap on plus drew all four rows again."
    a.open(); a.js("window.__b = document.querySelector('[data-qn=work][data-qd=\"1\"]')"); a.tap(css='[data-qn=work][data-qd="1"]')
    a.yes(a.js("__b.isConnected"), 'the button was thrown away under the finger'); a.yes('0:25' in a.text(), 'the length did not change')


def it_says_to_stop_if_something_hurts(a):
    "Nothing said that this is not medical advice."
    a.open(); a.js("document.querySelector('[data-settings]').click()"); a.wait(700); a.yes('stop if something hurts' in a.text(), 'it is not in the settings')


def after_a_timer_from_further_down_start_is_in_view(a):
    "Stopping a timer started from the list left the page scrolled, with the running screen's colour in the bar above."
    a.open('demo'); a.js("document.querySelector('#home .ui-scroll').scrollTop = 420"); a.tap(css='#h-mine [data-play]'); a.hours(60 / 3600); a.tap(css='#r-x')
    a.yes(a.js("document.querySelector('#home .ui-scroll').scrollTop") == 0, 'the page is still scrolled down')


def a_workout_past_midnight_on_the_31st_is_in_the_list(a):
    "The history stayed on the old month, so the workout just done was not in it."
    a.open(at='2026-12-31T23:58'); a.tap(css='#q-play'); a.hours(300 / 3600); a.tap('Done'); a.tap('History')
    a.yes('In January' in a.text() and 'TODAY' in a.text(), 'it is not in the list')
