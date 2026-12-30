"""What was mended in To Do in the overnight teardown (30 December 2026)."""
WED = '2026-12-30T09:41'

def _add(a, *lines):
    a.tap(css='#td .td-adbar')
    for x in lines: a.type(x, css='#qa-t'); a.enter()
    a.page.mouse.click(60, 40); a.wait(900)
def _task(a, i=-1): return a.saved['todo:v1']['tasks'][i]
def _reads(a, line, name, due, time=None):
    a.type(line, css='#qa-t'); a.enter(); t = _task(a); got = (t['t'], t['due'], t['time'])
    a.yes(got == (name, due, time), f'{line!r} was saved as {got}')
def _top(a): return a.js("document.querySelector('#td-ring').innerText")
def _tick(a, name): a.page.locator('.ui-screen:not([hidden]) .td-row', has_text=name).first.locator('.td-ck').click(); a.wait(1300)

def words_that_only_look_like_days_stay_in_the_name(a):
    "'Buy sun cream' was saved as 'Buy cream', due on Sunday."
    a.open(at=WED); a.tap(css='#td .td-adbar'); td = '2026-12-30'
    for x in ('Buy sun cream', 'Fix sat nav', 'Buy 1/2 pint of cream', 'Buy 3 may balloons', 'Buy 3 decorations', 'Mar the wood'): _reads(a, x, x, td)
    _reads(a, 'Swim sat', 'Swim', '2027-01-02'); _reads(a, 'Sat 10am football', 'football', '2027-01-02', '10:00'); _reads(a, 'Party 3 may', 'Party', '2027-05-03')

def words_that_were_read_are_marked_and_come_back_with_one_tap(a):
    "Nothing showed which words were taken as a day, and they could not be had back."
    a.open(at=WED); a.tap(css='#td .td-adbar'); a.type('Watch Black Friday', css='#qa-t')
    a.yes(a.js("[...document.querySelectorAll('#qa-mk i')].map(x => x.textContent).join()") == 'Friday', 'the word that was read is not marked')
    a.tap(css='#qa-keep'); a.enter(); t = _task(a)
    a.yes((t['t'], t['due']) == ('Watch Black Friday', '2026-12-30'), f"saved as {t['t']!r} for {t['due']}")

def a_day_picked_by_hand_leaves_the_typed_words_alone(a):
    "With 'No date' picked by hand, the word was still cut out of the name."
    a.open(at=WED); a.tap(css='#td .td-adbar'); a.type('Watch Black Friday', css='#qa-t'); a.tap(css='#qa-d'); a.tap('No date'); a.tap(css='#qa-go'); t = _task(a)
    a.yes((t['t'], t['due']) == ('Watch Black Friday', None), f"saved as {t['t']!r} for {t['due']}")

def a_missed_repeat_lands_on_a_day_still_to_come(a):
    "A daily task missed for five days came straight back as overdue, four times."
    a.open(at=WED); _add(a, 'Take vitamins every day', 'Bins every other week'); a.days(18); _tick(a, 'vitamins'); _tick(a, 'Bins')
    a.yes(_task(a, 0)['due'] == '2027-01-18', f"every day: next one is {_task(a, 0)['due']}"); a.yes(_task(a, 1)['due'] == '2027-01-27', f"every other week: next one is {_task(a, 1)['due']}")

def rent_on_the_31st_stays_on_the_31st(a):
    "Rent due on the 31st moved to the 28th for good after February."
    a.open(at='2026-12-31T09:41'); _add(a, 'Pay rent every month 31 dec'); got = []
    for n in (0, 31, 28, 31):
        if n: a.days(n)
        _tick(a, 'rent'); got.append(_task(a)['due'])
    a.yes(got == ['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30'], f'the days were {got}')

def moving_one_turn_to_today_keeps_the_day_of_the_month(a):
    "'Move to today' on the 4th moved rent from the 1st to the 4th of every month."
    a.open(at=WED); _add(a, 'Pay rent every month 1 jan'); a.days(5); a.tap(css='#td-move'); _tick(a, 'rent')
    a.yes(_task(a)['due'] == '2027-02-01', f"the next rent is {_task(a)['due']}")

def a_tick_taken_off_is_not_counted(a):
    "Unticking a task still counted it, and ticking it again counted it twice."
    a.open(at=WED); _add(a, 'Wash car', 'Post letter'); _tick(a, 'Wash car'); a.tap(css='#td-dtg'); a.tap(css='.td-row.done .td-ck', wait=1300)
    a.yes(len(a.saved['todo:v1']['log']) == 0, 'the task that was unticked still counts as done')
    _tick(a, 'Wash car'); a.yes(len(a.saved['todo:v1']['log']) == 1, 'one task, ticked once, counts twice')

def typed_days_beat_a_day_picked_for_the_task_before(a):
    "After a date was picked once, 'Call Mum on friday' was saved for the picked day and Friday was lost."
    a.open(at=WED); a.tap(css='#td .td-adbar'); a.type('Water plants', css='#qa-t'); a.tap(css='#qa-d'); a.tap('Tomorrow'); a.tap(css='#qa-go'); _reads(a, 'Call Mum friday', 'Call Mum', '2027-01-01')

def small_words_before_a_day_go_with_it(a):
    "'Call Mum on friday' was saved as 'Call Mum on'."
    a.open(at=WED); a.tap(css='#td .td-adbar'); f = '2027-01-01'
    _reads(a, 'Call Mum on friday', 'Call Mum', f); _reads(a, 'Finish report by friday', 'Finish report', f); _reads(a, 'Send card by 5pm on 3 jan', 'Send card', '2027-01-03', '17:00')

def three_means_the_afternoon(a):
    "'Pick up the kids at 3' was set for three in the morning."
    a.open(at=WED); a.tap(css='#td .td-adbar'); td = '2026-12-30'
    _reads(a, 'Pick up the kids at 3', 'Pick up the kids', td, '15:00'); _reads(a, 'Book table for 8 at 7', 'Book table for 8', td, '19:00'); _reads(a, 'Call Bo at 11', 'Call Bo', td, '11:00'); _reads(a, 'Run at 7 tomorrow', 'Run', '2026-12-31', '07:00'); _reads(a, 'Flight at 03:10', 'Flight', td, '03:10')

def a_time_keeps_the_day_the_screen_was_on(a):
    "A task with a time, added from another day in Upcoming, went to today."
    a.open(at=WED); a.tap('Upcoming'); a.tap(css='#up-week [data-wd="2027-01-01"]'); a.tap(css='#up [data-add]'); _reads(a, 'Lunch at 1pm', 'Lunch', '2027-01-01', '13:00')

def americans_write_the_month_first(a):
    "On an American phone 12/25 became 12 January 2028, and 5pm showed as 17:00."
    a.open(at=WED, us=True); a.tap(css='#td .td-adbar'); _reads(a, 'Party 12/25', 'Party', '2027-12-25'); _reads(a, 'Swim at 5pm', 'Swim', '2026-12-30', '17:00')
    a.page.mouse.click(60, 40); a.wait(900); a.yes('5:00 pm' in a.text() and '17:00' not in a.text(), 'five o\'clock is not written as 5:00 pm')

def a_day_that_does_not_exist_is_not_read(a):
    "12/25 was read as a day in month 25."
    a.open(at=WED); a.tap(css='#td .td-adbar'); _reads(a, 'Party 12/25', 'Party 12/25', '2026-12-30'); _reads(a, 'Party 31 feb', 'Party 31 feb', '2026-12-30'); _reads(a, 'Leap day 29 feb', 'Leap day', '2028-02-29')

def a_ticked_repeat_can_be_taken_back(a):
    "A repeating task ticked by mistake left Today, and its tick under Completed did nothing."
    a.open(at=WED); _add(a, 'Take vitamins every day'); _tick(a, 'vitamins'); a.wait(5000); a.tap(css='#td-dtg'); a.tap(css='#td .td-row.done .td-ck', wait=1300)
    a.yes(_task(a)['due'] == '2026-12-30' and not a.saved['todo:v1']['log'], 'taking the tick off on Today did not put it back')
    _tick(a, 'vitamins'); a.tap('Browse'); a.tap(css='#br-dn'); a.tap(css='#ls .td-row.done .td-ck', wait=1300)
    a.yes(_task(a)['due'] == '2026-12-30' and not a.saved['todo:v1']['log'], 'taking the tick off under Completed did not put it back')

def a_half_typed_task_is_still_there(a):
    "Words typed in the add box were gone when it was closed."
    a.open(at=WED); a.tap(css='#td .td-adbar'); a.type('Half written thought', css='#qa-t'); a.page.mouse.click(60, 40); a.wait(900); a.reopen(); a.tap(css='#td .td-adbar')
    a.yes(a.js("document.querySelector('#qa-t').value") == 'Half written thought', 'the words are gone'); a.enter(); a.page.mouse.click(60, 40); a.wait(900); a.tap(css='#td .td-adbar')
    a.yes(a.js("document.querySelector('#qa-t').value") == '', 'a task that was added is still in the box')

def a_typed_step_is_kept(a):
    "A step that was typed without return was thrown away by any other tap, and by Close."
    a.open(at=WED); _add(a, 'Report'); a.tap('Report'); a.type('Ask Ana', css='#tk-sub'); a.tap(css='#tk-body [data-pr="2"]'); a.type('Ask Bob', css='#tk-sub'); a.tap(css='[data-close="sh-task"]')
    a.yes([x['t'] for x in _task(a)['subs']] == ['Ask Ana', 'Ask Bob'], f"the steps are {[x['t'] for x in _task(a)['subs']]}")

def three_out_of_three_is_said(a):
    "With all three tasks done it still said '3 of 5 done'."
    a.open(at=WED); a.yes('Goal' not in a.text(), 'an empty first day opens with a goal nobody chose'); _add(a, 'One thing', 'Two things', 'Three things'); _tick(a, 'One'); a.yes(_top(a) == '1 of 3 done', f'it says {_top(a)!r}')
    _tick(a, 'Two'); _tick(a, 'Three'); a.yes(_top(a) == '3 of 3 done', f'it says {_top(a)!r}')

def the_week_starts_where_they_said_everywhere(a):
    "'Week starts on Sunday' was ignored by the calendar and by the days of a repeat."
    first = "document.querySelector('#dt-cal .ui-cal-grid i').textContent + document.querySelector('#dt-cal .ui-cal-grid i:nth-of-type(2)').textContent"
    a.open(at=WED); a.tap('Browse'); a.tap(css='#br-set'); a.tap('Sunday'); a.tap(css='#set [data-back]'); a.tap('Upcoming'); a.tap(css='#up-cal'); a.yes(a.js(first) == 'SM', 'the calendar starts on Monday')
    a.tap(css='[data-close="sh-date"]'); a.tap(css='#up [data-add]'); a.tap(css='#qa-d'); a.tap(css='#dt-rep'); a.tap('Custom'); a.yes(a.js("document.querySelector('.td-rp-days button').getAttribute('data-d')") == '7', 'the days of a repeat start on Monday')

def every_word_on_a_list_s_coloured_top_is_white(a):
    "The number of tasks was black on red, and an orange list had brown words."
    a.open('demo', at=WED); a.tap('Browse'); a.tap('Shopping'); c = a.js("['h1', 'small'].map(x => getComputedStyle(document.querySelector('.td-band ' + x)).color).join()")
    a.yes(c == 'rgb(255, 255, 255),rgb(255, 255, 255)', f'the words are {c}')

def a_repeat_keeps_the_hour_that_was_typed(a):
    "'Take pills every day at 8', typed at 9:41 in the morning, was set for 8 at night, every day."
    a.open(at=WED); a.tap(css='#td .td-adbar'); td = '2026-12-30'
    _reads(a, 'Take pills every day at 8', 'Take pills', td, '08:00'); _reads(a, 'Gym every wednesday at 9:30', 'Gym', td, '09:30')
    _reads(a, 'Fetch kids every day at 3', 'Fetch kids', td, '15:00'); _reads(a, 'Call Bo at 8', 'Call Bo', td, '20:00'); _reads(a, 'Brush teeth every day at 8pm', 'Brush teeth', td, '20:00')

def every_other_tuesday_comes_every_two_weeks(a):
    "'Bin day every other tuesday' was kept as 'Bin day every other' and came round once."
    a.open(at=WED); a.tap(css='#td .td-adbar')
    for line, name, due, days in (('Bin day every other tuesday', 'Bin day', '2027-01-05', [2]), ('Run every other mon and thu', 'Run', '2026-12-31', [1, 4])):
        _reads(a, line, name, due); r = _task(a)['rep']; a.yes(r == {'kind': 'weekly', 'every': 2, 'days': days}, f'{line!r} repeats as {r}')
    _reads(a, 'Bins every tuesday', 'Bins', '2027-01-05'); a.yes(_task(a)['rep']['every'] == 1, 'every tuesday is every week')
    a.page.mouse.click(60, 40); a.wait(900); a.days(6); _tick(a, 'Bin day'); a.yes(_task(a, 0)['due'] == '2027-01-19', f"the one after is {_task(a, 0)['due']}")

def two_quick_taps_do_not_say_completed(a):
    "Two quick taps on a tick left the task open, and it still said 'Task completed'."
    a.open(at=WED); _add(a, 'Wash car'); a.wait(5000); c = a.page.locator('.td-row .td-ck').first; c.click(); c.click(); a.wait(1300)
    a.yes(not _task(a)['done'] and not a.saved['todo:v1']['log'], 'the second tap did not take the tick back')
    a.yes('Back on your list' in a.js("document.querySelector('.ui-toast').innerText"), 'the message still says it is done')
