import datetime
KEY = 'journal:v1'


def _ms(s): return int(datetime.datetime.fromisoformat(s).timestamp() * 1000)
def _mood(i, at, mood, acts=(), note=''): return {'id': i, 'at': _ms(at), 'mood': mood, 'acts': list(acts), 'feels': [], 'note': note, 'photos': []}
def _with(entries, **k): return {KEY: dict({'entries': entries}, **k)}
def _entries(a): return a.saved.get(KEY, {}).get('entries', [])
def _tab(a, t): return a.tap(css=f'[data-tab={t}]')


def the_mood_chart_is_a_chart(a):
    "The five faces broke out of the drawing: each filled the screen, and there was no line and no dots."
    a.open(_with([_mood('a', '2026-12-10T20:00', 4), _mood('b', '2026-12-12T20:00', 2)])); _tab(a, 'st')
    a.yes(a.count('#st-chart svg circle') == 2 and a.js("document.querySelectorAll('#st-chart svg image').length") == 5, 'the chart has no dots or no faces')
    a.yes(a.js("document.querySelector('#st-chart').offsetHeight") < 230, 'the chart is taller than a chart')


def long_writing_stays_on_the_screen(a):
    "One long sentence with no title pushed every entry off the right edge, with its menu."
    words = 'Today I met my sister by the river and we talked for hours about the house and the sea and everything else'
    a.open(); a.tap(css='#pr-free'); a.type(words, css='#wr-text'); a.tap(css='#wr-save')
    a.yes(a.js("document.querySelector('#entries .jn-wentry').getBoundingClientRect().right") <= 402, 'the entry runs off the screen')
    a.yes(a.js("document.querySelector('#entries').textContent").count('Today I met my sister') == 1, 'the first line is said twice')


def a_page_cancelled_is_there_again(a):
    "Cancel threw away everything written, with no question."
    a.open(); a.tap(css='#pr-write'); a.type('A long secret', css='#wr-text'); a.tap(css='[data-close=sh-write]')
    a.yes('Carry on writing' in a.text(), 'nothing says a page is waiting')
    a.tap(css='#pr-write'); a.yes(a.js("document.querySelector('#wr-text').value") == 'A long secret', 'the words are gone')
    a.tap(css='#wr-save'); a.yes(len(_entries(a)) == 1, 'it was not saved once'); a.wait(4000)
    a.tap(css='#pr-write'); a.yes(a.js("document.querySelector('#wr-text').value") == '', 'the page saved came back as a new one')


def a_page_left_half_written_is_there_the_next_day(a):
    "Going home in the middle of a page, a mood note or the evening pages lost it."
    a.open(at='2026-12-15T21:00'); a.tap(css='#pr-free'); a.type('Half a thought', css='#wr-text'); a.wait(500); a.reopen()
    a.tap(css='[data-guide=pm]'); a.type('Tea', css='#gd-body [data-q]'); a.wait(500); a.reopen()
    a.tap(css='[data-quick="2"]'); a.type('A long queue', css='#nw-note'); a.wait(500); a.days(1)
    a.tap(css='#pr-free'); a.yes(a.js("document.querySelector('#wr-text').value") == 'Half a thought', 'the page is gone'); a.reopen()
    a.tap(css='[data-guide=pm]'); a.tap('Open it'); a.yes(a.js("document.querySelector('#gd-body [data-q]').value") == 'Tea', 'the evening pages are gone'); a.reopen()
    a.tap(css='[data-quick="4"]'); a.tap('Open it'); a.yes(a.js("document.querySelector('#nw-note').value") == 'A long queue', 'the note is gone')


def changes_cancelled_can_be_opened_again(a):
    "Cancel on an entry being changed lost the new words for good."
    a.open(_with([_mood('a', '2026-12-15T08:00', 4, note='Old')])); a.tap(css='#entries [data-edit]'); a.type(' and new', css='#nw-note'); a.tap(css='#nw-back')
    a.yes(_entries(a)[0]['note'] == 'Old' if _entries(a) else False, 'Cancel saved it'); a.tap('Open again'); a.tap(css='#nw-save')
    a.yes(' and new' in _entries(a)[0]['note'], 'the change is gone')


def start_again_gives_an_empty_page_and_an_undo(a):
    "There was no unfinished page to start again."
    a.open(); a.tap(css='#pr-free'); a.type('First go', css='#wr-text'); a.tap(css='[data-close=sh-write]'); a.tap(css='#pr-free'); a.tap('Start again')
    a.yes(a.js("document.querySelector('#wr-text').value") == '', 'the page is not empty')
    a.tap('Undo'); a.yes(a.js("document.querySelector('#wr-text').value") == 'First go', 'Undo did not bring it back')


def deleting_everything_deletes_half_written_pages(a):
    "A page half written must not outlive Delete everything."
    a.open(_with([_mood('a', '2026-12-15T08:00', 4)])); a.tap(css='#pr-free'); a.type('Secret', css='#wr-text'); a.tap(css='[data-close=sh-write]')
    a.yes('Secret' in str(a.saved.get('journal:draft')), 'it was never kept')
    _tab(a, 'set'); a.tap(css='#s-wipe'); a.tap(css='#ak-ok'); a.wait(800)
    a.yes(a.saved.get('journal:draft') == {}, 'the half written page is still there')


def search_says_which_day(a):
    "Search gave only a clock time, with no day, month or year."
    a.open(_with([_mood('a', '2025-11-08T19:16', 5, note='Pizza with friends')])); a.tap(css='#open-find'); a.type('pizza', css='#fd-q')
    t = a.js("document.querySelector('#fd-res').innerText"); a.yes('November 2025' in t and 'Sat' in t and '8' in t.split('\n'), 'no day in what was found')


def last_years_december_says_its_year(a):
    "December of last year and this December had the same heading."
    a.open(_with([_mood('a', '2026-12-14T19:00', 5), _mood('b', '2025-12-08T19:00', 4)])); t = a.js("[...document.querySelectorAll('#entries .jn-month')].map(e => e.innerText).join('|')")
    a.yes(t == 'December|December 2025', f'the months read {t}')


def a_saved_entry_comes_into_view(a):
    "The new entry was below the bottom of the screen."
    a.open(_with([_mood('a', '2026-12-08T19:00', 5)])); a.tap(css='[data-quick="4"]'); a.tap(css='#nw-save'); a.wait(600)
    r = a.js("(()=>{const r=document.querySelector('#entries .jn-entry').getBoundingClientRect();return [r.top,r.bottom]})()"); a.yes(r[0] > 0 and r[1] < 690, f'the new entry stands at {r}')


def evening_pages_after_midnight_are_about_the_day_before(a):
    "Written at 00:40 on Friday, they used up Friday's evening."
    a.open(at='2026-12-18T00:40'); a.tap(css='[data-guide=pm]'); a.type('Tea', css='#gd-body [data-q]'); a.tap(css='#gd-save')
    a.yes(a.js(f"UI.ymd(new Date({_entries(a)[0]['at']}))") == '2026-12-17', 'filed under the new day'); a.hours(20); a.reopen()
    a.now = datetime.datetime.fromisoformat('2026-12-18T21:00'); a.reopen(); a.yes('Done' not in a.js("document.querySelector('[data-guide=pm]').innerText"), 'Friday evening already says Done')


def guided_pages_can_change_their_day(a):
    "Morning and evening pages had no way to change the day."
    a.open(); a.tap(css='[data-guide=am]'); a.type('Tea', css='#gd-body [data-q]'); a.tap(css='#gd-when')
    a.js("(()=>{const d=document.querySelector('#gd-d');d.value='2026-12-13';d.onchange()})()"); a.tap(css='#gd-save')
    a.yes(a.js(f"UI.ymd(new Date({_entries(a)[0]['at']}))") == '2026-12-13', 'the day did not change')


def a_mood_with_no_words_is_saved(a):
    "Write freely, a face and Done: the page closed and nothing was kept."
    a.open(); a.tap(css='#pr-free'); a.tap(css='[data-wmood="1"]'); a.tap(css='#wr-save'); a.yes([e['mood'] for e in _entries(a)] == [1], 'the mood was dropped')


def one_activity_has_one_number(a):
    "The list said +0.4 and the page behind it said 0.6."
    E = [_mood(f'w{i}', f'2026-12-0{i + 1}T20:00', 5, ['friends']) for i in range(3)] + [_mood(f'n{i}', f'2026-12-0{i + 4}T20:00', 2) for i in range(4)]
    a.open(_with(E)); _tab(a, 'st'); a.yes('+3' in a.js("document.querySelector('#st-lifts').innerText").split('\n'), 'the list has another sum'); a.tap(css='#st-lifts [data-aopen]')
    a.yes('3 higher' in a.js("document.querySelector('#ac-body').innerText"), 'the page has another sum')


def mood_colours_have_their_words(a):
    "The dots of the year and the half ring had colours with no words."
    a.open(_with([_mood('a', '2026-12-08T19:00', 5)])); _tab(a, 'st')
    for w in ('#st-count', '#st-pixels'): a.yes(all(x in a.js(f"document.querySelector('{w}').innerText").lower() for x in ('great', 'good', 'okay', 'low', 'rough')), f'no words in {w}')


def last_weeks_review_can_be_written_on_monday(a):
    "The weekly review was gone on Monday morning."
    a.open(_with([_mood('a', '2026-12-10T19:00', 5)]), at='2026-12-14T08:00'); a.tap(css='[data-guide=wk]'); a.type('The river', css='#gd-body [data-q]'); a.tap(css='#gd-save')
    a.yes(a.js(f"UI.ymd(new Date({_entries(a)[-1]['at']}))") == '2026-12-13', 'not filed under Sunday'); a.yes(not a.count('[data-guide=wk]'), 'it still asks')


def an_activity_of_their_own_can_be_renamed_and_deleted(a):
    "Guittar, added by mistake, stayed for good."
    a.open(_with([_mood('a', '2026-12-10T19:00', 5, ['my_1'])], mine=[{'id': 'my_1', 'name': 'Guittar', 'ic': 'star', 'g': 'mine'}])); _tab(a, 'set')
    a.tap('Guittar'); a.tap('Rename'); a.wait(500); a.js("document.querySelector('#nm-in').value=''"); a.type('Guitar', css='#nm-in'); a.tap(css='#nm-save'); a.yes(a.count('[data-hide=my_1]') == 1 and 'Guittar' not in a.text(), 'not renamed')
    a.tap('Guitar'); a.tap('Delete', nth=0); a.yes(a.count('[data-hide=my_1]') == 0, 'not deleted'); _tab(a, 'en'); a.yes('guitar' in a.text(), 'an old entry lost its name')


def adding_a_hidden_activity_brings_it_back_once(a):
    "Typing the name of a hidden one added it unseen, and twice."
    a.open(_with([], hidden=['walk'])); a.tap(css='[data-quick="4"]')
    for _ in range(2): a.tap(css='#nw-addact'); a.type('Walk', css='#nm-in'); a.tap(css='#nm-save'); a.wait(400)
    a.yes(a.count('[data-act=walk].on') == 1, 'it cannot be seen'); a.tap(css='#nw-save'); a.yes(_entries(a)[0]['acts'] == ['walk'], 'added twice')


def another_month_shows_a_day_of_that_month(a):
    "The calendar went to November and the list under it stayed on 15 December."
    a.open(_with([_mood('a', '2026-11-20T19:00', 5), _mood('b', '2026-11-03T19:00', 3)])); _tab(a, 'cal'); a.tap(css='#cal-prev')
    a.yes('Friday 20 November' in a.text(), 'the day under it is not in the month'); a.yes(a.count('#cal-grid .from-l') == 1, 'it does not slide')


def an_american_phone_reads_am_and_pm(a):
    "An American saw 20:00, and weeks that began on Monday."
    a.open(_with([_mood('a', '2026-12-13T20:00', 5, ['tv'])], goals=[{'id': 'g', 'act': 'tv', 'per': 1, 'at': 1}]), us=True)
    a.yes('8:00 pm' in a.text() and '20:00' not in a.text(), 'the time is written the British way')
    _tab(a, 'cal'); a.yes(a.js("document.querySelector('#cal-grid .wk').textContent") == 'SMTWTFS', 'the calendar starts on Monday')
    _tab(a, 'st'); a.yes('1 of 1 this week' in a.text(), "Sunday is not in this week's goal")


def a_changed_goal_leaves_old_weeks_alone(a):
    "Asking more of a goal wiped the weeks in a row already done."
    a.open(_with([_mood(f'a{d}', f'2026-12-{d}T19:00', 4, ['walk']) for d in ('02', '09')] + [_mood('b', '2026-11-25T19:00', 4, ['walk'])], goals=[{'id': 'g', 'act': 'walk', 'per': 1, 'at': 1}])); _tab(a, 'st')
    a.yes('3 weeks in a row' in a.text(), 'the weeks are not counted'); a.tap(css='[data-goal=g]'); a.tap(css='#gl-more'); a.tap(css='#gl-save'); a.yes('3 weeks in a row' in a.text(), 'the weeks done are gone')


def a_face_tapped_today_is_todays_mood(a):
    "With a note half written days ago, tapping Rough opened that note, and Save filed Good under the old day."
    a.open(at='2026-12-15T21:00'); a.tap(css='[data-quick="4"]'); a.type('Lunch with Ana', css='#nw-note'); a.wait(500); a.reopen(); a.days(2)
    a.tap(css='[data-quick="1"]'); a.yes('Tuesday 15 December' in a.text(), 'nothing says an older note is waiting'); a.tap(css='#nw-save'); E = _entries(a)
    a.yes(len(E) == 1 and E[0]['mood'] == 1 and E[0]['at'] > _ms('2026-12-17T00:00') and not E[0]['note'], f'kept as {E}'); a.wait(4000)
    a.tap(css='[data-quick="3"]'); a.tap('Open it'); a.yes(a.js("document.querySelector('#nw-note').value") == 'Lunch with Ana', 'the older note is lost'); a.tap(css='#nw-save')
    a.yes(sorted((e['mood'], e['at'] < _ms('2026-12-16T00:00')) for e in _entries(a)) == [(1, False), (4, True)], f'then kept as {_entries(a)}')


def morning_pages_are_about_this_morning(a):
    "Morning pages opened the ones left half written two days before, and filed today's words there."
    a.open(at='2026-12-15T08:00'); a.tap(css='[data-guide=am]'); a.type('Coffee', css='#gd-body [data-q]'); a.wait(500); a.reopen(); a.days(2)
    a.tap(css='[data-guide=am]'); a.yes(a.js("document.querySelector('#gd-body [data-q]').value") == '', 'the old pages opened'); a.type('Sun', css='#gd-body [data-q]'); a.tap(css='#gd-save')
    a.yes(len(_entries(a)) == 1 and _entries(a)[0]['at'] > _ms('2026-12-17T00:00'), 'not filed today'); a.wait(4000)
    a.tap(css='[data-guide=am]'); a.tap('Open it'); a.yes(a.js("document.querySelector('#gd-body [data-q]').value") == 'Coffee', 'the old pages are lost')


def a_review_begun_on_sunday_goes_on_on_monday(a):
    "Guards the mend above: the review is about a week, so the next day is not another one."
    a.open(_with([_mood('a', '2026-12-10T20:00', 4)]), at='2026-12-13T20:00'); a.tap(css='[data-guide=wk]'); a.type('Rest', css='#gd-body [data-q]'); a.wait(500); a.reopen(); a.days(1)
    a.yes('Not finished' in a.text(), 'it does not say so'); a.tap(css='[data-guide=wk]'); a.yes("You hadn't finished this" in a.text(), 'the review is not there on Monday')


def the_note_is_the_first_thing_under_the_face(a):
    "To write one line about the day, or read a long one again, you scrolled past 48 things to tap, into a box four lines tall."
    long = 'We walked by the river and talked. ' * 20
    a.open(_with([_mood('a', '2026-12-14T20:00', 4, note=long.strip())])); a.tap(css='[data-quick="4"]'); a.wait(600)  # it slides up: on a slow machine it was measured on its way
    a.yes(a.js("document.querySelector('#nw-note').getBoundingClientRect().bottom") < 420, 'the note is far down'); a.tap(css='#nw-back'); a.tap(css='#nw-back')
    a.tap(css='#entries [data-edit]'); a.yes(a.js("(()=>{const n=document.querySelector('#nw-note');return n.scrollHeight-n.clientHeight})()") <= 1, 'a long note is cut off')


def a_long_page_opens_whole(a):
    "A long page opened again was shown through a gap seven lines tall."
    a.open({KEY: {'entries': [{'id': 'w', 'at': _ms('2026-12-14T20:00'), 'kind': 'write', 'title': 'A day', 'text': 'We walked by the river and talked. ' * 40, 'photos': [], 'mood': 0, 'prompt': ''}]}})
    a.tap(css='#entries [data-wedit] b'); a.yes(a.js("(()=>{const n=document.querySelector('#wr-text');return n.scrollHeight-n.clientHeight})()") <= 1, 'the page is cut off')


def a_long_answer_can_be_read_as_it_is_typed(a):
    "In the guided pages the start of a sentence slid out of sight on the left."
    a.open(); a.tap(css='[data-guide=pm]'); a.type('A lovely long lunch by the river with Pat and Sue and the dog, and then the walk home', css='#gd-body [data-q]')
    a.yes(a.js("(()=>{const n=document.querySelector('#gd-body [data-q]');return n.offsetHeight>60&&n.scrollWidth<=n.clientWidth+1&&n.scrollHeight<=n.clientHeight+1})()"), 'the words do not wrap')
    a.enter(); a.page.keyboard.type('Two'); a.wait(200); a.tap(css='#gd-save'); a.yes(_entries(a)[0]['a']['good'][1:2] == ['Two'], 'return does not go to the next line')


def an_entry_keeps_its_day_abroad(a):
    "Monday evening's entry stood under Tuesday once the phone was in Japan, and broke the days in a row."
    b = a.b
    class Abroad: new_context = staticmethod(lambda **k: b.new_context(**dict(k, timezone_id='Asia/Tokyo')))
    a.open(at='2026-12-15T20:00'); a.tap(css='[data-quick="4"]'); a.tap(css='#nw-save'); a.wait(400)
    try:
        a.b = Abroad; a.reopen(); t = a.js("document.querySelector('#entries').innerText"); a.yes('20:00' in t and '15' in t.split('\n'), f'in Japan it reads {t!r}')
    finally: a.b = b
    a.reopen(); t = a.js("document.querySelector('#entries').innerText"); a.yes('20:00' in t and 'Today' in t, f'and back home {t!r}')


def an_entry_from_the_east_is_never_in_the_future(a):
    "Guards the mend above: written on Wednesday morning in Japan, read an hour later by a phone still on London's Tuesday."
    a.open({KEY: {'entries': [dict(_mood('a', '2026-12-15T22:00', 4), w='2026-12-16T07:00')]}}, at='2026-12-15T23:00')
    a.yes('22:00' in a.text() and 'Today' in a.text(), 'it stands on a day to come'); a.days(1); a.yes('07:00' in a.text(), 'the next day it has not its own time')


def stats_on_the_first_of_the_month_are_not_empty(a):
    "On 2 January every figure was 0 and the chart was empty, after a month of writing."
    a.open(_with([_mood('a', '2026-12-29T20:00', 5), _mood('b', '2026-12-30T20:00', 3)]), at='2027-01-02T10:00'); _tab(a, 'st')
    a.yes('December 2026' in a.text() and a.count('#st-chart svg circle') == 2, 'it opens on an empty month'); a.tap(css='#st-next'); a.yes('January 2027' in a.text(), 'January cannot be opened')
    _tab(a, 'en'); _tab(a, 'st'); a.yes('January 2027' in a.text(), 'the month they picked is not kept'); a.reopen()
    a.tap(css='[data-quick="4"]'); a.tap(css='#nw-save'); a.wait(4000); _tab(a, 'st'); a.yes('January 2027' in a.text(), 'after the first entry it is not on the new month')


def yesterday_is_one_tap(a):
    "A day missed meant a trip through the phone's own calendar."
    a.open(); a.tap(css='.ui-tab.plus'); a.tap(css='#nw-when'); a.tap('Yesterday'); a.tap(css='[data-mood="4"]'); a.tap(css='#nw-save')
    a.yes([a.js(f"UI.ymd(new Date({e['at']}))") for e in _entries(a)] == ['2026-12-14'], 'not filed yesterday')


def a_new_page_is_ready_to_type_in(a):
    "Write about it opened a page that had to be tapped again before you could write."
    a.open(); a.tap(css='#pr-write'); a.page.keyboard.type('Hello'); a.wait(200); a.tap(css='#wr-save'); a.yes([e.get('text') for e in _entries(a)] == ['Hello'], 'what was typed went nowhere')


def copied_entries_say_the_mood(a):
    "Copy all your entries left out the mood of long writing and evening pages."
    a.open({KEY: {'entries': [{'id': 'w', 'at': _ms('2026-12-14T20:00'), 'kind': 'write', 'title': 'A day', 'text': 'Rain', 'photos': [], 'mood': 2, 'prompt': ''}, {'id': 'g', 'at': _ms('2026-12-14T21:00'), 'kind': 'guided', 'part': 'pm', 'a': {'good': ['Tea']}, 'mood': 5}]}})
    _tab(a, 'set'); a.tap(css='#s-copy'); t = a.js("document.querySelector('#tx-text').value"); a.yes('Mood: low' in t and 'Mood: great' in t, 'no mood in it')


def a_wrong_number_is_shown_where_it_stands(a):
    "One slip while typing the new PIN again threw all eight numbers away and began at the beginning."
    a.open(); _tab(a, 'set'); a.tap(css='#s-lockon')
    key = lambda ks: [a.tap(css=f'#pn-body [data-k="{k}"]', wait=60) for k in ks]
    key('1234'); a.yes(a.count('#pn-body .zip i') == 4 and 'Type it again' in a.text(), 'no second time')
    key('129'); a.yes(a.count('#pn-body .zip i.in') == 2 and 'Number 3 is different' in a.text(), 'the wrong number is not shown')
    a.yes(a.count('#pn-new') == 1, 'no way to choose another PIN'); a.yes(not a.js(f"(JSON.parse(localStorage.getItem('{KEY}') || '{{}}').lock || '')"), 'locked too soon')
    key('34'); a.wait(1200); a.yes(a.count('#sh-pin') == 0 and 'PIN on' in a.text(), 'the right numbers did not finish it')
