"""How a test answers the build's looks and fonts (src/pieces/AskPics.tsx, 26 December 2026). With their app on the phone a tap only tries one on it, and
"Use this look" takes it. On a plain page, before there is an app to show, the tap is the answer. The app may come between the two."""
import time


def use(page):
    """Takes what is tried on the phone, if there is something to take."""
    go = page.locator('.q-use')
    if not go.count(): return False
    try: go.first.click(timeout=1500)
    except Exception: return False  # the screen moved on under the finger
    return True


def quick(page):
    """For a loop that answers whatever stands there: a look or a font tried on their app is taken, and a font on a plain page is their app's own."""
    if use(page): return True
    if not page.locator('.aq-new .q-font').count(): return False
    try: take(page, '.aq-new .q-font')
    except Exception: pass  # the screen moved on under the finger
    return True


def take(page, sel, n=0, seconds=4):
    """Taps one look or font and sees it taken."""
    page.locator(sel).nth(n).click()
    end = time.time() + seconds
    while time.time() < end:
        if use(page) or not page.locator(sel).count(): return
        page.wait_for_timeout(60)  # timing: why — looked at again until it is taken


def stop(page):
    """Out of the build by the cross. Once something has been answered it asks first (30 December 2026)."""
    page.locator('.scr:visible [aria-label="Stop"]').first.click()
    page.wait_for_timeout(350)  # timing: why — the question comes up, or the build is gone
    go = page.get_by_role('button', name='Stop making it', exact=True)
    if go.count(): go.click()
