"""The pregnancy app, 30 December 2026."""
import datetime
AT = '2026-12-15T09:41'
def _due(days, at=AT): return (datetime.date.fromisoformat(at[:10]) + datetime.timedelta(days=days)).isoformat()
def _s(days=109, at=AT, **k): return {'pregnancy:v1': dict({'due': _due(days, at)}, **k)}
def _set(a, css, v): a.js("(()=>{const e=document.querySelector('%s');e.value='%s';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()" % (css, v)); a.wait(200)
def _tool(a, name): a.tap(css='.ui-tab[data-tab=tools]'); a.tap(css='#tools-list [data-tool=%s]' % name)
def _settings(a): a.tap(css='#home [data-settings]')
def _box(a, sel): return a.js("document.querySelector('%s').innerText" % sel)

def the_due_date_is_280_days_after_the_last_period(a):
    "A last period in summer time gave a due date a day early, because an hour goes missing in October."
    a.open(at='2026-12-30T09:41'); a.tap('My last period'); _set(a, '#f-date', '2026-06-01')
    a.yes('8 Mar 2027' in _box(a, '#f-calc') and '30 weeks, 2 days' in _box(a, '#f-calc'), 'says ' + _box(a, '#f-calc')); a.tap('Start')
    a.yes(a.saved['pregnancy:v1']['due'] == '2027-03-08', 'saved ' + str(a.saved['pregnancy:v1']['due']))

def the_week_is_right_on_both_sides_of_a_clock_change(a):
    "From March to October anybody due in winter was shown a day behind."
    for at, due, w, d in (('2027-04-09T09:41', '2027-12-01', 6, 2), ('2027-03-29T00:20', '2027-12-01', 4, 5), ('2026-11-02T09:41', '2027-05-10', 13, 0), ('2027-10-31T23:40', '2028-01-15', 29, 1)):
        n = 280 - (datetime.date.fromisoformat(due) - datetime.date.fromisoformat(at[:10])).days; assert (n // 7, n % 7) == (w, d), (n // 7, n % 7)
        a.open({'pregnancy:v1': {'due': due}}, at=at); t = a.text()
        a.yes(f'{w} weeks' in t and (('and %d day' % d) in t if d else 'and ' not in t.split('to go')[0].split('weeks')[1]), f'{at}, due {due}: not {w} weeks and {d}')

def a_contraction_goes_on_after_the_app_is_closed(a):
    "Leaving the app lost a contraction that was being timed."
    a.open(_s(5)); _tool(a, 'con'); a.tap(css='#con-btn'); a.reopen()
    a.yes('Tap when it stops' in a.text(), 'the contraction is gone'); a.tap(css='#con-btn'); c = a.saved['pregnancy:v1']['con']
    a.yes(len(c) == 1 and 55e3 < c[0]['e'] - c[0]['s'] < 90e3, 'its length is wrong: ' + str(c))

def a_count_of_kicks_goes_on_after_the_app_is_closed(a):
    "Leaving the app lost the kicks that were counted."
    a.open(_s()); _tool(a, 'mov')
    for _ in range(7): a.tap(css='#mov-btn', wait=150)
    a.reopen(); a.yes('6' in _box(a, '#mov-btn') and 'movements' in _box(a, '#mov-btn'), 'the count is gone: ' + _box(a, '#mov-btn'))
    a.tap(css='#mov-done'); a.yes([m['n'] for m in a.saved['pregnancy:v1']['mov']] == [6], 'not six kept')

def a_count_left_on_all_night_ends_at_its_last_kick(a):
    "A count that was left on ran until it was next looked at."
    a.open(_s()); _tool(a, 'mov')
    for _ in range(4): a.tap(css='#mov-btn', wait=150)
    a.days(1); m = a.saved['pregnancy:v1']['mov']
    a.yes(len(m) == 1 and m[0]['n'] == 3 and m[0]['e'] - m[0]['s'] < 6e4, 'kept as ' + str(m))

def a_contraction_left_running_is_asked_about(a):
    "A contraction that was left on for eight hours was saved as 480 minutes."
    a.open(_s(5)); _tool(a, 'con'); a.tap(css='#con-btn'); a.hours(8); a.tap(css='#con-btn')
    a.yes(not a.saved['pregnancy:v1'].get('con'), 'saved with no question: ' + str(a.saved['pregnancy:v1'].get('con')))
    a.tap('About 1 minute'); c = a.saved['pregnancy:v1']['con']; a.yes(len(c) == 1 and c[0]['e'] - c[0]['s'] == 6e4, 'the answer is not what was saved')

def a_running_contraction_can_be_dropped(a):
    "Once started, a contraction could not be called off."
    a.open(_s(5)); _tool(a, 'con'); a.tap(css='#con-btn'); a.wait(20000); a.tap('Cancel')
    a.yes('Contraction started' in _box(a, '#con-btn') and not a.saved['pregnancy:v1']['con'], 'it still runs, or was saved')
    a.tap('Undo'); a.yes('Tap when it stops' in _box(a, '#con-btn'), 'Undo does not bring it back')

def the_last_hour_moves_with_the_clock(a):
    "Two hours later the screen still said three in the last hour."
    now = int(datetime.datetime.fromisoformat(AT + '+00:00').timestamp() * 1000)
    a.open(_s(5, con=[{'id': str(i), 's': now - i * 3e5, 'e': now - i * 3e5 + 6e4} for i in (1, 2, 3)])); _tool(a, 'con')
    a.yes(_box(a, '#con-figs').startswith('3'), 'not three to begin with'); a.hours(2); a.yes(_box(a, '#con-figs').startswith('0'), 'still says ' + _box(a, '#con-figs'))

def nothing_moves_when_a_contraction_starts(a):
    "The line on breathing pushed everything under the button down a row."
    a.open(_s(5)); _tool(a, 'con'); y = "document.querySelector('#con-figs').getBoundingClientRect().top"
    was = a.js(y); a.tap(css='#con-btn'); a.yes(abs(a.js(y) - was) < 1, f'moved by {a.js(y) - was}')

def a_birth_has_an_ending_of_its_own(a):
    "The only way to stop the weeks spoke of losing the baby."
    a.open(_s(-3, names=[{'id': 'n', 'name': 'Isla', 'g': 'girl', 'fav': True}], plan={'partner': 'Sam'}, bag={'hat': True}, con=[{'id': 'c', 's': 1797000000000, 'e': 1797000060000}])); a.tap('My baby is here')
    _set(a, '#bo-date', '2026-12-13'); a.type('Isla', css='#bo-name'); a.tap(css='#bo-save'); t = a.text()
    a.yes('Hello, Isla' in t and '13 December' in t and '40 weeks, 1 day' in t, 'the page says: ' + t[:200]); a.yes('lost your baby' not in t and 'Miscarriage' not in t, 'it speaks of loss')
    a.yes(all(x in t for x in ('Contractions', 'Birth plan', 'Hospital bag', 'Baby names')), 'something that was saved is not listed')
    a.yes(a.saved['pregnancy:v1']['over'] == '2026-12-15', 'the daily reminder would go on'); a.reopen(); a.yes('Hello, Isla' in a.text(), 'gone when opened again')

def the_quiet_ending_lists_all_that_was_saved(a):
    "Contractions, the birth plan and the hospital bag were left out, though the page says that all of it stays."
    a.open(_s(20, over='2026-12-14', plan={'partner': 'Sam'}, bag={'hat': True}, con=[{'id': 'c', 's': 1797000000000, 'e': 1797000060000}])); t = a.text()
    a.yes('we are so sorry' in t and all(x in t for x in ('Contractions', 'Birth plan', 'Hospital bag')), 'left out'); a.yes('Hello' not in t, 'the wrong ending')

def today_comes_back_with_its_own_week_in_the_middle(a):
    "Back on Today, the row of weeks stood at 4 and a week looked at before was still up."
    a.open('demo'); a.tap(css='#wks [data-see="28"]'); a.tap(css='.ui-tab[data-tab=weeks]'); a.tap(css='#weeks .ui-tab[data-tab=home]')
    a.yes(_box(a, '.pg-wk') == '24 weeks', 'shows ' + _box(a, '.pg-wk'))
    x = a.js("(()=>{const r=document.querySelector('#wks').getBoundingClientRect(),o=document.querySelector('#wks .on').getBoundingClientRect();return Math.abs(o.left+o.width/2-r.left-r.width/2)})()"); a.yes(x < 4, f'{x} points from the middle')

def every_week_has_a_picture_that_is_there(a):
    "Week 7 asked for a picture that does not exist."
    import pathlib
    a.open(_s()); a.tap(css='.ui-tab[data-tab=weeks]'); src = a.js("[...document.querySelectorAll('#weeks-list img')].map(i=>i.getAttribute('src'))"); have = {p.stem for p in (pathlib.Path(__file__).resolve().parents[2] / 'public/kit3d').glob('*.webp')}
    a.yes(len(src) == 39, f'{len(src)} pictures'); a.yes(not [s for s in src if not s.startswith('data:') and s.split('/')[-1].split('.')[0] not in have], 'no such picture: ' + str([s for s in src if s.split('/')[-1].split('.')[0] not in have][:3])[:200])

def the_picture_never_gets_smaller_from_week_to_week(a):
    "One banana stood for week 20 and for week 30, drawn the same size."
    a.open(_s()); size = []
    for w in (6, 12, 20, 24, 30, 34, 40): a.js("document.querySelector('#wks [data-see=\"%d\"]').click()" % w); a.wait(100); size.append(a.js("document.querySelector('.pg-hero-art img').offsetWidth"))
    a.yes(all(x < y for x, y in zip(size, size[1:])), str(size))

def an_american_gets_american_numbers_and_clock(a):
    "An American was given two British help lines, British forms and a 24-hour clock."
    t0 = int(datetime.datetime(2026, 12, 20, 14, 0).timestamp() * 1000)
    a.open(_s(140, appts=[{'id': 'a', 't': t0, 'what': 'Check', 'where': '', 'note': ''}]), us=True); t = a.text()
    a.yes('2:00 pm' in t and '14:00' not in t, 'the clock'); a.yes('MATB1' not in t and 'employer' not in t, 'British forms')
    a.open(_s(140, over='2026-12-14'), us=True); a.yes('0303' not in a.text() and '0800' not in a.text() and '988' in a.text(), 'British help lines')
    a.open(_s(140, over='2026-12-14')); a.yes('0303 003 6464' in a.text(), 'the British ones are gone in Britain')

def the_due_date_is_the_same_in_both_places(a):
    "One day to go on top, and in 1 week underneath."
    a.open(_s(1)); t = a.text(); a.yes('1 day to go' in t and 'Tomorrow' in t and 'In 1 week' not in t, t[:700])
    a.open(_s(9)); a.yes('In 9 days' in a.text(), 'nine days'); a.open(_s(-1)); a.yes('1 day past your due date' in a.text(), 'one day past')

def a_note_with_no_symptom_is_found_again(a):
    "A note written on a day without a symptom was never shown again."
    a.open(_s()); _tool(a, 'health'); a.type('Fainted at work', css='#hl-note'); a.days(1); _tool(a, 'health'); a.yes('Fainted at work' in a.text(), 'not in Lately')
    a.tap('Fainted at work'); a.tap('Tired'); a.yes(a.saved['pregnancy:v1']['feel']['2026-12-15'] == {'s': ['tired'], 'note': 'Fainted at work'}, 'the day can not be put right: ' + str(a.saved['pregnancy:v1']['feel']))

def copy_everything_copies_everything(a):
    "Symptoms, notes, blood pressure, contractions, vitamins, the bag and the birth plan were left out."
    now = 1797000000000
    a.open(_s(feel={'2026-12-10': {'s': [], 'note': 'Fainted'}, '2026-12-11': {'s': ['itch'], 'note': ''}}, bp=[{'id': 'b', 't': now, 's': 131, 'd': 84}], con=[{'id': 'c', 's': now, 'e': now + 61000}], vit={'2026-12-10': ['vitd']}, plan={'partner': 'Sam'}, bag={'hat': True}))
    a.js("(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>{window.__c=t;return Promise.resolve()}}})})()"); _settings(a); a.tap(css='#s-copy'); c = a.js('window.__c') or ''
    a.yes(not [x for x in ('Fainted', 'Itching', '131/84', '1:01 long', 'Vitamin D', 'Sam', 'A hat') if x not in c], 'left out: ' + str([x for x in ('Fainted', 'Itching', '131/84', '1:01 long', 'Vitamin D', 'Sam', 'A hat') if x not in c]))

def a_last_period_to_come_is_turned_down(a):
    "A last period next week was accepted."
    a.open(); a.tap('My last period'); _set(a, '#f-date', '2026-12-23'); a.yes('look right' in _box(a, '#f-calc'), _box(a, '#f-calc')); a.tap('Start'); a.yes(not (a.saved.get('pregnancy:v1') or {}).get('due'), 'and it was saved')

def a_vaccine_opens_by_itself_and_can_be_done(a):
    "Tapping a vaccine marked Now opened an old week, and it said Now for sixteen weeks."
    a.open(_s(118)); a.tap('Whooping cough vaccine'); t = _box(a, '#wk-body'); a.yes(t.startswith('Whooping cough vaccine') and 'avocado' not in t, 'opened: ' + t[:80])
    a.tap('I’ve done this'); a.yes('Whooping cough vaccine' not in _box(a, '#home-body'), 'still there'); a.tap('Undo'); a.yes('Whooping cough vaccine' in _box(a, '#home-body'), 'Undo does not bring it back')

def a_new_pregnancy_opens_at_the_top(a):
    "On a small phone, Start left the first page of the weeks scrolled half way down."
    a.open(w=375, h=560); _set(a, '#f-date', '2027-03-08'); a.js("document.querySelector('#home .ui-scroll').scrollTop=200"); a.tap(css='#f-go'); a.yes(a.js("document.querySelector('#home .ui-scroll').scrollTop") == 0, 'still scrolled')

def lines_of_the_united_states_show_only_there(a):
    "A Canadian phone was given two help lines that answer only in the United States."
    a.open(_s(140, over='2026-12-14'), us=True); t = a.text(); a.yes('988' in t and '833 852' not in t and '800 821' not in t, 'host.us is missing: ' + t[-400:])
    a.js("(()=>{host.us=true;document.dispatchEvent(new Event('visibilitychange'))})()"); a.wait(300); t = a.text(); a.yes('833 852 6262' in t and '800 821 6819' in t and '988' not in t, 'the United States: ' + t[-400:])

def a_new_due_date_after_the_birth_can_be_undone(a):
    "Setting a due date once the baby was born wiped the name and the birthday, with no way back."
    b = {'d': '2026-12-14', 'name': 'Ada'}; a.open(_s(2, over='2026-12-14', born=b)); _settings(a); a.yes('Start a new pregnancy' in a.text(), 'the row does not say what it does')
    a.tap(css='#s-due'); _set(a, '#d-date', '2027-06-01'); a.tap(css='#du-save'); a.tap('Undo'); s = a.saved['pregnancy:v1']; a.yes(s.get('born') == b and s['over'] == '2026-12-14' and s['due'] == _due(2), f"left: {s.get('born')} {s.get('over')} {s.get('due')}")
    a.tap(css='#set [data-back]'); a.yes('Hello, Ada' in a.text(), 'the page of the birth is not back')

def weeks_stopped_before_can_still_become_a_birth(a):
    "Whoever had stopped the weeks when that was the only way had no way to say that the baby is here."
    a.open(_s(2, over='2026-12-14')); _settings(a); a.yes(a.count('#s-nick') == 0, 'the nickname is asked for after the weeks have stopped'); a.tap(css='#s-born'); a.tap(css='#bo-save'); a.yes('Your baby is here' in a.text() and 'so sorry' not in a.text(), a.text()[:200])
    a.open(_s(190, over='2026-12-14')); _settings(a); a.yes(a.count('#s-born') == 0, 'asked after a loss at 12 weeks')


def the_tools_on_today_fit_the_week(a):
    "At 8 weeks the four tools on Today began with kicks and labour."
    t = lambda: _box(a, '.pg-tools'); a.open(); a.yes('Labour' not in t() and 'Ask' in t(), 'before the first date: ' + t())
    a.open(_s(280 - 59)); a.yes('Labour' not in t() and 'Kicks' not in t(), 'at 8 weeks: ' + t())
    a.open(_s(10)); a.yes(t().startswith('Labour') and 'Kicks' in t(), 'at 38 weeks: ' + t())

def a_vitamin_is_ticked_on_today(a):
    "The folic acid taken every day was four taps away, under a page of symptoms."
    a.open(_s(280 - 59)); a.tap(css='#home [data-vit=folic]'); a.yes(a.saved['pregnancy:v1']['vit'] == {'2026-12-15': ['folic']} and 'Taken today' in _box(a, '#home-body'), 'not ticked')
    _tool(a, 'health'); a.yes(a.js("document.querySelector('#hl-vit [data-v=folic]').getAttribute('aria-pressed')") == 'true', 'two pages say two things')
    a.tap(css='#health [data-back]'); a.tap(css='#tools .ui-tab[data-tab=home]'); a.tap(css='#home [data-vit=folic]'); a.yes(a.saved['pregnancy:v1']['vit'] == {}, 'a second tap does not take it off')
    a.days(1); a.yes('Tap when you’ve taken it' in _box(a, '#home-body'), 'ticked already the next day')

def how_you_feel_is_one_tap_from_today(a):
    "How you feel could only be reached through Tools, and Today never said what was noted."
    a.open(_s(280 - 59)); a.tap('How do you feel?'); a.tap('Feeling sick'); a.yes('1 noted' in _box(a, '#hl-n'), 'the count stands still'); a.tap(css='#health [data-back]')
    a.yes('Feeling sick' in _box(a, '#home-body'), 'Today does not say it')

def a_scan_that_is_booked_is_in_coming_up_once(a):
    "Once the scan was booked, Coming up had it twice, and the day offered was always tomorrow."
    a.open(_s(280 - 59)); a.tap('Your dating scan'); a.tap('Add an appointment', wait=1200); a.yes(a.js("document.querySelector('#ap-date').value") == '2027-01-02', 'the day offered: ' + a.js("document.querySelector('#ap-date').value"))
    a.tap(css='#ap-save'); a.yes(a.count('#home [data-appt]') == 1 and a.count('#home [data-mile=scan1]') == 0, 'twice, or not there')
    a.tap('Dating scan'); a.tap(css='#ap-del'); a.yes(a.count('#home [data-mile=scan1]') == 1, 'not back once it is deleted')

def questions_stand_beside_the_appointment(a):
    "The questions written for the midwife were not mentioned on the day of the appointment."
    d = lambda n: int((datetime.datetime(2026, 12, 15, 14, 0) + datetime.timedelta(days=n)).timestamp() * 1000); q = [{'id': 'q', 'text': 'Can I swim?', 'done': False}, {'id': 'r', 'text': 'Old one', 'done': True}]
    ap = lambda n: [{'id': 'a', 't': d(n), 'what': 'Midwife check', 'where': 'Elm Road', 'note': ''}]
    a.open(_s(140, appts=ap(1), ask=q)); a.yes('1 question to ask' in a.text(), 'not on the day before'); a.tap('1 question to ask'); a.yes('Can I swim?' in a.text(), 'it does not open them')
    a.open(_s(140, appts=ap(9), ask=q)); a.yes('to ask' not in _box(a, '#home-body'), 'nine days early')

def a_kick_tapped_by_mistake_comes_off(a):
    "A tap too many could not be taken off a count."
    a.open(_s()); _tool(a, 'mov')
    for _ in range(4): a.tap(css='#mov-btn', wait=150)
    a.tap('Take one off'); a.tap(css='#mov-done'); a.yes([m['n'] for m in a.saved['pregnancy:v1']['mov']] == [2], str(a.saved['pregnancy:v1']['mov']))

def a_slow_tap_is_never_lost(a):
    "The buttons were drawn again each second, so a finger down at that moment did nothing."
    a.open(_s()); _tool(a, 'mov'); a.tap(css='#mov-btn'); a.tap(css='#mov-btn')
    for css in ('#mov-btn b', '#mov-done'):
        b = a.page.locator(css).bounding_box(); a.page.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); a.page.mouse.down(); a.wait(1300); a.page.mouse.up(); a.wait(300)
        if css == '#mov-btn b': a.yes(a.saved['pregnancy:v1']['movOn']['n'] == 2, 'a kick was lost')
    a.yes(not a.saved['pregnancy:v1']['movOn'], 'Done was lost')

def the_count_button_is_whole_on_a_small_phone(a):
    "A long red box pushed the button that counts half off a small phone."
    a.open(_s(), w=375, h=560); _tool(a, 'mov'); a.wait(900); a.yes(a.js("document.querySelector('#mov-btn').getBoundingClientRect().bottom") < 420, 'still low')
    y = "document.querySelector('#mov-call').getBoundingClientRect().top"; was = a.js(y); a.tap(css='#mov-btn'); a.yes(abs(a.js(y) - was) < 1, f'moved by {a.js(y) - was}')

def a_second_pregnancy_starts_afresh(a):
    "What was done in the last pregnancy was left out of Coming up in the next one."
    old = [{'id': 'a', 't': int(datetime.datetime(2026, 6, 1, 10).timestamp() * 1000), 'what': 'Dating scan', 'where': '', 'note': ''}]
    a.open(_s(2, over='2026-12-14', born={'d': '2026-12-14', 'name': 'Ada'}, miles={'scan1': '2026-06-01', 'first': '2026-05-01'}, appts=old)); _settings(a); a.tap(css='#s-due'); _set(a, '#d-date', _due(280 - 59)); a.tap(css='#du-save'); a.tap(css='#set [data-back]')
    t = _box(a, '#home-body'); a.yes(a.count('#home [data-mile=scan1]') == 1 and a.count('#home [data-mile=first]') == 1, t[-600:])
