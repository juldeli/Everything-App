"""How a test taps the three screens that are everybody's since 23 December 2026: Customise with the app above it (src/pieces/Customise.tsx), an
app's menu (src/pieces/AppMenu.tsx) and the wait that grows into the app (src/pieces/Uncover.tsx). In one place, so that the next change to
one of them is one change here. Every wait is for the thing itself. `page` is Playwright's page; `tap` a finger instead of a mouse."""
import re

RISEN = "() => { const h = document.querySelector('.ap-hosted.has-cu'), s = document.querySelector('.cu-sheet'); return !!h && !!s && s.getBoundingClientRect().bottom <= h.getBoundingClientRect().bottom + 0.5; }"
# The change is made or was stopped: the address is the app's own again, the sheet says Customise, and the picture over the app has gone.
MADE = "() => /^#\\/?t\\//.test(location.hash) && !document.querySelector('.cu.is-making, .cu-cover') && !!document.querySelector('.ap-frame.is-loaded')"


def press(at, tap=False):
    at.first.tap() if tap else at.first.click()


def customise(page, tap=False):
    """Opens Customise, and waits until its sheet has risen and stands still."""
    press(page.locator('.hb-change'), tap)
    page.wait_for_function(RISEN, polling=60)


def close(page, tap=False):
    """The cross of Customise, until it has gone and the app has the whole screen again."""
    press(page.locator('.cu-head [aria-label="Close"]'), tap)
    page.wait_for_function("() => !document.querySelector('.cu, .has-cu, .is-cu')")


def say(page, words, tap=False):
    """Words in the box of Customise, and the button that sends them."""
    page.locator('.cu-box textarea').fill(words)
    press(page.locator('.cu-go.is-on'), tap)


def heading(page): return page.locator('.cu-head h2').inner_text().strip()


def made(page, timeout=30000):
    """Until the change is in the app: the sheet stays open, as it does for everybody."""
    page.wait_for_function(MADE, timeout=timeout, polling=100)


def change(page, words, tap=False, timeout=30000):
    """A change from the app to the app: Customise, the words, the wait, Close."""
    customise(page, tap)
    say(page, words, tap)
    page.wait_for_selector('.cu.is-making')
    made(page, timeout)
    close(page, tap)


def undo(page, tap=False, timeout=15000):
    """Undo at the top of Customise (open already), until the app is back."""
    was = page.evaluate("() => { const f = document.querySelector('.ap-frame'); f.dataset.was = '1'; return true; }")
    press(page.locator('.cu-head [aria-label="Undo the last change"]'), tap)
    page.wait_for_function("() => { const f = document.querySelector('.ap-frame.is-loaded'); return f && !f.dataset.was && !document.querySelector('.cu-cover'); }", timeout=timeout, polling=100)
    return was


def go_back(page, tap=False):
    """Undo in an app's menu (open already): the two versions, one over the other, and the button that changes it (pieces/Versions.tsx)."""
    press(row(page, 'Undo the last change'), tap)
    press(page.locator('.vs').get_by_role('button', name=re.compile('^(Go back to before|Bring the change back)$')), tap)


def menu(page, tap=False):
    """An app's menu, from the gear."""
    press(page.locator('.hb-gear'), tap)
    page.wait_for_selector('.mn-sheet .mn-row')
    page.wait_for_function("() => { const e = document.querySelector('.mn-sheet'); return e && Math.abs(new DOMMatrix(getComputedStyle(e).transform).m41) < 1; }", polling=50)  # it has come in from the right


def leave_menu(page):
    """Back to the app from its settings, which stand under every sheet that was opened from them (1 January 2027)."""
    if page.locator('.mn-sheet').count():
        page.locator('.mn-sheet').get_by_role('button', name='Back', exact=True).click()
        page.wait_for_selector('.mn-sheet', state='detached')


def menu_rows(page):
    """What can be tapped in it, by the name a person hears."""
    return page.evaluate("() => [...document.querySelectorAll('.mn-sheet .mn-round button, .mn-sheet .mn-row')].map((b) => (b.getAttribute('aria-label') || b.innerText).trim())")


def row(page, name): return page.locator('.mn-sheet').get_by_role('button', name=name if isinstance(name, re.Pattern) else re.compile('^' + re.escape(name)))


def opened(page, timeout=30000):
    """A new app is open, and the wait that grew into it has gone."""
    page.wait_for_function("() => /^#\\/?t\\//.test(location.hash) && document.querySelector('.ap-frame.is-loaded') && !document.querySelector('.un-over, .un')", timeout=timeout, polling=100)
