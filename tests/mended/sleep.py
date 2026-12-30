"""Sleep: what was mended in the overnight teardown of 30 December 2026. Each check failed on the page from before."""
import datetime as D
from zoneinfo import ZoneInfo
Z = ZoneInfo('Europe/London')


def _ms(day, mins): return int((D.datetime.fromisoformat(day).replace(tzinfo=Z) + D.timedelta(minutes=mins)).timestamp() * 1000)


def _nights(times, end='2026-12-15', naps=None, **sets):
    "times: (bed, wake) in minutes from the midnight each night ends after, the last one ending on `end`; None is a night not logged"
    n = {}
    for i, t in enumerate(times):
        k = (D.date.fromisoformat(end) - D.timedelta(days=len(times) - 1 - i)).isoformat()
        if t: n[k] = {'bed': _ms(k, t[0]), 'wake': _ms(k, t[1]), 'lat': None, 'awake': None, 'feel': 0, 'notes': [], 'text': ''}
    return {'sleep:v1': {'nights': n, 'naps': {k: [{'t': _ms(k, 480), 'mins': m}] for k, m in (naps or {}).items()}, 'set': {'goal': 8, 'wake': '07:00', 'naps': True, **sets}}}


EIGHT = (-60, 420)  # 23:00 to 07:00


def _in(a, css): return ' '.join(a.js(f"document.querySelector('{css}').innerText").split())
def _log(a, bed, wake):
    a.page.locator('#lg-bed').fill(bed); a.page.locator('#lg-wake').fill(wake); a.wait(100)
def _tab(a, to): a.tap(css=f'.ui-screen:not([hidden]) [data-tab={to}]')
def _held(a): a.js("(() => { window.__on = []; UI.awake = (x) => { __on.push(!!x); }; })()")


def a_new_goal_shows_at_once(a):
    "The ring kept the old goal after it was changed in Settings, while Tonight on the same page had the new one."
    a.open(_nights([EIGHT])); a.tap(css='#open-set'); a.tap(css='#g-up'); a.tap(css='#g-up'); a.tap(css='#set [data-back]')
    a.yes('of your 9 hours' in _in(a, '#night'), 'the ring still has the old goal'); a.yes('Under goal 1h00m' in _in(a, '#night'), 'under the goal is not worked out again')
    a.yes(_in(a, '#debt').startswith('1h'), 'Under your goal kept the old sum: ' + _in(a, '#debt')[:30])


def a_new_goal_leaves_the_nights_before_it_alone(a):
    "Every night there had been was judged again by a goal picked today."
    a.open(_nights([EIGHT, EIGHT, EIGHT])); a.tap(css='#open-set'); a.tap(css='#g-up'); a.tap(css='#g-up'); a.tap(css='#set [data-back]'); a.reopen(); _tab(a, 'tr')
    a.yes('2of 3' in _in(a, '#tr-figs').replace(' of', 'of'), 'the two nights before no longer reach the goal they had: ' + _in(a, '#tr-figs'))


def a_nap_that_counts_is_in_every_sum(a):
    "Naps were set to count, and the ring, the average and the month left them out while the bars had them."
    a.open(_nights([EIGHT, (0, 420)], naps={'2026-12-15': 60})); n = _in(a, '#night')
    a.yes('8h00m' in n.split('of your')[0], 'the ring leaves the nap out: ' + n[:30]); a.yes('with a 1 hour nap' in n, 'nothing says the nap is in it')
    _tab(a, 'tr'); a.yes('8h00m' in _in(a, '#tr-figs').split('At your')[0], 'the average leaves the nap out'); a.yes('2 at your goal' in _in(a, '#tr-month'), 'the month leaves the nap out')
    a.yes(a.js("[...document.querySelectorAll('#tr-lg i')].map(e => getComputedStyle(e).backgroundColor)[1]") == 'rgb(242, 168, 91)', 'naps are drawn in nearly the colour of the night')
    _tab(a, 'sl'); a.tap(css='#open-set'); a.tap(css='#s-naps'); a.tap(css='#set [data-back]'); a.yes('7h00m' in _in(a, '#night').split('of your')[0], 'switched off, the nap still counts')


def breathing_keeps_the_screen_on(a):
    "The phone could go dark in the middle of the breathing guide."
    a.open(); _tab(a, 'wd'); _held(a); a.tap(css='#br-go'); a.yes(a.js('__on.slice(-1)[0]') is True, 'nothing asks for the screen to stay on')
    a.tap(css='#br-go'); a.yes(a.js('__on.slice(-1)[0]') is False, 'the screen is held on after it was stopped')
    a.tap(css="#br-go"); a.wait(90000); a.yes(a.js('__on.slice(-1)[0]') is False, 'the screen is held on after it finished')


def an_american_phone_reads_its_own_clock(a):
    "The boxes said 11:20 PM and everything else 23:20; the room was in Celsius only, the advice said GP, and weeks began on a Monday."
    a.open(_nights([(-40, 450)] * 6), us=True); a.yes('11:20 pm' in _in(a, '#night') and '7:30 am' in _in(a, '#night'), 'the night is on the 24 hour clock'); a.yes('10:45 pm' in _in(a, '#tonight'), 'tonight is on the 24 hour clock')
    _tab(a, 'tr'); a.yes('8 pm' in _in(a, '#tr-when'), 'the chart is on the 24 hour clock'); a.yes(_in(a, '#tr-month .sl-mgrid').startswith('S M'), 'the month starts on a Monday'); a.yes(_in(a, '#tr-wd').replace('8h ', '').startswith('Sun'), 'the week starts on a Monday')
    _tab(a, 'wd'); a.tap(css='[data-tip="6"]'); t = _in(a, '#sh-tip'); a.yes('61 to 64°F' in t and '°C' not in t, 'the room is in Celsius'); a.yes('See a doctor' in t, 'it says GP')
    import re
    a.yes(not re.search(r'\b(1[3-9]|2[0-3]):\d\d\b', a.js("[...document.querySelectorAll('#sl,#tr,#wd')].map(e => e.innerText).join(' ')")), 'an hour is still on the 24 hour clock')


def delete_everything_takes_the_naps_too(a):
    "The naps stayed, and one came back under the first new night."
    d = _nights([EIGHT], naps={'2026-12-15': 60}); a.open(d); a.tap(css='#open-set'); a.tap(css='#s-wipe'); a.tap(css='#ak-ok'); a.wait(900)
    a.yes(not a.saved['sleep:v1']['naps'] and not a.saved['sleep:v1']['nights'], 'a nap is still saved'); a.tap('Undo')
    a.yes(a.saved['sleep:v1']['naps'].get('2026-12-15') and a.saved['sleep:v1']['nights'], 'Undo does not bring both back')


def after_midnight_it_is_still_the_night_before(a):
    "At 00:25, on the way to bed, it asked how they had slept and offered 23:00 to 00:25."
    a.open(_nights([EIGHT]), at='2026-12-16T00:25'); a.yes('How did you sleep' not in _in(a, '#night') and '8h00m' in _in(a, '#night'), 'it asks about a night that has not been')
    a.open(_nights([EIGHT]), at='2026-12-16T03:20'); a.tap(css='#log-btn'); _log(a, '21:00', '03:15'); a.tap(css='#lg-go')
    a.yes('2026-12-16' in a.saved['sleep:v1']['nights'] and '2026-12-15' in a.saved['sleep:v1']['nights'], 'somebody up at 3 cannot log their night'); a.yes('6h15m' in _in(a, '#night'), 'the night just logged is not shown')
    a.open(_nights([EIGHT]), at='2026-12-16T06:00'); a.yes('How did you sleep' in _in(a, '#night'), 'in the morning it does not ask')


def a_day_means_the_same_in_both_charts(a):
    "One night stood over Wed in one chart and over Tue in the other on the same page."
    a.open(_nights([(0, 240)], end='2026-12-15')); _tab(a, 'tr')
    over = "(id) => { const e = document.querySelector(id), i = [...e.querySelectorAll('.ui-bars-col > i')].findIndex(x => !x.classList.contains('nil')); return e.querySelectorAll('.ui-bars-x span')[i].textContent; }"
    x, y = a.js(f"({over})('#tr-bars')"), a.js(f"({over})('#tr-wd')"); a.yes(x == y == 'Tue', f'the same night is {x} above and {y} below')


def a_steady_bedtime_says_what_it_counted(a):
    "It said the nights started within half an hour of each other when they were an hour apart."
    a.open(_nights([(-85, 360), (-85, 360), (-55, 360), (-55, 360), (-25, 360), (-25, 360)])); t = _in(a, '#foryou')
    a.yes('of each other' not in t and 'half an hour of 23:05' in t, 'it still claims it: ' + t)


def somebody_who_sleeps_in_the_day_is_added_up_right(a):
    "A sleep from 14:00 was refused as over 20 hours, 7 hours looked like 3 in the chart, and the middle of the sleep stood at midnight."
    a.open(_nights([(540, 960)] * 6), at='2026-12-15T18:30'); _tab(a, 'tr')
    h = a.js("document.querySelector('#tr-when rect').getAttribute('height')"); a.yes(float(h) > 100, f'7 hours are drawn {h} high')
    x = float(a.js("[...document.querySelectorAll('#tr-clock circle')].pop().getAttribute('cx')")); a.yes(100 < x < 220 and '12:30' in _in(a, '#tr-clock'), f'the middle of the sleep is off its line, at {x}')
    a.yes(_in(a, '#tr-list b') in ('Tue 15 Dec', 'Tue, 15 Dec'), 'a sleep in the day is named by two days: ' + _in(a, '#tr-list b'))
    _tab(a, 'sl'); a.tap(css='#edit-n'); _log(a, '14:00', '17:30'); a.yes('3h 30m' in _in(a, '#lg-dur'), _in(a, '#lg-dur')); _log(a, '23:15', '07:15'); a.yes('8h 00m' in _in(a, '#lg-dur'), 'a night over midnight: ' + _in(a, '#lg-dur'))


def the_next_day_sleep_is_offered_as_the_last_one_was(a):
    "Somebody who logs 09:00 to 16:00 was offered 22 hours in bed the next day."
    a.open(_nights([(540, 960)], end='2026-12-14'), at='2026-12-15T18:30'); a.tap(css='#ask-log'); a.yes('7h 00m' in _in(a, '#lg-dur'), _in(a, '#lg-dur'))


def the_night_the_clocks_change_is_logged_as_typed(a):
    "On the day the clocks go back, a wake-up typed as 07:00 was saved as 06:00."
    a.open(at='2026-10-25T09:41'); a.tap(css='#ask-log'); _log(a, '23:00', '07:00'); a.tap(css='#lg-go'); n = _in(a, '.sl-three'); a.yes('23:00' in n and '07:00' in n, n)


def a_log_slid_away_can_be_opened_again(a):
    "A long note was gone when the sheet was slid down."
    a.open(_nights([EIGHT])); a.tap(css='#edit-n'); a.type('A long dream about the sea', css='#lg-text'); a.page.mouse.click(200, 4); a.wait(700)
    a.tap('Open again'); a.yes(a.js("document.querySelector('#lg-text').value") == 'A long dream about the sea', 'the note is gone')


def a_sound_starting_moves_no_button(a):
    "The mixer opened between the sounds and the times, and the times jumped away from the finger."
    a.open(); _tab(a, 'wd'); y = "document.querySelector('#snd-for').getBoundingClientRect().top - document.querySelector('#wd h1').getBoundingClientRect().top"
    was = a.js(y); a.tap(css='[data-snd=rain]'); a.wait(500); a.yes(abs(a.js(y) - was) < 1, f'the times moved by {a.js(y) - was}'); a.yes(a.count('#snd-stop') == 1, 'the mixer is not there')
    a.tap(css='#snd-stop'); a.wait(600); a.yes(a.js("document.querySelector('#mixg').offsetHeight") == 0, 'the mixer stays open with nothing in it')


def more_nights_logged_is_not_called_better_sleep(a):
    "2 of 5 nights was praised with a green +1 next to 1 of 1 the week before."
    a.open(_nights([EIGHT] + [None] * 6 + [EIGHT, EIGHT, (0, 300), (0, 300), (0, 300)], end='2026-12-15')); _tab(a, 'tr'); t = _in(a, '#tr-figs'); a.yes('1 of 1 before' in t and '+1' not in t, t)


def old_good_nights_are_not_told_as_new(a):
    "Six good nights from three weeks ago were still 'your last 6 nights'."
    a.open(_nights([EIGHT] * 6, end='2026-11-20')); a.yes('all reached your goal' not in _in(a, '#sl'), 'it is still said')
    a.open(_nights([EIGHT] * 6, end='2026-12-14')); a.yes('Your last 6 nights all reached your goal' in _in(a, '#sl'), 'it is no longer said when it is true')


def a_goal_set_before_the_first_night_is_the_only_one(a):
    "Somebody who set 7 hours first and then logged an older night was judged by 8 hours they never picked."
    a.open(); a.tap(css='#open-set'); a.tap(css='#g-dn'); a.tap(css='#g-dn'); a.tap(css='#set [data-back]'); a.tap(css='#ask-log'); _log(a, '23:00', '07:00'); a.tap(css='#lg-go')
    a.tap(css='#wk [data-d="2026-12-12"]'); a.tap(css='#ask-log'); _log(a, '23:00', '06:30'); a.tap(css='#lg-go'); a.yes('of your 7 hours' in _in(a, '#night'), _in(a, '#night')[:60])
    a.reopen(); a.tap(css='#open-set'); a.tap(css='#g-up'); a.tap(css='#set [data-back]'); a.tap(css='#wk [data-d="2026-12-12"]'); a.yes('of your 7 hours' in _in(a, '#night'), 'a later change judges the old night again: ' + _in(a, '#night')[:60])


def a_deleted_night_takes_its_nap(a):
    "The nap of a deleted night was hidden, then joined the next night logged on that day."
    a.open(_nights([EIGHT], naps={'2026-12-15': 60})); a.tap(css='#edit-n'); a.tap(css='#lg-del'); a.yes(not a.saved['sleep:v1']['naps'], 'the nap is still saved'); a.tap('Undo')
    a.yes('9h00m' in _in(a, '#night') and a.saved['sleep:v1']['naps'].get('2026-12-15'), 'Undo does not bring both back'); a.tap(css='#edit-n'); a.tap(css='#lg-del'); a.tap(css='#ask-log'); _log(a, '23:00', '07:00'); a.tap(css='#lg-go'); a.yes('8h00m' in _in(a, '#night'), _in(a, '#night')[:60])
