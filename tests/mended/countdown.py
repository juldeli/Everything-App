import datetime


def _ms(s): return int(datetime.datetime.fromisoformat(s).timestamp() * 1000)
def _it(n, day, **k): return {'id': n.replace(' ', '')[:8], 'n': n, 't': _ms(day if 'T' in day else day + 'T00:00'), 'allday': 'T' not in day, 'c': '#2a9df4', 'ic': 'calendar', 'tag': '', 'rep': '', 'made': _ms('2026-12-01T09:00'), **k}
def _box(*items, **k): return {'countdown:v1': {'items': list(items), 'tags': [['trip', 'Trips'], ['exam', 'Exams'], ['life', 'Life']], 'hrs': True, 'wk': 1, 'sort': 'soon', 'v': 2, **k}}
def _open(a, n): a.page.evaluate("(n) => [...document.querySelectorAll('#home [data-open]')].find((b) => b.innerText.includes(n)).click()", n); a.wait(700)
def _date(a, d): a.page.locator('#e-date').fill(d); a.wait(200)


def the_christmas_idea_is_on_25_december(a):
    "Tapping Christmas made a countdown to a week from today."
    a.open(at='2026-12-15T09:41'); a.tap(css='[data-qq="3"]')
    a.yes(a.js("document.querySelector('#e-date').value") == '2026-12-25', 'the day filled in for Christmas is ' + a.js("document.querySelector('#e-date').value"))
    a.tap(css='#e-save'); a.yes('25 Dec' in a.text(), 'the saved Christmas is not on 25 December')
    a.days(15); a.yes('25 Dec 2027' in a.text(), 'after Christmas it does not move to the next one')


def a_birthday_asks_for_its_day(a):
    "A birthday, an exam or a trip was saved a week from today when nobody had said when it was."
    a.open(); a.tap(css='[data-qq="1"]'); a.tap(css='#e-save')
    a.yes(not (a.saved.get('countdown:v1') or {}).get('items'), 'it was saved on a day nobody picked')
    a.yes('Pick a day' in a.text(), 'it does not ask for the day')
    _date(a, '2027-03-04'); a.tap(css='#e-save'); a.yes('4 Mar 2027' in a.text(), 'the day picked is not the day saved')


def the_31st_stays_the_31st(a):
    "Monthly on the 31st went to 3 March and stayed on the 3rd for good."
    a.open(_box(_it('Rent', '2026-01-31', rep='m')), at='2026-12-30T09:41'); a.yes('Tomorrow' in a.text(), 'rent on the 31st is not tomorrow on 30 December')
    a.open(_box(_it('Rent', '2026-01-31', rep='m')), at='2027-02-10T09:41'); a.yes('28 Feb' in a.text(), 'in February it is not on the last day')
    a.tap('Calendar'); a.yes(a.js("[...document.querySelectorAll('#c-grid [data-day]')].filter((b) => b.querySelector('.dots i')).map((b) => b.dataset.day).join()") == '2027-02-28', 'the calendar has another day than the list')


def a_leap_day_comes_back_to_the_29th(a):
    "29 February every year went to 1 March and stayed there in leap years too."
    a.open(_box(_it('Leap', '2024-02-29', rep='y')), at='2027-06-01T09:41'); a.yes('29 Feb 2028' in a.text(), 'in 2028 it is not on 29 February')


def one_day_has_one_number(a):
    "Two countdowns to the same day said 6 days on the big card and 7 in the list."
    a.open(_box(_it('One', '2027-01-06', made=_ms('2026-12-30T10:00')), _it('Two', '2027-01-06')), at='2026-12-30T14:00')
    a.yes(a.js("document.querySelector('#next-dig b').innerText") == '7' and a.js("document.querySelector('#list .n b').innerText") == '7', 'the big card and the list count the same day differently')
    _open(a, 'One'); a.yes('7 days to go' in a.text(), 'opened, it does not say the same number of days'); a.yes('-0' not in a.text(), 'it says -0 gone')


def the_small_words_do_not_blink(a):
    "Every second the small words were drawn white again and then turned black."
    a.open(_box(_it('Zoo', '2027-01-06', c='#ff3b6b')), at='2026-12-30T14:00')
    watch = "(s) => { window.__new = 0; window.__was = document.querySelector(s).innerText; new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => { if (n.nodeType === 1) window.__new++; }))).observe(document.querySelector(s), { childList: true, subtree: true }); }"
    a.wait(2100); a.page.evaluate(watch, '#next-dig'); a.wait(3000)
    a.yes(a.js("window.__was !== document.querySelector('#next-dig').innerText"), 'the big card does not tick'); a.yes(a.js('window.__new') == 0, 'the big card is drawn afresh each second')
    _open(a, 'Zoo'); a.wait(2100); a.page.evaluate(watch, '#o-tick'); a.wait(3000)
    a.yes(a.js("window.__was !== document.querySelector('#o-tick').innerText"), 'the clock does not tick'); a.yes(a.js('window.__new') == 0, 'the clock is drawn afresh each second')


def every_word_on_a_colour_is_one_ink(a):
    "On green, pink, teal and orange half the words were white and half black."
    for c in ('#ff3b6b', '#ff7a1a', '#f5b301', '#34c759', '#12b5a5', '#2a9df4', '#e040a0', '#a2845e'):
        a.open(_box(_it('Zoo', '2027-01-06', c=c, note='Bring boots')), at='2026-12-30T14:00'); _open(a, 'Zoo'); a.wait(600)
        n = a.js("[...new Set([...document.querySelectorAll('#one h2, #one p, #one b, #one small, #one .cd-since, #one .cd-note, #o-edit')].filter((e) => e.getClientRects().length && e.innerText.trim()).map((e) => getComputedStyle(e).color))].join(' / ')")
        a.yes(' / ' not in n, f'on {c} the words are {n}')


def an_american_gets_american_days(a):
    "An American was offered Bonfire Night and a Mother's Day in March, and no Thanksgiving."
    a.open(us=True); a.tap('Holidays'); t = a.text()
    a.yes('Thanksgiving' in t and 'Fourth of July' in t and 'Labor Day' in t, 'the American days are not there'); a.yes('Bonfire' not in t and 'ank holiday' not in t and 'Burns' not in t, 'British days are offered')
    a.yes('Sun 9 May' in t.replace(',', ''), "Mother's Day is not 9 May 2027")
    a.open(); a.tap('Holidays'); t = a.text(); a.yes('Bonfire Night' in t and 'Thanksgiving' not in t, 'the British list has changed')


def an_american_goes_on_vacation(a):
    "The first idea was Holiday, which in America is a day like Christmas. A British day already saved still opens there."
    a.open(_box(_it('Bonfire Night', '2026-11-05', hol='bonfire', rep='y')), us=True); a.yes('5 Nov 2027' in a.text(), 'a saved British day lost its date')
    a.yes('Vacation' in a.text(), 'an American is offered a Holiday, which there is a bank holiday')


def an_american_clock_and_week(a):
    "Hours were written 18:30 and weeks began on Monday on an American phone."
    a.open({'countdown:v1': {'items': [_it('Gig', '2026-12-20T18:30')], 'tags': []}}, us=True); a.yes('6:30 pm' in a.text(), 'the hour is not written the American way')
    a.tap('Calendar'); a.yes(a.js("document.querySelector('#c-grid .wd').innerText") == 'S', 'the week does not start on Sunday')


def a_holiday_can_be_moved(a):
    "Changing the date of an added holiday did nothing."
    a.open(_box(_it('Easter Sunday', '2027-03-28', hol='easter', rep='y'))); _open(a, 'Easter'); a.tap('Edit'); _date(a, '2027-05-02'); a.tap(css='#e-save')
    a.yes('2 May 2027' in a.text(), 'the new date is not used'); a.reopen(); a.yes('2 May 2027' in a.text(), 'the new date is lost when the app is opened again')


def one_filter_at_a_time(a):
    "Next 7 days stayed on out of sight, so a trip nine days off was said not to be there."
    b = [_it('Lisbon', '2026-12-24', tag='trip'), _it('Maths', '2026-12-17', tag='exam'), _it('Dentist', '2026-12-16', tag='life'), _it('Party', '2026-12-18', tag='life')]
    a.open(_box(*b)); a.tap('Next 7 days'); a.tap('Trips'); a.yes('Lisbon' in a.text(), 'the trip is hidden by the filter picked before')
    a.tap('Next 7 days'); a.yes('Maths' in a.text() and 'Dentist' in a.text(), 'the group is still on')


def the_big_one_is_the_next_one(a):
    "Sorted A to Z, the big card said Next up over whichever came first in the alphabet."
    a.open(_box(_it('Zoo', '2026-12-26'), _it('Anna', '2027-02-23'), _it('Beach', '2027-06-25'), sort='az'))
    a.yes('Zoo' in a.js("document.querySelector('#next').innerText"), 'the big card is not the soonest'); a.yes(a.js("document.querySelector('#list').innerText.indexOf('Anna') < document.querySelector('#list').innerText.indexOf('Beach')"), 'the rows are not A to Z')


def on_the_day_it_says_today(a):
    "An exam that had begun showed a clock counting up and said Enjoy it."
    a.open(_box(_it('Maths', '2026-12-15T09:30'))); _open(a, 'Maths'); t = a.text().split('Maths')[-1]
    a.yes('Enjoy' not in t and 'secs' not in t, 'the clock goes on after it began'); a.yes('It began at 09:30' in t, 'it does not say when it began')


def every_year_together_counts(a):
    "Four years together was passed over for Five years."
    a.open(_box(_it('Together', '2022-12-15', up=True))); _open(a, 'Together'); a.yes('Four years today' in a.text(), 'the fourth year is not marked on its day')


def a_month_since_the_31st_is_the_last_day(a):
    "A month since 31 January was said to be 3 March."
    a.open(_box(_it('Quit', '2027-01-31', up=True)), at='2027-02-28T09:41'); _open(a, 'Quit'); a.yes('A month today' in a.text() and 'That’s 1 month.' in a.text(), '28 February is not a month since 31 January')


def nought_days_ago_is_never_said(a):
    "A flight from this morning read 0 days ago."
    a.open(_box(_it('Flight', '2026-12-15T09:00'), _it('Zoo', '2026-12-26')), at='2026-12-15T15:30'); a.tap(css='#d-seg [data-v="past"]')
    a.yes('0 days ago' not in a.text() and 'been and gone' in a.text(), 'it says 0 days ago')


def weeks_are_not_one_short(a):
    "21 sleeps were said to be 2 weeks, and an hour was 1 hours."
    a.open(_box(_it('Zoo', '2027-01-05'))); _open(a, 'Zoo'); a.yes('21 sleeps, or 3 weeks' in a.text(), '21 sleeps are not 3 weeks')
    a.open(_box(_it('Bus', '2026-12-15T10:41'))); _open(a, 'Bus'); a.yes('1 hour to go' in a.text() and '1 hours' not in a.text() and '0 sleeps' not in a.text(), 'the last hour is badly said')


def only_days_since_is_not_an_empty_screen(a):
    "With only a count up, the screen said there were no countdowns yet, over the count."
    a.open(_box(_it('No smoking', '2026-12-01', up=True))); a.yes('No countdowns here yet' not in a.text() and 'No smoking' in a.text(), 'it says there is nothing')


def a_repeat_from_long_ago_still_comes_round(a):
    "A weekly one that began over eleven years ago stood still in the past."
    a.open(_box(_it('Club', '2010-01-05', rep='w'))); a.yes('Today' in a.text(), 'a weekly one from 2010 is not on its Tuesday')


def a_long_wait_fits_the_big_card(a):
    "360 days and its clock ran into the drawing beside it."
    for w in (375, 402):
        for day in ('2026-12-29', '2027-02-23', '2027-12-10', '2045-06-01'):
            a.open(_box(_it('Zoo', day)), w=w, h=830)
            a.yes(a.js("(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), i = document.createRange(); i.selectNodeContents(document.querySelector('#next-dig small')); const t = i.getBoundingClientRect(), p = r('.cd-next .art svg'); return t.right <= innerWidth - 12 && (t.left >= p.right || t.right <= p.left || t.top >= p.bottom || t.bottom <= p.top); })()"), f'{day} on {w} points: the clock runs into the drawing or off the card')


def counting_up_stays_on_when_an_idea_is_tapped(a):
    "Days since, then Anniversary, turned counting up off and saved a countdown to the next one."
    a.open(); a.tap(css='[data-qup]'); a.tap(css='#e-quick [data-q="4"]'); _date(a, '2020-06-01'); a.tap(css='#e-save')
    got = a.saved['countdown:v1']['items'][0]; a.yes(got.get('up') and not got.get('rep'), 'it was not saved as days since'); a.yes('days since' in a.text(), 'the days since are not shown')
    a.open(); a.tap(css='[data-qup]'); a.tap(css='#e-quick [data-q="3"]'); a.tap(css='#e-save'); a.yes('25 Dec' in a.text() and 'days since' not in a.text(), 'Christmas is not a countdown')


def a_christmas_on_the_guessed_day_is_put_right(a):
    "A Christmas saved with the old button, a week from that day, stayed there for good."
    old = dict(ic='fir', rep='y'); a.open(_box(_it('Christmas', '2026-12-08', **old))); a.yes('25 Dec' in a.text(), 'it is still on the day that was guessed')
    for day, made in (('2027-01-07', '2026-12-31T09:00'), ('2026-12-24', '2026-12-01T09:00')):
        a.open(_box(_it('Christmas', day, **{**old, 'made': _ms(made)}))); a.yes('25 Dec' not in a.text(), f'a day that was picked, {day}, was changed')


def after_midnight_it_is_on_now(a):
    "At half past midnight something from 23:00 said Today over Yesterday, 23:00."
    a.open(_box(_it('Night feed', '2026-12-14T23:00', rep='w')), at='2026-12-15T00:30'); a.yes('Yesterday, 23:00' in a.text() and 'Now' in a.text() and 'Today' not in a.text(), 'it says today and yesterday at once')


def _add(a, name, day):
    a.tap(css='#d-add'); a.page.locator('#e-name').fill(name); a.wait(100); _date(a, day); a.tap(css='#e-save', wait=1500)


def a_half_typed_one_waits(a):
    "A countdown half typed when the phone rang was gone on coming back."
    a.open(); a.tap(css='#d-add'); a.type('School play', css='#e-name'); _date(a, '2027-01-04'); a.reopen()
    a.yes(a.count('#sh-ed') and a.js("document.querySelector('#e-name').value + document.querySelector('#e-date').value") == 'School play2027-01-04', 'what was typed is not there any more')
    a.tap(css='#e-save'); a.yes('4 Jan 2027' in a.text(), 'it cannot be saved then'); a.reopen(); a.yes(not a.count('#sh-ed') and len(a.saved['countdown:v1']['items']) == 1, 'the sheet comes back after it was saved')
    a.tap(css='#d-add'); a.type('Never mind', css='#e-name'); a.tap(css='#e-cancel'); a.reopen(); a.yes(not a.count('#sh-ed'), 'the sheet comes back after Cancel')
    _open(a, 'School play'); a.tap('Edit'); a.type(' two', css='#e-name'); a.reopen(); a.yes(a.count('#sh-ed') and a.js("document.querySelector('#e-t').textContent") == 'Edit', 'a change half made is lost')
    a.tap(css='#e-save'); a.yes(len(a.saved['countdown:v1']['items']) == 1 and 'two' in a.saved['countdown:v1']['items'][0]['n'], 'the change was saved as a second one')


def the_name_picks_the_picture(a):
    "Everything typed by hand got the same calendar for a picture, and a birthday typed out did not come round again."
    a.open(); _add(a, 'Mum’s birthday', '2027-03-04'); _add(a, 'Dentist', '2027-01-02'); _add(a, 'Flight to Rome', '2027-01-09'); _add(a, 'Birthday party', '2027-01-10')
    got = {i['n']: (i['ic'], i['rep']) for i in a.saved['countdown:v1']['items']}
    a.yes(got == {'Mum’s birthday': ('gift', 'y'), 'Dentist': ('calendar', ''), 'Flight to Rome': ('luggage', ''), 'Birthday party': ('gift', '')}, f'they were saved as {got}')
    a.tap(css='#d-add'); a.tap(css='#e-ic [data-i="heart"]'); a.tap(css='#e-rep [data-v="m"]'); a.type('Dad’s birthday', css='#e-name'); _date(a, '2027-02-02'); a.tap(css='#e-save')
    i = a.saved['countdown:v1']['items'][-1]; a.yes((i['ic'], i['rep']) == ('heart', 'm'), 'the name changed what was picked by hand')


def a_new_one_is_shown_and_the_plus_stays_free(a):
    "A message lay over the + button after each save, and one added while on Gone was nowhere to be seen."
    a.open(_box(_it('Old', '2026-12-01'), _it('Zoo', '2026-12-20'))); a.tap(css='#d-seg [data-v="past"]'); _add(a, 'Rome', '2027-01-09')
    a.yes('Rome' in a.js("document.querySelector('#list').innerText"), 'the new one is not on the screen'); a.yes(a.js("(() => { const r = document.querySelector('#d-add').getBoundingClientRect(); return !!document.elementFromPoint(r.x + 26, r.y + 26).closest('#d-add'); })()"), 'something lies over the + button')


def the_minute_does_not_draw_the_list_again(a):
    "Every minute the whole list was drawn again: the pictures blinked and a row pulled aside shut."
    a.open(_box(_it('Zoo', '2026-12-26'), _it('Rome', '2027-01-09'))); a.js("(window.__row = document.querySelector('#list .cd-row'), window.__art = document.querySelector('#next .art svg'), 1)"); a.wait(61000)
    a.yes(a.js("__row.isConnected && __art.isConnected"), 'the rows were drawn anew')


def the_calendar_counts_to_the_day_tapped(a):
    "Tapping a later bin day in the calendar said the days to the next one."
    a.open(_box(_it('Bins', '2026-12-17', rep='w'))); a.tap(css='#h-cal'); a.tap(css='[data-day="2026-12-31"]'); t = a.js("document.querySelector('#c-list').innerText")
    a.yes('16' in t and '31 Dec' in t, 'it says ' + t.replace('\n', ' ')); a.tap(css='#c-next'); a.tap(css='[data-day="2027-01-07"]'); a.yes('23' in a.js("document.querySelector('#c-list').innerText"), 'the next month is wrong')


def the_day_itself_says_what_comes_after(a):
    "On the day the page was one word on an empty screen, with paper falling each time it was opened."
    a.open(_box(_it('Ella', '2019-12-15', rep='y', born=2019), _it('Show', '2026-12-15'))); _open(a, 'Ella'); a.yes('Next time: 15 December 2027, in 365 days.' in a.text(), 'it does not say when it comes round again')
    a.yes('Turns 7' in a.text(), 'it says Today twice'); a.yes(not a.count('canvas'), 'paper falls'); a.tap(css='#o-back'); _open(a, 'Show'); a.yes('You counted down 14 days to this.' in a.text(), 'it does not say how long the wait was')


def a_far_day_fits(a):
    "A day in 2999 ran off the big card and out of its box."
    a.open(_box(_it('Far', '2999-01-01')), w=375, h=667)
    a.yes(a.js("Math.max(...[...document.querySelectorAll('#next-dig *')].map((e) => e.getBoundingClientRect().right)) <= innerWidth - 12"), 'it runs off the card')
    a.yes(a.js("(() => { const d = document.querySelector('#next-dig small').getBoundingClientRect(), p = document.querySelector('.cd-next .art svg').getBoundingClientRect(); return d.top >= p.bottom || d.left >= p.right || d.right <= p.left; })()"), 'its words lie on the drawing'); _open(a, 'Far'); a.wait(3000)
    a.yes(a.js("document.querySelector('#o-ic').offsetWidth") < 120, 'it is drawn as if the day were here')
    a.yes(a.js("(() => { const b = document.querySelector('#o-tick b'), r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().width <= b.parentNode.getBoundingClientRect().width; })()"), 'the days run out of their box')


def counting_up_asks_what_from(a):
    "Days since still asked what you are counting down to, and its boxes had no names for VoiceOver."
    a.open(); a.tap(css='[data-qup]'); t = a.text(); a.yes('What are you counting from?' in t and 'counting down to?' not in t and 'smoking' not in a.js("document.querySelector('#e-name').placeholder"), 'it asks the wrong thing')
    a.yes(a.js("['#e-date', '#e-time', '#e-born', '#e-note'].every((s) => document.querySelector(s).getAttribute('aria-label'))"), 'a box has no name')


def no_grey_title_on_the_coloured_top(a):
    "With no photo behind the next one, the put-away title Countdowns came back grey on its colour."
    for c in ('#2a9df4', '#f5b301', '#5f6b7a'):
        a.open(_box(_it('Nana', '2026-12-25', c=c, ic='gift'))); a.wait(500)
        s = a.js("(() => { const h = document.querySelector('#home .cd-top h1'), s = getComputedStyle(h); return [s.opacity, s.color]; })()")
        a.yes(s[0] == '0' and s[1] in ('rgba(0, 0, 0, 0)', 'transparent'), f'on {c} the title is there: {s}')
    a.open(_box(_it('Lisbon', '2026-12-25', c='#f5b301', ic='luggage'))); a.wait(500)
    a.yes(a.js("getComputedStyle(document.querySelector('.cd-next h2')).color") == 'rgb(255, 255, 255)', 'words on a photo are not white')
