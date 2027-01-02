"""Morning Brief, 30 December 2026."""
import datetime
AT = '2026-12-16T09:41'  # a Wednesday
def _t(s): return int(datetime.datetime.fromisoformat(s + '+00:00').timestamp() * 1000)
def _wx(at):
    d = datetime.datetime.fromisoformat(at); H = []
    for i in range(24): h = (d.hour + i) % 24; H.append({'time': f'{h:02d}:00', 'temp': 40 + i, 'feels': 38, 'rain': 80 if i == 5 else 0, 'mm': 0, 'kind': 'rain' if i == 5 else 'cloud', 'day': 8 <= h < 16, 'wind': 10, 'gust': 20, 'dir': 200, 'uv': 0})
    D = [{'date': (d + datetime.timedelta(days=i)).strftime('%Y-%m-%d'), 'hi': 60 + i, 'lo': 1, 'rain': 10, 'mm': 5.08, 'kind': 'partly', 'text': 'Partly cloudy', 'uv': 1, 'wind': 20, 'gust': 30, 'dir': 200, 'sunrise': '08:10', 'sunset': '15:46', 'light': 27000} for i in range(14)]
    return {'now': {'temp': 40, 'feels': 38, 'kind': 'cloud', 'text': 'Cloudy', 'wind': 10, 'gust': 20, 'dir': 200, 'humidity': 70, 'pressure': 1018, 'uv': 0, 'vis': 16093.4, 'day': True}, 'hours': H, 'days': D, 'air': None}
LEEDS = {'name': 'Leeds', 'region': 'England', 'country': 'United Kingdom', 'lat': 53.8, 'lon': -1.55}
LONG = 'The lighthouse stands on a low island off a rocky northern coast. ' * 8
def _news(at): return {'at': _t(at), 'v': {'items': [{'text': 'A story of the day.', 'about': []}], 'onthisday': [{'year': 1773, 'text': 'Tea goes into the harbour.'}], 'read': [], 'article': {'title': 'The lighthouse', 'desc': '', 'text': LONG}}}
def _data(at=AT, items=(), **more): return {'brief:v1': {'places': [LEEDS], 'pi': 0, 'set': {'live': True, **more.pop('set', {})}, 'day': {'date': at[:10], 'items': list(items)}, 'cache': {'wxp': {'53.80,-1.55': {'at': _t(at), 'v': _wx(at)}}, 'news': _news(at), 'tech': {'at': _t(at), 'v': {'items': [{'title': 'A tiny editor', 'points': 812, 'comments': 1, 'url': 'https://example.org/editor'}]}}, **more}}}
def _words(a, css): return a.js(f"document.querySelector('{css}').innerText.replace(/\\s+/g, ' ').trim()")
def _add(a, t): a.type(t, css='#d-new'); a.enter()

def weather_from_days_ago_is_never_shown_as_now(a):
    "With no signal for three days, Wednesday's weather stood there as Now."
    a.open(_data(), at=AT); a.yes('Now' in _words(a, '#wx'), 'fresh weather has no Now'); a.days(3); t = _words(a, '#wx')
    a.yes('Now' not in t and '40°' not in t, t); a.yes('High 63°' in t and 'Wednesday' in t, 'the day is not the forecast for Saturday, or does not say from when: ' + t)

def hours_that_have_gone_are_left_out_and_it_says_from_when(a):
    "This morning's page began with the hour the weather was looked up, last night."
    a.open(_data(at='2026-12-15T21:10'), at='2026-12-16T07:20'); t = _words(a, '#wx')
    a.yes(_words(a, '.mb-now b') == '50°', 'now is not the hour forecast for seven: ' + t); a.yes('From yesterday' in t, 'it does not say how old it is: ' + t); a.yes('High 61°' in t, "the high is yesterday's: " + t)
    a.tap(css='#wx-open'); a.yes(_words(a, '#b-days .r > span') == 'Today' and '61°' in _words(a, '#b-days .r'), 'the row called Today is yesterday')

def on_this_day_is_only_ever_todays(a):
    "Another day's history stood under today's date."
    a.open(_data(), at=AT); a.yes('1773' in _words(a, '#otd'), "today's history is not shown"); a.days(1); a.yes('1773' not in _words(a, '#otd'), "yesterday's history under today's date"); a.yes(a.count('#otd button') == 1, 'and no way to ask again')

def nothing_changes_until_the_first_answer(a):
    "The first tap filled the page with grey blocks behind the question about look-ups."
    a.open(); a.js("void (window.N = 0, host.web = () => { N++; return new Promise((r) => (window.R = window.R || []).push(r)); })"); a.yes(a.js('N') == 0, 'looked up by itself')
    a.tap(css='#wx-get'); a.yes(a.js('N') > 0, 'the tap asked for nothing'); a.yes(not a.count('.mb-skel'), 'grey blocks before there is a yes'); a.yes(a.count('#wx-get') == 1, 'the button has gone')

def nothing_is_looked_up_after_deleting_everything(a):
    "Delete everything left five lines of Nothing was looked up, and the next look at the page looked things up unasked."
    a.open(us=True); a.js("void (host.web = (s) => Promise.resolve(s === 'tech' ? { items: [{ title: 'A tiny editor' }] } : null))"); a.tap(css='#wx-get'); a.wait(1500)
    a.tap(css='#home [data-settings]'); a.tap('Delete everything'); a.tap(css='.ui-sheet.is-open .ui-btn.danger, .ui-sheet.is-open .ui-btn') if a.count('.ui-sheet.is-open .ui-btn') else a.tap('Delete everything', nth=1)
    s = a.saved['brief:v1']['set']; a.yes(s['temp'] == 'f' and s['cur'] == 'USD', 'an American starts again in Celsius and pounds: ' + str(s))
    a.js("void (window.N = 0, host.web = () => { N++; return Promise.resolve(null); })"); a.tap('Back'); a.js("void document.dispatchEvent(new Event('visibilitychange'))"); a.wait(500)
    a.yes(a.js('N') == 0, 'something was looked up that nobody asked for'); a.yes(a.count('#wx-get') == 1, 'not the first screen: ' + a.text()[:200])

def found_towns_have_room_above_the_keyboard(a):
    "On a small iPhone the towns that were found lay behind the keyboard."
    a.open(_data(), at=AT, w=375, h=667); a.js("void (host.web = () => Promise.resolve({ places: [{ name: 'York', region: 'England', country: 'United Kingdom', lat: 53.96, lon: -1.08 }, { name: 'York', region: 'Alabama', country: 'United States', lat: 32.5, lon: -88.3 }] }))")
    a.tap(css='#wx-pl'); a.type('yor', css='#pl-q'); a.wait(800); g = a.js("[...document.querySelectorAll('#pl-list .mb-place')].map(e => e.getBoundingClientRect().bottom - document.querySelector('#pl-q').getBoundingClientRect().bottom)")
    a.yes(len(g) == 2 and g[1] < 150, 'the second town ends ' + str(g) + ' under the box'); a.yes(a.js("document.querySelector('#pl-q').getBoundingClientRect().top - document.querySelector('#sh-place').getBoundingClientRect().top") < 100, 'the box is not at the top of the sheet')

def a_finished_list_says_all_done(a):
    "Finishing the list said Everything read for today."
    a.open(); _add(a, 'Post letter'); a.tap(css='.mb-tick'); a.yes('All done for today' in a.text(), 'it does not say so')

def up_to_date_is_only_said_today(a):
    "Three days later the end still said You're up to date, updated yesterday."
    a.open(_data(), at=AT); a.yes("You're up to date" in _words(a, '#end'), 'not said on the day'); a.days(3); t = _words(a, '#end'); a.yes("You're up to date" not in t and 'on Wednesday' in t, t)

def an_american_reads_inches_miles_and_two_pm(a):
    "Rain in mm, sight in km, hPa and a 24-hour clock on an American phone."
    a.open(_data(), at=AT, us=True); t = _words(a, '#wx'); a.yes('from 2 pm' in t and '14:00' not in t, t); a.tap(css='#wx-open'); t = _words(a, '#wxs')
    a.yes('0.2in' in t.replace(' ', '') and '10miles' in t.replace(' ', '') and '30.06' in t, _words(a, '#b-tiles')); a.yes(' mm' not in t and 'hPa' not in t and '15:46' not in t and '3:46 pm' in t, 'something is still written the British way: ' + t)

def a_tick_changes_its_own_row_and_nothing_else(a):
    "A tick drew the whole list again, so nothing could move."
    a.open(_data(items=[{'id': 'a', 't': 'Book a haircut', 'done': False}, {'id': 'b', 't': 'Call Mum', 'done': False}]), at=AT); a.js("void (window.ROW = document.querySelector('.mb-task'))"); a.tap(css='.mb-tick')
    a.yes(a.js("ROW.isConnected && ROW.classList.contains('done')"), 'the row was drawn anew'); a.yes(_words(a, '#d-s') == '1 of 2 done', _words(a, '#d-s')); a.yes(a.saved['brief:v1']['day']['items'][0]['done'], 'not saved')
    a.tap(css='.mb-tick'); a.yes(_words(a, '#d-s') == '2 to do', 'a tick cannot be taken back')

def words_half_typed_stay_when_the_list_is_drawn_again(a):
    "Removing one thing and typing the next lost what was typed, four seconds later."
    a.open(_data(items=[{'id': 'a', 't': 'Book a haircut', 'done': False}]), at=AT); a.tap(css='#day [data-x]'); a.type('Water the pl', css='#d-new'); a.wait(6000)
    a.yes(a.js("document.querySelector('#d-new').value") == 'Water the pl', 'the words are gone'); a.yes('Removed' not in a.text(), 'the undo row never leaves')

def something_left_over_says_the_day_it_was_written(a):
    "A job written on Wednesday said From yesterday on Saturday."
    a.open(_data(), at=AT); _add(a, 'Post letter'); a.days(1); a.yes('From yesterday' in _words(a, '#day'), _words(a, '#day')); a.days(2); a.yes('From Wednesday' in _words(a, '#day'), _words(a, '#day'))

def something_to_read_is_a_taste_on_the_first_page(a):
    "The whole article was printed on the first page."
    a.open(_data(), at=AT); a.wait(500); a.yes(a.js("document.querySelector('.mb-long .tx').offsetHeight") <= 90, 'more than four lines'); a.tap(css='#long-open'); a.yes(len(_words(a, '#rd-body')) > 500, 'the rest is nowhere')

def a_tech_story_opens(a):
    "Tapping a tech story did nothing."
    a.open(_data(), at=AT); a.tap('Tech'); a.tap('A tiny editor'); a.yes(a.count('#sh-read') and 'example.org' in _words(a, '#rd-body') and '1 comment.' in _words(a, '#rd-body'), 'nothing opened'); a.yes(a.count('#rd-copy') == 1, 'no way to the story')

def the_next_days_are_one_plain_tap_away(a):
    "Nothing on the first page said that there were days ahead to see."
    a.open(_data(), at=AT); a.tap('Next 14 days'); a.yes(a.js('UI.top()') == 'wxs', 'the weather did not open')

def a_long_job_is_kept_whole(a):
    "A job was cut in the middle of a word at 80 letters."
    a.open(); t = 'Call the dentist about moving the appointment to a week on Thursday afternoon, and ask about the bill'; _add(a, t); a.yes(a.saved['brief:v1']['day']['items'][0]['t'] == t, a.saved['brief:v1']['day']['items'][0]['t'])

def _money(at=AT, cur='GBP', rates={'USD': 1.268, 'EUR': 1.203}): return {'money': {'at': _t(at), 'cur': cur, 'v': {'rates': rates, 'prev': None, 'prevDay': 'yesterday', 'prevDate': '', 'btc': {'price': 74120, 'change24h': 1.8}, 'eth': {'price': 2640, 'change24h': -0.4}}}}
def _listen(a): a.js("void (window.SAID = [], speechSynthesis.speak = (u) => SAID.push([u.text, u.lang]))"); a.tap(css='#h-listen'); a.js("void [...document.querySelectorAll('#ls-chap [data-c]')].forEach(b => b.click())"); return a.js('SAID')

def money_is_only_pounds_dollars_and_euros(a):
    "Bitcoin and Ethereum stood under Money; a phone that has them kept must show no hole."
    a.open(_data(**_money()), at=AT); a.yes(a.count('.mb-rate') == 2, 'boxes: ' + str(a.count('.mb-rate'))); t = a.js("document.querySelector('#home').innerText"); a.yes(not any(w in t for w in ('Bitcoin', 'Ethereum', 'CoinGecko')), 'still named on the page')
    a.yes('Bitcoin' not in str(_listen(a)), 'still read aloud')

def nobody_asks_for_crypto_prices(a):
    "Each look-up of the money asked for Bitcoin and Ethereum too."
    a.open(_data(), at=AT); a.js("void (window.Q = [], host.web = (s) => { Q.push(s); return Promise.resolve(s === 'fx' ? { rates: { USD: 1.2, EUR: 1.1 }, date: '2026-12-16' } : null); })"); a.tap(css='#end-refresh'); a.wait(1500)
    q = a.js('Q'); a.yes('fx' in q and 'crypto' not in q, str(q)); a.yes(a.count('.mb-rate') == 2, 'the rates did not come without them')

def a_sum_of_money_is_read_aloud_in_one_breath(a):
    "1.27 dollars was read as 1, a stop, then 27 dollars."
    a.open(_data(**_money()), at=AT); s = [x[0] for x in _listen(a)]; a.yes('A pound buys 1.27 dollars and 1.20 euros.' in s, str([x for x in s if 'pound' in x or 'euros' in x]))

def an_american_hears_an_american_voice(a):
    "The brief was read to Americans in a British voice."
    a.open(_data(), at=AT, us=True); s = _listen(a); a.yes(len(s) > 3 and all(x[1] == 'en-US' for x in s), str(s[:3]))

def half_a_line_is_there_after_a_call(a):
    "Going home in the middle of typing a job lost it."
    a.open(_data(), at=AT); a.type('Ring the gar', css='#d-new'); a.reopen(); v = "document.querySelector('#d-new').value"; a.yes(a.js(v) == 'Ring the gar', 'lost: ' + a.js(v))
    a.type('age', css='#d-new'); a.enter(); a.reopen(); a.yes(a.js(v) == '', 'it comes back after it was added'); a.yes(len(a.saved['brief:v1']['day']['items']) == 1, 'not added once')

def the_words_of_a_job_can_be_changed(a):
    "A job typed wrong could only be removed and typed again."
    a.open(_data(items=[{'id': 'a', 't': 'Book a hairct', 'done': False}, {'id': 'b', 't': 'Call Mum', 'done': False}]), at=AT); a.days(1); a.tap('Book a hairct'); a.yes(a.count('#day input.ed') == 1, 'a tap on the words does nothing')
    a.js("void document.querySelector('.ed').select()"); a.page.keyboard.type('Book a haircut'); a.tap(css='[data-id=b] .mb-tick'); it = a.saved['brief:v1']['day']['items']
    a.yes(it[0]['t'] == 'Book a haircut' and it[0]['id'] == 'a', str(it)); a.yes(it[1]['done'], 'the tap that ended it was lost'); a.yes('From yesterday' in _words(a, '#day'), 'its day is gone')
    a.yes('line-through' in a.js("getComputedStyle(document.querySelector('[data-id=b] .tx')).textDecorationLine"), 'a done job is not struck through')
    a.tap('Book a haircut'); a.js("void document.querySelector('.ed').select()"); a.page.keyboard.press('Backspace'); a.enter(); a.yes(a.saved['brief:v1']['day']['items'][0]['t'] == 'Book a haircut', 'emptied, it is a job with no words'); a.yes('Book a haircut' in _words(a, '#day'), 'emptied, the row is empty')

def pictures_and_hours_stay_when_somebody_comes_back(a):
    "Every return drew the whole page again: photographs blinked, the hours slid back to the start, and the box for money lost the keyboard."
    d = _data(**_money()); d['brief:img'] = {'date': AT[:10], 'items': ['data:image/gif;base64,R0lGODlhAQABAAAAACw='], 'pic': None, 'art': None}
    a.open(d, at=AT); a.js("void (window.P = document.querySelector('#news img'), document.querySelector('.mb-hours').scrollLeft = 200)"); a.tap(css='#cv'); a.page.keyboard.type('25'); a.js("void document.dispatchEvent(new Event('visibilitychange'))"); a.wait(300)
    a.yes(a.js('!!P && P.isConnected'), 'the photograph was made anew'); a.yes(a.js("document.querySelector('.mb-hours').scrollLeft") > 150, 'the hours went back to now'); a.yes(a.js("document.activeElement.id") == 'cv' and a.js("document.querySelector('#cv').value") == '25', 'the box was taken away while typing')

def the_high_is_never_under_now(a):
    "It said 10 degrees now and a high of 9."
    d = _data(); d['brief:v1']['cache']['wxp']['53.80,-1.55']['v']['days'][0]['hi'] = 38; a.open(d, at=AT); a.yes('High 40°' in _words(a, '#wx'), _words(a, '#wx')); a.tap(css='#wx-open'); a.yes('High 40°' in _words(a, '#b-band') and '40°' in _words(a, '#b-days .r'), 'another high in the full weather')

def every_story_says_where_it_can_be_read(a):
    "Text from Wikipedia stood there with no address, and Open-Meteo with no licence."
    a.open(_data(), at=AT); a.tap(css='#long-open'); a.yes('en.wikipedia.org/wiki/The_lighthouse' in _words(a, '#rd-body') and a.count('#rd-copy') == 1, _words(a, '#rd-body')[-160:]); t = _words(a, '#src'); a.yes('open-meteo.com' in t and 'CC BY 4.0' in t and 'creativecommons.org' in t, t)


def the_parts_of_the_morning_go_in_their_own_order(a):
    "What comes first was ours to say: news could only be put above the day's list by asking the AI for a change."
    at = lambda: a.js("[...document.querySelectorAll('#home [data-ord]')].map(x => x.dataset.ord).join()")
    a.open(_data(), at=AT); first = at(); a.yes(first.startswith('day,news,pic'), first)
    a.js("document.querySelector('[data-settings]').click()"); a.wait(600); row = a.js("document.querySelector('#st-ord .ui-row').offsetHeight")
    a._mid('#st-ord .ui-row[data-o=word] .ui-grip', 'center'); a.wait(400); a.drag('#st-ord .ui-row[data-o=word] .ui-grip', dy=-row * 12); a.wait(400)
    a.yes(at().startswith('word,day,news'), 'word of the day did not go to the top: ' + at()); a.yes('Order changed' in a.text(), 'nothing says so')
    a.reopen(); a.yes(at().startswith('word,day,news'), 'it is forgotten: ' + at())
    a.js("document.querySelector('[data-settings]').click()"); a.wait(600); a._mid('#st-ord .ui-row[data-o=word] .ui-grip', 'center'); a.wait(400); a.drag('#st-ord .ui-row[data-o=word] .ui-grip', dy=row * 1.1); a.wait(400)
    a.yes(at().startswith('day,word,news'), 'one place down: ' + at()); a.tap('Undo'); a.wait(300); a.yes(at().startswith('word,day,news'), 'Undo: ' + at())
