"""The golf scorecard's mends, 30 December 2026."""

def _S(a): return a.saved.get('golf:v1') or {}
def _top(a): return a.js("[...document.querySelectorAll('.ui-screen:not([hidden]):not(.is-under)')].map(e=>e.innerText).join(' ')")
def _any(a):
    a.open(); a.tap('Play without one'); a.tap(css='#go-start2', wait=1200); return a
def _next(a, n=1):
    for _ in range(n): a.tap(css='#pl-next', wait=600)
def _course(a, n, si):
    a.open(); a.tap('Add your course'); a.type('Kirkby', css='#ce-name')
    if n == 9: a.tap('9 holes')
    for i, v in enumerate(si): a.page.locator('.gf-er [data-si]').nth(i).fill(str(v))

def a_course_keeps_every_index_and_length_typed(a):
    "Only the first box of the course form was listened to, so a full card of 18 could never be saved and its lengths were lost."
    _course(a, 18, range(18, 0, -1))
    for i in range(18): a.page.locator('.gf-er [data-yd]').nth(i).fill(str(300 + i))
    a.tap(css='#ce-save'); c = _S(a).get('courses') or []
    a.yes(c and [h['si'] for h in c[0]['holes']] == list(range(18, 0, -1)), 'the indexes typed were not kept')
    a.yes(c and [h['yd'] for h in c[0]['holes']] == [300 + i for i in range(18)], 'the lengths typed were not kept')

def each_player_keeps_their_own_name_and_handicap(a):
    "With two friends added, the second one's name was never heard and your own handicap went to the last player."
    a.open(); a.tap('Play without one'); a.tap(css='#st-addp'); a.type('Ann', css='[data-pn]'); a.tap(css='#st-addp'); a.type('Bob', css='[data-pn]', nth=1)
    for i, v in enumerate(['12', '20', '7']): a.page.locator('[data-ph]').nth(i).fill(v)
    a.tap(css='#go-start2', wait=1200); r = _S(a).get('rounds') or [{'players': []}]
    a.yes([(p['name'], p['idx']) for p in r[0]['players']] == [('', 12), ('Ann', 20), ('Bob', 7)], f"players kept as {[(p['name'], p['idx']) for p in r[0]['players']]}")

def picked_up_goes_to_the_player_it_is_tapped_for(a):
    "Picked up on your own row was given to the last player."
    a.open(); a.tap('Play without one'); a.tap(css='#st-addp'); a.type('Ann', css='[data-pn]'); a.tap(css='#st-fmt2 [data-v="stab"]'); a.tap(css='#go-start2', wait=1200)
    a.tap(css='.gf-pl [data-pick]'); r = _S(a)['rounds'][0]
    a.yes(r['sc']['me'][0] == 0 and r['sc'][r['players'][1]['id']][0] is None, 'the wrong player picked up')

def a_hole_tapped_on_the_card_mid_round_opens(a):
    "Tapping a hole on the scorecard while playing left the app stuck."
    _any(a); a.tap(css='#pl-card'); a.tap(css='[data-eh="4"]', wait=1200)
    a.yes(a.js("UI.top()") == 'play' and not a.js("document.querySelector('#play').classList.contains('is-under') || document.querySelector('#play').inert"), 'the hole does not answer')

def a_guessed_par_is_one_tap_to_put_right(a):
    "Playing without a course made up the pars and an index, and neither could be changed."
    _any(a); a.yes('Index' not in _top(a), 'a made-up index is shown')
    a.tap(css='#pl-hole [data-cyc]'); a.tap(css='[data-n="5"]'); r = _S(a)['rounds'][0]
    a.yes(r['holes'][0]['par'] == 5 and r['cpar'] == 73 and r['cname'] == 'A par 73 course', 'the par did not change everywhere')
    a.yes('Level so far' in _top(a), '5 on a par 5 is not level')

def a_round_somewhere_new_can_be_kept_as_a_course(a):
    "Nothing of a round played without a course could be kept for the next one."
    _any(a); a.tap(css='#pl-hole [data-cyc]')
    for _ in range(17): a.tap(css='[data-n="4"]', wait=100); _next(a)
    a.tap(css='[data-n="4"]'); _next(a); a.tap('Keep this as a course', wait=1000); a.type('Kirkby', css='#ce-name'); a.tap(css='#ce-save', wait=1000); s = _S(a)
    a.yes(s['courses'][0]['holes'][0]['par'] == 5 and s['rounds'][0]['cid'] == s['courses'][0]['id'], 'the course or its round is not kept')
    a.yes('Kirkby' in _top(a) and 'Keep this' not in _top(a), 'the page still speaks of a round with no course')

def a_nine_hole_card_with_odd_numbers_saves(a):
    "A 9-hole course whose card numbers its holes up to 18 could not be saved."
    _course(a, 9, [5, 13, 1, 9, 17, 3, 11, 7, 15]); a.tap(css='#ce-save'); c = _S(a).get('courses') or []
    a.yes(c and [h['si'] for h in c[0]['holes']] == [5, 13, 1, 9, 17, 3, 11, 7, 15], 'the course is not saved')

def a_wrong_index_is_pointed_at(a):
    "A number that cannot be an index was dropped, and the message was about an empty box."
    _course(a, 9, [5, 13, 1, 99, 17, 3, 11, 7, 15]); a.tap(css='#ce-save')
    a.yes('from 1 to 18' in a.text() and a.js("document.activeElement.closest('.gf-er').dataset.i") == '3', 'it does not point at the 99')

def nine_holes_tapped_and_back_loses_nothing(a):
    "9 holes and back to 18 wiped the back nine and part of the front."
    a.open('demo'); a.tap(css='#home [data-tab="crs"]'); a.tap('Oakwood Park'); a.tap(css='#cs-edit')
    q = "[...document.querySelectorAll('.gf-er input')].map(e=>e.value).join()"; was = a.js(q); a.tap('9 holes'); a.tap('18 holes')
    a.yes(a.js(q) == was, 'the card is not as it was')

def a_course_half_typed_is_still_there_after_leaving(a):
    "A course half typed was lost by leaving the app, and Cancel threw it away without asking."
    _course(a, 18, [4, 8, 2]); a.reopen(); a.tap('Add your course')
    a.yes(a.js("document.querySelector('#ce-name').value") == 'Kirkby' and a.js("document.querySelectorAll('.gf-er [data-si]')[1].value") == '8', 'what was typed is gone')
    a.tap(css='#ce-cancel'); a.yes('Leave without saving?' in a.text() and a.js('UI.top()') == 'ce', 'Cancel asks nothing')
    a.tap('Leave', wait=1200); a.yes(a.js('UI.top()') == 'home' and not _S(a).get('ced'), 'Leave does not leave')

def a_course_left_as_it_was_cancels_at_once(a):
    "The other half of asking: nothing changed, nothing asked. Fails before because the course typed was not kept."
    a_course_keeps_every_index_and_length_typed(a); a.tap(css='#sh-start [data-close]', wait=1000) if a.count('#sh-start') else None
    a.tap(css='#home [data-tab="crs"]'); a.tap('Kirkby'); a.tap(css='#cs-edit'); a.tap(css='#ce-cancel', wait=1000)
    a.yes(a.js('UI.top()') == 'cs', 'it asks though nothing changed')

def your_handicap_is_asked_once(a):
    "The handicap typed at the start of a round was empty again the next time."
    a.open(); a.tap('Play without one'); a.type('18,4', css='[data-ph]'); a.tap(css='#go-start2', wait=1200); a.tap(css='[data-n="5"]'); a.tap(css='#pl-back', wait=900)
    a.yes('18.4' in _top(a), 'home does not know the handicap'); a.days(1); a.tap(css='#home [data-play]'); a.tap(css='#cur-new', wait=1500)
    a.yes(a.js("document.querySelector('[data-ph]').value") == '18.4', 'it is asked again')

def a_handicap_that_cannot_be_is_said_so(a):
    "60, or a word, was taken or wiped without a word."
    a.open(); a.tap('Play without one'); a.type('60', css='[data-ph]'); a.tap(css='#go-start2', wait=1200)
    a.yes(not _S(a).get('rounds') and 'up to 54' in a.text(), 'a round started off 60')

def putts_never_reach_the_score(a):
    "Four putts in a score of three was kept, and counted as a green hit."
    _any(a); a.tap(css='[data-putt="4"]'); a.tap(css='[data-n="3"]'); r = _S(a)['rounds'][0]
    a.yes(r['pt'][0] is None, 'four putts in three strokes were kept'); a.yes(a.js("document.querySelector('[data-putt=\"3\"]').disabled && !document.querySelector('[data-putt=\"2\"]').disabled"), 'putts that cannot be can be tapped')

def old_putts_that_cannot_be_count_for_nothing(a):
    "Rounds kept before with more putts than strokes bent the greens and the putts."
    _any(a); a.tap(css='[data-n="4"]'); s = _S(a); s['rounds'][0]['pt'][0] = 4; s['rounds'][0]['done'] = True; s['cur'] = None
    a.open({'golf:v1': s}); a.yes('Greens' not in a.text() and 'Putts' not in a.text(), 'they are still counted')

def a_round_with_no_score_is_not_kept(a):
    "A round with nothing scored was saved as Round done, 0, Level."
    _any(a); _next(a, 18); a.yes('Leave without saving' in a.text(), 'it offers to finish'); a.tap(css='#fin-go', wait=1500)
    a.yes(_S(a)['rounds'] == [] and not _S(a).get('cur'), 'the empty round is kept'); a.tap('Undo'); a.yes(len(_S(a)['rounds']) == 1, 'Undo does not bring it back')

def a_round_cut_short_says_so_everywhere(a):
    "Four holes read 20, +5 at the end and on Home, as if it were a whole round."
    _any(a)
    for n in (5, 5, 4, 6): a.tap(css=f'[data-n="{n}"]'); _next(a)
    _next(a, 14); a.tap('Finish anyway', wait=1500); a.yes('+5 thru 4' in _top(a), 'the summary does not say so'); a.tap(css='#sum-done'); a.yes('+5 thru 4' in _top(a), 'Home does not say so')

def play_here_plays_here(a):
    "Play here at one course opened a round left unfinished at another."
    a.open('demo'); a.tap(css='#b-play'); a.tap(css='#go-start2', wait=1200); a.tap(css='[data-n="5"]'); a.tap(css='#pl-back', wait=900)
    a.tap(css='#home [data-tab="crs"]'); a.tap('Riverside Links'); a.tap(css='#cs-play'); a.yes('You have a round going' in a.text(), 'it does not ask')
    a.tap(css='#cur-new', wait=1500); a.yes('Riverside' in a.js("(document.querySelector('.gf-opt.on')||{}).innerText||''"), 'the start is not at Riverside')

def a_round_left_since_yesterday_asks_and_carries_on(a):
    "A round left days ago was the only thing Play would open."
    _any(a); a.tap(css='[data-n="5"]'); a.days(3); a.tap(css='#home [data-play]'); a.yes('Tuesday 15 December' in a.text(), 'it does not say when it began')
    a.tap('Carry on with it', wait=1200); a.yes(a.js('UI.top()') == 'play', 'it does not carry on')

def the_next_hole_slides_and_the_old_one_goes(a):
    "Next hole faded the whole page in from nothing."
    _any(a); a.page.emulate_media(reduced_motion='no-preference'); a.page.locator('#pl-next').click()
    a.yes(a.js("document.querySelectorAll('#pl-hole .gf-hb').length") == 2, 'the old hole is gone before the new one is there'); a.wait(700); a.yes(a.js("document.querySelectorAll('#pl-hole .gf-hb').length") == 1, 'the old hole stays')

def a_whole_hole_fits_one_screen(a):
    "Short, the bunker and the penalties lay under the bar on every hole."
    _any(a); a.yes(a.js("document.querySelector('[data-pen]').getBoundingClientRect().bottom <= document.querySelector('.gf-plbar').getBoundingClientRect().top"), 'the penalties are under the bar')

def january_still_shows_the_months_before(a):
    "Rounds by month was empty for everybody on 1 January."
    _any(a); a.tap(css='[data-n="5"]'); s = _S(a); one = s['rounds'][0]; one['done'] = True; s['cur'] = None; s['rounds'] = [dict(one, id=f'r{i}') for i in range(3)]
    a.open({'golf:v1': s}, at='2027-01-03T09:41'); a.tap(css='#home [data-tab="st"]'); a.yes('Last 12 months' in a.text() and '3 rounds' in a.js("document.querySelector('#st-months').outerHTML"), 'December is not there')

def metres_are_metres_in_the_drills(a):
    "In metres the drills still spoke of yards and feet."
    a.open('demo'); a.js("document.querySelector('[data-settings]').click()"); a.wait(700); a.tap('Metres'); a.tap(css='#set [data-back]'); a.tap(css='#home [data-tab="st"]'); a.tap('All drills')
    for d in ('clock', 'ladder', 'wedge', 'irons', 'fairway', 'tempo'):
        a.tap(css=f'#dl-body [data-drill="{d}"]', wait=1000); t = a.js("document.querySelector('#dr-body').innerText"); a.yes('yard' not in t and 'feet' not in t, f'{d} is in yards or feet'); a.tap(css='#sh-drill [data-close]'); a.tap('All drills')

def copied_rounds_name_their_game(a):
    "Match play and skins were copied as stroke play."
    a.open('demo'); a.js("document.querySelector('[data-settings]').click()"); a.wait(700); a.tap(css='#st-copy'); t = a.js("document.querySelector('#tx-text').value"); a.yes('\tMatch play\t' in t and '\tSkins\t' in t, 'the games are not named')

def each_award_has_its_own_face(a):
    "Every award was the same medal."
    a.open('demo'); a.tap(css='#home [data-tab="st"]'); a.yes(a.js("document.querySelector('.gf-medals').innerHTML.includes('>90</text>')"), 'the medal for 90 does not say 90')

def _match(a):
    a.open(); a.tap('Play without one'); a.tap(css='#st-addp'); a.type('Sam', css='[data-pn]')
    for i, v in enumerate(['4', '9']): a.page.locator('[data-ph]').nth(i).fill(v)
    a.tap(css='#st-fmt2 [data-v="match"]'); a.tap(css='#st-part [data-v="front"]'); a.tap(css='#go-start2', wait=1200)
    for _ in range(9): a.tap(css='.gf-pl [data-n="4"]', nth=0); a.tap(css='.gf-pl [data-n="4"]', nth=1); _next(a)
    a.wait(900)

def keeping_the_course_leaves_the_result(a):
    "Won 3&1 became won 3&2 when the round was kept as a course with no index."
    _match(a); a.yes('Sam won 3&1' in _top(a), 'the match itself came out differently'); a.tap(css='#sum-keep'); a.type('New Place', css='#ce-name'); a.tap(css='#ce-save', wait=1200)
    a.yes('Sam won 3&1' in _top(a), 'the result changed'); a.reopen(); a.tap(css='#home [data-tab="rds"]'); a.yes('Lost 3&1' in a.text(), 'the result changed in the list')
    a.tap('New Place'); a.yes('Index' not in _top(a), 'an index nobody typed is shown')

def the_bar_hears_when_a_round_opens(a):
    "The bar at the top stayed pale over the green hole until the first tap."
    a.open(); a.tap('Play without one'); a.js("window.__looks = 0; addEventListener('ui-look', () => { __looks++ })"); a.tap(css='#go-start2', wait=1500); a.yes(a.js('__looks') > 0, 'nothing is said when the hole has slid in')

def a_slip_on_the_score_leaves_the_putts(a):
    "Three putts were wiped by a score of 3 tapped on the way to 5."
    on = "(document.querySelector('[data-putt].on')||{innerText:'none'}).innerText"
    _any(a); a.tap(css='[data-putt="3"]'); a.tap(css='[data-n="3"]'); a.yes(a.js(on) == 'none', 'putts that cannot be are shown'); a.tap(css='[data-n="5"]'); a.yes(a.js(on) == '3', 'the putts are gone')
    a.tap(css='[data-n="3"]'); a.tap(css='[data-putt="1"]'); a.tap(css='[data-putt="1"]'); a.tap(css='[data-n="5"]'); a.yes(a.js(on) == 'none', 'putts taken off came back')

_LOC = "window.host.location={start:f=>{window.__fix=f;%s},stop:()=>{window.__stops=(window.__stops||0)+1}}"
def _place(a, does=''):
    "a phone with a location that does what is given, a round open and Measure a shot tapped"
    a.open(); a.page.add_init_script(_LOC % does); a.page.reload(); a.wait(900)
    a.tap('Play without one'); a.tap(css='#go-start2', wait=1200); a.tap(css='#pl-meas', wait=900); return a

def after_a_no_to_location_the_distance_is_typed(a):
    "After a no to location Measure a shot was a dead end: a grey button and no way to type how far the ball went."
    _place(a, "setTimeout(()=>f({error:'denied'}),50)"); a.yes('because your phone isn’t sharing where you are' in a.text(), 'it does not say why'); a.yes('Location is off for this app' not in a.text(), 'it says something it cannot know')
    a.type('600', css='#m-yd'); a.tap(css='#m-keep'); a.yes(not _S(a).get('shots'), '600 yards was kept')
    a.page.locator('#m-yd').fill('212'); a.tap('3 wood'); a.yes(a.js("document.querySelector('#m-yd').value") == '212', 'picking a club loses the distance'); a.tap(css='#m-keep')
    x = _S(a)['shots'][0]; a.yes((x['yd'], x['club'], x['h']) == (212, '3w', 1), f'kept as {x}')

def a_distance_can_be_typed_with_location_on(a):
    "The only way to keep a shot was to walk it."
    _place(a, "setTimeout(()=>f({lat:51,lon:0,acc:6}),50)"); a.tap(css='#m-type'); a.type('148', css='#m-yd'); a.js("__fix({lat:51.001,lon:0,acc:6})"); a.wait(200)
    a.yes(a.js("document.querySelector('#m-yd').value") == '148', 'a new position wipes what is typed'); a.reopen(); a.yes(_S(a)['mt']['v'] == '148', 'a call loses what is typed')

def a_rough_place_measures_nothing(a):
    "With Precise Location off, 3 km out, a shot of 19 yards could still be kept."
    _place(a, "setTimeout(()=>f({lat:51,lon:0,acc:3000}),50)"); a.yes(a.js("document.querySelector('#m-mark').disabled"), 'the ball can be marked'); a.yes(a.count('#m-type') == 1, 'nothing else is offered')
    a.js("__fix({lat:51,lon:0,acc:5})"); a.wait(200); a.tap(css='#m-mark'); a.js("__fix({lat:51.001,lon:0,acc:3000})"); a.wait(200); a.yes(a.js("document.querySelector('#m-save').disabled"), 'a guess can be kept')
    a.js("__fix({lat:51.001,lon:0,acc:5})"); a.wait(200); a.tap(css='#m-save'); a.yes(abs(_S(a)['shots'][0]['yd'] - 122) < 2, 'a good one is not kept right')

def one_birdie_is_not_birdies(a):
    "A single one read 1 Birdies, 1 Bogeys, 1 Putts."
    _any(a); a.tap(css='[data-n="3"]'); a.tap(css='[data-putt="1"]'); _next(a); a.tap(css='[data-n="5"]'); a.tap(css='#pl-card'); t = ' '.join(_top(a).split())
    a.yes('1 Birdie ' in t and '1 Bogey ' in t and '1 Putt ' in t and '0 Pars' in t, t[-420:])

def a_round_half_set_up_is_still_there(a):
    "Friends' names typed for a new round were lost by a phone call, or by adding a course on the way."
    a.open(); a.tap('Play without one'); a.tap(css='#st-addp'); a.type('Bill', css='[data-pn]'); a.type('18', css='[data-ph]', nth=1); a.reopen(); a.tap(css='#home [data-play]')
    q = "[...document.querySelectorAll('[data-pn]')].map(e=>e.value).join()+[...document.querySelectorAll('[data-ph]')].map(e=>e.value).join()"; a.yes(a.js(q) == 'Bill,18.0', 'the friend is gone')
    a.tap(css='#st-newc', wait=1200); a.type('Kirkby', css='#ce-name'); a.tap(css='#ce-save', wait=1500); a.yes(a.js(q) == 'Bill,18.0' and 'Kirkby' in a.js("document.querySelector('#start-body .gf-opt.on').innerText"), 'adding a course loses him')
    a.tap(css='#sh-start [data-close]', wait=900); a.tap(css='#home [data-play]'); a.yes(a.js(q) == '', 'Cancel does not cancel')

def carrying_on_goes_to_the_hole_you_were_on(a):
    "One hole left out, and every return to the round opened that hole again."
    _any(a); a.tap(css='[data-n="5"]'); _next(a, 3); a.tap(css='[data-n="5"]'); _next(a); a.reopen(); a.yes('Hole 5' in a.text(), 'Home names the wrong hole'); a.tap(css='#b-play', wait=1200)
    a.yes(a.js("document.querySelector('.gf-hno b').innerText") == '5', 'it opens another hole'); a.tap(css='#pl-strip [data-h="9"]'); a.reopen(); a.yes('Hole 10' in a.text(), 'a round begun on the tenth goes back to the first')

def a_hole_picked_up_is_the_same_everywhere(a):
    "Picked up with no handicap: 9 at the top of the round, 6 on its card."
    a.open(); a.tap('Play without one'); a.tap(css='#st-fmt2 [data-v="stab"]'); a.tap(css='#go-start2', wait=1200); a.tap(css='[data-pick]'); a.tap(css='#pl-card')
    a.yes(a.js("document.querySelector('.gf-rhero strong').innerText") == a.js("document.querySelector('.gf-cr.pl .tot').innerText"), 'the card and the total differ')

def delete_everything_takes_the_name_too(a):
    "Delete everything left your name behind."
    a.open('demo'); a.js("document.querySelector('[data-settings]').click()"); a.wait(700); a.type('Ann', css='#st-name'); a.tap(css='#st-wipe'); a.js("[...document.querySelectorAll('button')].filter(e=>e.id!=='st-wipe'&&e.innerText.trim()==='Delete everything').pop().click()"); a.wait(900)
    a.yes(_S(a)['rounds'] == [] and _S(a)['set']['name'] == '', f"left: {len(_S(a)['rounds'])} rounds and the name {_S(a)['set']['name']!r}")

def stats_say_something_before_a_full_round(a):
    "With no full round yet the biggest thing on Stats was a dash, over 'Scoring average, 9 holes'."
    _any(a); a.tap(css='[data-n="5"]'); _next(a, 18); a.tap('Finish anyway', wait=1500); a.tap(css='#sum-done'); a.yes('Average' not in a.text() and '1 Rounds' not in ' '.join(a.text().split()), 'Home shows an average of nothing')
    a.tap(css='#home [data-tab="st"]'); a.yes(a.js("document.querySelector('.gf-hero2 b').innerText") == '+1' and 'Over 1 hole.' in a.text(), 'the biggest thing says nothing')

def the_way_on_is_in_view_with_the_keyboard_up(a):
    "On a small phone the button under the distance lay behind the keyboard."
    a.open(w=375, h=331); a.tap('Play without one'); a.tap(css='#go-start2', wait=1200); a.tap(css='#pl-meas', wait=900); a.type('150', css='#m-yd'); a.yes(a.js("document.querySelector('#m-ok').getBoundingClientRect().bottom < 331"), 'nothing to go on with')
    a.tap(css='#m-ok'); a.yes(_S(a)['shots'][0]['yd'] == 150, 'Keep does not keep')

def the_first_index_is_called_the_first(a):
    "The round that gave the first index at last read 'No change after your last round'."
    _any(a); a.tap(css='[data-n="5"]'); s = _S(a); one = s['rounds'][0]; one['done'] = True; one['sc']['me'] = [5] * 18; s['cur'] = None; s['rounds'] = [dict(one, id=f'r{i}') for i in range(3)]
    a.open({'golf:v1': s}); a.yes('Your first one, from 3 full rounds' in a.text() and 'No change' not in a.text(), 'it says nothing changed')

def a_match_lost_is_down(a):
    "A match lost on the last hole read 'Lost 2 up'. Golfers say 'Lost 2 down'; only the one who won is up."
    a.open('demo'); t = a.js("document.body.textContent"); a.js("(() => { const b = document.querySelector('#home [data-tab=\"rd\"]') || document.querySelector('#home .ui-tab:nth-child(2)'); if (b) b.click(); })()"); a.wait(700); t += a.js("document.body.textContent")
    import re; a.yes(re.search(r'Lost \d+ down', t), 'the example has no match lost by holes'); a.yes(not re.search(r'Lost \d+ up', t), 'a match is lost up')
