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
