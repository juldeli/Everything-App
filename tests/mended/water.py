"""Water, 30 December 2026."""
import datetime
def _t(s): return int(datetime.datetime.fromisoformat(s + '+00:00').timestamp() * 1000)
def _d(when, ml=500, k='water'): return {'id': when + k + str(ml), 't': _t(when), 'ml': ml, 'k': k}
def _data(drinks=(), **more): return {'water:v1': {'unit': 'ml', 'goal': 2000, 'cups': [150, 250, 330, 500], 'drinks': list(drinks), 'boost': {}, 'ch': {}, 'won': [], 'caff': 400, 'prof': {}, **more}}
def _full(day, n=4): return [_d(f'2026-12-{day:02d}T{8 + i * 2:02d}:00') for i in range(n)]
def _tab(a, id): a.tap(css=f'.ui-screen:not([hidden]) [data-tab={id}]')
def _words(a, css): return a.js(f"document.querySelector('{css}').innerText.replace(/\\s+/g, ' ').trim()")

def the_number_stays_blue_when_the_goal_is_met(a):
    "The big number and the line under it turned grey on the blue half a second after the goal was met."
    a.open(_data(_full(15, 3)), at='2026-12-15T15:00'); a.tap(css='[data-cup="3"]'); a.wait(3000); a.page.wait_for_timeout(500); a.wait(1000)  # timing: why the colour fades in by the browser's own clock, not the page's
    a.yes(a.js("[...document.querySelectorAll('#num b')].every(e => (c => c[2] > 180 && c[0] < 40)(getComputedStyle(e).color.match(/\\d+/g).map(Number)))"), 'the number is not in the blue of the goal: ' + str(a.js("[...document.querySelectorAll('#num b, #num span')].map(e => getComputedStyle(e).color)")))

def a_new_goal_leaves_the_days_before_it_alone(a):
    "Raising the goal turned days that had been met into missed ones, in History and in a challenge."
    a.open(_data(_full(13) + _full(14), ch={'habit21': {'start': '2026-12-13'}})); _tab(a, 'set'); a.tap(css='#s-goal'); a.tap('2,500 ml'); a.tap(css='#gl-save'); _tab(a, 'hist')
    a.yes('on 2 of 2 days' in _words(a, '#h-sub'), _words(a, '#h-sub')); _tab(a, 'chal'); a.yes('Missed' not in _words(a, '#c-now'), 'the habit says a day was missed')
    _tab(a, 'home'); a.yes('2,500' in _words(a, '#num'), 'today is not judged by the new goal')
    a.days(1); _tab(a, 'hist'); a.yes('on 2 of 2 days' in _words(a, '#h-sub'), 'after a day: ' + _words(a, '#h-sub'))

def a_day_that_has_been_can_be_opened_and_put_right(a):
    "A wrong drink on a past day could be neither seen nor taken away."
    a.open(_data(_full(14, 2))); _tab(a, 'hist'); a.tap(css='#cal > :nth-child(22)'); a.yes(a.count('#sh-day') and '1,000 ml' in _words(a, '#day-figs'), 'the day does not open with its total')
    a.tap(css='#day-list [data-d]'); a.tap(css='#dk-del'); a.yes('500 ml' in _words(a, '#day-figs') and len(a.saved['water:v1']['drinks']) == 1, 'the drink is still there')
    a.tap('Undo'); a.yes('1,000 ml' in _words(a, '#day-figs'), 'undo did not bring it back')
    a.tap(css='#day-list [data-add]'); a.tap(css='#dk-save'); a.yes('1,250 ml' in _words(a, '#day-figs'), 'a drink added here did not go to this day'); a.yes('1,250 ml' in a.js("document.querySelector('#cal > :nth-child(22)').getAttribute('aria-label')"), 'the calendar did not follow')

def undo_takes_back_the_drink_put_in_last(a):
    "Undo on the card took the drink with the latest time, not the one just added for this morning."
    a.open(_data([_d('2026-12-15T13:00', 250)]), at='2026-12-15T13:30'); a.tap(css='#add-other'); a.tap(css='#dk-types [data-k=coffee]')
    a.js("document.querySelector('#dk-when').value = '2026-12-15T08:00'"); a.tap(css='#dk-save'); a.tap(css='.ui-toast button')
    a.yes([d['k'] for d in a.saved['water:v1']['drinks']] == ['water'], 'the glass of water went and the coffee stayed')

def a_drink_added_for_earlier_can_be_undone_from_its_message(a):
    "The message for a drink added at another time had no Undo."
    a.open(_data()); a.tap(css='#add-other'); a.js("document.querySelector('#dk-when').value = '2026-12-14T08:00'"); a.tap(css='#dk-save'); a.tap(css='.ui-toast button'); a.yes(not a.saved['water:v1']['drinks'], 'it is still there')

def staying_away_wins_no_challenge(a):
    "Twelve days with nothing logged won Fizz-free week and Caffeine cut."
    a.open(_data(_full(15, 1), ch={'fizzfree': {'start': '2026-12-15'}, 'lowcaf': {'start': '2026-12-15'}})); a.days(12)
    a.yes(not a.saved['water:v1']['won'], 'a challenge was won with nothing logged'); _tab(a, 'chal'); a.yes('Day 2 of 7' in _words(a, '#c-now') and '11 days with nothing logged not counted' in _words(a, '#c-now'), _words(a, '#c-now'))

def the_average_is_the_same_wherever_it_stands(a):
    "Two averages for the same 30 days, one shared over the days logged and one over all 30."
    a.open(_data(_full(12) + _full(14, 2) + [_d('2026-12-14T09:00', 250, 'coffee')])); _tab(a, 'hist'); a.tap('Month')
    a.yes('1,625' in _words(a, '#h-figs') and '1,625' in _words(a, '#h7-s'), _words(a, '#h-figs') + ' / ' + _words(a, '#h7-s')); a.yes('50 mg' in _words(a, '#h-caf-s'), _words(a, '#h-caf-s'))

def the_first_drink_moves_nothing_under_the_finger(a):
    "The row of days came in with the first drink: the cups jumped down and the water fell."
    a.open(_data()); y = "[document.querySelector('#cups').getBoundingClientRect().top, document.querySelector('#week').getBoundingClientRect().top]"
    was = a.js(y); a.tap(css='[data-cup="1"]'); now = a.js(y); a.yes(abs(was[0] - now[0]) < 1, f'the drinks moved from {was[0]} to {now[0]}'); a.yes(abs(now[1] - was[1]) < 1, f'the week moved from {was[1]} to {now[1]}')
    a.wait(2500); a.yes(a.js("document.querySelectorAll('#glass .liq path').length") > 0, 'nothing was poured into the glass')

def in_america_plus_goes_in_round_steps(a):
    "The goal went 64, 67.4, 70.8 and a new drink began at 8.5 fl oz."
    a.open(us=True); _tab(a, 'set'); a.tap(css='#s-goal'); a.tap(css='#gl-p'); a.tap(css='#gl-p'); a.yes('72fl oz' in _words(a, '#gl-amt'), _words(a, '#gl-amt')); a.tap(css='#gl-m'); a.yes('68fl oz' in _words(a, '#gl-amt'), _words(a, '#gl-amt')); a.tap(css='#gl-save')
    _tab(a, 'home'); a.tap(css='#add-other'); a.yes(_words(a, '#dk-amt').startswith('8fl'), _words(a, '#dk-amt')); a.tap(css='#dk-types [data-k=cola]'); a.yes(_words(a, '#dk-amt').startswith('12fl'), 'a cola: ' + _words(a, '#dk-amt')); a.tap(css='#dk-p'); a.yes(_words(a, '#dk-amt').startswith('13fl'), _words(a, '#dk-amt'))

def coffee_is_one_tap_from_the_first_screen(a):
    "Any drink but water was below the first screen."
    a.open(_data(_full(15, 1)), w=375, h=600); a.yes(a.js("(b => !!b && b.getBoundingClientRect().right < innerWidth && b.getBoundingClientRect().bottom < innerHeight - 60)(document.querySelector('#cups [data-k=coffee]'))"), 'no coffee in the first view'); a.tap(css='#cups [data-k=coffee]'); a.yes(a.saved['water:v1']['drinks'][-1]['k'] == 'coffee', 'one tap did not add it'); a.tap(css='#other'); a.yes(a.count('#sh-drink'), 'the sheet did not open')

def undoing_the_drink_that_won_takes_the_win_back(a):
    "A challenge stayed won after the drink that won it was undone."
    a.open(_data([d for n in range(9, 15) for d in _full(n, 1)], ch={'waterfirst': {'start': '2026-12-09'}})); a.tap(css='[data-cup="1"]'); a.yes(len(a.saved['water:v1']['won']) == 1, 'it was not won'); a.wait(1500); a.count('#ui-mile') and a.tap('Keep going')
    a.tap(css='#list [data-d]'); a.tap(css='#dk-del'); s = a.saved['water:v1']; a.yes(not s['won'] and s['ch'].get('waterfirst', {}).get('start') == '2026-12-09', 'still won, or its start is lost'); a.tap(css='[data-cup="1"]'); a.yes(len(a.saved['water:v1']['won']) == 1, 'it can not be won again')

def the_first_tick_says_it_is_for_a_day_logged(a):
    "One glass gave a tick and '1 day', as if the day was done."
    a.open(_data()); a.tap(css='[data-cup="1"]'); a.yes(_words(a, '#streak') == '' and not a.count('#week .now i'), 'one glass and the day looks done: ' + _words(a, '#streak'))

def every_colour_in_the_bars_is_in_the_key(a):
    "The key stopped after six kinds of drink."
    ks = ['water', 'tea', 'coffee', 'latte', 'juice', 'milk', 'squash', 'cola']; a.open(_data([_d(f'2026-12-14T{8 + i:02d}:00', 100 + i * 10, k) for i, k in enumerate(ks)])); _tab(a, 'hist')
    key = _words(a, '#h7-lg'); a.yes(a.js("document.querySelectorAll('#h7-lg > span').length") == 8 and key.startswith('Cola'), 'the key: ' + key)

def sentences_follow_the_units(a):
    "Americans read 'each add 500 ml' and '150 ml of juice', and changing to fl oz left cups of 5.1 and 8.5."
    a.open(_data([_d('2026-12-15T08:00', 200, 'juice')])); _tab(a, 'set'); a.tap('fl oz'); a.yes('6, 8, 12, 16' in _words(a, '#s-cups-v'), _words(a, '#s-cups-v')); a.yes('500 ml' not in _words(a, '#set'), 'settings still says 500 ml')
    _tab(a, 'chal'); a.yes(' ml' not in _words(a, '#chal') and '5 fl oz' in _words(a, '#chal'), 'challenges still speak of ml'); _tab(a, 'home'); a.tap(css='#nut-open'); a.yes('150 ml' not in _words(a, '#nut-body'), 'the sheet still says 150 ml')
    a.tap(css='[data-close=sh-nut]'); _tab(a, 'set'); a.tap('ml'); a.yes('150, 250, 330, 500' in _words(a, '#s-cups-v'), 'back to ml: ' + _words(a, '#s-cups-v'))

def the_three_figures_stand_on_one_line_each(a):
    "The look check, 30 December: 'fl oz a day, 30 days' broke in two beside 'best run'."
    a.open('demo', us=True, at='2026-12-30T09:41', w=390, h=720); _tab(a, 'hist'); hs = a.js("[...document.querySelectorAll('#h-figs .wa-fig span')].map(e => e.offsetHeight)"); a.yes(max(hs) - min(hs) < 2, f'heights {hs}')

def a_win_stays_won_when_the_goal_goes_up_after_it(a):
    "Hot day or a higher goal after winning the 21-day habit, then one more drink, took the win back."
    d = [x for n in range(1, 15) for x in _full(n)] + [x for n in range(25, 31) for x in [{**y, 'id': 'n' + y['id'], 't': y['t'] - 30 * 864 * 10**5} for y in _full(n)]]; won = lambda: [w['id'] for w in a.saved['water:v1']['won']]
    for how in ('hot', 'goal'):
        a.open(_data(d + _full(15, 3), ch={'habit21': {'start': '2026-11-25'}})); a.tap(css='[data-cup="3"]'); a.yes(won() == ['habit21'], f'{how}: not won to begin with'); a.wait(1500); a.count('#ui-mile') and a.tap('Keep going')
        if how == 'hot': a.tap(css='#boost [data-b=hot]')
        else: _tab(a, 'set'); a.tap(css='#s-goal'); a.tap('2,500 ml'); a.tap(css='#gl-save'); _tab(a, 'home')
        a.tap(css='[data-cup="1"]'); a.yes(won() == ['habit21'], f'{how}: one more drink took the win back')
        a.tap(css='.ui-toast button'); a.yes(won() == ['habit21'], f'{how}: undoing that drink took the win back')
        a.tap(css='#list [data-d]'); a.tap(css='#dk-del'); a.yes(won() == [], f'{how}: still won without the drink that won it'); a.tap(css='.ui-toast button'); a.yes(won() == ['habit21'], f'{how}: putting that drink back did not bring the win back')

def the_new_day_comes_by_itself(a):
    "Left open past midnight, the screen stayed on yesterday with yesterday's total."
    a.open(_data(_full(15, 2)), at='2026-12-15T23:59'); a.yes('1,000' in _words(a, '#num'), 'did not begin with 1,000'); a.wait(80000)
    d = a.js("document.querySelector('#week .now').getAttribute('data-day')"); a.yes(d == '2026-12-16' and 'goal' in _words(a, '#num'), d + ' / ' + _words(a, '#num'))

def other_drink_opens_on_your_own_drink_and_mug(a):
    "Other drink opened on water, which has four cups of its own, and every tea began at 250 again."
    a.open(_data([_d('2026-12-14T08:00', 300, 'coffee'), _d('2026-12-14T09:00', 200, 'tea'), _d('2026-12-14T10:00', 500)])); a.tap(css='#other'); a.yes(_words(a, '#dk-types .on') == 'Tea' and _words(a, '#dk-amt').startswith('200'), _words(a, '#dk-types .on') + _words(a, '#dk-amt'))
    a.tap(css='#dk-types [data-k=coffee]'); a.yes(_words(a, '#dk-amt').startswith('300'), 'coffee: ' + _words(a, '#dk-amt')); a.tap(css='#dk-types [data-k=water]'); a.yes(_words(a, '#dk-amt').startswith('250'), 'water: ' + _words(a, '#dk-amt')); a.tap(css='#dk-types [data-k=tea]'); a.tap(css='#dk-save')
    a.yes([(d['k'], d['ml']) for d in a.saved['water:v1']['drinks']][-1] == ('tea', 200), 'the tea did not go in')

def a_usual_drink_stands_in_the_first_row(a):
    "Your usual tea was below Hot day and out of the first screen."
    a.open(_data([_d('2026-12-14T08:00', 250, 'tea'), _d('2026-12-14T12:00', 250, 'tea')])); a.yes(a.js("document.querySelector('#cups [data-k=tea]').getBoundingClientRect().right < innerWidth"), 'your tea is out of sight'); a.tap(css='#cups [data-k=tea]'); a.yes('250' in _words(a, '#num'), 'one tap did not add it')

def today_waits_until_it_is_over(a):
    "Every morning the first glass pulled the average down, and History said the goal was reached on 0 of 1 days."
    a.open(_data(_full(14) + _full(15, 1))); _tab(a, 'hist'); a.yes(_words(a, '#h-figs').count('2,000') == 1 and '2,000' in _words(a, '#h7-s'), _words(a, '#h-figs') + ' / ' + _words(a, '#h7-s')); a.yes('on 1 of 1 day logged' in _words(a, '#h-sub'), _words(a, '#h-sub'))
    a.open(_data(_full(15, 1))); _tab(a, 'hist'); a.yes(_words(a, '#h-sub') == '1 day logged' and '500 ml so far today' in _words(a, '#h7-s'), _words(a, '#h-sub') + ' / ' + _words(a, '#h7-s'))
    a.open(_data(_full(15))); _tab(a, 'hist'); a.yes('on 1 of 1 day logged' in _words(a, '#h-sub'), _words(a, '#h-sub'))

def the_goal_is_set_from_the_first_screen(a):
    "The goal could only be changed three taps away in Settings."
    a.open(_data()); a.tap(css='#num [data-goal]'); a.tap(css='#gl-adv [data-adv="1600"]'); a.tap(css='#gl-save'); a.yes('1,600' in _words(a, '#num') and a.saved['water:v1']['goal'] == 1600, _words(a, '#num'))

def what_dietitians_say_is_in_whole_ounces(a):
    "In America: Women, 54.1 fl oz, and the first drink then left 45.1 to go."
    a.open(us=True); _tab(a, 'set'); a.tap(css='#s-goal'); a.yes('.' not in _words(a, '#gl-adv'), _words(a, '#gl-adv')); a.tap(css='#gl-adv button'); a.tap(css='#gl-save'); _tab(a, 'home'); a.yes('54' in _words(a, '#num') and '54.' not in _words(a, '#num'), _words(a, '#num')); a.tap(css='[data-cup="1"]'); a.yes('46 fl oz to go' in _words(a, '#num'), _words(a, '#num'))

def a_flight_moves_no_drink_to_another_day(a):
    "On a phone taken abroad, last week's evening drinks slid into the next day and days that met the goal were missed."
    late = [{**_d('2026-12-14T03:00'), 'z': 300}, {**_d('2026-12-14T04:00'), 'id': 'b', 'z': 300}]; a.open(_data(late + [_d('2026-12-14T12:00', 250)])); _tab(a, 'hist')
    label = lambda n: a.js(f"document.querySelector('#cal [data-day=\"2026-12-{n}\"]').getAttribute('aria-label')"); a.yes('1,000 ml' in label(13) and '250 ml' in label(14), label(13) + ' / ' + label(14))
    a.tap(css='#cal [data-day="2026-12-13"]'); a.yes('22:00' in _words(a, '#day-list') and '23:00' in _words(a, '#day-list'), _words(a, '#day-list')); a.tap(css='#day-list [data-d]'); a.tap(css='#dk-p'); a.tap(css='#dk-save'); a.yes('1,025 ml' in _words(a, '#day-figs') and a.saved['water:v1']['drinks'][1]['z'] == 300, 'a changed size moved it: ' + _words(a, '#day-figs'))

def four_glasses_of_eight_are_thirty_two(a):
    "Four glasses of 8 fl oz said 32.1, in step 2 of our notes to Apple."
    a.open(us=True)
    for n in range(4): a.tap(css='[data-cup="1"]'); a.wait(300)
    a.yes(_words(a, '#num').startswith('32fl oz'), _words(a, '#num'))
    a.open(_data([_d(f'2026-12-15T0{n}:00', 500) for n in (6, 7, 8)], unit='oz')); a.yes('50.7' in _words(a, '#num'), 'three bottles of 16.9: ' + _words(a, '#num'))

def a_drink_is_felt(a):
    "A drink put in was not felt at all (1 January 2027)."
    a.open(at='2026-12-15T09:41')
    a.js("UI.toast('250 ml added', { undo: function () {} }); 0"); a.yes(a.felt() == [8], 'a thing put in is not felt once')
    a.js("UI.feel('tap'); UI.feel('goal'); UI.feel('tap'); 0"); a.wait(200); a.yes(a.felt() == [24], 'the thump of a goal ran into a tap')

def the_level_in_the_glass_can_be_pulled(a):
    "A drink left half full had to be found in the list, opened and counted down in steps of 25 (1 January 2027)."
    a.open(_data()); a.yes(not a.count('.wn-pull'), 'an empty glass has a handle'); a.open(_data([_d('2026-12-15T08:00', 500), _d('2026-12-15T09:00', 500, 'coffee')]), at='2026-12-15T10:00')
    d = lambda: {x['k']: x['ml'] for x in a.saved['water:v1']['drinks']}; m = a.finger
    def pull(by):
        x, y = a._mid('.wn-pull'); m.move(x, y); m.down(); [m.move(x, y + by * i / 8) for i in range(1, 9)]; a.wait(60); said = _words(a, '.wn-pull em'), _words(a, '#num b'); m.up(); a.wait(900); return said
    was = a.js("document.querySelector('.wn-pull').getBoundingClientRect().top"); said = pull(24); now = d(); by = 500 - now['coffee']
    a.yes(now['water'] == 500 and 150 <= by <= 450, f'24 points down made it {now}'); a.yes(said[0] == f"Coffee {now['coffee']} ml" and said[1].startswith(f"{now['coffee'] + 500:,}"), f'on the way it said {said}')
    moved = a.js("document.querySelector('.wn-pull').getBoundingClientRect().top") - was; a.yes(abs(moved - 24) < 2.5, f'the level went {moved} for 24 of the finger'); a.yes(a.js("document.querySelector('#glass .wn-pull').getBoundingClientRect().height") >= 44, 'the handle is small')
    a.tap('Undo'); a.yes(d()['coffee'] == 500, 'Undo does nothing'); pull(-20); a.yes(d()['coffee'] > 600, f'up: {d()}'); pull(400); a.yes(d()['coffee'] == 10, f'it can be pulled to nothing: {d()}'); pull(2); a.yes(d()['coffee'] == 10, 'a touch changed it')

def today_is_compared_with_the_same_hour_of_other_days(a):
    "Before noon today always looked poor beside whole days, with nothing to say that it was a usual morning."
    w = "document.querySelector('#bynow')"; days = [x for n in (12, 13, 14) for x in _full(n)]
    a.open(_data(days), at='2026-12-15T10:30'); a.yes('Usually 1,000 ml by now' in _words(a, '#bynow') and '1,000 ml to catch up' in _words(a, '#bynow'), _words(a, '#bynow'))
    a.tap(css='[data-cup="3"]'); a.wait(2500); a.yes('500 ml to catch up' in _words(a, '#bynow'), 'a drink did not move it: ' + _words(a, '#bynow'))
    a.open(_data(days + [_d('2026-12-15T08:00', 1250)]), at='2026-12-15T10:30'); a.yes('250 ml ahead' in _words(a, '#bynow'), _words(a, '#bynow'))
    a.open(_data(days + [_d('2026-12-15T08:00', 2000)]), at='2026-12-15T10:30'); a.yes(a.js(w + '.hidden'), 'it goes on after the goal is met')
    a.open(_data(_full(13) + _full(14)), at='2026-12-15T10:30'); a.yes(a.js(w + '.hidden'), 'two days are called usual')
    a.open(_data(days), at='2026-12-15T06:00'); a.yes(a.js(w + '.hidden'), 'it says usually nothing by now')
