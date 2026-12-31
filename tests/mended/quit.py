"""Quit: what the overnight teardown found (30 December 2026)."""
import datetime
D, H = 864e5, 36e5
def _t(iso): return datetime.datetime.fromisoformat(iso + '+00:00').timestamp() * 1000
NOW = _t('2026-12-15T09:41')
def _one(mode='quit', ago=10, uses=(), slips=(), urges=(), **k):
    it = {'id': 'a1', 'name': 'Smoking', 'icon': 'nosmoke', 'color': '#8a6a52', 'kind': 'smoke', 'mode': mode, 'start': NOW - ago * D, 'since': NOW - ago * D, 'stepFrom': NOW - ago * D, 'per': 'day', 'cost': 10, 'mins': 0, 'amount': 10, 'unit': 'cigarettes', 'limit': 3, 'limitPer': 'day', **k}
    return {'quit:v1': {'v': 2, 'items': [it], 'cur': 'a1', 'slips': {'a1': list(slips)}, 'urges': {'a1': list(urges)}, 'uses': {'a1': list(uses)}, 'pledges': {}, 'checks': {}, 'goals': {}, 'steps': {}, 'seen': {'a1': 9999}, 'reasons': [], 'goal': 90, 'money': '£'}}
def _drink(**k): return _one('cut', **{'name': 'Drinking', 'kind': 'drink', 'unit': 'drinks', 'amount': 21, 'cost': 105, 'per': 'week', **k})
def _go(a, to): a.js(f"[...document.querySelectorAll('[data-tab={to}]')].find((e) => e.offsetParent).click()"); a.wait(900)
def _box(a, css): return a.js(f"document.querySelector('{css}').innerText.replace(/\\s+/g, ' ')")
def _s(a): return a.saved['quit:v1']
def _hero(a): return _box(a, '#htx')
def _settings_date(a, iso):
    a.js("document.querySelector('#gear').click()"); a.wait(900); a.tap(css='#set-items [data-e]'); a.page.fill('#e-date', iso); a.tap(css='#e-save')

def _abroad(a, data='empty', states=True):
    "a phone that dials 911: from the United States, or (states=False) from Canada"
    a.open(data, us=True); a.page.add_init_script('window.host.us = %s' % ('true' if states else 'false')); a.page.reload(); a.wait(900)

def heavy_days_take_from_what_is_kept(a):
    "Somebody who drank just as much as before, but on three days, was told they had kept £61.50."
    a.open(_drink(ago=7, uses=[{'t': _t('2026-12-%02dT20:00' % d), 'n': 1} for d in (10, 12, 14) for _ in range(7)])); _go(a, 'wins')
    m = _box(a, '#w-money'); kept = float(m.split('£')[1].split()[0].replace(',', '')); a.yes(kept < 8, f'21 drinks in a week is what they had before, and it says £{kept} kept')
def more_than_before_keeps_nothing_and_less_keeps_the_rest(a):
    "Somebody who drank more than before was still told of money kept; one a day in place of three must still be counted, to the pound."
    kept = lambda: float(_box(a, '#w-money').split('£')[1].split()[0].replace(',', ''))
    a.open(_drink(ago=7, uses=[{'t': _t('2026-12-%02dT20:00' % d), 'n': 1} for d in (9, 10, 12, 14) for _ in range(7)])); _go(a, 'wins'); a.yes(kept() == 0, f'28 drinks, 21 before, and £{kept()} kept')
    a.open(_drink(ago=7, uses=[{'t': _t('2026-12-%02dT20:00' % d), 'n': 1} for d in range(8, 15)])); _go(a, 'wins'); a.yes(75 < kept() < 77, f'one a day for a week in place of three keeps about £76, and it says £{kept()}')
def a_drink_can_be_taken_off_later(a):
    "A drink logged by mistake could never be removed once the note with Undo had gone."
    a.open(_drink(ago=7, uses=[{'t': _t('2026-12-14T20:00'), 'n': 1}, {'t': _t('2026-12-14T21:30'), 'n': 1}])); a.tap(css='#week [data-d="2026-12-14"]')
    a.yes('21:30' in _box(a, '#day-s'), 'the day does not list the drinks with their times'); a.tap('Remove', nth=1); a.wait(500)
    a.yes(len(_s(a)['uses']['a1']) == 1, 'the drink is still there'); a.tap('Undo'); a.yes(len(_s(a)['uses']['a1']) == 2, 'Undo does not bring it back')
def an_american_gets_american_helplines(a):
    "A phone from the United States was given Samaritans, Childline and 999."
    _abroad(a, _one()); a.tap(css='#support [data-sup=help]'); t = _box(a, '#help-s')
    for w in ('988', '1-800-784-8669', '911'): a.yes(w in t, f'{w} is not among the helplines')
    a.tap(css='#h-close'); a.tap(css='#sos'); t += _box(a, '.qt-help'); a.yes('988' in _box(a, '.qt-help'), 'the urge screen has no 988'); a.tap(css='#s-close')
    a.js("document.querySelector('#gear').click()"); a.wait(900); t += _box(a, '#set')
    for w in ('Samaritans', '116 123', '999', 'Childline', 'Scotland'): a.yes(w not in t, f'an American still reads {w}')
def an_american_who_drinks_is_sent_to_an_american_line(a):
    "The warning about stopping drink all at once sent an American to a GP and to Drinkline."
    _abroad(a); a.tap('Drinking'); t = _box(a, '#e-safe'); a.yes('1-800-662-4357' in t and 'Drinkline' not in t and 'GP' not in t, f'it says: {t}')
def an_urge_changed_to_gave_in_starts_the_count_again(a):
    "An urge changed to I gave in left the free days running."
    a.open(_one(urges=[{'t': NOW - 2 * H, 'lvl': 6, 'trig': [], 'helped': [], 'out': 'rode'}])); _go(a, 'urges')
    a.tap(css='#u-list .ui-swipe-row'); a.tap(css='#u-out [data-v=slip]'); a.tap(css='#u-save'); _go(a, 'home'); a.yes('hours' in _hero(a), f'Today still says {_hero(a)}')
    _go(a, 'urges'); a.tap(css='#u-list .ui-swipe-row'); a.tap(css='#u-out [data-v=rode]'); a.tap(css='#u-save'); _go(a, 'home'); a.yes('10 days' in _hero(a), f'changed back, Today says {_hero(a)}')
def deleting_an_urge_takes_its_slip_with_it(a):
    "Deleting an urge logged as I gave in left the count at a few seconds."
    a.open(_one()); _go(a, 'urges'); a.tap(css='#u-log'); a.tap(css='#u-lvl [data-v="8"]'); a.tap(css='#u-out [data-v=slip]'); a.tap(css='#u-save')
    a.tap(css='#u-list .ui-swipe-row'); a.tap(css='#u-del'); a.yes(not _s(a)['slips']['a1'], 'the slip is still there'); a.tap('Undo'); a.yes(len(_s(a)['slips']['a1']) == 1 and len(_s(a)['urges']['a1']) == 1, 'Undo does not bring both back')
def a_last_time_before_a_slip_asks_and_counts_from_there(a):
    "After a slip, setting When was the last time to an earlier day did nothing and said nothing."
    a.open(_one(slips=[{'t': NOW - H, 'trig': [], 'note': ''}])); _settings_date(a, '2026-12-05T09:41'); a.yes('Remove the slip on 15 December' in a.text(), 'nothing is asked about the slip'); a.tap('Remove and save', wait=1200)
    a.yes(not _s(a)['slips']['a1'], 'the slip is still there'); a.tap(css='#set [data-back]'); a.yes('10 days' in _hero(a), f'Today says {_hero(a)}')
def a_later_start_puts_the_money_right_too(a):
    "Moving the start from 10 days ago to 2 kept £100 and the 1 week medal."
    a.open(_one()); _settings_date(a, '2026-12-13T09:41'); a.tap(css='#set [data-back]'); a.yes('£20.0' in _box(a, '#figs'), f'the money is {_box(a, "#figs")}')
    _go(a, 'prog'); a.yes('1 of 10' in _box(a, '#p-body'), 'medals from before are still there')
def two_in_the_morning_is_night(a):
    "An urge at 02:20 was counted as Afternoon."
    a.open(_one(urges=[{'t': _t('2026-12-15T02:20'), 'lvl': 6, 'trig': [], 'helped': [], 'out': 'rode'}])); _go(a, 'urges'); a.yes('Night when most come' in _box(a, '#u-body'), 'two in the morning is not Night')
def a_weekly_limit_marks_red_only_once_it_is_gone(a):
    "On a limit of 10 a week, two drinks on a day was marked as over."
    use = lambda n: [{'t': _t('2026-12-14T20:00') + i, 'n': 1} for i in range(n)]
    a.open(_drink(ago=7, limit=10, limitPer='week', uses=use(2))); _go(a, 'prog'); a.yes(a.count('#p-cal .over') == 0, 'a day of two is marked as over')
    a.open(_drink(ago=7, limit=10, limitPer='week', uses=use(11))); _go(a, 'prog'); a.yes(a.count('#p-cal .over') == 1, 'the day the limit went is not marked')
def days_before_the_app_are_not_days_with_none(a):
    "Cutting down since 20 days ago gave £200 kept, 21 days within the limit and four medals at once."
    a.open(); a.tap('Drinking'); a.tap('Cut down'); a.tap('Pick a day'); a.page.fill('#e-date', '2026-11-25T09:00'); a.page.fill('#e-amt', '2'); a.page.fill('#e-cost', '10'); a.tap(css='#e-save')
    _go(a, 'wins'); kept = float(_box(a, '#w-money').split('£')[1].split()[0].replace(',', '')); a.yes(kept < 10, f'£{kept} kept before anything was logged'); _go(a, 'prog'); a.yes('1 of 10' in _box(a, '#p-body'), 'medals for days nobody told it about')
def the_first_figures_are_never_cut(a):
    "The money ran into the line beside it, and a new person read £0.00."
    a.open(_one(), w=375, h=600); a.yes(a.js("[...document.querySelectorAll('#figs .qt-fig b')].every((b) => { const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().right <= b.parentElement.getBoundingClientRect().right + .5; })"), 'a figure is wider than its room')
    a.open(_one(ago=0)); a.yes('£0.00' not in _box(a, '#figs') and '£10' in _box(a, '#figs'), f'the first figures: {_box(a, "#figs")}')
def a_slip_called_off_is_not_said_anywhere(a):
    "Check in, I slipped, then Cancel left the day saying both I slipped and Free."
    a.open(_one()); a.tap(css='#check'); a.tap(css='#c-how [data-v=slip]'); a.tap(css='#c-save', wait=1500); a.tap(css='#l-cancel', wait=1500)
    a.yes(not _s(a)['checks'], 'the check-in was saved without its slip'); a.yes(a.count('#c-save') == 1, 'they are not taken back to the check-in'); a.tap(css='#c-cancel')
    a.tap(css='#sos'); a.tap(css='#s-slip', wait=1500); a.tap(css='#l-cancel'); a.yes(not _s(a)['urges'].get('a1'), 'a time they gave in was saved without its slip')
def a_check_in_is_about_one_thing(a):
    "A check-in for Smoking showed as one for Drinking as well."
    d = _one(); d['quit:v1']['items'].append({**d['quit:v1']['items'][0], 'id': 'b2', 'name': 'Sugar', 'kind': 'sugar'}); a.open(d); a.tap(css='#check'); a.tap(css='#c-how [data-v=urge]'); a.tap(css='#c-save')
    a.yes('Urges' in _box(a, '#check'), 'the check-in is not there'); a.tap(css='#chips [data-it=b2]'); a.yes('How did' in _box(a, '#check'), f'the other one says {_box(a, "#check")}')
def a_pledge_has_no_tick_before_it_is_made(a):
    "Pledge had its tick from the start, so making it changed nothing."
    a.open(_one()); see = "getComputedStyle(document.querySelector('#pledge .k')).opacity"; a.yes(a.js(see) == '0', 'the tick is there before'); a.tap(css='#pledge'); a.js('document.getAnimations().forEach((x) => { try { x.finish(); } catch (e) {} })'); a.yes(a.js(see) == '1', 'the tick is not there after')
def the_first_breath_is_seen(a):
    "The breathing circle stood at its full size for the whole first breath."
    wide = "document.querySelector('#s-circle').classList.contains('in')"
    a.open(_one()); a.tap(css='#sos', wait=100); a.yes(not a.js(wide), 'it opens at once, before the sheet is up'); a.wait(900); a.yes(a.js(wide), 'the first breath never comes')
def the_urge_screen_can_be_read(a):
    "On the urge screen the main button, the tick and the picked chip were blue on blue."
    a.open(_one()); a.tap(css='#sos'); bg = "getComputedStyle(document.querySelector('%s')).%s"; a.yes(a.js(bg % ('#s-ok', 'backgroundColor')) == 'rgb(255, 255, 255)', 'the main button has no ground of its own')
    a.tap(css='#s-ok'); a.yes(a.js(bg % ('#sosb svg.badge', 'fill')) == 'rgb(255, 255, 255)', 'the tick cannot be seen'); a.yes(a.js(bg % ('#s-help .on', 'backgroundColor')) == 'rgb(255, 255, 255)', 'the picked chip looks unpicked')

def a_canadian_gets_only_the_lines_that_work_there(a):
    "A phone from Canada was given the Quitline, SAMHSA and the gambling line, which work only in the United States."
    for kind in ('smoke', 'drink', 'gamble'):
        _abroad(a, _one(kind=kind), states=False); a.tap(css='#support [data-sup=help]'); t = _box(a, '#help-s'); a.yes('988' in t and '911' in t and '988 Lifeline' not in t and '1-800' not in t and 'Samaritans' not in t, f'{kind}: {t}'); a.yes('SAMHSA' not in _box(a, '#support') and 'Quitline' not in _box(a, '#support'), 'the row on Today names a line that is not there')
    _abroad(a, states=False); a.tap('Drinking'); t = _box(a, '#e-safe'); a.yes('talk to your doctor.' in t and 'SAMHSA' not in t, f'the warning: {t}')
def putting_the_hour_of_a_relapse_right_keeps_what_was_before(a):
    "60 days free, Just now, then the time moved back an hour: £600, the best run and every medal were gone."
    a.open(_one(ago=60)); a.js("document.querySelector('#gear').click()"); a.wait(900); a.tap(css='#set-items [data-e]'); a.tap(css='#e-when [data-v=now]'); a.tap(css='#e-save'); a.tap(css='#set [data-back]'); a.wait(5000)
    _settings_date(a, '2026-12-15T08:30'); a.tap(css='#set [data-back]'); a.yes('1 hour' in _hero(a), f'Today says {_hero(a)}'); a.yes('£600' in _box(a, '#figs'), f'the money is {_box(a, "#figs")}')
    _go(a, 'prog'); a.yes('5 of 10' in _box(a, '#p-body') and '59 days, your best run' in _box(a, '#p-body'), _box(a, '#p-body')[:160])
def stopping_after_cutting_down_counts_from_the_last_one(a):
    "Two drinks on each of three days while cutting down, then Stop completely: Alcohol free for 3 days."
    uses = [{'t': _t('2026-12-%02dT%d:00' % (d, h)), 'n': 1} for d in (12, 13, 14) for h in (19, 21)]; a.open(_drink(ago=5, uses=uses))
    a.js("document.querySelector('#gear').click()"); a.wait(900); a.tap(css='#set-items [data-e]'); a.tap(css='#e-mode [data-v=quit]'); a.yes(a.js("document.querySelector('#e-date').value") == '2026-12-14T21:00', 'the last time is not the last drink')
    a.tap(css='#e-save'); a.tap(css='#set [data-back]', wait=100); a.yes('12 hours' in _hero(a), f'Today says {_hero(a)}'); a.tap('Undo'); a.yes(_s(a)['items'][0]['mode'] == 'cut' and len(_s(a)['uses']['a1']) == 6, 'Undo does not go back to cutting down')
    a.js("document.querySelector('#gear').click()"); a.wait(900); a.tap(css='#set-items [data-e]'); a.tap(css='#e-mode [data-v=quit]'); a.tap(css='#e-save'); a.tap(css='#set [data-back]'); _go(a, 'prog')
    t = _box(a, '#p-body'); a.yes('2 days free in total' in t and '1 days' not in t, 'the days with a drink count as free: ' + t[:160]); a.yes('2 runs' in t, 'every gap between two drinks is a run'); a.tap(css='#p-cal .slip'); a.yes('2 drinks' in _box(a, '#day-s') and 'A free day' not in _box(a, '#day-s'), _box(a, '#day-s'))
def stopping_with_nothing_logged_or_a_day_of_their_own(a):
    "Changing the aim must leave a day they picked themselves alone, and count from the start when nothing was logged."
    a.open(_drink(ago=5)); a.js("document.querySelector('#gear').click()"); a.wait(900); a.tap(css='#set-items [data-e]'); a.tap(css='#e-mode [data-v=quit]'); a.tap(css='#e-mode [data-v=cut]'); a.tap(css='#e-mode [data-v=quit]'); a.tap(css='#e-save'); a.tap(css='#set [data-back]'); a.yes('5 days' in _hero(a), f'nothing logged: {_hero(a)}')
    a.open(_drink(ago=5, uses=[{'t': _t('2026-12-12T20:00'), 'n': 1}])); a.js("document.querySelector('#gear').click()"); a.wait(900); a.tap(css='#set-items [data-e]'); a.page.fill('#e-date', '2026-12-13T09:41'); a.tap(css='#e-mode [data-v=quit]'); a.tap(css='#e-save'); a.tap(css='#set [data-back]'); a.yes('2 days' in _hero(a), f'a day of their own: {_hero(a)}')
def a_weekly_limit_starts_on_their_own_first_day(a):
    "In America the calendar began on Sunday and the weekly limit on Monday, so Sunday's drinks were not in this week."
    d = _drink(ago=9, limit=10, limitPer='week', uses=[{'t': _t('2026-12-13T20:00') + i, 'n': 1} for i in range(4)])
    a.open(d, us=True); a.yes('6 left this week' in a.text(), 'Sunday is not in the American week'); a.open(d); a.yes('10 left this week' in a.text(), 'a British week no longer starts on Monday')

BRITISH = ('Samaritans', '116 123', '999', 'Childline', 'Drinkline', 'FRANK', 'Smokefree', 'Scotland', 'GP', '988', '911', '1-800')
def _away(a, data='empty', way="sos = 'away'"):
    "a phone from neither Britain nor America: the host says so, or it counts in dollars or euros"
    a.open(data); a.page.add_init_script('window.host.%s' % way); a.page.reload(); a.wait(900)
def _own(a, name):
    a.tap(css='#first-own'); a.type(name, css='#e-name')
def _hidden(a, css): return a.js(f"document.querySelector('{css}').hidden")
def _day(a): return _box(a, '#support') + _box(a, '#help-s')

def a_medicine_of_their_own_says_ask_a_doctor_first(a):
    "Free from Xanax began with no word that stopping a medicine suddenly can be dangerous."
    a.open(); _own(a, 'Xanax'); t = _box(a, '#e-safe'); a.yes(not _hidden(a, '#e-safe') and 'stopping suddenly can be dangerous. Talk to your GP or pharmacist before you stop.' in t and '0300 123 6600' in t, f'it says: {t}')
    _abroad(a); _own(a, 'Oxycodone'); t = _box(a, '#e-safe'); a.yes('Talk to your doctor before you stop.' in t and '1-800-662-4357' in t and 'FRANK' not in t and 'GP' not in t, f'an American reads: {t}')
    _abroad(a, states=False); _own(a, 'Propranolol'); t = _box(a, '#e-safe'); a.yes('Talk to your doctor before you stop.' in t and '1-800' not in t and 'FRANK' not in t, f'a Canadian reads: {t}')
def the_warning_is_read_before_the_counting_starts(a):
    "With the keyboard up the warning lay under it, and Start began the count at once."
    for name in ('Valium', 'Vodka'):
        a.open(); _own(a, name); a.tap(css='#e-save'); a.yes(not _s(a)['items'], f'{name}: it began with the warning under the keyboard')
        a.yes(a.js("(() => { const r = document.querySelector('#e-safe').getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; })()"), f'{name}: the warning is not brought up'); a.tap(css='#e-save'); a.yes(len(_s(a)['items']) == 1, f'{name}: the second tap does not start it')
    a.open(); _own(a, 'Biting my nails'); a.tap(css='#e-save'); a.yes(len(_s(a)['items']) == 1, 'nails take a second tap')
def beta_blockers_are_not_betting(a):
    "Beta blockers were read as betting, hydromorphone as a phone, energy drinks as alcohol."
    for name, no in (('Beta blockers', 'Bet free'), ('Hydromorphone', 'social'), ('Energy drinks', 'Alcohol')):
        a.open(); _own(a, name); a.tap(css='#e-save'); (not _s(a)['items']) and a.tap(css='#e-save'); a.yes(no not in _hero(a), f'{name}: {_hero(a)}')
    a.open(); _own(a, 'Alcohol and pills'); a.yes('Drinkline' in _box(a, '#e-safe'), 'alcohol with something beside it loses its own warning')
def a_medicine_counted_already_has_its_line_and_its_help(a):
    "Somebody who counts Xanax found no warning anywhere, and only Samaritans under Helplines."
    x = _one(name='Xanax', kind='other', unit='', amount=0, cost=0); a.open(x); _go(a, 'wins'); a.yes('stopping suddenly can be dangerous' in _box(a, '#w-health') and not _hidden(a, '#w-health'), 'nothing under Wins')
    _go(a, 'home'); a.tap(css='#support [data-sup=help]'); a.yes('FRANK' in _box(a, '#help-s') and 'stopping suddenly' in _box(a, '#help-s'), _box(a, '#help-s'))
    _abroad(a, x); a.tap(css='#support [data-sup=help]'); a.yes('1-800-662-4357' in _box(a, '#help-s'), _box(a, '#help-s'))
    a.open(_one('cut', name='Diazepam', kind='other', unit='tablets')); _go(a, 'wins'); a.yes('cutting down too quickly can be dangerous' in _box(a, '#w-health'), 'nothing for somebody who cuts down')
def a_medicine_is_not_for_the_bin(a):
    "The second step told somebody who stops a medicine to bin what is left."
    a.open(_one(ago=1, name='Xanax', kind='other')); a.yes('Bin it' not in _box(a, '#step') and '2 of 30' in _box(a, '#step'), _box(a, '#step')); a.tap(css='#step'); a.yes('Bin it' not in _box(a, '#step-s'), _box(a, '#step-s'))
    a.open(_one(ago=1)); a.yes('Bin it' in _box(a, '#step'), 'smoking loses its own step')
def a_phone_from_elsewhere_gets_no_british_or_american_number(a):
    "A phone in Australia or Japan was given Samaritans, Childline and 999."
    for way in ("sos = 'away'", "money = '$'", "money = '\u20ac'"):
        for kind in ('smoke', 'drink', 'gamble', 'weed', 'other'):
            _away(a, _one(kind=kind), way); t = _box(a, '#support'); a.tap(css='#support [data-sup=help]'); t += _box(a, '#help-s'); a.yes('your local emergency number' in t and 'your doctor' in t, f'{kind}: {t}'); a.tap(css='#h-close')
            a.tap(css='#sos'); t += _box(a, '.qt-help'); a.yes('your local emergency number' in _box(a, '.qt-help'), _box(a, '.qt-help')); a.tap(css='#s-close'); a.js("document.querySelector('#gear').click()"); a.wait(900); t += _box(a, '#set')
            for w in BRITISH: a.yes(w not in t, f'{way}, {kind}: still reads {w}')
    _away(a); a.tap('Drinking'); t = _box(a, '#e-safe'); a.yes(t.endswith('talk to your doctor.'), f'the warning: {t}')
def the_ten_minutes_go_on(a):
    "Leaving in the middle of an urge and coming back began the ten minutes again."
    a.open(_one()); a.tap(css='#sos'); a.wait(60000); a.reopen(); a.tap(css='#sos'); left = _box(a, '#s-left'); a.yes(left.startswith(('8:', '9:0')), f'it says {left}'); a.tap(css='#s-ok'); a.tap(css='#s-fin'); a.tap(css='#sos'); left = _box(a, '#s-left'); a.yes(left.startswith(('9:', '10:')), f'the next one says {left}')
def half_written_words_are_kept(a):
    "Going home in the middle of a note lost it."
    a.open(_one()); a.tap(css='#check'); a.type('A hard evening', css='#c-note'); a.reopen(); a.tap(css='#check'); see = "document.querySelector('#c-note').value"; a.yes(a.js(see) == 'A hard evening', 'the note is gone')
    a.tap(css='#c-cancel'); a.tap(css='#check'); a.yes(a.js(see) == '', 'cancelled, and it comes back')
def a_slip_on_the_first_day_never_says_nought(a):
    "On the first day it said: A slip doesn't undo the 0 days you've done."
    a.open(_one(ago=0.2)); a.tap(css='#sos'); a.tap(css='#s-slip', wait=1500); a.yes('0 days' not in _box(a, '#l-kind'), _box(a, '#l-kind'))
def the_days_of_urges_start_on_their_own_first_day(a):
    "In America the chart of urges by day began on Monday."
    for us, first, last in ((True, 'Sun', 'Sat'), (False, 'Mon', 'Sun')):
        a.open(_one(urges=[{'t': _t('2026-12-13T12:00'), 'lvl': 6, 'trig': [], 'helped': [], 'out': 'rode'}]), us=us); _go(a, 'urges'); a.tap('Day of week'); t = _box(a, '#u-bw').replace('1 ', '').split(); d = [w for w in t if w in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun')]; a.yes(d[0] == first and d[-1] == last, str(t))
def a_medicine_is_never_said_to_get_easier(a):
    "After a day without Xanax it said: The first day is often the hardest. Coming off some medicines is harder later."
    x = _one(ago=1.1, name='Xanax', kind='other'); x['quit:v1']['seen'] = {'a1': 0}; a.open(x); a.wait(1500); t = _box(a, '#cele'); a.yes('1 day free' in t and 'hardest' not in t and 'easier' not in t, t)
