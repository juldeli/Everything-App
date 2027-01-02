import datetime


def _ms(t): return int(datetime.datetime.fromisoformat(t).timestamp() * 1000)


def _book(title='Emma', status='reading', page=50, pages=300, **more):
    b = {'id': title.lower(), 'title': title, 'author': 'Jane Austen', 'pages': pages, 'status': status, 'page': page, 'rating': 0, 'added': _ms('2026-11-01T10:00'), 'done': '', 'started': '2026-12-10', 'sessions': [], 'quotes': [], 'note': '', 'lists': []}
    if status == 'reading' and page: b['sessions'] = [{'t': _ms('2026-12-14T20:00'), 'mins': 0, 'from': 0, 'to': page}]
    b.update(more); return b


def _with(*books, **more): return {'books:v1': {'books': list(books), 'goal': 12, 'shelf': 'reading', **more}}


def _kept(a, i=0): return a.saved['books:v1']['books'][i]


def _page(a, v):
    a.tap(css='#now-n'); a.js("document.querySelector('#u-pg').value=''"); a.type(v, css='#u-pg'); a.tap(css='#u-save')


def _pages30(a):
    a.tap(css='#lib [data-tab=st]'); t = a.js("document.querySelector('#st-p-s').innerText"); a.tap(css='#st [data-tab=lib]'); return t


def a_page_past_the_end_never_finishes_the_book(a):
    "A slip of the finger, 580 in a book of 300 pages, was cut down to 300 and finished the book."
    a.open(_with(_book())); _page(a, 580); b = _kept(a)
    a.yes(b['status'] == 'reading' and b['page'] == 50, f"580 typed in a 300 page book left it {b['status']} on page {b['page']}")
    a.yes('300 pages' in a.text(), 'nothing says how many pages the book has')


def an_empty_page_box_is_not_page_nought(a):
    "Save with the box empty put the book back to page 0."
    a.open(_with(_book())); a.tap(css='#now-n'); a.js("document.querySelector('#u-pg').value=''"); a.tap(css='#u-save')
    a.yes(a.count('#upd.is-open') == 1, 'an empty box was taken as a page')


def finishing_with_the_plus_can_be_undone(a):
    "One tap of + on page 290 of 300 finished the book, and nothing took it back."
    a.open(_with(_book(page=290))); a.tap(css='#now [data-d="10"]'); a.tap('Undo'); b = _kept(a)
    a.yes((b['status'], b['page'], b['done'], len(b['sessions'])) == ('reading', 290, '', 1), f"after Undo: {b['status']}, page {b['page']}, finished {b['done']!r}")


def reading_again_keeps_the_first_finish(a):
    "Read again wiped the finish date: the year went from 1 book to none, even when the session was thrown away."
    a.open(_with(_book(status='read', page=300, done='2026-11-20'), shelf='read')); a.tap(css='#grid [data-open]'); a.tap('Read again'); a.tap('Discard')
    b = _kept(a); a.yes(b['status'] == 'read' and b['done'] == '2026-11-20', 'thrown away, yet the book left the Read shelf')
    a.tap('Read again'); a.hours(.5); a.tap(css='#t-stop'); a.type(30, css='#u-pg'); a.tap(css='#u-save'); a.tap(css='#book [data-back]')
    a.yes('1 of 12' in a.text(), 'the first finish is gone from the year')
    b = _kept(a); a.yes(b['status'] == 'reading' and b['page'] == 30, f"the second reading is {b['status']} on page {b['page']}")


def a_running_timer_is_there_again_after_leaving(a):
    "The timer lived in memory only: 25 minutes were gone after the home button."
    a.open(_with(_book())); a.tap(css='#now [data-timer]'); a.now += datetime.timedelta(minutes=24, seconds=12); a.reopen()
    a.yes(a.count('#tm.is-open') == 1, 'no timer after coming back')
    t = a.js("document.querySelector('#t-t').textContent"); a.yes(t.startswith('25:'), f'the timer says {t} after 25 minutes')
    a.tap(css='#t-stop'); a.type(80, css='#u-pg'); a.tap(css='#u-save'); s = _kept(a)['sessions'][-1]
    a.yes((s['mins'], s['from'], s['to']) == (25, 50, 80), f'the session kept is {s}')


def a_timer_left_on_all_night_asks(a):
    "A timer never stopped must not count the night, nor be lost."
    a.open(_with(_book()), at='2026-12-14T22:10'); a.tap(css='#now [data-timer]'); a.now += datetime.timedelta(hours=10); a.reopen()
    a.yes('How long did you read?' in a.text() and '22:10' in a.text(), 'it does not ask how long they read')
    a.type(35, css='#se-m'); a.tap(css='#se-save'); s = _kept(a)['sessions'][-1]
    a.yes(s['mins'] == 35 and s['t'] < _ms('2026-12-15T00:00'), f'kept as {s}')
    a.reopen(); a.yes(a.count('.ui-sheet.is-open') == 0, 'it asks a second time')


def a_wrong_page_put_right_comes_off_the_pages_read(a):
    "250 typed by mistake and put right to 75 stayed 250 in Stats."
    a.open(_with(_book())); _page(a, 250); _page(a, 75)
    t = _pages30(a); a.yes(t == '75 pages', f'Stats says {t} for somebody on page 75')
    a.yes(_kept(a)['sessions'][-1]['to'] == 75, 'the session still says it went to page 250')


def a_session_can_be_changed_and_deleted(a):
    "A reading session could not be opened, changed or deleted."
    a.open(_with(_book())); a.tap(css='#now [data-open]'); a.tap(css='#b-ses .ui-row')
    a.yes(a.count('#se.is-open') == 1, 'a session does not open')
    a.js("document.querySelector('#se-b').value=''"); a.type(40, css='#se-b'); a.tap(css='#se-save'); b = _kept(a)
    a.yes(b['page'] == 40 and b['sessions'][0]['to'] == 40, f"changed to 40, kept as {b['page']}")
    a.tap(css='#b-ses .ui-row'); a.tap(css='#se-del'); a.yes(_kept(a)['sessions'] == [] and _kept(a)['page'] == 0, 'deleted, yet its pages stay')
    a.tap('Undo'); a.yes(len(_kept(a)['sessions']) == 1 and _kept(a)['page'] == 40, 'Undo does not bring it back')


def a_book_can_be_put_on_stopped(a):
    "The Stopped shelf was shown, but no button put a book on it."
    a.open(_with(_book())); a.tap(css='#now [data-open]'); a.tap(css='#b-status [data-st=dnf]')
    a.yes(_kept(a)['status'] == 'dnf' and _kept(a)['page'] == 50, 'the book is not on Stopped with its page')


def what_are_you_reading_adds_a_book_you_are_reading(a):
    "The first book, added under What are you reading?, landed on Want to read."
    a.open(); a.tap(css='#now-add'); a.tap(css='#a-own', wait=1200); a.type('Emma', css='#e-t'); a.type(300, css='#e-p'); a.type(120, css='#e-on'); a.tap(css='#e-save')
    a.yes('Page 120' in a.text() and _kept(a)['status'] == 'reading', 'the book is not under Reading now on page 120')
    a.yes(not _kept(a)['sessions'], 'pages read before they came here count as read today')


def a_first_finish_is_not_behind_schedule(a):
    "Somebody who began on 15 December and finished one book was told they were 10 books behind."
    a.open(); a.tap(css='#now-add'); a.tap(css='#a-own', wait=1200); a.type('Emma', css='#e-t'); a.type(300, css='#e-p'); a.tap(css='#e-status [data-st=reading]'); a.tap(css='#e-save'); a.tap(css='#now-n'); a.tap(css='#u-fin')
    a.yes('behind' not in a.text(), 'the first finished book is met with being behind')


def i_finished_it_counts_the_pages_left(a):
    "I finished it on page 50 of 300 left Stats at 50 pages."
    a.open(_with(_book())); a.tap(css='#now-n'); a.tap(css='#u-fin'); t = _pages30(a); a.yes(t == '300 pages', f'Stats says {t} of a 300 page book finished today')


def a_book_read_before_is_not_todays_reading(a):
    "Adding a book read long ago made today a day of reading and this year's book."
    a.open(_with(_book(sessions=[], page=0), shelf='read')); a.tap(css='#lib .bk-rb[data-add]'); a.tap(css='#a-own', wait=1200); a.type('Persuasion', css='#e-t'); a.tap(css='#e-save')
    a.yes('Read today' not in a.text() and '1 of 12' not in a.text(), 'a book from the past counts as read today')


def a_finish_by_mistake_gives_the_page_back(a):
    "Read tapped by mistake, then Reading: the book stood at page 300 of 300."
    a.open(_with(_book())); a.tap(css='#now [data-open]'); a.tap(css='#b-status [data-st=read]'); a.tap(css='#b-status [data-st=reading]'); b = _kept(a)
    a.yes(b['page'] == 50 and [s['to'] for s in b['sessions']] == [50], f"back to page {b['page']}, sessions {b['sessions']}")


def a_long_session_thrown_away_can_come_back(a):
    "Discard threw 25 minutes away with one tap and no Undo."
    a.open(_with(_book())); a.tap(css='#now [data-timer]'); a.hours(25 / 60); a.tap(css='#t-cancel'); a.tap('Undo')
    a.yes(a.count('#tm.is-open') == 1 and a.js("document.querySelector('#t-t').textContent").startswith('25:'), 'the 25 minutes do not come back')


def the_bar_moves_and_is_not_drawn_again(a):
    "Each tap of + drew the whole home screen again, so the bar jumped."
    a.open(_with(_book())); a.js("window.bar = document.querySelector('#now .bar i')"); a.tap(css='#now [data-d="10"]')
    a.yes(a.js("window.bar.isConnected && window.bar.style.width === '20%'"), 'the bar was put there new, so it cannot move')
    a.yes('Page 60' in a.text() and '20% read' in a.text(), 'the words beside the bar did not follow')


def books_on_a_shelf_stand_on_one_line(a):
    "A book with a short title stood 10 points lower than the two beside it."
    a.open('demo'); a.tap(css='#shelves [data-sh=read]')
    tops = a.js("[...document.querySelectorAll('#grid .bk-cv')].slice(0, 3).map(e => Math.round(e.getBoundingClientRect().top))"); a.yes(len(set(tops)) == 1, f'the first three covers stand at {tops}')


def a_note_is_kept_when_another_book_is_opened_at_once(a):
    "A note typed just before leaving the book's page was lost."
    a.open(_with(_book(), _book('Persuasion', 'want', 0))); a.tap(css='#now [data-open]'); a.js("document.querySelector('#b-note').scrollIntoView()"); a.type('Loved it', css='#b-note'); a.js("(() => { const n = document.querySelector('#b-note'); n.value = 'Loved it all'; n.dispatchEvent(new Event('input')); document.querySelector('#book [data-back]').click(); document.querySelector('#nx [data-open=persuasion]').click(); })()"); a.wait(1200)
    a.yes(_kept(a)['note'] == 'Loved it all', f"the note kept is {_kept(a)['note']!r}"); a.yes(_kept(a, 1)['note'] == '', 'it went to the other book')


def the_first_day_of_reading_is_one_day(a):
    "In the afternoon a book started that day said Reading for 2 days."
    a.open(_with(_book(started='2026-12-15')), at='2026-12-15T18:00'); a.tap(css='#now [data-open]'); a.yes('1 day' in a.js("document.querySelector('#b-log').innerText"), 'a book started today is not on its first day')


def pages_an_hour_counts_timed_reading_only(a):
    "Pages put in by hand were set against the timed minutes, so 30 pages an hour became 270."
    a.open(_with(_book(page=270, sessions=[{'t': _ms('2026-12-13T20:00'), 'mins': 60, 'from': 0, 'to': 30}, {'t': _ms('2026-12-14T20:00'), 'mins': 0, 'from': 30, 'to': 270}]))); a.tap(css='#now [data-open]')
    t = a.js("document.querySelector('#b-stat').innerText"); a.yes('1h' in t.split('read so far')[1], f'30 pages left at 30 pages an hour is not an hour: {t!r}')


def _long_ago(**k): return _book(status='read', page=300, done='2026-03-10', started='2026-02-20', sessions=[{'t': _ms('2026-02-25T20:00'), 'mins': 60, 'from': 0, 'to': 150}, {'t': _ms('2026-03-10T20:00'), 'mins': 60, 'from': 150, 'to': 300}], **k)


def _open_read(a): a.tap(css='#grid [data-open]')


def stopped_keeps_a_finished_books_pages(a):
    "Stopped, tapped on a book finished in March, emptied its sessions and took the finish out of the year."
    for more in ({}, {'was': 290}, {'done': ''}):
        b0 = dict(_long_ago(), **more); a.open(_with(b0, shelf='read')); _open_read(a); a.tap(css='#b-status [data-st=dnf]'); b = _kept(a)
        a.yes([(s['from'], s['to']) for s in b['sessions']] == [(0, 150), (150, 300)], f"{more}: sessions now {b['sessions']}")
        a.yes([e['done'] for e in b['past']] == [b0['done']], f'{more}: the finish is gone')
        a.tap(css='#b-status [data-st=read]'); b = _kept(a); a.yes((b['done'], b['page'], b['past']) == (b0['done'], 300, []), f"{more}: back on Read it says {b['done']!r}, {b['past']}")


def off_read_and_back_is_one_finish(a):
    "Want to read by mistake, then Read: the book counted twice this year, once in March and once today."
    a.open(_with(_long_ago(), shelf='read')); _open_read(a)
    for st in ('want', 'reading', 'dnf'):
        a.tap(css=f'#b-status [data-st={st}]'); a.tap(css='#b-status [data-st=read]'); b = _kept(a)
        a.yes((b['done'], b['started'], b['past'], len(b['sessions'])) == ('2026-03-10', '2026-02-20', [], 2), f"after {st}: finished {b['done']}, before {b['past']}")


def reading_it_again_the_same_day_is_a_second_finish(a):
    "Guards the mend above: pages read since make it a new finish."
    a.open(_with(_long_ago(), shelf='read')); _open_read(a); a.tap(css='#b-status [data-st=reading]'); a.js("document.querySelector('#book [data-back]').click()"); a.wait(700)
    _page(a, 300); b = _kept(a); a.yes(b['status'] == 'read' and b['done'] > '2026-03-10' and [e['done'] for e in b['past']] == ['2026-03-10'], f"kept as {b['done']}, {b['past']}")


def a_finish_from_before_gives_the_page_back_too(a):
    "A book finished today and saved without the page it was on went back to page 0."
    a.open(_with(_book(status='read', page=300, done='2026-12-15', sessions=[{'t': _ms('2026-12-14T20:00'), 'mins': 60, 'from': 0, 'to': 290}]), shelf='read'), at='2026-12-15T20:00'); _open_read(a)
    a.tap(css='#b-status [data-st=reading]'); b = _kept(a); a.yes(b['page'] == 290 and b['sessions'][0]['to'] == 290, f"back to page {b['page']}")


def a_half_typed_page_is_there_after_a_call(a):
    "A phone call in the middle of typing the page lost it."
    a.open(_with(_book())); a.tap(css='#now-n'); a.js("document.querySelector('#u-pg').value=''"); a.type(72, css='#u-pg'); a.reopen()
    a.yes(a.count('#upd.is-open') == 1 and a.js("document.querySelector('#u-pg').value") == '72', 'the page typed is gone')
    a.tap(css='#u-save'); a.yes(_kept(a)['page'] == 72, 'it does not save'); a.reopen(); a.yes(a.count('.ui-sheet.is-open') == 0, 'the sheet comes back after it was saved')


def a_half_typed_book_and_quote_are_there_after_a_call(a):
    "A new book or a quote half typed was lost on leaving."
    a.open(); a.tap(css='#now-add'); a.tap(css='#a-own', wait=1200); a.type('Emma', css='#e-t'); a.type(300, css='#e-p'); a.tap(css='#e-status [data-st=read]'); a.reopen()
    a.yes(a.count('#ed.is-open') == 1 and a.js("document.querySelector('#e-p').value") == '300' and a.count('#e-status [data-st=read].on') == 1, 'the new book is gone')
    a.tap(css='#e-cancel'); a.reopen(); a.yes(a.count('.ui-sheet.is-open') == 0, 'a cancelled book comes back')
    a.open(_with(_book())); a.tap(css='#now [data-open]'); a.tap(css='#b-qadd', wait=1200); a.type('It is a truth', css='#q-text'); a.reopen()
    a.yes(a.count('#qt.is-open') == 1, 'the quote is gone'); a.tap(css='#q-save'); a.yes(_kept(a)['quotes'][0]['text'] == 'It is a truth', 'the quote is not kept on its book')


def the_page_is_still_asked_after_a_call(a):
    "Leaving between Finish and Save kept the minutes and never asked for the page again."
    a.open(_with(_book())); a.tap(css='#now [data-timer]'); a.hours(.5); a.tap(css='#t-stop', wait=1200); a.reopen()
    a.yes('30m of reading' in a.text(), 'it does not ask which page'); a.js("document.querySelector('#u-pg').value=''"); a.type(80, css='#u-pg'); a.tap(css='#u-save'); s = _kept(a)['sessions']
    a.yes(len(s) == 2 and (s[1]['mins'], s[1]['from'], s[1]['to']) == (30, 50, 80), f'kept as {s}')


def the_page_box_is_ready_to_type_in(a):
    "The main job took a tap more: the page sheet opened with nothing to type in."
    a.open(_with(_book())); a.tap(css='#now-n', wait=1000); a.page.keyboard.type('64'); a.tap(css='#u-save'); a.yes(_kept(a)['page'] == 64, f"typed 64, kept {_kept(a)['page']}")


def a_finished_book_stands_on_the_first_screen(a):
    "The moment a book was finished the first screen went empty, and the stars were three taps away."
    a.open(_with(_book(), _book('Persuasion', 'want', 0, sessions=[], started=''))); a.tap(css='#now-n'); a.tap(css='#u-fin')
    a.yes('Finished today, after 6 days' in a.js("document.querySelector('#now').innerText"), 'nothing says it is finished'); a.tap(css='#now [data-rt="4"]'); a.yes(_kept(a)['rating'] == 4, 'the stars do not count')
    a.days(1); a.yes('Finished yesterday' in a.js("document.querySelector('#now').innerText"), 'gone the next day')
    a.tap(css='#now-next'); a.yes(_kept(a, 1)['status'] == 'reading' and 'Reading now' in a.text(), 'the next book does not start'); a.yes(a.count('#fn-sec') == 0, 'a rated book from yesterday still takes room')


def finished_with_another_on_the_go(a):
    "With two books on the go the finished one was simply gone."
    a.open(_with(_book(), _book('Persuasion', page=20, sessions=[]))); a.tap(css='#now-n'); a.tap(css='#u-fin'); a.yes('Persuasion' in a.js("document.querySelector('#now').innerText"), 'the other book is not up')
    a.tap(css='#fn [data-rt="5"]'); a.yes(_kept(a)['rating'] == 5 and _kept(a, 1)['rating'] == 0, 'the stars went astray'); a.days(9); a.yes(a.count('#fn-sec') == 0, 'still there nine days on')


def reading_past_midnight_belongs_to_the_evening(a):
    "Begun at 23:40 and ended at 00:20, the evening was a missed day."
    a.open(_with(_book()), at='2026-12-15T23:40'); a.tap(css='#now [data-timer]'); a.now += datetime.timedelta(minutes=40); a.reopen(); a.tap(css='#t-stop', wait=1200); s = _kept(a)['sessions'][-1]
    a.yes(s['t'] < _ms('2026-12-16T00:00') and s['mins'] >= 40, f'kept as {s}')


def a_session_can_go_to_another_day(a):
    "Last night's pages, put in this morning, could not be moved to last night."
    a.open(_with(_book(started='2026-12-14', sessions=[{'t': _ms('2026-12-15T08:00'), 'mins': 0, 'from': 0, 'to': 50}]))); a.tap(css='#now [data-open]'); a.tap(css='#b-ses .ui-row')
    a.js("document.querySelector('#se-d').value='2026-12-13'"); a.tap(css='#se-save'); b = _kept(a)
    a.yes(b['sessions'][0]['t'] == _ms('2026-12-13T08:00') and b['started'] == '2026-12-13' and b['page'] == 50, f"kept as {b['sessions']}, started {b['started']}")
    a.tap('Undo'); a.yes(_kept(a)['sessions'][0]['t'] == _ms('2026-12-15T08:00'), 'Undo does not move it back')


def a_timer_pulled_down_at_once_is_nothing(a):
    "Start by mistake, pulled down after three seconds, was a minute of reading and a day in the row."
    a.open(_with(_book())); a.tap(css='#now [data-timer]'); a.js("UI.close('tm')"); a.wait(1200)
    a.yes(len(_kept(a)['sessions']) == 1 and a.count('#upd.is-open') == 0, 'a minute was logged'); a.reopen(); a.yes(a.count('#tm.is-open') == 0, 'the timer is back')


def a_page_gone_back_to_is_up_to_date(a):
    "Back with a swipe, Stats kept the numbers from before."
    a.open(_with(_book(status='read', page=300, done='2026-12-10'), shelf='read')); a.tap(css='#lib [data-tab=st]'); a.js("document.querySelector('#st-high [data-open]').click()"); a.wait(900)
    a.tap(css='#b-rate [data-rt="4"]'); a.js('UI.pop()'); a.wait(900); a.yes('4.0' in a.js("document.querySelector('#st-figs').innerText"), 'the stars given are not in Stats')


def a_cover_is_not_drawn_again(a):
    "A star tapped drew the whole cover anew, and its picture was gone for a frame."
    a.open(_with(_book())); a.js("window.c1 = document.querySelector('#now .bk-cv svg')"); a.tap(css='#now [data-open]'); a.js("window.c2 = document.querySelector('#b-cv svg')"); a.tap(css='#b-rate [data-rt="4"]')
    a.yes(a.js('window.c1.isConnected && window.c2.isConnected'), 'the cover was put there new')


def where_nothing_is_looked_up_no_search_is_offered(a):
    "Under 13 the plus opened a search that could only say it was not available."
    a.open(_with(_book(status='read', page=300, done='2026-12-14'))); a.js('delete window.host.web'); a.tap(css='#now-add', wait=1200)
    a.yes(a.count('#ed.is-open') == 1 and a.count('#add.is-open') == 0, 'the search still opens'); a.yes(a.count('#e-status [data-st=reading].on') == 1, 'the next book is not put on Reading')


def the_bar_is_pulled_to_the_page(a):
    "Ten pages a tap, or a sheet to type in: now the bar itself is pulled to where they are (1 January 2027)."
    a.open(_with(_book())); was = _kept(a)['page']; a.drag('#now .ui-pulls', dx=90); b = _kept(a); a.yes(b['page'] > was + 20 and b['sessions'][-1]['to'] == b['page'], f"{was} to {b['page']}")
    a.tap('Undo'); a.yes(_kept(a)['page'] == was, 'the page did not come back'); a.tap(css='#now .ui-pulls'); a.yes(_kept(a)['page'] == was, 'a touch moved the page')
    a.drag('#now .ui-pulls', dx=600); a.yes(_kept(a)['status'] == 'read', 'pulled to the end, it is not finished')


def two_quick_taps_leave_the_sheet_open(a):
    "The second of two quick taps on \"+ New list\" fell on the dark page behind the sheet and shut it again. Every app's sheets open the same way (2 January 2027)."
    a.open(_with(_book(status='read', page=300, done='2026-12-10'), shelf='read')); l = a.page.locator('#ls-new'); l.scroll_into_view_if_needed(); a.wait(400); b = l.bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    a.page.mouse.click(x, y); a.wait(120); a.page.mouse.click(x, y); a.wait(900)
    a.yes(a.js("!!document.querySelector('.ui-sheet.is-open')"), 'the sheet came and went')
    a.page.mouse.click(x, 40); a.wait(700); a.yes(a.js("!document.querySelector('.ui-sheet.is-open')"), 'a tap beside it later no longer shuts it')
