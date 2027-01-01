import datetime
_ms = lambda s: int(datetime.datetime.fromisoformat(s + '+00:00').timestamp() * 1000)  # December: London is on GMT
_n = [0]


def _ev(k, t, **o):
    _n[0] += 1
    return {'id': f'e{_n[0]}', 'k': k, 't': _ms(t), **o}


def _open(a, ev=(), run=None, us=False, at='2026-12-15T09:41', born='2026-11-20', **set_):
    a.open({'baby:v1': {'baby': {'name': 'Mia', 'born': born, 'sex': None}, 'ev': list(ev), 'run': run or {}, 'set': {'vol': 'oz' if us else 'ml', 'wt': 'lb', 'tf': us, 'night': False, **set_}, 'firsts': []}}, us=us, at=at)


def _put(a, css, v): a.page.locator(css).fill(v); a.wait(200)
def _words(a, css): return a.page.locator(css).inner_text().replace('\u00a0', ' ')
def _kept(a): return a.saved['baby:v1']


def an_average_counts_only_days_that_were_logged(a):
    "Two days in, Insights said 0 feeds a day: every sum was shared out over six days."
    day = lambda d, n: [_ev('bottle', f'2026-12-{d}T{h:02d}:10', ml=90, what='formula') for h in range(1, 1 + n)]
    _open(a, day(13, 8) + day(14, 6) + [_ev('nappy', '2026-12-14T08:00', what='wet', c='')])
    a.tap(css='#home [data-ins]:not(.ui-navbtn)'); t = _words(a, '#in-figs')
    a.yes('Feeds a day\n7\n' in t and 'About 630 ml' in t, f'8 feeds and 6 feeds are 7 a day: {t!r}')
    a.yes(_words(a, '#in-feed-s') == 'About 7 a day', 'the feeds chart gives another average')


def the_first_day_is_called_yesterday_and_no_average(a):
    "Somebody who began last night read that their baby had 0 feeds a day."
    _open(a, [_ev('bottle', '2026-12-14T18:00', ml=90, what='formula'), _ev('bottle', '2026-12-14T21:00', ml=90, what='formula')])
    a.tap(css='#home [data-ins]:not(.ui-navbtn)'); t = _words(a, '#in-figs')
    a.yes('Feeds yesterday\n2\n180 ml from bottles' in t, f'yesterday was 2 feeds and 180 ml: {t!r}')


def the_last_feed_is_never_called_the_next(a):
    "Under Next feed stood the time of the feed that was over."
    _open(a, [_ev('bottle', '2026-12-15T07:36', ml=90, what='formula')])
    t = _words(a, '#next'); a.yes('Next feed' not in t and 'Since last feed\n2h 05m' in t and 'At 07:36' in t, f'one feed so far says {t!r}')


def a_feed_timer_left_on_all_night_is_asked_about(a):
    "A timer nobody stopped was saved as a feed of 24 hours."
    _open(a); a.tap(css='[data-tile=feed]'); a.tap(css='[data-side=R]'); a.days(1)
    a.tap(css='[data-tile=feed]'); a.tap(css='#fd-save')
    a.yes(not _kept(a)['ev'], 'a feed of 24 hours was saved with no question')
    a.yes(a.count('#fd-mr') == 1, 'no box to say how long it really was')
    _put(a, '#fd-mr', '14'); a.tap(css='#fd-save'); e = _kept(a)['ev']
    a.yes(len(e) == 1 and e[0]['r'] == 14 * 60000 and not _kept(a)['run'], 'the 14 minutes typed in were not what was saved')


def a_running_feed_can_be_thrown_away(a):
    "A feed timer started by mistake could only be saved."
    _open(a); a.tap(css='[data-tile=feed]'); a.tap(css='[data-side=L]'); a.tap('Throw it away')
    a.yes(not _kept(a)['run'] and not _kept(a)['ev'], 'the timer is still there')
    a.tap('Undo'); a.yes(_kept(a)['run'].get('breast', {}).get('on') == 'L', 'Undo did not bring the timer back')


def nobody_feeds_for_999_minutes(a):
    "999 minutes on one side was saved."
    _open(a); a.tap(css='[data-tile=feed]'); a.tap(css='#fd-manual'); _put(a, '#fd-ml', '999'); a.tap(css='#fd-save')
    a.yes(not _kept(a)['ev'], '999 minutes were saved')


def last_night_typed_after_midnight_is_yesterday(a):
    "At ten past midnight, a feed at 23:30 was saved for tonight and could not be found."
    _open(a, at='2026-12-15T00:10'); a.tap(css='[data-tile=feed]'); a.tap(css='#fd-kind [data-v=bottle]'); _put(a, '#fd-when', '2026-12-15T23:30'); a.tap(css='#fd-save')
    a.yes(_kept(a)['ev'][0]['t'] == _ms('2026-12-14T23:30'), 'the feed is kept at a time still to come'); a.yes('for yesterday at 23:30' in a.text(), 'it does not say which day it went to')


def a_time_still_to_come_is_turned_down(a):
    "A nappy at 15:00 was saved at 09:41."
    _open(a); a.tap(css='[data-tile=nappy]'); _put(a, '#np-when', '2026-12-15T15:00'); a.tap(css='[data-np=wet]')
    a.yes(not _kept(a)['ev'], 'a nappy that has not been yet was saved')


def a_feed_saved_ahead_before_can_be_reached(a):
    "A feed saved for tomorrow by the page from before held the tile, and no arrow led to it."
    _open(a, [_ev('bottle', '2026-12-16T03:00', ml=90, what='formula')])
    a.yes('Just now' not in _words(a, '#tiles'), 'a feed that has not been is called Just now')
    a.yes(not a.js("document.querySelector('#d-next').disabled"), 'no way to the day it is on')


def a_feed_and_a_sleep_can_be_deleted_where_they_open(a):
    "Only a swipe that nothing points to could delete a feed or a sleep."
    _open(a, [_ev('bottle', '2026-12-15T07:00', ml=90, what='formula'), _ev('sleep', '2026-12-15T05:00', end=_ms('2026-12-15T06:00'))])
    a.tap(css='#list .bb-ev', nth=0); a.tap(css='#fd-del'); a.tap(css='#list .bb-ev', nth=0); a.tap(css='#sl-del')
    a.yes(not _kept(a)['ev'], 'they are still there'); a.tap('Undo'); a.yes(len(_kept(a)['ev']) == 1, 'Undo did not bring the sleep back')


def sleeps_that_overlap_count_once(a):
    "12:00 to 14:00 and 13:00 to 15:00 came to four hours."
    _open(a, [_ev('sleep', '2026-12-15T02:00', end=_ms('2026-12-15T04:00')), _ev('sleep', '2026-12-15T03:00', end=_ms('2026-12-15T05:00'))])
    a.yes('3h 00m asleep' in _words(a, '#figs'), f'the day says {_words(a, "#figs")!r}')


def saving_a_sleep_over_another_says_so(a):
    "A sleep typed in over one that was there already said nothing."
    _open(a, [_ev('sleep', '2026-12-15T08:00', end=_ms('2026-12-15T09:00'))]); a.tap(css='[data-tile=more]'); a.tap('Past sleep', wait=1200)
    a.tap(css='#sl-save'); a.yes('overlaps the one from 08:00' in a.text(), 'nothing says that it overlaps')


def length_and_head_are_in_inches_with_pounds(a):
    "Length typed in inches came back in centimetres."
    _open(a, [_ev('grow', '2026-12-01T09:00', kg=4, cm=55.9, head=38), _ev('grow', '2026-12-14T09:00', kg=5, cm=58.4, head=39)], us=True)
    a.tap(css='#home [data-ins]:not(.ui-navbtn)'); a.tap(css='#in-gr-open'); a.tap('Length'); t = a.page.locator('#gr-body').text_content()
    a.yes('23 in' in t and '+1 in in 13 days' in t and ' cm' not in t, f'length says {t[:120]!r}')
    top = a.js("Math.max(...[...document.querySelectorAll('.bb-gchart text')].map((x) => parseFloat(x.textContent) || 0))"); a.yes(top < 40, f'the chart goes up to {top}, which is centimetres')


def sixteen_ounces_are_a_pound(a):
    "13 lb 15.8 oz was written 13 lb 16 oz."
    _open(a, [_ev('grow', '2026-12-13T09:00', kg=13 * 16 / 35.274, cm=0, head=0), _ev('grow', '2026-12-14T09:00', kg=223.8 / 35.274, cm=0, head=0)])
    a.tap(css='#home [data-ins]:not(.ui-navbtn)'); a.tap(css='#in-gr-open'); t = a.text()
    a.yes('14 lb 0 oz' in t and '+1 lb 0 oz in 1 day' in t and '16 oz' not in t, f'it says {t[-300:]!r}')


def a_fever_says_who_to_call_right_under_the_number(a):
    "The words about a fever came up under the keyboard, and the note after saving gave no number."
    _open(a); a.tap(css='[data-tile=more]'); a.tap('Temperature', wait=1200); a.type('38,4', css='#lg-a')
    a.yes(a.js("document.querySelector('#lg-warn').getBoundingClientRect().top < document.querySelector('#lg-when').getBoundingClientRect().top"), 'the warning is below the time')
    a.tap(css='#lg-save', wait=1500); a.yes('call 111 now' in _words(a, '.ui-toast'), f'the note says {_words(a, ".ui-toast")!r}')


def a_low_temperature_says_to_check_again(a):
    "After 35.5 °C was saved the note left out checking again and 999."
    _open(a); a.tap(css='[data-tile=more]'); a.tap('Temperature', wait=1200); a.type('35.5', css='#lg-a'); a.tap(css='#lg-save', wait=1500)
    a.yes('Check twice more' in _words(a, '.ui-toast') and '999' in _words(a, '.ui-toast'), f'the note says {_words(a, ".ui-toast")!r}')


def a_sleep_stopped_at_once_is_dropped(a):
    "Woke up now, seconds after a tap by mistake, was refused and the sleep went on."
    _open(a); a.tap(css='[data-tile=sleep]'); a.tap(css='[data-tile=sleep]'); a.tap('Woke up now')
    a.yes(not _kept(a)['run'] and not _kept(a)['ev'], 'the sleep goes on')


def a_sleep_started_by_mistake_can_be_taken_away(a):
    "Once the Undo had gone, a sleep that never was could not be dropped."
    _open(a, run={'sleep': {'t': _ms('2026-12-15T08:00')}}); a.tap(css='[data-tile=sleep]'); a.tap('Not asleep')
    a.yes(not _kept(a)['run'] and not _kept(a)['ev'], 'the sleep goes on'); a.tap('Undo'); a.yes(_kept(a)['run'].get('sleep', {}).get('t') == _ms('2026-12-15T08:00'), 'Undo lost the time it began')


def the_nappy_chart_says_what_its_colours_are(a):
    "Two colours and no key: dirty nappies were in the green of wet ones."
    _open(a, [_ev('nappy', '2026-12-14T08:00', what='dirty', c=''), _ev('nappy', '2026-12-14T09:00', what='wet', c=''), _ev('nappy', '2026-12-14T10:00', what='both', c='')])
    a.tap(css='#home [data-ins]:not(.ui-navbtn)')
    a.yes(a.js("document.querySelectorAll('#in-nap em').length") == 3, 'wet, both and dirty are not three parts')
    a.yes(a.js("[...document.querySelector('#in-nap').parentNode.querySelectorAll('.bb-legend span')].map((x) => x.textContent).join()") == 'Wet,Both,Dirty', 'no key')


def a_tile_keeps_its_name_in_place_when_a_sleep_starts(a):
    "The word on the sleep tile dropped a line as the sleep started."
    _open(a); top = lambda: a.js("document.querySelector('[data-tile=sleep] b').getBoundingClientRect().top"); was = top(); a.tap(css='[data-tile=sleep]')
    a.yes(abs(top() - was) < 1, f'the name moved from {was} to {top()}')


def the_day_slides_the_way_the_arrow_points(a):
    "Changing day swapped everything in one frame."
    _open(a); a.tap(css='#d-prev'); a.yes(a.count('#d-pane.from-l') == 1, 'the day before does not come from the left'); a.tap(css='#d-next'); a.yes(a.count('#d-pane.from-r') == 1, 'the day after does not come from the right')


def an_american_reads_diaper_and_doctor(a):
    "An American parent read nappy, red book, GP, health visitor and call 111."
    _open(a, [_ev('nappy', '2026-12-15T07:36', what='wet', c='')], us=True)
    seen = a.text(); a.yes('Diaper' in seen and '7:36 am' in seen, f'the first screen: {seen[:300]!r}')
    a.tap(css='[data-tile=nappy]'); a.tap(css='[data-c=red]'); seen += a.text(); a.tap(css='#np-cancel'); a.tap(css='#home [data-ins]:not(.ui-navbtn)'); seen += a.text(); a.tap(css='#in-gr-open'); seen += a.text(); a.tap(css='#grow [data-back]'); a.tap(css='#ins [data-back]')
    a.js("document.querySelector('#home [data-settings]').click()"); a.wait(900); seen += a.text()
    left = [w for w in ('nappy', 'Nappy', 'nappies', 'Nappies', 'GP', 'health visitor', 'red book', '111', '999') if w in seen]; a.yes(not left, f'it still says {left}')


def a_word_in_a_number_box_is_not_nought(a):
    "Pumping with abc typed on the right was saved as nothing from the right."
    _open(a); a.tap(css='[data-tile=pump]', wait=1200); _put(a, '#lg-a', '80'); _put(a, '#lg-b', 'abc'); a.tap(css='#lg-save'); a.yes(not _kept(a)['ev'], 'it was saved')


def ounces_add_up_to_what_each_bottle_says(a):
    "Eight bottles of 3 oz came to 24.1 oz: each was kept in whole ml and the sum showed it."
    _open(a, [_ev('bottle', f'2026-12-15T0{h}:10', ml=89, what='formula') for h in range(1, 9)], us=True)
    a.yes('(24 oz)' in _words(a, '#figs'), f'the day says {_words(a, "#figs")}')
    _open(a, [_ev('bottle', f'2026-12-15T0{h}:10', ml=89, what='formula') for h in range(1, 9)]); a.yes('(712 ml)' in _words(a, '#figs'), f'in ml it says {_words(a, "#figs")}')


def two_days_with_nothing_logged_are_not_two_days_awake(a):
    "After two days away it said Awake 49h 31m and It has been 49h 01m since a feed."
    ev = [_ev('bottle', f'2026-12-12T{h:02d}:00', ml=90, what='formula') for h in (1, 4, 7, 10)] + [_ev('sleep', f'2026-12-12T{h:02d}:30', end=_ms(f'2026-12-12T{h + 1:02d}:30')) for h in (1, 4, 7, 10)]
    _open(a, ev, at='2026-12-14T12:00'); t = _words(a, '#next'); a.yes('Last feed\n2 days ago' in t and 'Last sleep\n2 days ago' in t and 'Awake' not in t and 'Around now' not in t, f'coming up says {t!r}')
    t = _words(a, '#tiles'); a.yes('2 days ago, 90 ml formula' in t and '49h' not in t and '48h' not in t, f'the tiles say {t!r}')
    _open(a, ev, at='2026-12-12T23:00'); t = _words(a, '#next'); a.yes('It has been 13h 00m' in t, f'13 hours are still counted: {t!r}')


def a_medicine_says_how_much_and_when_it_was_last_given(a):
    "How much was given was typed in and never shown again, and the name was typed anew every day."
    _open(a, [_ev('med', '2026-12-15T05:41', name='Calpol', note='2.5 ml'), _ev('med', '2026-12-14T08:00', name='Vitamin D drops', note='')])
    a.yes('Calpol, 2.5 ml' in _words(a, '#list'), 'the list leaves out how much')
    a.tap(css='[data-tile=more]'); a.tap('Medicine', wait=1200); a.tap(css='#lg-meds button', nth=0); t = _words(a, '#lg-last')
    a.yes('4h 00m ago, at 05:41: 2.5 ml' in t, f'it says {t!r}'); a.yes(a.js("document.querySelector('#lg-b').value") == '', 'the amount was filled in: it must be read off the label')
    a.tap(css='#lg-save'); a.yes(len(_kept(a)['ev']) == 3 and _kept(a)['ev'][-1]['name'] == 'Calpol', 'one tap on the name did not log it')


def a_little_while_ago_is_one_tap(a):
    "A nappy changed a quarter of an hour ago, or a baby already asleep, needed the time wheel."
    _open(a); a.tap(css='[data-tile=nappy]'); a.tap(css='#np-ago [data-ago="15"]'); a.tap(css='[data-np=wet]'); a.yes(_kept(a)['ev'][0]['t'] == _ms('2026-12-15T09:26'), 'the nappy is not at 09:26')
    a.tap(css='[data-tile=sleep]'); a.tap(css='[data-tile=sleep]'); a.tap(css='#sl-ago [data-ago="30"]'); a.tap(css='#sl-save'); a.yes(_kept(a)['run']['sleep']['t'] == _ms('2026-12-15T09:11'), 'the sleep does not begin at 09:11')
    _open(a, at='2026-12-15T00:10'); a.tap(css='[data-tile=nappy]'); a.tap(css='#np-ago [data-ago="30"]'); a.tap(css='[data-np=wet]'); a.yes(_kept(a)['ev'][0]['t'] == _ms('2026-12-14T23:40'), 'past midnight it is not yesterday at 23:40'); a.yes(_words(a, '#d-lab') == 'Yesterday' and 'today' not in _words(a, '.ui-toast'), 'the list does not show where it went')


def what_was_just_logged_can_be_undone(a):
    "A wrong tap on Wet, on Save or on Woke up now had to be looked for in the list and deleted."
    _open(a, [_ev('nappy', '2026-12-15T07:00', what='wet', c='')]); a.tap(css='[data-tile=nappy]'); a.tap(css='[data-np=dirty]'); a.yes('2 today' in _words(a, '.ui-toast'), 'it does not say how many that makes')
    a.tap('Undo'); a.yes(len(_kept(a)['ev']) == 1, 'the nappy is still there')
    _open(a, run={'sleep': {'t': _ms('2026-12-15T08:00')}}); a.tap(css='[data-tile=sleep]'); a.tap('Woke up now'); a.tap('Undo'); a.yes(not _kept(a)['ev'] and _kept(a)['run'].get('sleep', {}).get('t') == _ms('2026-12-15T08:00'), 'the sleep does not go on')
    _open(a, run={'breast': {'t': _ms('2026-12-15T09:30'), 'l': 0, 'r': 0, 'on': 'L', 'since': _ms('2026-12-15T09:30'), 'last': 'L'}}); a.tap(css='[data-tile=feed]'); a.tap(css='#fd-save'); a.tap('Undo')
    r = _kept(a)['run'].get('breast', {}); a.yes(not _kept(a)['ev'] and r.get('on') == 'L' and r['l'] == 0 and r['since'] == _ms('2026-12-15T09:30'), f'the timer does not go on as it was: {r}')


def a_feed_that_is_going_on_is_not_the_next(a):
    "With a feed being timed, Coming up still said Log a feed to start."
    _open(a, run={'breast': {'t': _ms('2026-12-15T09:29'), 'l': 0, 'r': 0, 'on': 'L', 'since': _ms('2026-12-15T09:29'), 'last': 'L'}}); t = _words(a, '#next'); a.yes('Feeding\n12 min\nSince 09:29' in t, f'it says {t!r}')


def each_nappy_is_counted_once(a):
    "One wet and one of both read 2 nappies (2 wet, 1 dirty), which is three."
    _open(a, [_ev('nappy', '2026-12-15T07:00', what='wet', c=''), _ev('nappy', '2026-12-15T08:00', what='both', c='')]); a.yes('2 nappies (1 wet, 1 both)' in _words(a, '#figs'), f'the day says {_words(a, "#figs")!r}')


def sleep_is_told_apart_by_night_and_day(a):
    "Insights gave all sleep as one figure in tenths of an hour, 6.5h, and never how the nights go."
    _open(a, [_ev('sleep', f'2026-12-{d}T{f}', end=_ms(f'2026-12-{d}T{t}')) for d in (13, 14) for f, t in (('01:00', '04:00'), ('06:30', '07:30'), ('13:00', '14:00'), ('20:00', '22:00'))])
    a.tap(css='#home [data-ins]:not(.ui-navbtn)'); t = _words(a, '#in-sl-p'); a.yes(t == 'About 5h 30m at night and 1h 30m in the day.', f'it says {t!r}'); a.yes(_words(a, '#in-sleep-s') == 'About 7h 00m a day', 'the sum of the two is another')


def a_sleep_nobody_ended_asks_when_they_woke(a):
    "A sleep left on for 20 hours offered Woke up now, turned it down, and its note lay over Not asleep."
    _open(a, run={'sleep': {'t': _ms('2026-12-14T13:41')}}); a.tap(css='[data-tile=sleep]')
    a.yes('When did they wake up?' in _words(a, '#sl-cap') and a.count('#sl-stop') == 0, 'it does not ask'); a.tap(css='#sl-save'); a.yes(not _kept(a)['ev'] and a.count('.ui-toast.is-open') == 0, 'saved, or a note lies over the button')
    _put(a, '#sl-to', '2026-12-14T15:11'); a.tap(css='#sl-save'); e = _kept(a)['ev']; a.yes(len(e) == 1 and e[0]['end'] - e[0]['t'] == 90 * 60000 and not _kept(a)['run'], 'the time typed in was not kept')


def a_weight_no_baby_has_is_not_taken(a):
    "999999999 as a weight was kept, and Insights never opened again: its chart drew a line for every ten kilos (the \"try to break it\" test, 1 January 2027)."
    _open(a, [_ev('grow', '2026-12-10T09:00', kg=999999999, cm=0, head=0), _ev('grow', '2026-12-12T09:00', kg=5.2, cm=0, head=0)])
    a.tap(css='#home [data-ins]:not(.ui-navbtn)'); a.yes('Growth' in _words(a, '#ins'), 'Insights does not open over a weight kept earlier')
    n = a.js("() => document.querySelectorAll('#ins line').length"); a.yes(n < 60, f'{n} lines in its charts')
