"""What was mended in the planner on 30 December 2026. See tests/mended.py."""
_SET = "([c,v])=>{const e=document.querySelector(c);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}"
def _put(a, css, v): a.page.evaluate(_SET, [css, v]); a.wait(300)
def _once(title, date, start, mins=30, **k): return {'id': title.replace(' ', ''), 'title': title, 'ic': 'check', 'col': 1, 'date': date, 'start': start, 'mins': mins, 'rep': {'kind': 'once', 'every': 1}, 'done': {}, 'subs': [], 'notes': '', **k}
def _daily(title, date, start, mins=15, **k): return _once(title, date, start, mins, **{'rep': {'kind': 'daily', 'every': 1}, **k})
def _with(*tasks, wake='07:00', sleep='22:30', routines=()): return {'planner:v1': {'tasks': list(tasks), 'set': {'wake': wake, 'sleep': sleep, 'week': 1, 'free': True, 'routine': True}, 'routines': list(routines)}}
def _tasks(a, title): return [t for t in a.saved['planner:v1']['tasks'] if t['title'] == title]
def _row(name): return f'.pl-row:has-text("{name}")'
def _slot(a): a.tap(css='#tl [data-add]'); return a.js("[document.querySelector('#tk-d').value, document.querySelector('#tk-s').value]")

def a_later_time_for_a_daily_task_keeps_the_days_before(a):
    "Changing a daily task on Friday took it, and its ticks, off Wednesday and Thursday."
    a.open(_with(_daily('Stretch', '2026-12-09', '07:00', done={'2026-12-10': 1, '2026-12-11': 1})), at='2026-12-11T06:00')
    a.tap(css='.pl-now .op, ' + _row('Stretch') + ' .bd'); a.yes(a.js("document.querySelector('#tk-d').value") == '2026-12-11', 'the task does not open on the day it was tapped on')
    a.tap(css='#tk-when [data-w=t]'); _put(a, '#tk-s', '09:00'); a.tap(css='#tk-save')
    if a.count('#mn-list [data-mi="1"]'): a.tap(css='#mn-list [data-mi="1"]', wait=1200)
    a.yes('09:00' in a.text(), 'Friday does not have the new time'); a.tap(css='[data-d="2026-12-10"]')
    a.yes('Stretch' in a.text() and '07:00' in a.text(), 'Thursday lost the task that was done on it'); a.yes(a.count('.pl-row.done') == 1, 'Thursday lost its tick')
    a.tap(css='[data-d="2026-12-12"]'); a.yes('09:00' in a.text() and a.count('.pl-row') == 1, 'Saturday does not have the new time once')

def a_change_can_be_for_one_day_only(a):
    "There was no way to plan a lie-in on one day: every change was for every day."
    a.open(_with(_daily('Wake up', '2026-12-09', '07:00')), at='2026-12-11T06:00'); a.tap(css='.pl-now .op'); _put(a, '#tk-s', '09:30'); a.tap(css='#tk-save'); a.tap(css='#mn-list [data-mi="0"]', wait=1200)
    a.yes('09:30' in a.text(), 'the day itself did not change'); a.tap(css='[data-d="2026-12-12"]'); a.yes(a.js("document.querySelector('.pl-row .tm').innerText") == '07:00', 'the day after changed too')

def a_repeating_task_made_once_stays_on_its_day(a):
    "Tapping Once on Friday sent the task back to the Wednesday it began on."
    a.open(_with(_daily('Stretch', '2026-12-09', '20:00')), at='2026-12-11T06:00'); a.tap(css='.pl-now .op'); a.tap(css='#tk-rep [data-v=once]'); a.tap(css='#tk-save')
    a.yes('Stretch' in a.text(), 'it left the day it was changed on'); a.tap(css='[data-d="2026-12-10"]'); a.yes('Stretch' in a.text(), 'it left the day before'); a.tap(css='[data-d="2026-12-12"]'); a.yes('Stretch' not in a.text(), 'it still repeats')

def a_repeating_task_can_be_stopped_and_keep_its_past(a):
    "Deleting a repeating task took it off every day already lived; there was nothing between one day and all of them."
    a.open(_with(_daily('Stretch', '2026-12-09', '20:00')), at='2026-12-11T06:00'); a.tap(css='.pl-now .op'); a.tap(css='#tk-del'); a.tap('From today on', wait=1200)
    a.yes('Nothing planned today' in a.text(), 'it is still on today'); a.tap(css='[data-d="2026-12-10"]'); a.yes('Stretch' in a.text(), 'it is gone from yesterday')

def every_time_deletes_the_days_before_a_change_too(a):
    "A task changed part of the way is kept as two; deleting it every time must take both."
    a.open(_with(_daily('Stretch', '2026-12-09', '20:00')), at='2026-12-11T06:00'); a.tap(css='.pl-now .op'); _put(a, '#tk-s', '21:00'); a.tap(css='#tk-save'); a.tap(css='#mn-list [data-mi="1"]', wait=1200)
    a.tap(css='.pl-now .op'); a.tap(css='#tk-del'); a.tap('Every time', exact=False, wait=1200); a.yes(not _tasks(a, 'Stretch'), 'a part of it is left')

def a_weekly_task_moved_to_tomorrow_is_there_tomorrow(a):
    "Weekly kept today's weekday when the day was changed after it, so the note named a day where the task was not."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00')), at='2026-12-16T14:10'); a.tap(css='#tl [data-add]'); a.type('Swim', css='#tk-n'); a.tap(css='#tk-rep [data-v=weekly]'); a.tap(css='#tk-when [data-w=m]'); a.tap(css='#tk-save')
    a.yes('Tomorrow' in a.text() and a.count('#tl-body ' + _row('Swim')) == 1, 'it is not on the day the note names')

def a_weekly_task_starts_on_the_first_day_picked(a):
    "A weekly task for Fridays, added on a Wednesday, was said to be on Wednesday."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00')), at='2026-12-16T14:10'); a.tap(css='#tl [data-add]'); a.type('Swim', css='#tk-n'); a.tap(css='#tk-rep [data-v=weekly]'); a.tap(css='#tk-days [data-day="5"]'); a.tap(css='#tk-days [data-day="3"]'); a.tap(css='#tk-save')
    a.yes('Fri' in a.js("document.querySelector('.ui-toast').innerText") and a.count('#tl-body ' + _row('Swim')) == 1, 'the note and the page do not show the first Friday')

def a_step_left_in_the_box_is_saved(a):
    "A step typed and not sent with return was thrown away by Save, and by every other tap in the sheet."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00')), at='2026-12-16T14:10'); a.tap(css='#tl [data-add]'); a.type('Pack for trip', css='#tk-n'); a.type('Socks', css='#tk-sub'); a.tap(css='#tk-dur [data-m="60"]'); a.type('Coat', css='#tk-sub'); a.enter(); a.type('Hat', css='#tk-sub'); a.tap(css='#tk-go')
    a.yes([x['t'] for x in _tasks(a, 'Pack for trip')[0]['subs']] == ['Socks', 'Coat', 'Hat'], 'the steps are not all there, once each')

def a_step_left_in_a_routine_is_saved(a):
    "The same in a routine: Save forgot the step in the box."
    a.open(_with(routines=[{'id': 'r', 'name': 'Morning', 'ic': 'sun', 'col': 1, 'start': '07:00', 'items': [{'title': 'Shower', 'ic': 'drop', 'col': 1, 'mins': 15}]}])); a.tap(css='#v-rt'); a.tap(css='[data-re]'); a.type('Pack bag', css='#re-add'); a.tap(css='#re-save')
    a.yes([x['title'] for x in a.saved['planner:v1']['routines'][0]['items']] == ['Shower', 'Pack bag'], 'the step is not in the routine')

def free_time_starts_when_everything_begun_has_ended(a):
    "A short call inside two hours of work was followed by free time that was already taken."
    a.open(_with(_once('Breakfast', '2026-12-16', '08:00'), _once('Deep work', '2026-12-16', '15:00', 120), _once('Call the bank', '2026-12-16', '15:30', 15), _once('Dinner', '2026-12-16', '19:00', 60)), at='2026-12-16T07:30')
    a.yes('3 h 15 min free' not in a.text(), 'the call is followed by hours that are taken'); a.yes('then 2 h free' in a.text(), 'the two hours from 17:00 are not shown')

def americans_read_am_and_pm(a):
    "Every time was on the 24 hour clock for an American, and their week began on Monday."
    a.open('empty', us=True, at='2026-12-16T09:41'); a.tap(css='#rt-go')
    a.yes('7:00 am' in a.text() and '10:30 pm' in a.text() and '22:30' not in a.text(), 'the times are not in am and pm'); a.yes(a.js("document.querySelector('#week small').innerText") == 'Sun', 'the week does not begin on Sunday')
    a.yes(a.js("[...document.querySelectorAll('.pl-row .tm')].every(e => e.scrollWidth <= e.clientWidth + 1 && e.clientHeight < 30)"), 'an hour does not fit its place')

def the_month_begins_on_the_day_they_chose(a):
    "Settings said the week starts on Sunday and the month still began on Monday."
    d = _with(_daily('Wake up', '2026-12-01', '07:00')); d['planner:v1']['set']['week'] = 7; a.open(d); a.tap(css='#d-mon'); a.yes(a.js("document.querySelector('#mo-cal .ui-cal-grid i').innerText") == 'S', 'the month begins on Monday')

def what_was_not_done_yesterday_is_not_lost(a):
    "A thing nobody ticked stayed behind on yesterday and nothing said so."
    a.open(_with(_once('Call the bank', '2026-12-15', '15:30'), _once('Post a parcel', '2026-12-15', '16:00'), _once('Tidy', '2026-12-15', '17:00'), _once('Done one', '2026-12-15', '10:00', done={'2026-12-15': 1}), _once('Shower', '2026-12-15', '10:00', rt='x'), _daily('Wake up', '2026-12-01', '07:00')), at='2026-12-16T09:41')
    a.yes('3 things not done yesterday' in a.text(), 'today does not say that three things were not done'); a.tap(css='#lf-open')
    a.tap(css='#lf-body [data-lf="tCallthebank"]'); a.tap(css='#lf-body [data-lf="iPostaparcel"]'); a.tap(css='#lf-body [data-lf="dTidy"]')
    a.yes(_tasks(a, 'Call the bank')[0]['date'] == '2026-12-16', 'Today did not move it to today'); a.yes(_tasks(a, 'Post a parcel')[0]['date'] is None, 'Inbox did not put it in the inbox'); a.yes('2026-12-15' in _tasks(a, 'Tidy')[0]['done'], 'Done did not tick it'); a.yes(a.count('#lf-open') == 0, 'the row is still there')

def leaving_them_is_for_good(a):
    "The row for what was not done must not come back about the same things."
    a.open(_with(_once('Call the bank', '2026-12-15', '15:30')), at='2026-12-16T09:41'); a.tap(css='#lf-open'); a.tap(css='#lf-no'); a.days(1); a.yes(a.count('#lf-open') == 0, 'it came back the next day'); a.yes(_tasks(a, 'Call the bank')[0]['date'] == '2026-12-15', 'it was moved')

def a_night_shift_is_still_on_at_one(a):
    "At one in the morning the night shift was nowhere and the app said Wake up was next."
    a.open(_with(_once('Night shift', '2026-12-15', '22:00', 480), _daily('Wake up', '2026-12-01', '07:00')), at='2026-12-16T01:00')
    a.yes('Night shift' in a.text() and '5 h left' in a.text(), 'the shift that is on is not shown'); a.tap(css='.pl-now [data-done]'); a.yes('2026-12-15' in _tasks(a, 'Night shift')[0]['done'], 'it was not ticked on the day it began')

def a_bedtime_after_midnight_ends_the_evening(a):
    "Go to bed at 00:30 stood at the top of the morning, above Wake up."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00'), _daily('Go to bed', '2026-12-01', '00:30'), _once('Taxi', '2026-12-17', '05:30'), sleep='00:30'), at='2026-12-16T09:41'); a.tap(css='[data-d="2026-12-17"]')
    a.yes(a.js("[...document.querySelectorAll('.pl-row b')].map(e => e.innerText).join()") == 'Taxi,Wake up,Go to bed', 'the day is not in the order it is lived')
    a.open(_with(_daily('Go to bed', '2026-12-01', '00:30'), sleep='00:30'), at='2026-12-17T00:10'); a.yes('In 20 min' in a.text(), 'at ten past midnight bed is not 20 minutes away')

def a_routine_keeps_the_shower_after_the_workout(a):
    "A routine left out its evening shower because of one in the morning, said an end that was not so, and lay on top of the gym without a word."
    r = {'id': 'r', 'name': 'Workout', 'ic': 'dumbbell', 'col': 4, 'start': '17:30', 'items': [{'title': t, 'ic': 'check', 'col': 1, 'mins': m} for t, m in (('Warm up', 10), ('Lift', 45), ('Shower', 15))]}
    a.open(_with(_daily('Shower', '2026-12-01', '07:45'), _once('Football', '2026-12-16', '18:00', 60), routines=[r]), at='2026-12-16T09:41'); a.tap(css='#v-rt'); a.tap(css='[data-rta]')
    a.yes(len(_tasks(a, 'Shower')) == 2, 'the shower after the workout is missing'); t = a.js("document.querySelector('.ui-toast').innerText"); a.yes('17:30 to 18:40' in t and 'Overlaps with Football' in t, 'the note does not say when it ends and what it lies on: ' + t)
    a.tap('Undo'); a.yes(len(a.saved['planner:v1']['tasks']) == 2, 'Undo left some of it')

def a_tick_does_not_move_the_list_away(a):
    "The last tick of a morning sent the whole list below the evening in the same moment."
    a.open(_with(_once('Tea', '2026-12-16', '08:00'), _once('Post', '2026-12-16', '09:00'), _once('Read', '2026-12-16', '20:00'), _once('Film', '2026-12-16', '21:00')), at='2026-12-16T10:00')
    a.tap(css=_row('Tea') + ' .ck'); a.tap(css=_row('Post') + ' .ck'); first = "document.querySelector('.pl-line h3').innerText"
    a.yes('This morning' in a.js(first) and '2 of 2 done' in a.text(), 'the morning left from under the finger'); a.reopen(); a.yes('This evening' in a.js(first), 'the next time it is opened, what is still to do is not first')

def the_time_offered_is_free(a):
    "A new task was offered 15:00 with the dentist at 15:15, or a time after bed."
    a.open(_with(_once('Call', '2026-12-16', '14:30'), _once('Dentist', '2026-12-16', '15:15')), at='2026-12-16T14:10'); a.yes(_slot(a) == ['2026-12-16', '15:45'], 'the time offered is not the first free half hour'); a.yes(a.count('.pl-ov') == 0, 'it overlaps')
    a.open(_with(_daily('Go to bed', '2026-12-01', '22:30')), at='2026-12-16T22:10'); a.yes(_slot(a) == ['2026-12-17', '08:00'], 'with nothing left before bed it does not offer tomorrow'); a.tap(css='#tk-when [data-w=t]'); a.yes(a.js("document.querySelector('#tk-s').value") == '22:15', 'today after all, and the time is one that has gone')

def a_new_get_up_time_moves_wake_up(a):
    "Settings took a new time to get up and Wake up stayed where it was."
    a.open(_with(_daily('Wake up', '2026-12-14', '07:00', done={'2026-12-16': 1}), _daily('Go to bed', '2026-12-14', '22:30')), at='2026-12-16T09:41'); a.tap(css='#tl [data-tab=set]'); _put(a, '#s-w', '06:00'); _put(a, '#s-w', '06:15'); _put(a, '#s-s', '23:15'); a.tap(css='#set [data-tab=tl]')
    a.yes('07:00' in a.text() and '23:15' in a.text() and '22:30' not in a.text(), 'today is not right: got up at 07:00, bed at 23:15'); a.tap(css='[data-d="2026-12-17"]'); a.yes('06:15' in a.text() and a.count('.pl-row') == 2, 'tomorrow does not have the new time'); a.tap(css='[data-d="2026-12-15"]'); a.yes('07:00' in a.text() and '22:30' in a.text(), 'yesterday was changed')

def the_date_stays_on_one_line(a):
    "On New Year's Day yesterday's date broke over two lines."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00')), at='2027-01-01T09:41'); a.tap(css='[data-d="2026-12-31"]'); a.yes(a.js("document.querySelector('.pl-date .t p').getBoundingClientRect().height") < 30, 'the date is on two lines'); a.yes('Thursday 31 December' in a.text(), 'the date is not written whole')

def the_first_buttons_are_whole_on_a_small_iphone(a):
    "On a small iPhone the first button was half under the bar."
    a.open('empty', w=375, h=587)  # what our strip leaves of 667
    a.yes(a.js("document.querySelector('#rt-skip').getBoundingClientRect().bottom <= document.querySelector('#tl .ui-tabbar').getBoundingClientRect().top"), 'the buttons go under the bar')

def the_31st_stays_the_31st(a):
    "A monthly task of the 31st, changed on a shorter month, must not slip to the 28th for good."
    a.open(_with(_once('Pay rent', '2026-12-31', '09:00', rep={'kind': 'monthly', 'every': 1})), at='2027-02-28T07:30'); a.tap(css='.pl-now .op'); _put(a, '#tk-s', '10:00'); a.tap(css='#tk-save'); a.tap(css='#mn-list [data-mi="1"]', wait=1200)
    a.days(31); a.yes('Pay rent' in a.text() and '10:00' in a.text(), 'it is not on 31 March')

def _undo(a): a.tap('Undo', wait=700)

def undo_keeps_what_was_ticked_since(a):
    "Undo after changing a repeating task put everything back as it was, so a tick made in between was lost."
    a.open(_with(_daily('Stretch', '2026-12-09', '07:00'), _once('Call mum', '2026-12-15', '12:00'), _once('Dinner', '2026-12-15', '19:00')), at='2026-12-15T09:41'); a.tap(css=_row('Stretch') + ' .bd'); _put(a, '#tk-s', '08:00'); a.tap(css='#tk-save'); a.tap(css='#mn-list [data-mi="0"]', wait=500)
    a.tap(css='.pl-now [data-done]', wait=300); a.tap(css=_row('Stretch') + ' .ck', wait=300); _undo(a)
    a.yes('2026-12-15' in _tasks(a, 'Call mum')[0]['done'], 'the tick on another task is gone'); s = _tasks(a, 'Stretch'); a.yes(len(s) == 1 and s[0]['start'] == '07:00' and '2026-12-15' in s[0]['done'] and not s[0].get('skip'), 'the change was not taken back, or its own tick is gone')

def undo_in_the_not_done_list_keeps_what_was_ticked_since(a):
    "The same Undo in the list of what was not done."
    a.open(_with(_once('Old thing', '2026-12-14', '12:00'), _once('Call mum', '2026-12-15', '12:00')), at='2026-12-15T09:41'); a.tap(css='#lf-open'); a.tap(css='[data-lf^="i"]', wait=400)
    a.tap(css='.pl-now [data-done]', wait=300); _undo(a); a.yes('2026-12-15' in _tasks(a, 'Call mum')[0]['done'], 'the tick is gone'); a.yes(_tasks(a, 'Old thing')[0]['date'] == '2026-12-14', 'the move was not taken back')

def how_often_from_an_old_day_never_makes_it_twice(a):
    "A task already changed once, opened on a day before that and made weekly, stood twice on some days."
    a.open(_with(_daily('Stretch', '2026-12-01', '07:00', done={'2026-12-14': 1})), at='2026-12-15T06:00'); a.tap(css='.pl-now .op'); _put(a, '#tk-s', '09:00'); a.tap(css='#tk-save'); a.tap(css='#mn-list [data-mi="1"]', wait=1200)
    a.tap(css='[data-d="2026-12-14"]'); a.tap(css=_row('Stretch') + ' .bd'); a.tap(css='#tk-rep [data-v=weekly]'); a.tap(css='#tk-save', wait=1200)
    a.yes(a.count('.pl-row.done') == 1, 'the day already lived was changed'); a.days(6); a.yes(a.text().count('Stretch') == 1 and '09:00' in a.text(), 'on Monday it is not there once at its new time'); a.days(1); a.yes('Stretch' not in a.text(), 'it is still there every day')

def every_time_takes_the_day_changed_by_itself_too(a):
    "Deleting every time left the one day that had been given its own time."
    a.open(_with(_daily('Stretch', '2026-12-09', '07:00')), at='2026-12-15T06:00'); a.tap(css='.pl-now .op'); _put(a, '#tk-s', '09:00'); a.tap(css='#tk-save'); a.tap(css='#mn-list [data-mi="0"]', wait=1200)
    a.tap(css='[data-d="2026-12-17"]'); a.tap(css=_row('Stretch') + ' .bd'); a.tap(css='#tk-del'); a.tap('Every time', wait=1000); a.yes(not _tasks(a, 'Stretch'), 'the changed day is still there'); _undo(a); a.yes(len(_tasks(a, 'Stretch')) == 2, 'Undo does not bring both back')

def a_get_up_time_for_later_waits_for_its_day(a):
    "A new time for Wake up from Saturday on stood in Settings at once."
    a.open(_with(_daily('Wake up', '2026-12-09', '07:00')), at='2026-12-15T09:41'); a.tap(css='[data-d="2026-12-17"]'); a.tap(css=_row('Wake up') + ' .bd'); _put(a, '#tk-s', '09:30'); a.tap(css='#tk-save'); a.tap(css='#mn-list [data-mi="1"]', wait=1200)
    a.tap(css='#tl [data-tab=set]'); val = "document.querySelector('#s-w').value"; a.yes(a.js(val) == '07:00', 'Settings already has the time for Thursday')
    _put(a, '#s-w', '06:30'); a.tap(css='#set [data-tab=tl]'); a.tap(css='#go-today'); a.yes('06:30' in a.text(), 'a new time in Settings does not move today')
    a.days(2); a.yes('09:30' in a.text() and a.text().count('Wake up') == 1, 'Thursday does not have its own time once'); a.tap(css='#tl [data-tab=set]'); a.yes(a.js(val) == '09:30', 'on Thursday Settings has the old time')

def the_first_day_begins_with_getting_up_done(a):
    "Set up at eleven, the first page said getting up at seven was still to do, and that the next thing in life was bed."
    a.open('empty', at='2026-12-16T11:03'); a.tap(css='#rt-go'); a.yes(a.count('.pl-row.done:has-text("Wake up")') == 1, 'getting up is not done at eleven')
    a.open('empty', at='2026-12-16T06:10'); a.tap(css='#rt-go'); a.yes(a.count('.done') == 0, 'getting up at seven is done at ten past six')

def an_open_day_offers_things_to_fit_in(a):
    "A day with nothing but getting up and bed was an empty page; what waited in the inbox was not offered."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00'), _daily('Go to bed', '2026-12-01', '22:30'), _once('Renew passport', None, None)), at='2026-12-16T11:03')
    a.yes(a.count('.pl-fit') == 4 and 'Renew passport' in a.js("document.querySelector('.pl-fit').innerText"), 'four things, the inbox first, are not offered')
    a.tap(css='.pl-fit'); t = _tasks(a, 'Renew passport')[0]; a.yes((t['date'], t['start']) == ('2026-12-16', '11:30'), 'one tap does not put it in the next free time')
    a.tap(css='.pl-fit'); a.yes(_tasks(a, 'Do the laundry')[0]['start'] == '12:00', 'the second does not follow the first'); a.tap('Undo'); a.yes(not _tasks(a, 'Do the laundry') and len(_tasks(a, 'Renew passport')) == 1, 'Undo does not take back only the last')
    a.tap(css='[data-d="2026-12-15"]'); a.yes(a.count('.pl-fit') == 0, 'a day gone by offers things too')

def nothing_is_fitted_in_after_bedtime(a):
    "Nothing may be offered when no free time is left before bed."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00'), _daily('Go to bed', '2026-12-01', '22:30')), at='2026-12-16T22:20'); a.yes(a.count('.pl-fit') == 0, 'it is offered at twenty past ten'); a.tap(css='[data-d="2026-12-17"]'); a.yes(a.count('.pl-fit') == 4, 'tomorrow offers nothing')

def a_time_in_the_name_sets_the_time(a):
    "Dentist 3pm was kept as a name, at the time the app had picked."
    for said, name, day, at in (('Dentist 3pm', 'Dentist', '16', '15:00'), ('Swim tomorrow at 7:15am', 'Swim', '17', '07:15'), ('Tea 18:30', 'Tea', '16', '18:30'), ('Nap 3:30', 'Nap', '16', '15:30'), ('Lunch 12pm', 'Lunch', '16', '12:00'), ('Finish by 5pm', 'Finish by 5pm', '16', None), ('Shift 9am to 5pm', 'Shift 9am to 5pm', '16', None), ('Shoes size 10', 'Shoes size 10', '16', None), ('Pay 12.50', 'Pay 12.50', '16', None)):
        a.open(_with(_daily('Wake up', '2026-12-01', '07:00')), at='2026-12-16T09:41'); a.tap(css='#tl [data-add]'); a.type(said, css='#tk-n'); a.tap(css='#tk-save'); t = _tasks(a, name)
        a.yes(t and t[0]['date'] == '2026-12-' + day and t[0]['start'] == (at or '10:00'), f'"{said}" became {[(x["title"], x["date"], x["start"]) for x in a.saved["planner:v1"]["tasks"]][1:]}')

def a_time_set_by_hand_beats_the_name(a):
    "The time in the name must not come back over the one chosen after it."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00')), at='2026-12-16T09:41'); a.tap(css='#tl [data-add]'); a.type('Dentist 3pm', css='#tk-n'); _put(a, '#tk-s', '16:00'); a.type('x', css='#tk-n'); a.tap(css='#tk-save'); a.yes(a.saved['planner:v1']['tasks'][1]['start'] == '16:00', 'the time chosen by hand is lost')

def words_half_typed_are_there_when_they_come_back(a):
    "A phone call in the middle of a task, and every word of it was gone."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00')), at='2026-12-16T09:41'); a.tap(css='#tl [data-add]'); a.type('Pack for Leeds', css='#tk-n'); a.tap(css='#tk-dur [data-m="45"]'); a.type('Socks', css='#tk-sub'); a.reopen()
    a.yes(a.count('#sh-task') == 1 and a.js("[document.querySelector('#tk-n').value, document.querySelector('#tk-sub').value].join()") == 'Pack for Leeds,Socks', 'the task is not there as it was left'); a.tap(css='#tk-save'); t = _tasks(a, 'Pack for Leeds'); a.yes(len(t) == 1 and t[0]['mins'] == 45 and len(t[0]['subs']) == 1, 'it is not saved whole')
    a.reopen(); a.yes(a.count('#sh-task') == 0, 'it comes back after it was added'); a.tap(css='#tl [data-add]'); a.type('No', css='#tk-n'); a.tap('Cancel'); a.reopen(); a.yes(a.count('#sh-task') == 0, 'it comes back after Cancel')
    a.tap(css='#tl [data-tab=ib]'); a.type('Buy PE kit', css='#ib-q'); a.reopen(); a.yes(a.js("document.querySelector('#ib-q').value") == 'Buy PE kit', 'the inbox box is empty'); a.days(1); a.yes(a.js("document.querySelector('#ib-q').value") == '', 'yesterday\'s words are still in the box')

def the_morning_routine_starts_after_getting_up(a):
    "Our own morning routine overlapped with our own Wake up, and on a day of lying in it began before it."
    r = {'id': 'r', 'name': 'Morning routine', 'ic': 'sun', 'col': 5, 'start': '07:00', 'items': [{'title': 'Wake up', 'ic': 'sun', 'col': 5, 'mins': 10}, {'title': 'Shower', 'ic': 'drop', 'col': 1, 'mins': 15}]}
    for wake, shower in (('07:00', '07:15'), ('09:30', '09:45')):
        a.open(_with(_daily('Wake up', '2026-12-01', wake), routines=[r]), at='2026-12-16T06:30'); a.tap(css='#v-rt'); a.tap(css='[data-rta]'); a.yes(_tasks(a, 'Shower')[0]['start'] == shower and 'Overlaps' not in a.text(), f'after getting up at {wake} the shower is at {_tasks(a, "Shower")[0]["start"]}')

def wind_down_ends_at_bedtime(a):
    "The ready Wind down put Go to bed ten minutes before the bedtime in Settings."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00'), sleep='23:00'), at='2026-12-16T12:00'); a.tap(css='#v-rt'); a.tap(css='[data-rtu="1"]'); a.tap(css='[data-rta]'); a.yes(_tasks(a, 'Go to bed')[0]['start'] == '23:00', 'Go to bed is not at bedtime')

def free_time_gone_by_is_not_offered(a):
    "At eleven a row from seven still said fifteen hours free."
    a.open(_with(_daily('Wake up', '2026-12-01', '07:00'), _daily('Go to bed', '2026-12-01', '22:30')), at='2026-12-16T11:03'); a.yes('15 h' not in a.text(), 'hours gone by are still free')

def one_step_reads_as_one_step(a):
    "A task with one step read 0 of 1 steps."
    a.open(_with(_once('Pack', '2026-12-16', '15:00', subs=[{'t': 'Socks', 'done': {}}]), _once('Early', '2026-12-16', '12:00')), at='2026-12-16T11:03'); a.yes('1 step' in a.text() and 'of 1 steps' not in a.text(), 'it does not say 1 step')

def _pull(a, ids, dy, up=True):
    "Pull the line between two plans, as a finger does."
    r = a.js(f"(() => {{ const e = document.querySelector('[data-seam=\"{ids}\"]'); if (!e) return null; e.scrollIntoView({{ block: 'center' }}); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }})()")
    if not r: return False
    m = a.finger; m.move(*r); m.down()
    for i in range(1, 9): m.move(r[0], r[1] + dy * i / 8)
    if up: m.up()
    return True
_MEET = lambda **k: _with(_once('Emails', '2026-12-11', '09:00', 30), _once('Plan', '2026-12-11', '09:30', 60, **k), _once('Walk', '2026-12-11', '11:00', 30))

def the_line_between_two_plans_can_be_pulled(a):
    "To give one thing ten more minutes, two plans had to be opened and four times worked out (31 December 2026, from a film of @peterdev934's)."
    a.open(_MEET(), at='2026-12-11T06:00'); a.yes(a.count('[data-seam]') == 0, 'the first of the day is the card on top: nothing touches the second in the list')
    a.open(_with(_once('Breakfast', '2026-12-11', '07:00', 30), *_MEET()['planner:v1']['tasks']), at='2026-12-11T06:00')
    a.yes(a.count('[data-seam]') == 1, 'only two that touch have a line to pull')
    _pull(a, 'Emails Plan', 27, up=False); a.yes('45 min' in a.text() and '09:45' in a.text(), 'the minutes do not change under the finger'); a.finger.up(); a.wait(900)
    got = lambda: [(t['title'], t['start'], t['mins']) for t in a.saved['planner:v1']['tasks']][1:]
    a.yes(got() == [('Emails', '09:00', 45), ('Plan', '09:45', 45), ('Walk', '11:00', 30)], f'pulled a quarter of an hour: {got()}')
    a.tap('Undo', wait=900); a.yes(got() == [('Emails', '09:00', 30), ('Plan', '09:30', 60), ('Walk', '11:00', 30)], f'taken back: {got()}')
    _pull(a, 'Emails Plan', -300); a.wait(900); a.yes(got()[0][2] >= 5 and got()[0][2] + got()[1][2] == 90, f'pulled past the end: {got()}')

def a_pull_changes_only_that_day_of_a_daily_plan(a):
    "The same, where one of the two repeats: the other days stay as they were."
    a.open(_with(_once('Breakfast', '2026-12-11', '07:00', 30), _once('Emails', '2026-12-11', '09:00', 30), _daily('Plan', '2026-12-09', '09:30', 60)), at='2026-12-11T06:00')
    _pull(a, 'Emails Plan', 18); a.wait(900); a.yes('09:40' in a.text(), 'the day itself did not change')
    a.tap(css='[data-d="2026-12-12"]'); a.yes('09:30' in a.text() and '09:40' not in a.text(), 'the next day changed too')

def the_finger_feels_a_pull_a_tick_and_a_whole_day(a):
    "Most of our apps were never felt (1 January 2027, Julian): a tick for each five minutes pulled, a tap for a thing done, the thump for the whole day."
    a.open(_with(_once('Breakfast', '2026-12-11', '07:00', 30), *_MEET()['planner:v1']['tasks']), at='2026-12-11T06:00'); a.felt()
    _pull(a, 'Emails Plan', 27, up=False); got = a.felt(); a.yes(got and set(got) == {4}, f'pulling is not felt as small ticks: {got}'); a.finger.up(); a.wait(900); a.felt()
    n = 0
    while a.count('#tl-body [data-done][aria-label="Mark done"]') and n < 9: a.tap(css='#tl-body [data-done][aria-label="Mark done"]'); n += 1
    a.yes(n >= 4, f'{n} things to tick')
    got = a.felt(); a.yes(got.count(24) == 1 and got[-1] == 24 and got.count(8) == n, f'{n} things done were felt as {got}')


def a_plan_is_carried_to_another_day(a):
    "Putting a plan off a day took its page and a calendar (1 January 2027)."
    a.open(_with(_once('Breakfast', '2026-12-11', '07:00', 30), _once('Emails', '2026-12-11', '09:00', 30), _daily('Plan', '2026-12-09', '11:00', 60)), at='2026-12-11T06:00')
    row = lambda t: a.js("(t => { const b = [...document.querySelectorAll('#tl-body .pl-row .bd')].find(e => e.innerText.startsWith(t)); document.querySelectorAll('[data-here]').forEach(e => e.removeAttribute('data-here')); if (b) b.setAttribute('data-here', 1); return !!b })('%s')" % t)
    a.yes(row('Emails'), 'no Emails'); a.carry('[data-here]', '#week [data-d="2026-12-12"]'); got = [(t['date'], t['start']) for t in a.saved['planner:v1']['tasks'] if t['title'] == 'Emails']; a.yes(got == [('2026-12-12', '09:00')], f'carried to Saturday: {got}')
    a.tap('Undo', wait=900); got = [t['date'] for t in a.saved['planner:v1']['tasks'] if t['title'] == 'Emails']; a.yes(got == ['2026-12-11'], f'taken back: {got}')
    a.yes(row('Plan'), 'no Plan'); a.carry('[data-here]', '#week [data-d="2026-12-13"]'); a.yes(not row('Plan'), 'it is still on the day it left'); a.tap(css='#week [data-d="2026-12-12"]'); a.yes(row('Plan'), 'the other days lost it')

def what_is_on_now_can_take_longer(a):
    "Running late took a page for every plan after it (1 January 2027). The foot of the card of now is pulled, and only what is in the way moves on."
    def pull(dy, up=True):
        r = a.js("(() => { const r = document.querySelector('.pl-more').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()"); m = a.finger; m.move(*r); m.down()
        for i in range(1, 9): m.move(r[0], r[1] + dy * i / 8)
        if up: m.up(); a.wait(1000)
    got = lambda: [(t['title'], t['start'], t['mins']) for t in a.saved['planner:v1']['tasks'] if t['date'] == '2026-12-11' and t['rep']['kind'] == 'once']
    start = [('Emails', '09:00', 30), ('Plan', '09:30', 60), ('Walk', '11:00', 30)]
    a.open(_MEET(), at='2026-12-11T06:00'); a.yes(a.count('.pl-more') == 0, 'what has not begun can be pulled')
    a.open(_MEET(), at='2026-12-11T09:20')
    pull(24, up=False); a.yes('09:00 to 09:50' in a.text() and '30 min left' in a.text() and '09:50' in a.js("document.querySelector('.pl-line').innerText") and '11:00' in a.js("document.querySelector('.pl-line').innerText"), 'the times do not change under the finger'); a.finger.up(); a.wait(1000)
    a.yes(got() == [('Emails', '09:00', 50), ('Plan', '09:50', 60), ('Walk', '11:00', 30)], f'twenty minutes more: {got()}')
    a.yes('Emails until 09:50. Plan moved to 09:50' in a.text(), 'it does not say what it moved')
    a.tap('Undo', wait=900); a.yes(got() == start, f'taken back: {got()}')
    pull(72); a.yes(got() == [('Emails', '09:00', 90), ('Plan', '10:30', 60), ('Walk', '11:30', 30)], f'an hour more: {got()}'); a.tap('Undo', wait=900)
    pull(-300); a.yes(got() == [('Emails', '09:00', 25), *start[1:]], f'done sooner never ends before now, and moves nothing: {got()}')
    a.open(_with(_daily('Emails', '2026-12-09', '09:00', 30), _daily('Plan', '2026-12-09', '09:30', 60)), at='2026-12-11T09:20')
    pull(12); a.yes('just today' in a.text(), 'it does not say that it is for today'); a.tap(css='[data-d="2026-12-12"]'); a.yes('09:30' in a.js("document.querySelector('.pl-line').innerText"), 'the other days changed too')

def a_day_is_called_off_in_one_tap(a):
    "A bad day meant moving or skipping every plan by hand (1 January 2027)."
    at = '2026-12-16T09:00'; names = ('Dentist', 'Shop', 'Call bank', 'Stretch'); seen = lambda: [n for n in names if n in a.js("document.querySelector('#tl-body').innerText")]
    a.open(_with(_once('Dentist', '2026-12-16', '11:00'), _once('Shop', '2026-12-16', '14:00'), _once('Call bank', '2026-12-16', '08:00', done={'2026-12-16': 1}), _daily('Stretch', '2026-12-10', '20:00')), at=at)
    a.yes(len(seen()) == 4, f'this measures nothing: {seen()}'); before = a.saved['planner:v1']['tasks']
    a.tap(css='#off-go', wait=900); a.yes(seen() == ['Call bank'], f'still on a day that is off: {seen()}'); a.yes('Today is off' in a.text() and '3 plans are put aside' in a.text(), a.text()[:300])
    a.yes(sorted(a.saved['planner:v1']['offs'][0]['ids']) == ['Callbank@2026-12-16', 'Dentist@2026-12-16', 'Shop@2026-12-16', 'Stretch'], 'the phone reads these names to stay quiet (aside in src/lib/alerts.ts, tests/native.py)')
    a.yes(a.saved['planner:v1']['tasks'] == before, 'the plans themselves were changed'); a.tap('Undo', wait=900); a.yes(len(seen()) == 4, 'Undo does not bring them back')
    a.tap(css='#off-go', wait=900); a.tap(css='#tl-body [data-off="1"]', wait=900); a.yes('until Thursday 17 December' in a.text(), a.text()[:300])
    a.tap(css='[data-d="2026-12-17"]'); a.yes(not seen(), 'the second day is not off'); a.tap(css='[data-d="2026-12-18"]'); a.yes(seen() == ['Stretch'], 'the day after is off too')
    a.tap(css='[data-d="2026-12-16"]'); a.tap(css='#off-back', wait=900); a.yes(len(seen()) == 4 and not a.count('.pl-off'), f'not all back: {seen()}')

def a_plan_added_to_a_day_off_shows(a):
    "What is added after the day was called off is wanted, so it is not put aside with the rest."
    a.open(_with(_once('Dentist', '2026-12-16', '11:00')), at='2026-12-16T09:00'); a.tap(css='#off-go', wait=900); a.tap(css='#tl [data-add]'); a.type('Soup', css='#tk-n'); a.tap(css='#tk-save', wait=900)
    a.yes('Soup' in a.text() and 'Dentist' not in a.text(), a.text()[:300])

def plans_of_a_day_off_can_be_picked_up_after(a):
    "Put aside is not lost: the day after offers the one-off plans again."
    s = _with(_once('Dentist', '2026-12-15', '11:00')); s['planner:v1']['offs'] = [{'from': '2026-12-15', 'to': '2026-12-15', 'ids': ['Dentist@2026-12-15']}]
    a.open(s, at='2026-12-16T09:00'); a.yes('put aside on your day off' in a.text(), a.text()[:300]); a.tap(css='#lf-open'); a.tap(css='#lf-body [data-lf^=t]', wait=900); a.yes('Dentist' in a.js("document.querySelector('#tl-body').innerText"), 'it is not on today')


def the_week_starts_as_the_phone_says(a):
    "Monday in Brazil and Japan, where it is Sunday: it was asked whether the phone is American (the overseer, 2 January 2027)."
    a.first = 0; a.open(at='2026-12-16T09:00'); a.yes(a.js("document.querySelector('#week small').textContent") == 'Sun', 'the week does not start on Sunday')
