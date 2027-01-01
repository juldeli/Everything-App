"""What was mended in the revision app on 30 December 2026. See tests/mended.py."""
KEY = 'revision:v1'
_SET = "([c,v])=>{const e=document.querySelector(c);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}"
def _put(a, css, v): a.page.evaluate(_SET, [css, v]); a.wait(300)
def _sub(name='Biology', exam='2027-01-10', rates=(), **k): return {'id': name, 'name': name, 'col': 2, 'conf': 2, 'papers': [{'id': 'p' + name, 'label': 'Paper 1', 'date': exam, 'time': '09:00'}] if exam else [], 'topics': [{'id': f't{i}', 't': f'Topic {i}', 'r': r} for i, r in enumerate(rates)], **k}
def _ses(i, sub='Biology', mins=45, topic=None, done=False): return {'id': i, 'sub': sub, 'topic': topic, 'mins': mins, 'done': done}
def _with(subs, slots=None, **k): return {KEY: {'subs': subs, 'slots': slots or {'2026-12-15': [_ses('a')]}, 'log': [], 'set': {'wk': 2, 'we': 4, 'mins': 45, 'off': [], 'sound': False}, **k}}
def _log(i, day, sub='Biology', mins=45): return {'id': 'l' + i, 'at': __import__('calendar').timegm((int(day[:4]), int(day[5:7]), int(day[8:]), 12, 0, 0)) * 1000, 'slot': i, 'sub': sub, 'topic': None, 'mins': mins, 'how': 0}
def _slots(a, day): return a.saved[KEY]['slots'].get(day, [])
def _all(a): return [x for d in a.saved[KEY]['slots'].values() for x in d]
def _settings(a): a.tap(css='#home [data-settings]')
def _subject(a): a.tap(css='#t-next [data-subj]')
def _finish(a): a.tap(css='#t-body [data-start]'); a.hours(.8)

def topics_go_into_the_timetable_at_once(a):
    "Adding topics changed nothing: every session still said Any topic."
    a.open(at='2026-12-15T09:41'); a.tap('Biology'); _put(a, '#x-date', '2027-01-05'); a.tap(css='#x-save'); a.yes('Any topic' in a.text(), 'the day did not start without topics')
    _subject(a); a.tap(css='#j-list'); a.tap(css='#subj [data-back]'); a.yes('Any topic' not in a.text(), 'today still says Any topic')
    a.yes(all(x['topic'] for x in _all(a)), 'a session is left without a topic')

def every_topic_takes_its_turn(a):
    "The same two topics came up every school day until the exam."
    a.open(_with([_sub(exam='2027-01-14', rates=(3, 3, 0, 1, 2, 3, 3))])); a.tap('Timetable'); a.tap(css='#p-rebuild')
    slots = a.saved[KEY]['slots']; n = {f't{i}': 0 for i in range(7)}
    for d in slots.values():
        a.yes(len({x['topic'] for x in d}) == len(d), 'a topic comes twice in one day')
        for x in d: n[x['topic']] += 1
    a.yes(min(n.values()) >= 2, f'a topic hardly comes up in a month: {n}'); a.yes(n['t3'] == max(n.values()) and n['t3'] > n['t0'], f'the red one does not come up most: {n}')
    days = sorted(slots); a.yes(not any({x['topic'] for x in slots[p]} == {x['topic'] for x in slots[q]} for p, q in zip(days, days[1:])), 'two days running are the same')

def a_topic_chosen_by_hand_stays(a):
    "Now that rating changes the sessions to come, one somebody chose themselves must not change."
    a.open(_with([_sub(rates=(3, 0, 0))])); a.tap(css='#t-body [data-ses]'); a.tap(css='#ss-top [data-t="t0"]'); a.tap(css='#s-done'); a.tap('Timetable'); a.tap(css='#p-rebuild')
    a.yes(any(x['id'] == 'a' and x['topic'] == 't0' for x in _slots(a, '2026-12-15')), 'it was changed for them')

def all_packed_says_so(a):
    "With all seven things packed the app said 'Timetable created'."
    a.open(_with([_sub(exam='2026-12-16')])); n = a.count('#t-ready .rv-chk button')
    for i in range(n): a.tap(css='#t-ready .rv-chk button', nth=i, wait=100)
    a.wait(300); a.yes('All packed' in a.text(), 'it does not say so'); a.yes(f'{n} of {n}' in a.text(), 'the count is wrong'); a.reopen(); a.yes(a.count('#t-ready .rv-tick.on') == n, 'the ticks are forgotten')

def a_setting_keeps_what_was_put_in_by_hand(a):
    "Changing any setting deleted sessions that were added or moved by hand."
    a.open(_with([_sub()])); a.tap('Add one'); a.tap(css='#n-min [data-v="15"]'); a.tap(css='#n-add')
    a.tap(css='#t-body [data-ses]'); a.tap(css='#ss-move'); _settings(a); a.tap(css='#st-we [data-v="3"]')
    a.yes([x['mins'] for x in _slots(a, '2026-12-15')] == [15], 'today is not as they left it: ' + str(_slots(a, '2026-12-15'))); a.yes(any(x['id'] == 'a' for x in _slots(a, '2026-12-16')), 'the moved one went back'); a.yes(len(_slots(a, '2026-12-16')) == 2, 'tomorrow got more than two')

def a_removed_session_does_not_come_back(a):
    "A session taken off a day came back with the next setting."
    a.open(_with([_sub()], {'2026-12-15': [_ses('a'), _ses('b')]})); a.tap(css='#t-body [data-ses]'); a.tap(css='#ss-del'); _settings(a); a.tap(css='#st-we [data-v="3"]'); a.yes(len(_slots(a, '2026-12-15')) == 1, 'it came back')
    a.tap(css='#st-rebuild'); a.yes(len(_slots(a, '2026-12-15')) == 2, 'Rebuild does not fill the day again')

def a_finished_session_is_saved_before_it_asks(a):
    "Closing the finished screen with X threw the whole session away."
    a.open(_with([_sub(rates=(1,))], {'2026-12-15': [_ses('a', topic='t0')]})); _finish(a); a.yes('Session done' in a.text(), 'it did not finish'); a.yes(len(a.saved[KEY]['log']) == 1, 'it is not saved yet')
    a.tap(css='#tm-how [data-h="3"]'); a.tap(css='#tm-x'); s = a.saved[KEY]; a.yes(len(s['log']) == 1 and s['log'][0]['mins'] == 45 and s['log'][0]['how'] == 3 and _slots(a, '2026-12-15')[0]['done'], 'X lost it')
    a.tap('Undo'); s = a.saved[KEY]; a.yes(not s['log'] and s['subs'][0]['topics'][0]['r'] == 1 and not _slots(a, '2026-12-15')[0]['done'], 'Undo leaves something behind')

def save_counts_a_session_once(a):
    "Saved first and asked after, a session must still count once."
    a.open(_with([_sub()])); _finish(a); a.yes(len(a.saved[KEY]['log']) == 1, 'not saved when it ended'); a.tap(css='#tm-m [data-m=cards]'); a.tap(css='#tm-brk'); a.yes('Have a break' in a.text(), 'no break'); l = a.saved[KEY]['log']; a.yes(len(l) == 1 and l[0]['m'] == 'cards', f'counted wrong: {l}')

def a_paused_session_is_there_on_coming_back(a):
    "Pausing and going home lost the session."
    a.open(_with([_sub()])); a.tap(css='#t-body [data-start]'); a.hours(.25); a.tap(css='#tm-p'); a.days(1); a.yes('Resume' in a.text() and any(x in a.text() for x in ('30:00', '29:5')), 'it is gone, or ran on')

def a_timer_left_overnight_asks_first(a):
    "A timer left running came back the next day as a finished session of that day."
    a.open(_with([_sub()])); a.tap(css='#t-body [data-start]'); a.days(1); a.yes('Did you finish it?' in a.text() and not a.saved[KEY]['log'], 'it does not ask'); a.tap(css='#tm-save'); l = a.saved[KEY]['log']; a.yes(len(l) == 1 and a.js(f"new Date({l[0]['at']}).getDate()") == 15, 'it counts for the wrong day')

def missed_sessions_can_be_fitted_in(a):
    "Missed sessions just disappeared."
    a.open(_with([_sub()], {'2026-12-13': [_ses('m1'), _ses('m2')], '2026-12-15': [_ses('a'), _ses('b')], '2026-12-16': [_ses('c'), _ses('d')]}))
    a.yes('2 sessions missed' in a.text(), 'nothing says so'); a.tap('Fit them in'); a.yes('missed' not in a.text(), 'it still says so'); a.yes([len(_slots(a, f'2026-12-{d}')) for d in (13, 15, 16)] == [0, 3, 3], 'they are not shared out')
    a.tap('Undo'); a.yes('2 sessions missed' in a.text(), 'Undo does not bring them back'); a.tap(css='#t-let'); a.reopen(); a.yes('missed' not in a.text(), 'leaving them does not last')

def a_missed_session_can_move_to_today(a):
    "A missed session could only be started, ticked or removed."
    a.open(_with([_sub()], {'2026-12-14': [_ses('m')], '2026-12-15': [_ses('a')]})); a.tap(css='[data-wk="2026-12-14"]'); a.tap(css='#d-body [data-ses]'); a.tap('Move to today'); a.yes([x['id'] for x in _slots(a, '2026-12-15')] == ['a', 'm'], 'it is not on today')

def missed_and_done_do_not_look_the_same(a):
    "In This week a missed session looked like a finished one."
    a.open(_with([_sub()], {'2026-12-14': [_ses('m'), _ses('n', done=True)], '2026-12-15': [_ses('a')]}, log=[_log('n', '2026-12-14')])); g = lambda i: a.js(f"(e=>getComputedStyle(e).backgroundColor+!!e.querySelector('svg'))(document.querySelectorAll('[data-wk=\"2026-12-14\"] i')[{i}])")
    a.yes(g(0) != g(1), 'they look the same')

def an_exam_on_a_subjects_page_is_for_that_subject(a):
    "On the Maths page Physics could be tapped, and a Maths exam was saved."
    a.open(_with([_sub('Maths')])); _subject(a); a.tap(css='#j-addp'); a.yes(a.count('#x-pick button') == 0 and a.js("document.querySelector('#x-subj').disabled"), 'another subject can be tapped')

def the_days_revised_are_the_same_everywhere(a):
    "Progress gave two numbers of days for one week."
    a.open(_with([_sub()], {'2026-12-14': [_ses('m')], '2026-12-15': [_ses('a')]})); a.tap(css='#t-body [data-ses]'); a.tap(css='#ss-tick'); a.tap(css='[data-wk="2026-12-14"]'); a.tap(css='#d-body [data-ses]'); a.tap(css='#ss-tick')
    a.tap('Progress'); a.yes(a.js("document.querySelectorAll('.rv-figs b')[2].innerText") == '2' and a.js("document.querySelector('.rv-runs b').innerText") == '2', 'yesterday is not counted as yesterday')

def the_first_days_average_is_of_the_days_so_far(a):
    "On the first day 45 minutes were called 6 minutes a day."
    a.open(_with([_sub()])); a.tap(css='#t-body [data-ses]'); a.tap(css='#ss-tick'); a.tap('Progress'); a.yes(a.js("document.querySelectorAll('.rv-figs b')[3].innerText") == '45 min', 'the average is over days before the app was there')

def minutes_to_go_are_added_up(a):
    "Two sessions of 45 and 15 minutes said 90 min to go."
    a.open(_with([_sub()], {'2026-12-15': [_ses('a'), _ses('b', mins=15)]})); a.yes('60 min to go' in a.text(), 'wrong minutes')

def deleting_a_paper_puts_the_topic_back(a):
    "A topic a past paper turned red stayed red after the paper was deleted."
    a.open(_with([_sub(rates=(3, 2))])); _subject(a); a.tap(css='#j-addpp'); a.type('June 2024', css='#pp-n'); a.type('40', css='#pp-got'); a.type('80', css='#pp-of'); a.tap(css='#pp-w [data-w="t0"]'); a.tap(css='#pp-save'); r = lambda: a.saved[KEY]['subs'][0]['topics'][0]['r']
    a.yes(r() == 1, 'it did not turn red'); a.tap(css='#j-body [data-pp]'); a.tap(css='#pp-del'); a.yes(r() == 3, 'it stays red'); a.tap('Undo'); a.yes(r() == 1 and len(a.saved[KEY]['pp']) == 1, 'Undo is only half')

def the_ring_adds_up_after_a_subject_is_deleted(a):
    "The ring said 1.5 h with half an hour in its list."
    a.open(_with([_sub(), _sub('Maths')], {'2026-12-15': [_ses('a', done=True), _ses('b', 'Maths', done=True)]}, log=[_log('a', '2026-12-15'), _log('b', '2026-12-15', 'Maths')])); a.tap('Exams'); a.tap(css='.rv-sc[data-subj="Maths"]'); a.tap(css='#j-edit'); a.tap(css='#j-del'); a.wait(600)
    if a.count('#prog') == 0: a.tap('Progress')
    t = a.js("document.querySelector('.rv-don').innerText"); a.yes('Deleted subjects' in t and t.count('50%') == 2, f'the list does not add up: {t!r}')

def the_timer_comes_up_and_goes_down(a):
    "The timer cut in with no movement, and the last message lay over Pause."
    a.open(_with([_sub()])); a.tap('Add one'); a.tap(css='#n-add'); a.tap(css='#t-body [data-start]', wait=0); a.yes(a.js("document.querySelector('#tm').getAnimations().length") > 0, 'it does not move'); a.yes(a.count('.ui-toast.is-open') == 0, 'the message is still there')
    a.wait(900); a.page.wait_for_timeout(500); a.tap(css='#tm-x', wait=0); a.page.wait_for_timeout(500); a.wait(500); a.yes(a.js("document.querySelector('#tm').hidden"), 'it does not go away')  # timing: a browser's own animation goes by the real clock

def the_colours_are_counted_as_they_are_tapped(a):
    "Six topics rated and it still said 0 red, 0 amber, 0 green."
    a.open(_with([_sub(rates=(0, 0))])); _subject(a); a.tap(css='[data-tid] [data-r="1"]'); a.tap(css='[data-tid] [data-r="3"]', nth=1); a.yes('1 red · 0 amber · 1 green' in a.text() and '50%' in a.text(), 'the count stands still')

def no_exam_time_is_made_up(a):
    "An exam nobody gave a time for said 09:00."
    a.open(); a.tap('Biology'); _put(a, '#x-date', '2026-12-17'); a.tap(css='#x-save'); a.yes(not a.saved[KEY]['subs'][0]['papers'][0]['time'], 'a time was saved'); day = lambda: (a.tap(css='[data-wk="2026-12-17"]'), a.js("document.querySelector('#d-body').innerText"), a.tap(css='#d-done'))[1]
    a.yes('09:00' not in day(), 'it says nine'); a.tap('Exams'); a.tap(css='[data-pap]'); a.tap('Set a time'); _put(a, '#x-time', '10:15'); a.tap(css='#x-save'); a.tap('Today'); a.yes('10:15' in day(), 'the real time is not shown')

def a_morning_saved_before_is_a_morning(a):
    "Morning, saved as 09:00, was shown as nine o'clock."
    a.open(_with([_sub(exam='2026-12-17')])); a.tap(css='[data-wk="2026-12-17"]'); t = a.js("document.querySelector('#d-body').innerText"); a.yes('morning' in t and '09:00' not in t, t)

def americans_get_their_own_school(a):
    "An American had only GCSE, A level and BTEC, and a week from Monday."
    a.open(_with([_sub('Math')]), us=True); a.yes(a.js("document.querySelector('#t-week [data-wk]').dataset.wk") == '2026-12-13', 'the week does not start on Sunday'); _subject(a); a.yes('GCSE' not in a.text(), 'GCSE on the page'); a.tap(css='#j-edit')
    a.yes(a.js("document.querySelector('#j-tg').innerText").split() == list('ABCDF'), 'no A to F'); a.yes(a.js("[...document.querySelectorAll('#j-q button')].filter((b) => !b.hidden).map((b) => b.textContent).join()") == 'A to F,AP,IB,My own grades', 'British exams are offered')

def no_exam_board_is_named(a):
    "The topic lists named another company."
    for s in ('Biology', 'Chemistry', 'Physics', 'Geography'):
        a.open(_with([_sub(s)])); _subject(a); a.yes('AQA' not in a.text(), f'{s} names one'); a.yes(f'GCSE {s} topics' in a.text(), 'the list is gone')

def the_finished_screen_fits_a_small_iphone(a):
    "On a small iPhone 'Save, then a break' lay under the edge of the screen."
    a.open(_with([_sub(rates=(1,))], {'2026-12-15': [_ses('a', topic='t0')]}), w=375, h=667); _finish(a); a.page.wait_for_timeout(600)  # timing: a browser's own animation goes by the real clock
    a.yes(a.js("document.querySelector('#tm-brk').getBoundingClientRect().bottom") <= 660, 'the second button is cut off'); a.yes(a.js("document.querySelector('#tm-m').getBoundingClientRect().bottom <= document.querySelector('#tm-save').getBoundingClientRect().top"), 'the choices run under Save')

def the_question_after_a_long_time_waits_for_an_answer(a):
    "Going home at Did you finish it? lost the session: it never asked again and nothing was kept."
    a.open(_with([_sub()])); a.tap(css='#t-body [data-start]'); a.days(1); a.yes('Did you finish it?' in a.text(), 'it does not ask'); a.reopen(); a.yes('Did you finish it?' in a.text(), 'it does not ask again')
    a.tap(css='#tm-save'); a.yes(len(a.saved[KEY]['log']) == 1 and not a.saved[KEY]['run'], 'it is not kept once'); a.reopen(); a.yes('Did you finish it?' not in a.text(), 'it asks after the answer')

def no_to_the_question_is_an_answer(a):
    "The cross on Did you finish it? must end it, and Save it must still keep it."
    a.open(_with([_sub()])); a.tap(css='#t-body [data-start]'); a.days(1); a.reopen(); a.tap(css='#tm-x'); a.yes(not a.saved[KEY]['log'] and not a.saved[KEY]['run'], 'the cross does not end it')
    a.tap('Save it'); a.yes(len(a.saved[KEY]['log']) == 1, 'Save it does not keep it'); a.reopen(); a.yes('Did you finish it?' not in a.text(), 'it asks again')

def a_long_subject_leaves_room_for_the_paper(a):
    "A long subject name ran out of its countdown tile and hid which paper it was."
    a.open(_with([_sub('Maths and everything else that goes on for')])); a.yes(a.js("(() => { const b = document.querySelector('.rv-ex button').getBoundingClientRect(), s = document.querySelector('.rv-ex small').getBoundingClientRect(); return s.height > 10 && s.bottom <= b.bottom - 8; })()"), 'Paper 1 is outside the tile')

# ---- lived with for a week on an American phone (30 December 2026, the fourth round)
_BRIT = r'''(() => { const o = [], w = document.createTreeWalker(document.body, 5); let n; while ((n = w.nextNode())) { if (n.nodeType === 1) { for (const k of ['aria-label', 'placeholder', 'data-sub']) if (n.getAttribute(k)) o.push(n.getAttribute(k)); } else if (!/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName) && !n.parentElement.closest('#j-qw[hidden], #j-qw')) o.push(n.data); } return o.filter((t) => /\brevis(e|ed|ion)\b|timetable|past paper|\bpapers?\b|\bamber\b|\bmarks\b|your mark\b|\bmocks?\b|specimen|blurting|GCSE|at weekends/i.test(t)).map((t) => t.trim().slice(0, 80)); })()'''

def an_american_never_reads_revision(a):
    "Study Plan on an American phone said Revision, Timetable, Past papers, Paper 1, marks and amber inside."
    a.open(us=True); bad = set(a.js(_BRIT)); a.tap('Biology'); _put(a, '#x-date', '2027-01-05'); bad |= set(a.js(_BRIT)); a.yes(a.js("document.querySelector('#x-paper').value") == 'Exam 1', 'it is called a paper'); a.tap(css='#x-save'); _subject(a); bad |= set(a.js(_BRIT)); a.tap(css='#j-list'); a.tap(css='[data-tid] [data-r="2"]'); a.tap(css='#j-addpp'); bad |= set(a.js(_BRIT)); a.tap(css='#pp-cancel'); a.tap(css='#subj [data-back]')
    _finish(a); bad |= set(a.js(_BRIT)); a.tap(css='#tm-save')
    for t in ('Schedule', 'Exams', 'Progress'): a.tap(t); bad |= set(a.js(_BRIT))
    a.yes(not bad, f'still British: {sorted(bad)}')

def what_an_american_typed_is_left_alone(a):
    "Only our own words are changed: a subject called Paper making stays as it was typed."
    a.open(_with([_sub('Paper revision marks')]), us=True); a.yes('Paper revision marks' in a.text() and 'Paper 1' in a.text(), 'their own words were changed'); a.tap('Schedule'); a.yes('Paper revision marks' in a.text(), 'changed in the schedule')

def an_american_gets_a_list_to_start_from(a):
    "In Britain Biology came with its topics; an American had to type every one."
    a.open(_with([_sub()]), us=True); _subject(a); a.tap(css='#j-list'); a.yes(len(a.saved[KEY]['subs'][0]['topics']) == 7 and 'GCSE' not in a.text(), 'no list')

def an_exam_half_typed_is_there_after_a_phone_call(a):
    "Going home in the middle of adding an exam lost all of it."
    a.open(_with([_sub()])); a.tap('Exams'); a.tap(css='#e-add'); a.type('Statistics', css='#x-subj'); _put(a, '#x-date', '2027-01-08'); a.tap('Set a time'); _put(a, '#x-time', '14:30'); a.tap(css='#x-len [data-v="90"]'); a.reopen()
    a.yes(a.js("['#x-subj','#x-date','#x-time'].map(c=>document.querySelector(c).value).join()") == 'Statistics,2027-01-08,14:30' and a.count('#sh-exam.is-open') == 1, 'it is gone'); a.tap(css='#x-save'); p = a.saved[KEY]['subs'][1]['papers'][0]; a.yes(p['time'] == '14:30' and p['len'] == 90, f'saved wrong: {p}'); a.reopen(); a.yes(a.count('#sh-exam.is-open') == 0, 'it opens again after Add')
    a.tap('Exams'); a.tap(css='#e-add'); a.type('Art', css='#x-subj'); a.tap(css='#x-cancel'); a.reopen(); a.yes(a.count('#sh-exam.is-open') == 0, 'it opens again after Cancel'); a.tap('Exams'); a.tap(css='#e-add'); a.type('Art', css='#x-subj'); a.days(1); a.yes(a.count('#sh-exam.is-open') == 0, 'it opens again the next day')

def an_exam_being_changed_is_the_same_exam_after_a_call(a):
    "Coming back to a half changed exam must change that one, not add another."
    a.open(_with([_sub()])); a.tap('Exams'); a.tap(css='[data-pap]'); _put(a, '#x-date', '2027-01-20'); a.reopen(); a.yes(a.count('#sh-exam.is-open') == 1, 'it is gone'); a.tap(css='#x-save'); s = a.saved[KEY]['subs']; a.yes(len(s) == 1 and [p['date'] for p in s[0]['papers']] == ['2027-01-20'], f'wrong: {s}')

def homework_and_a_paper_half_typed_are_there_too(a):
    "Homework and a past paper half typed were lost the same way."
    a.open(_with([_sub(rates=(3, 2))])); a.tap(css='[data-hwadd]'); a.type('Lab report', css='#hw-t'); a.tap('In a week'); a.reopen(); a.yes(a.js("document.querySelector('#hw-t').value") == 'Lab report', 'homework is gone'); a.tap(css='#hw-save'); h = a.saved[KEY]['hw']; a.yes(len(h) == 1 and h[0]['due'] == '2026-12-22', f'wrong: {h}')
    _subject(a); a.tap(css='#j-addpp'); a.type('Test A', css='#pp-n'); a.type('40', css='#pp-got'); a.type('80', css='#pp-of'); a.tap(css='#pp-w [data-w="t0"]'); a.reopen(); a.yes(a.count('#sh-pp.is-open') == 1 and '50%' in a.text(), 'the paper is gone'); a.tap(css='#pp-save'); p = a.saved[KEY]['pp']; a.yes(len(p) == 1 and p[0]['got'] == 40 and p[0]['weak'] == ['t0'], f'wrong: {p}')

def after_a_session_it_says_when_the_topic_comes_back(a):
    "After a session it said Session saved, and nothing of what comes next."
    a.open(_with([_sub(rates=(1, 1, 1))], {'2026-12-15': [_ses('a', topic='t0')], '2026-12-16': [_ses('b', topic='t0'), _ses('c', topic='t1')], '2026-12-17': [_ses('d', topic='t0'), _ses('e', topic='t1')]}, won={'first': '2026-12-01', 'rated': '2026-12-01'})); _finish(a); a.tap(css='#tm-how [data-h="1"]'); a.tap(css='#tm-save'); t = a.js("document.querySelector('.ui-toast').innerText"); s = a.saved[KEY]['slots']
    first = next((d for d in sorted(s) if any(x.get('topic') == 't0' and not x['done'] for x in s[d])), None); say = {'2026-12-16': 'tomorrow', '2026-12-17': 'on Thursday'}.get(first, 'nothing'); a.yes(f'Topic 0 comes back {say}' in t, f'{t!r}, and it is on {first}')

def a_session_finished_early_says_its_real_minutes(a):
    "Ten minutes of a 45 minute session were ticked as 45 min on Today and 10 in Progress."
    a.open(_with([_sub()])); a.tap(css='#t-body [data-start]'); a.hours(1 / 6); a.tap('Finish early'); a.tap(css='#tm-save'); t = a.js("document.querySelector('#t-body .rv-ses').innerText"); a.yes('10 min' in t and '45' not in t, t)

def a_new_week_is_planned_not_nought(a):
    "The first thing a new plan said was 0 of 10 sessions done."
    a.open(_with([_sub()], {'2026-12-15': [_ses('a')], '2026-12-16': [_ses('b')]})); a.yes('2 sessions planned' in a.text() and '0 of' not in a.text(), 'it starts at nought'); a.tap(css='#t-body [data-ses]'); a.tap(css='#ss-tick'); a.yes('1 of 2 sessions done' in a.text(), 'it does not count')

def a_session_without_topics_leads_to_them(a):
    "A session said Any topic and there was no way from it to the topics."
    a.open(_with([_sub()])); a.tap(css='#t-body [data-ses]'); a.yes('Swap for another subject' not in a.text(), 'it offers a swap with nothing to swap for'); a.tap(css='#ss-addt'); a.yes(a.js("(r => r.top >= 0 && r.bottom <= innerHeight)(document.querySelector('#j-new').getBoundingClientRect())"), 'the topics are not in view')

def an_exam_on_a_day_gone_by_says_where_it_is(a):
    "An exam put in with last week's date was added and could not be seen anywhere."
    a.open(); a.tap('Biology'); _put(a, '#x-date', '2026-12-10'); a.tap(css='#x-save'); a.yes('under Done in Exams' in a.text(), 'it does not say'); a.tap('Exams'); a.tap('Done'); a.yes('Biology' in a.text(), 'it is not there')

def every_box_says_its_name(a):
    "VoiceOver read the date and text boxes without a name."
    a.open(); a.yes(not a.js("[...document.querySelectorAll('.ui-sheet input')].filter(e => !e.getAttribute('aria-label')).map(e => e.id)"), 'boxes without a name')


def a_session_is_carried_to_another_day(a):
    "Moving a session went one day at a time, from its own sheet (1 January 2027)."
    a.open(_with([_sub()], {'2026-12-15': [_ses('a')], '2026-12-16': []})); a.js("[...document.querySelectorAll('.ui-screen:not([hidden]) [data-tab=plan]')].pop().click()"); a.wait(700)
    a.carry('[data-sl="2026-12-15|a"]', '.rv-day[data-day="2026-12-17"]'); a.yes([x['id'] for x in _slots(a, '2026-12-17')].count('a') == 1 and 'a' not in [x['id'] for x in _slots(a, '2026-12-15')], str(a.saved[KEY]['slots'])[:300])
    a.tap('Undo'); a.yes('a' in [x['id'] for x in _slots(a, '2026-12-15')], 'it did not come back')
